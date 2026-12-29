/* ============================================================================
   Audio Engine: Universal Neural MP3 Player (WeChat/iOS/Android),
   Fallback Browser TTS, Tactile WebAudio SFX & Speech Recognition
   ============================================================================ */
window.WaiterAudio = (function () {
  let audioCtx = null;
  let voices = [];
  let activeUtterance = null;
  let safetyTimer = null;
  let speakSeq = 0;
  let recognition = null;
  let isRecognizing = false;
  let mobileUnlocked = false;

  // Single persistent HTMLAudioElement (essential for iOS Safari & WeChat WebView!)
  const mp3Player = typeof Audio !== 'undefined' ? new Audio() : null;
  if (mp3Player) {
    mp3Player.preload = 'auto';
    mp3Player.setAttribute('playsinline', '');
    mp3Player.setAttribute('webkit-playsinline', '');
  }

  const FEMALE_HINTS = /aria|jenny|zira|samantha|victoria|sonia|libby|hazel|susan|emma|ava|allison|kate|serena|female|woman/i;
  const MALE_HINTS = /guy|david|mark|daniel|ryan|george|alex|andrew|brian|christopher|eric|roger|male|man/i;
  const PREMIUM_HINTS = /natural|online|google|neural|aria|jenny|guy|sonia|ryan/i;

  function ensureAudioCtx() {
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) audioCtx = new Ctx();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function unlockMobileAudio() {
    if (mobileUnlocked) return;
    mobileUnlocked = true;
    ensureAudioCtx();
    try {
      if ('speechSynthesis' in window) window.speechSynthesis.getVoices();
    } catch (e) {
      // ignore
    }
  }

  function loadVoices() {
    if (!('speechSynthesis' in window)) return [];
    const list = window.speechSynthesis.getVoices() || [];
    if (list.length > 0) {
      voices = list.filter((v) => /^en[-_]/i.test(v.lang));
    }
    return voices;
  }

  if ('speechSynthesis' in window) {
    loadVoices();
    window.speechSynthesis.onvoiceschanged = () => {
      loadVoices();
      window.dispatchEvent(new CustomEvent('waiter:voices-ready', { detail: voices }));
    };
  }

  function getEnglishVoices() {
    if (voices.length === 0) loadVoices();
    return voices.slice().sort((a, b) => {
      const aPrem = PREMIUM_HINTS.test(a.name) ? 1 : 0;
      const bPrem = PREMIUM_HINTS.test(b.name) ? 1 : 0;
      if (aPrem !== bPrem) return bPrem - aPrem;
      return a.name.localeCompare(b.name);
    });
  }

  function pickVoice(gender, accent, preferredName) {
    const list = getEnglishVoices();
    if (list.length === 0) return null;

    if (preferredName) {
      const exact = list.find((v) => v.name === preferredName);
      if (exact) return exact;
    }

    const accentPrefix = (accent || 'en-US').toLowerCase().slice(0, 5);
    const scoreVoice = (v) => {
      let s = 0;
      const lang = (v.lang || '').toLowerCase().replace('_', '-');
      if (lang === accentPrefix) s += 30;
      else if (lang.startsWith('en-us')) s += 18;
      else if (lang.startsWith('en-gb')) s += 15;
      else if (lang.startsWith('en')) s += 10;

      if (PREMIUM_HINTS.test(v.name)) s += 25;
      if (gender === 'female' && FEMALE_HINTS.test(v.name)) s += 18;
      if (gender === 'male' && MALE_HINTS.test(v.name)) s += 18;
      if (v.localService) s += 2;
      return s;
    };

    return list.slice().sort((a, b) => scoreVoice(b) - scoreVoice(a))[0];
  }

  function stopSpeaking() {
    speakSeq += 1;
    if (safetyTimer) {
      clearTimeout(safetyTimer);
      safetyTimer = null;
    }
    if (mp3Player) {
      try {
        mp3Player.onended = null;
        mp3Player.onerror = null;
        mp3Player.onplaying = null;
        mp3Player.pause();
        mp3Player.currentTime = 0;
      } catch (e) {
        // ignore
      }
    }
    activeUtterance = null;
    if ('speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch (e) {
        // ignore
      }
    }
  }

  function speakWithBrowserTTS(text, opts, mySeq) {
    if (!('speechSynthesis' in window)) {
      if (opts.onError) opts.onError('当前浏览器不支持语音合成');
      if (opts.onEnd) opts.onEnd();
      return;
    }

    const settings = window.WaiterStorage ? window.WaiterStorage.getSettings() : {};
    const rate = typeof opts.rate === 'number' ? opts.rate : (settings.rate || 0.95);
    const accent = opts.accent || settings.accent || 'en-US';
    const voice = pickVoice(opts.gender || 'female', accent, opts.ignorePreferred ? '' : settings.voiceName);

    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = voice ? voice.lang : accent;
    if (voice) utter.voice = voice;
    utter.rate = Math.max(0.55, Math.min(1.4, rate));
    utter.pitch = opts.gender === 'male' ? 0.96 : 1.04;
    utter.volume = 1;

    let finished = false;
    const finishOnce = (cb) => {
      if (finished || mySeq !== speakSeq) return;
      finished = true;
      if (safetyTimer) {
        clearTimeout(safetyTimer);
        safetyTimer = null;
      }
      activeUtterance = null;
      if (cb) cb();
    };

    utter.onstart = () => {
      if (mySeq === speakSeq && opts.onStart) opts.onStart();
    };
    utter.onend = () => finishOnce(opts.onEnd);
    utter.onerror = (ev) => {
      if (ev && ev.error === 'interrupted') {
        finishOnce(null);
        return;
      }
      finishOnce(() => {
        if (opts.onError) opts.onError(ev ? ev.error : 'tts_error');
        if (opts.onEnd) opts.onEnd();
      });
    };

    activeUtterance = utter;
    const words = text.trim().split(/\s+/).length;
    const estimatedMs = Math.max(3500, Math.round((words / (2.0 * utter.rate)) * 1000) + 4500);
    safetyTimer = setTimeout(() => finishOnce(opts.onEnd), estimatedMs);

    try {
      window.speechSynthesis.speak(utter);
    } catch (e) {
      finishOnce(opts.onEnd);
    }
  }

  function lookupManifest(text) {
    const manifest = window.WaiterAudioManifest;
    if (!manifest) return null;
    const clean = String(text || '').trim();
    return manifest[clean] || null;
  }

  function speak(text, opts = {}) {
    stopSpeaking();
    const mySeq = speakSeq;
    const cleanText = String(text || '').trim();
    if (!cleanText) {
      if (opts.onEnd) opts.onEnd();
      return { cancel: () => {} };
    }

    const settings = window.WaiterStorage ? window.WaiterStorage.getSettings() : {};
    const rate = typeof opts.rate === 'number' ? opts.rate : (settings.rate || 0.95);
    const useNeural = settings.audioMode !== 'browser';
    const mp3Url = useNeural ? lookupManifest(cleanText) : null;

    if (mp3Player && mp3Url) {
      let finished = false;
      const finishOnce = (cb) => {
        if (finished || mySeq !== speakSeq) return;
        finished = true;
        if (safetyTimer) {
          clearTimeout(safetyTimer);
          safetyTimer = null;
        }
        mp3Player.onended = null;
        mp3Player.onerror = null;
        mp3Player.onplaying = null;
        if (cb) cb();
      };

      mp3Player.src = mp3Url;
      mp3Player.playbackRate = Math.max(0.55, Math.min(1.4, rate));
      if ('preservesPitch' in mp3Player) mp3Player.preservesPitch = true;
      if ('webkitPreservesPitch' in mp3Player) mp3Player.webkitPreservesPitch = true;
      mp3Player.volume = 1;

      mp3Player.onplaying = () => {
        if (mySeq === speakSeq && opts.onStart) opts.onStart();
      };
      mp3Player.onended = () => finishOnce(opts.onEnd);
      mp3Player.onerror = () => {
        if (finished || mySeq !== speakSeq) return;
        finished = true;
        if (safetyTimer) {
          clearTimeout(safetyTimer);
          safetyTimer = null;
        }
        // Fallback smoothly to browser TTS if MP3 unavailable
        speakWithBrowserTTS(cleanText, opts, mySeq);
      };

      const words = cleanText.split(/\s+/).length;
      const estimatedMs = Math.max(5000, Math.round((words / (1.8 * rate)) * 1000) + 6000);
      safetyTimer = setTimeout(() => finishOnce(opts.onEnd), estimatedMs);

      try {
        const playPromise = mp3Player.play();
        if (playPromise && typeof playPromise.then === 'function') {
          playPromise.catch((err) => {
            if (finished || mySeq !== speakSeq) return;
            // Autoplay blocked by browser policy (NotAllowedError)
            if (err && err.name === 'NotAllowedError') {
              finishOnce(() => {
                if (opts.onBlocked) opts.onBlocked();
                if (opts.onEnd) opts.onEnd();
              });
            } else {
              finished = true;
              if (safetyTimer) {
                clearTimeout(safetyTimer);
                safetyTimer = null;
              }
              speakWithBrowserTTS(cleanText, opts, mySeq);
            }
          });
        }
      } catch (e) {
        finished = true;
        speakWithBrowserTTS(cleanText, opts, mySeq);
      }

      return {
        cancel: () => {
          finished = true;
          stopSpeaking();
        }
      };
    }

    // Fallback to browser SpeechSynthesis
    speakWithBrowserTTS(cleanText, opts, mySeq);
    return {
      cancel: () => {
        stopSpeaking();
      }
    };
  }

  // ---- Synthesized Restaurant & POS Sound Effects ----
  function playTone(freq, duration, type = 'sine', gainVal = 0.08, delay = 0) {
    const settings = window.WaiterStorage ? window.WaiterStorage.getSettings() : { sfxEnabled: true };
    if (settings.sfxEnabled === false) return;
    const ctx = ensureAudioCtx();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainVal, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  const sfx = {
    tap() {
      playTone(620, 0.055, 'triangle', 0.06);
    },
    add() {
      playTone(784, 0.06, 'sine', 0.07);
      playTone(1046.5, 0.08, 'sine', 0.06, 0.045);
    },
    remove() {
      playTone(440, 0.06, 'triangle', 0.05);
      playTone(330, 0.08, 'triangle', 0.04, 0.045);
    },
    bell() {
      playTone(1568, 0.45, 'sine', 0.09);
      playTone(3136, 0.25, 'sine', 0.035);
    },
    ringUp() {
      playTone(880, 0.06, 'square', 0.035);
      playTone(1174.66, 0.08, 'sine', 0.07, 0.06);
      playTone(1760, 0.24, 'sine', 0.075, 0.13);
    },
    success() {
      playTone(523.25, 0.14, 'triangle', 0.08, 0);
      playTone(659.25, 0.14, 'triangle', 0.08, 0.09);
      playTone(783.99, 0.18, 'triangle', 0.09, 0.18);
      playTone(1046.5, 0.34, 'sine', 0.08, 0.28);
    },
    partial() {
      playTone(523.25, 0.14, 'sine', 0.07, 0);
      playTone(587.33, 0.22, 'sine', 0.07, 0.12);
    },
    error() {
      playTone(260, 0.12, 'triangle', 0.07, 0);
      playTone(215, 0.18, 'triangle', 0.06, 0.11);
    },
    tick() {
      playTone(920, 0.045, 'sine', 0.045);
    }
  };

  // ---- Web Speech API Microphone Recognition ----
  function getRecognitionCtor() {
    return window.SpeechRecognition || window.webkitSpeechRecognition || null;
  }

  function isRecognitionSupported() {
    return Boolean(getRecognitionCtor());
  }

  function isFileProtocol() {
    return window.location.protocol === 'file:';
  }

  function stopRecognition() {
    if (recognition && isRecognizing) {
      try {
        recognition.stop();
      } catch (e) {
        // ignore
      }
    }
    isRecognizing = false;
  }

  function startRecognition({ onStart, onInterim, onFinal, onError, onEnd }) {
    const Ctor = getRecognitionCtor();
    if (!Ctor) {
      if (onError) onError('当前浏览器不支持网页直录麦克风，请切换到「⌨️ 手机键盘语音」或「👆 点击选答」。');
      return false;
    }

    stopSpeaking();
    stopRecognition();

    const rec = new Ctor();
    const settings = window.WaiterStorage ? window.WaiterStorage.getSettings() : {};
    rec.lang = settings.accent || 'en-US';
    rec.interimResults = true;
    rec.maxAlternatives = 3;
    rec.continuous = false;

    let finalTranscript = '';
    let latestInterim = '';
    let settled = false;

    rec.onstart = () => {
      isRecognizing = true;
      if (onStart) onStart();
    };

    rec.onresult = (event) => {
      let interim = '';
      let finalChunk = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const res = event.results[i];
        const text = res[0] ? res[0].transcript : '';
        if (res.isFinal) {
          finalChunk += text + ' ';
        } else {
          interim += text;
        }
      }
      if (finalChunk.trim()) {
        finalTranscript = (finalTranscript + ' ' + finalChunk).trim();
      }
      latestInterim = interim.trim();
      const combined = (finalTranscript + ' ' + latestInterim).trim();
      if (onInterim) onInterim(combined);
    };

    rec.onerror = (event) => {
      const code = event ? event.error : 'unknown';
      if (code === 'aborted') return;
      let msg = '语音识别出错，请重试或切换到「⌨️ 手机键盘语音 / 👆 点击选答」。';
      if (code === 'not-allowed' || code === 'service-not-allowed') {
        msg = isFileProtocol()
          ? '直接双击 HTML 打开时浏览器会限制麦克风，请双击「启动服务员英语练习.bat」打开！'
          : '麦克风权限被拒绝，请在浏览器地址栏允许麦克风，或改用「⌨️ 手机键盘语音」。';
      } else if (code === 'no-speech') {
        msg = '没有检测到声音，请靠近麦克风大声清晰地再说一次。';
      } else if (code === 'audio-capture') {
        msg = '未检测到可用的麦克风设备，请检查录音设置或改用「👆 点击选答」。';
      } else if (code === 'network') {
        msg = '浏览器在线语音识别服务连接失败，推荐改用「⌨️ 手机键盘语音」直接用手机输入法听写打分！';
      }
      settled = true;
      isRecognizing = false;
      if (onError) onError(msg, code);
    };

    rec.onend = () => {
      isRecognizing = false;
      recognition = null;
      const result = (finalTranscript || latestInterim).trim();
      if (!settled && result && onFinal) {
        settled = true;
        onFinal(result);
      }
      if (onEnd) onEnd(result);
    };

    recognition = rec;
    try {
      rec.start();
      return true;
    } catch (e) {
      isRecognizing = false;
      if (onError) onError('启动麦克风失败，请稍后重试。');
      return false;
    }
  }

  return {
    unlockMobileAudio,
    getEnglishVoices,
    speak,
    stopSpeaking,
    sfx,
    isRecognitionSupported,
    isFileProtocol,
    startRecognition,
    stopRecognition,
    get isRecognizing() {
      return isRecognizing;
    }
  };
})();
