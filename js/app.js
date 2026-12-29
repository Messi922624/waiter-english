/* ============================================================================
   今天你当服务员 · Waiter English Studio — Main Application Controller
   ============================================================================ */
(function () {
  const Data = window.WaiterData;
  const Storage = window.WaiterStorage;
  const Audio = window.WaiterAudio;
  const Scoring = window.WaiterScoring;

  function isTouchMobile() {
    return window.matchMedia('(max-width: 768px)').matches || /android|iphone|ipad|ipod|mobile/i.test(navigator.userAgent || '');
  }

  function isSecureForMic() {
    return (
      window.isSecureContext ||
      window.location.hostname === 'localhost' ||
      window.location.hostname === '127.0.0.1'
    );
  }

  function defaultSpeakingInputMode() {
    if (Audio.isRecognitionSupported() && isSecureForMic() && !Audio.isFileProtocol()) {
      return 'mic';
    }
    return isTouchMobile() ? 'dictation' : 'click';
  }

  // ==================== Global UI State ====================
  const state = {
    view: 'home', // 'home' | 'pos' | 'speaking' | 'story'
    dailyPhraseIndex: new Date().getDate() % Data.CORE_PHRASEBOOK.length,

    pos: {
      venueId: 'cafe',
      orderId: 'cafe-1',
      activeCat: 'drinks',
      ticket: { orderType: '', items: [] },
      selectedLineUid: null,
      showHints: false,
      showTranscript: false,
      isSpeaking: false,
      orderTypeWarn: false,
      result: null,
      uidSeq: 1
    },

    speaking: {
      shiftId: 'shift-cafe',
      turnIndex: 0,
      history: [],
      inputMode: defaultSpeakingInputMode(), // 'mic' | 'dictation' | 'click'
      dictationDraft: '',
      showCustomerSub: true,
      customerSpeaking: false,
      recording: false,
      interimText: '',
      micError: '',
      timerLeft: 8,
      timerTotal: 8,
      timerRunning: false,
      timerHandle: null,
      shuffledChoices: [],
      turnResult: null,
      shiftSummary: null
    },

    story: {
      episodeId: 'ep-welcome',
      stepIndex: 0,
      mood: 60,
      tips: 0,
      showZh: true,
      shuffledOptions: [],
      chosenOption: null,
      customerSpeaking: false,
      history: [],
      summary: null
    },

    modal: {
      open: null, // 'phrasebook' | 'settings' | 'mobile'
      pbTab: 'core', // 'saved' | 'core' | 'flashcard' | 'mistakes'
      pbCategory: '全部',
      flashIndex: 0,
      flashFlipped: false,
      lanInfo: null,
      lanLoading: false,
      selectedLanUrl: ''
    }
  };

  // ==================== Helpers ====================
  function escHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function shuffleArray(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function showToast(msg) {
    const container = document.getElementById('toast-container');
    if (!container) return;
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    container.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(8px)';
      el.style.transition = 'opacity 0.2s ease, transform 0.2s ease';
      setTimeout(() => el.remove(), 220);
    }, 2400);
  }

  function starsText(stars, total = 3) {
    return '★'.repeat(stars) + '☆'.repeat(Math.max(0, total - stars));
  }

  function diffLabel(diff) {
    if (diff === 1) return { text: '入门', cls: 'badge-green' };
    if (diff === 2) return { text: '进阶', cls: 'badge-amber' };
    return { text: '实战挑战', cls: 'badge-red' };
  }

  function highlightClues(transcript, clues) {
    let html = escHtml(transcript);
    const sorted = (clues || []).slice().sort((a, b) => b.length - a.length);
    sorted.forEach((clue) => {
      const escaped = escHtml(clue).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(`(${escaped})`, 'gi');
      html = html.replace(regex, '<mark>$1</mark>');
    });
    return html;
  }

  function clearSpeakingTimer() {
    if (state.speaking.timerHandle) {
      clearInterval(state.speaking.timerHandle);
      state.speaking.timerHandle = null;
    }
    state.speaking.timerRunning = false;
  }

  let pendingAutoSpeakTimer = null;

  function scheduleAutoSpeak(fn, delayMs = 180) {
    if (pendingAutoSpeakTimer) {
      clearTimeout(pendingAutoSpeakTimer);
      pendingAutoSpeakTimer = null;
    }
    pendingAutoSpeakTimer = setTimeout(() => {
      pendingAutoSpeakTimer = null;
      fn();
    }, delayMs);
  }

  function stopAllMedia() {
    if (pendingAutoSpeakTimer) {
      clearTimeout(pendingAutoSpeakTimer);
      pendingAutoSpeakTimer = null;
    }
    Audio.stopSpeaking();
    Audio.stopRecognition();
    clearSpeakingTimer();
    state.pos.isSpeaking = false;
    state.speaking.customerSpeaking = false;
    state.speaking.recording = false;
    state.story.customerSpeaking = false;
  }

  function updateHud() {
    const st = Storage.getState();
    const rank = Storage.getRank();
    const iconEl = document.getElementById('hud-rank-icon');
    const titleEl = document.getElementById('hud-rank-title');
    const xpEl = document.getElementById('hud-xp');
    const tipsEl = document.getElementById('hud-tips');
    if (iconEl) iconEl.textContent = rank.current.icon;
    if (titleEl) titleEl.textContent = rank.current.title;
    if (xpEl) xpEl.textContent = `${st.xp} XP`;
    if (tipsEl) tipsEl.textContent = `$${Number(st.tips || 0).toFixed(2)}`;

    document.querySelectorAll('.nav-pill, .mobile-nav-item[data-view]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.view === state.view);
    });
  }

  // ==================== Navigation ====================
  function navigate(view, opts = {}) {
    stopAllMedia();
    state.view = view;
    if (view === 'pos') {
      if (opts.venueId) state.pos.venueId = opts.venueId;
      if (opts.orderId) {
        loadPosOrder(opts.orderId, false);
      } else {
        const venueOrders = Data.POS_ORDERS.filter((o) => o.venue === state.pos.venueId);
        if (!venueOrders.some((o) => o.id === state.pos.orderId)) {
          loadPosOrder(venueOrders[0].id, false);
        }
      }
    } else if (view === 'speaking') {
      if (opts.shiftId) {
        loadSpeakingShift(opts.shiftId, false);
      } else if (state.speaking.shuffledChoices.length === 0) {
        prepareSpeakingTurn(false);
      }
    } else if (view === 'story') {
      if (opts.episodeId) {
        loadStoryEpisode(opts.episodeId, false);
      } else if (state.story.shuffledOptions.length === 0) {
        prepareStoryStep(false);
      }
    }
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function launchRandomShift() {
    const pick = Math.floor(Math.random() * 3);
    Audio.sfx.bell();
    if (pick === 0) {
      const ord = Data.POS_ORDERS[Math.floor(Math.random() * Data.POS_ORDERS.length)];
      state.pos.venueId = ord.venue;
      navigate('pos', { venueId: ord.venue, orderId: ord.id });
      playCurrentPosAudio(false);
    } else if (pick === 1) {
      const sh = Data.SPEAKING_SHIFTS[Math.floor(Math.random() * Data.SPEAKING_SHIFTS.length)];
      navigate('speaking', { shiftId: sh.id });
      playSpeakingCustomerAudio(false);
    } else {
      const ep = Data.STORY_EPISODES[Math.floor(Math.random() * Data.STORY_EPISODES.length)];
      navigate('story', { episodeId: ep.id });
      playStoryCustomerAudio(false);
    }
  }

  // ==================== VIEW 1: HOME DASHBOARD ====================
  function renderHome() {
    const st = Storage.getState();
    const rank = Storage.getRank();
    const posDone = Object.keys(st.posCompleted).length;
    const posTotal = Data.POS_ORDERS.length;
    const spkDone = Object.keys(st.speakingCompleted).length;
    const spkTotal = Data.SPEAKING_SHIFTS.length;
    const storyDone = Object.keys(st.storyCompleted).length;
    const storyTotal = Data.STORY_EPISODES.length;

    const dailyPhrase = Data.CORE_PHRASEBOOK[state.dailyPhraseIndex];
    const isSaved = Storage.isPhraseSaved(dailyPhrase.en);

    return `
      <section class="hero-banner">
        <div>
          <span class="hero-eyebrow">🔔 今日值班开启 · Shift Open</span>
          <h1>今天你当服务员！</h1>
          <p>
            沉浸式模拟国外精品咖啡馆、美式汉堡屋与西餐厅打工现场：听老外点单按 POS 机下单、倒计时实战开口对戏、高情商处理客诉与买单小费。
          </p>
          <div class="hero-actions">
            <button class="btn btn-primary btn-lg" id="btn-random-shift">⚡ 随机接客（立刻开工）</button>
            <button class="btn btn-outline btn-lg" style="background:rgba(255,255,255,0.12);color:#fff;border-color:rgba(255,255,255,0.28);" id="btn-home-pb">
              📖 随身句库 (${st.savedPhrases.length} 收藏)
            </button>
          </div>
        </div>

        <div class="hero-stats-box">
          <div class="rank-progress-row">
            <strong>${rank.current.icon} ${rank.current.title} <small style="opacity:0.75;">${rank.current.enTitle}</small></strong>
            <span>${rank.next ? `距下一级还差 ${rank.next.minXp - st.xp} XP` : '已达最高职级！'}</span>
          </div>
          <div class="progress-track">
            <div class="progress-fill" style="width:${rank.progressPct}%"></div>
          </div>
          <div class="mini-stats-grid">
            <div class="mini-stat">
              <strong>🔥 ${st.streak.count || 0} 天</strong>
              <span>连续打卡</span>
            </div>
            <div class="mini-stat">
              <strong>$${Number(st.tips || 0).toFixed(2)}</strong>
              <span>累计小费</span>
            </div>
            <div class="mini-stat">
              <strong>${posDone + spkDone + storyDone}/${posTotal + spkTotal + storyTotal}</strong>
              <span>通关进度</span>
            </div>
          </div>
        </div>
      </section>

      <div class="section-heading">
        <h2>选择今天的岗位训练</h2>
        <span>三大核心模块自由切换，进度自动保存</span>
      </div>

      <section class="modes-grid">
        <article class="mode-card pos" data-launch="pos">
          <div>
            <div class="mode-card-top">
              <div class="mode-icon-box">🧾</div>
              <span class="badge badge-accent">已完成 ${posDone}/${posTotal} 单</span>
            </div>
            <span class="mode-en">Mode 1 · POS Listening Simulator</span>
            <h3>听力点单 / POS 收银模拟</h3>
            <p>听外国顾客真实点单，包含杯型、冰热、加减料、牛排熟度、口语改口陷阱与堂食/打包。</p>
            <ul class="mode-feature-list">
              <li>3 大门店：咖啡馆 / 汉堡屋 / 西餐厅</li>
              <li>仿真触屏 POS + 实时热敏小票核对</li>
              <li>支持 0.75x 慢速、关键词提示与纯英文硬核模式</li>
            </ul>
          </div>
          <div class="mode-card-footer">
            <span class="badge badge-neutral">16 位特色顾客</span>
            <span class="btn btn-primary btn-sm">进入收银台 →</span>
          </div>
        </article>

        <article class="mode-card speaking" data-launch="speaking">
          <div>
            <div class="mode-card-top">
              <div class="mode-icon-box">🎙️</div>
              <span class="badge badge-green">已通关 ${spkDone}/${spkTotal} 班次</span>
            </div>
            <span class="mode-en">Mode 2 · Speaking Role-Play</span>
            <h3>口语对戏 / 跟读闯关</h3>
            <p>顾客语音说完立刻倒计时轮到你开口！支持麦克风实时识别打分与逐词对错反馈。</p>
            <ul class="mode-feature-list">
              <li>三档提示：盲说中文意图 / 关键词骨架 / 跟读模式</li>
              <li>麦克风开口识别 + 无麦点击选答双模式</li>
              <li>5 大高频班次，连贯多轮实战对话</li>
            </ul>
          </div>
          <div class="mode-card-footer">
            <span class="badge badge-neutral">17 轮实战对戏</span>
            <span class="btn btn-green btn-sm">开始开口对戏 →</span>
          </div>
        </article>

        <article class="mode-card story" data-launch="story">
          <div>
            <div class="mode-card-top">
              <div class="mode-icon-box">🎭</div>
              <span class="badge badge-amber">已通关 ${storyDone}/${storyTotal} 幕</span>
            </div>
            <span class="mode-en">Mode 3 · Interactive Scenarios</span>
            <h3>剧情互动选择</h3>
            <p>从迎宾等位、素食过敏咨询、客诉救火到 AA 分账小费，选出最地道得体的服务英文。</p>
            <ul class="mode-feature-list">
              <li>实时顾客满意度与情绪表情反馈</li>
              <li>对比拆解“地道表达 vs 中式直译雷区”</li>
              <li>每题附带高频金句朗读与一键收藏</li>
            </ul>
          </div>
          <div class="mode-card-footer">
            <span class="badge badge-neutral">4 幕沉浸剧情</span>
            <span class="btn btn-dark btn-sm">进入餐厅剧情 →</span>
          </div>
        </article>
      </section>

      <section class="daily-phrase-bar">
        <div class="daily-phrase-content">
          <span class="badge badge-amber">✨ 今日值班金句 · ${escHtml(dailyPhrase.category)}</span>
          <strong>${escHtml(dailyPhrase.en)}</strong>
          <span>${escHtml(dailyPhrase.zh)}</span>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button class="btn btn-outline btn-sm" id="btn-daily-speak">🔊 听发音</button>
          <button class="btn btn-outline btn-sm" id="btn-daily-save">${isSaved ? '⭐ 已收藏' : '☆ 收藏'}</button>
          <button class="btn btn-soft btn-sm" id="btn-daily-next">🔀 换一句</button>
        </div>
      </section>
    `;
  }

  // ==================== VIEW 2: MODE 1 POS SIMULATOR ====================
  function getCurrentVenue() {
    return Data.POS_VENUES[state.pos.venueId] || Data.POS_VENUES.cafe;
  }

  function getCurrentPosOrder() {
    return Data.POS_ORDERS.find((o) => o.id === state.pos.orderId) || Data.POS_ORDERS[0];
  }

  function loadPosOrder(orderId, autoSpeak = false) {
    stopAllMedia();
    const order = Data.POS_ORDERS.find((o) => o.id === orderId) || Data.POS_ORDERS[0];
    state.pos.venueId = order.venue;
    state.pos.orderId = order.id;
    const venue = Data.POS_VENUES[order.venue];
    state.pos.activeCat = venue.categories[0].id;
    state.pos.ticket = { orderType: '', items: [] };
    state.pos.selectedLineUid = null;
    state.pos.showHints = false;
    state.pos.showTranscript = false;
    state.pos.orderTypeWarn = false;
    state.pos.result = null;
    if (autoSpeak && state.view === 'pos') {
      playCurrentPosAudio(false);
    }
  }

  function playCurrentPosAudio(slow = false) {
    const order = getCurrentPosOrder();
    const settings = Storage.getSettings();
    const rate = slow ? 0.72 : (settings.rate || 0.95);
    state.pos.isSpeaking = true;
    render();
    Audio.speak(order.transcript, {
      gender: order.customer.gender,
      rate,
      onEnd: () => {
        state.pos.isSpeaking = false;
        render();
      }
    });
  }

  function addPosMenuItem(itemId) {
    Audio.sfx.add();
    const uid = state.pos.uidSeq++;
    state.pos.ticket.items.push({ uid, itemId, qty: 1, mods: [] });
    state.pos.selectedLineUid = uid;
    state.pos.result = null;
    render();
  }

  function togglePosModifier(groupId, modId) {
    const line = state.pos.ticket.items.find((it) => it.uid === state.pos.selectedLineUid);
    if (!line) {
      showToast('请先在上方点击一道菜品，再勾选它的定制要求！');
      return;
    }
    const venue = getCurrentVenue();
    const group = venue.modifierGroups.find((g) => g.id === groupId);
    if (!group) return;

    Audio.sfx.tap();
    const has = line.mods.includes(modId);
    if (has) {
      line.mods = line.mods.filter((m) => m !== modId);
    } else {
      if (group.exclusive) {
        const optionIds = group.options.map((o) => o.id);
        line.mods = line.mods.filter((m) => !optionIds.includes(m));
      }
      line.mods.push(modId);
    }
    render();
  }

  function normalizeTicketForGrading(ticket) {
    // Merge identical itemId + sorted mods so clicking an item twice equals qty 2!
    const merged = [];
    ticket.items.forEach((it) => {
      const sortedMods = Array.from(new Set(it.mods)).sort();
      const key = `${it.itemId}::${sortedMods.join('|')}`;
      const found = merged.find((m) => m._key === key);
      if (found) {
        found.qty += it.qty;
      } else {
        merged.push({ _key: key, itemId: it.itemId, qty: it.qty, mods: sortedMods });
      }
    });
    return { orderType: ticket.orderType, items: merged };
  }

  function submitPosTicket() {
    if (state.pos.ticket.items.length === 0) {
      Audio.sfx.error();
      showToast('小票还是空的，先听听顾客点单并点击菜单吧！');
      return;
    }
    if (!state.pos.ticket.orderType) {
      Audio.sfx.error();
      state.pos.orderTypeWarn = true;
      showToast('别忘了在小票顶部勾选【堂食 For Here】或【打包 To Go】！');
      render();
      return;
    }
    state.pos.orderTypeWarn = false;
    Audio.sfx.ringUp();

    const venue = getCurrentVenue();
    const order = getCurrentPosOrder();
    const normalized = normalizeTicketForGrading(state.pos.ticket);
    const grade = Scoring.gradePosOrder(venue, order.expected, normalized);
    const earnedTip = Number(((order.tipBonus || 4) * (grade.score / 100)).toFixed(2));
    const reward = Storage.recordPosResult(order.id, grade.score, grade.stars, earnedTip);

    if (grade.perfect) {
      setTimeout(() => Audio.sfx.success(), 180);
    } else if (grade.score >= 60) {
      setTimeout(() => Audio.sfx.partial(), 180);
    } else {
      setTimeout(() => Audio.sfx.error(), 180);
    }

    if (!grade.perfect) {
      Storage.addMistake({
        id: `pos-${order.id}`,
        type: 'pos',
        refId: order.id,
        venueId: order.venue,
        title: `POS 点单 · ${venue.enName} (${order.customer.name})`,
        prompt: order.transcript,
        answer: order.zhTranslation,
        note: `上次得分 ${grade.score} 分，注意关键词：${order.clues.slice(0, 5).join(' / ')}`
      });
    } else {
      Storage.removeMistake(`pos-${order.id}`);
    }

    state.pos.result = { ...grade, earnedTip, xpGain: reward.xpGain };
    render();
    setTimeout(() => {
      const resEl = document.getElementById('pos-result-panel');
      if (resEl) resEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 60);
  }

  function renderPos() {
    const venue = getCurrentVenue();
    const order = getCurrentPosOrder();
    const venueOrders = Data.POS_ORDERS.filter((o) => o.venue === venue.id);
    const st = Storage.getState();
    const showZh = Storage.getSettings().showPosZh !== false;

    const menuMap = {};
    venue.menu.forEach((m) => (menuMap[m.id] = m));
    const modMap = {};
    venue.modifierGroups.forEach((g) => g.options.forEach((o) => (modMap[o.id] = o)));

    const selectedLine = state.pos.ticket.items.find((it) => it.uid === state.pos.selectedLineUid) || null;
    const selectedMenu = selectedLine ? menuMap[selectedLine.itemId] : null;
    const activeModGroups = selectedMenu
      ? venue.modifierGroups.filter((g) => (selectedMenu.modGroups || []).includes(g.id))
      : [];

    const totalPrice = state.pos.ticket.items.reduce((sum, it) => {
      const m = menuMap[it.itemId];
      return sum + (m ? m.price * it.qty : 0);
    }, 0);

    const diff = diffLabel(order.difficulty);
    const currentIdx = venueOrders.findIndex((o) => o.id === order.id);
    const nextOrder = venueOrders[currentIdx + 1] || null;

    return `
      <div class="toolbar-strip">
        <div class="segmented-tabs">
          ${Object.values(Data.POS_VENUES)
            .map(
              (v) => `
              <button class="venue-tab ${v.id === venue.id ? 'active' : ''}" data-pos-venue="${v.id}">
                <span>${v.icon}</span>
                <span>${escHtml(v.name)}</span>
              </button>
            `
            )
            .join('')}
        </div>
        <span class="badge badge-neutral">${escHtml(venue.description)}</span>
      </div>

      <div class="order-selector-strip">
        ${venueOrders
          .map((o, idx) => {
            const rec = st.posCompleted[o.id];
            const d = diffLabel(o.difficulty);
            return `
              <button class="level-pill ${o.id === order.id ? 'active' : ''} ${rec ? 'done' : ''}" data-pos-order="${o.id}">
                <span>#${idx + 1} ${escHtml(o.customer.name)}</span>
                <span class="badge ${d.cls}" style="font-size:10.5px;padding:1px 6px;">${d.text}</span>
                ${rec ? `<span style="color:var(--gold);">${starsText(rec.stars)}</span>` : ''}
              </button>
            `;
          })
          .join('')}
      </div>

      <!-- Customer Counter -->
      <section class="customer-counter">
        <div class="customer-counter-main">
          <div class="customer-profile">
            <div class="avatar-circle ${state.pos.isSpeaking ? 'speaking' : ''}">
              ${order.customer.avatar}
            </div>
            <div class="customer-meta">
              <h3>
                ${escHtml(order.customer.name)}
                <span class="badge badge-neutral">${escHtml(order.customer.role)}</span>
                <span class="badge ${diff.cls}">${escHtml(order.customer.mood)}</span>
                <span class="waveform ${state.pos.isSpeaking ? 'active' : ''}" aria-hidden="true">
                  <span></span><span></span><span></span><span></span><span></span>
                </span>
              </h3>
              <p>
                ${state.pos.isSpeaking ? '正在向你英文点单中，请仔细听清每项要求……' : '点击右侧「播放点单」听顾客点餐，再在下方 POS 机录入小票。'}
              </p>
            </div>
          </div>

          <div class="audio-controls">
            <button class="btn btn-primary" id="btn-pos-play">
              ${state.pos.isSpeaking ? '🔊 正在播放...' : '🔊 播放点单'}
            </button>
            <button class="btn btn-outline btn-sm" id="btn-pos-slow">🐢 0.75x 慢速</button>
            <button class="btn btn-outline btn-sm" id="btn-pos-hint">
              💡 ${state.pos.showHints ? '隐藏关键词' : '关键词提示'}
            </button>
            <button class="btn btn-outline btn-sm" id="btn-pos-peek">
              👁️ ${state.pos.showTranscript ? '隐藏原文' : '偷看原文'}
            </button>
          </div>
        </div>

        ${
          state.pos.showHints
            ? `
            <div class="assist-drawer">
              <strong>💡 听力捕捉线索（按顺序听关键词）：</strong>
              <div class="clue-chips">
                ${order.clues.map((c) => `<span class="clue-chip">${escHtml(c)}</span>`).join('')}
              </div>
            </div>
          `
            : ''
        }

        ${
          state.pos.showTranscript
            ? `
            <div class="assist-drawer">
              <p class="transcript-en" style="margin-bottom:4px;">${highlightClues(order.transcript, order.clues)}</p>
              <p class="transcript-zh">${escHtml(order.zhTranslation)}</p>
            </div>
          `
            : ''
        }

        <div class="pos-tip-strip">
          ℹ️ <span>点单规则：先点击菜品加入小票，再在下方「定制要求」中勾选<strong>顾客明确提到</strong>的规格与忌口（未提及项无需勾选），最后选择【堂食 / 打包】核对下单。</span>
        </div>
      </section>

      <!-- POS + Thermal Receipt 2-Column Workspace -->
      <section class="pos-workspace pos-page-pad">
        <div class="pos-terminal">
          <div class="pos-terminal-header">
            <div class="pos-cat-tabs">
              ${venue.categories
                .map(
                  (c) => `
                  <button class="pos-cat-tab ${c.id === state.pos.activeCat ? 'active' : ''}" data-pos-cat="${c.id}">
                    ${escHtml(c.label)} <small style="opacity:0.75;">${escHtml(c.enLabel)}</small>
                  </button>
                `
                )
                .join('')}
            </div>
            <button class="pos-lang-toggle" id="btn-pos-toggle-zh">
              ${showZh ? '🔤 切纯英文硬核模式' : '🈶 显示中文辅助'}
            </button>
          </div>

          <div class="pos-menu-grid">
            ${venue.menu
              .filter((m) => m.category === state.pos.activeCat)
              .map(
                (m) => `
                <button class="pos-item-tile" data-pos-add="${m.id}">
                  <div class="tile-top">
                    <span class="tile-icon">${m.icon}</span>
                    <span class="tile-price">$${m.price.toFixed(2)}</span>
                  </div>
                  <span class="tile-en">${escHtml(m.name)}</span>
                  ${showZh ? `<span class="tile-zh">${escHtml(m.zh)}</span>` : ''}
                </button>
              `
              )
              .join('')}
          </div>

          <div class="modifier-dock">
            <div class="modifier-dock-head">
              <h4>
                ${
                  selectedMenu
                    ? `🎛️ 正在定制：${selectedMenu.icon} <span>${escHtml(selectedMenu.name)}</span> ${showZh ? `<small style="color:var(--ink-muted);">(${escHtml(selectedMenu.zh)})</small>` : ''}`
                    : '🎛️ 菜品定制区（点击上方菜品或右侧小票行以添加规格/加减料）'
                }
              </h4>
              ${selectedLine && selectedLine.mods.length > 0 ? `<button class="btn btn-outline btn-sm" id="btn-clear-line-mods">清空此菜定制</button>` : ''}
            </div>

            ${
              selectedMenu
                ? activeModGroups.length > 0
                  ? activeModGroups
                      .map(
                        (g) => `
                        <div class="mod-group">
                          <div class="mod-group-label">
                            <span>${escHtml(g.label)}</span>
                            <span class="badge badge-neutral" style="font-size:10.5px;">${g.exclusive ? '单选' : '可多选'}</span>
                          </div>
                          <div class="mod-pills">
                            ${g.options
                              .map((opt) => {
                                const active = selectedLine.mods.includes(opt.id);
                                return `
                                  <button class="mod-pill ${active ? 'active' : ''}" data-mod-group="${g.id}" data-mod-id="${opt.id}">
                                    <span>${escHtml(opt.en)}</span>
                                    ${showZh ? `<small>${escHtml(opt.zh)}</small>` : ''}
                                  </button>
                                `;
                              })
                              .join('')}
                          </div>
                        </div>
                      `
                      )
                      .join('')
                  : `<p style="margin:0;font-size:13px;color:var(--ink-muted);">这道饮品/菜品无需额外定制要求，直接核对即可。</p>`
                : `<p style="margin:0;font-size:13px;color:var(--ink-muted);">提示：点一下菜单卡片，它会自动加入右侧小票并在此处展开对应的杯型、温度、熟度或加减料选项。</p>`
            }
          </div>
        </div>

        <!-- Live Thermal Paper Receipt -->
        <aside class="receipt-card" id="pos-receipt-card">
          <div class="receipt-header">
            <div>
              <strong>ORDER #${String(currentIdx + 1).padStart(3, '0')}</strong>
              <small style="display:block;">${escHtml(venue.enName)}</small>
            </div>
            <span class="badge badge-amber">小费奖池 $${order.tipBonus.toFixed(2)}</span>
          </div>

          <div class="order-type-bar ${state.pos.orderTypeWarn ? 'missing-warn' : ''}">
            <button class="order-type-btn ${state.pos.ticket.orderType === 'dinein' ? 'active' : ''}" data-order-type="dinein">
              🍽️ 堂食 For Here
            </button>
            <button class="order-type-btn ${state.pos.ticket.orderType === 'togo' ? 'active' : ''}" data-order-type="togo">
              🛍️ 打包 To Go
            </button>
          </div>

          <div class="receipt-lines">
            ${
              state.pos.ticket.items.length === 0
                ? `<div class="receipt-empty">🧾 暂无点单内容<br/>请先点击「播放点单」并从左侧菜单录入</div>`
                : state.pos.ticket.items
                    .map((line) => {
                      const m = menuMap[line.itemId];
                      if (!m) return '';
                      const isSel = line.uid === state.pos.selectedLineUid;
                      return `
                        <div class="receipt-line ${isSel ? 'selected' : ''}" data-select-line="${line.uid}">
                          <div class="receipt-line-top">
                            <span class="receipt-line-title">
                              <span>${m.icon}</span>
                              <span>${escHtml(m.name)}</span>
                              ${showZh ? `<small style="font-weight:500;color:var(--ink-muted);">${escHtml(m.zh)}</small>` : ''}
                            </span>
                            <div class="receipt-line-controls">
                              <button class="qty-btn" data-qty-delta="-1" data-line-uid="${line.uid}" title="减少数量">−</button>
                              <span class="qty-num">${line.qty}</span>
                              <button class="qty-btn" data-qty-delta="1" data-line-uid="${line.uid}" title="增加数量">+</button>
                              <button class="del-line-btn" data-del-line="${line.uid}" title="移除">✕</button>
                            </div>
                          </div>
                          ${
                            line.mods.length > 0
                              ? `
                              <div class="receipt-line-mods">
                                ${line.mods
                                  .map((mid) => {
                                    const mo = modMap[mid];
                                    return `<span class="receipt-mod-tag">+ ${escHtml(mo ? mo.en : mid)}${showZh && mo ? ' ' + escHtml(mo.zh) : ''}</span>`;
                                  })
                                  .join('')}
                              </div>
                            `
                              : `<div style="margin-top:4px;font-size:11.5px;color:var(--ink-muted);">默认规格（点击此行可添加定制要求）</div>`
                          }
                        </div>
                      `;
                    })
                    .join('')
            }
          </div>

          <div class="receipt-footer">
            <div class="receipt-total-row">
              <span>EST. TOTAL</span>
              <span>$${totalPrice.toFixed(2)}</span>
            </div>
            <div class="receipt-actions">
              <button class="btn btn-outline btn-sm" id="btn-pos-clear">清空</button>
              <button class="btn btn-primary" id="btn-pos-submit">🧾 确认下单并核对</button>
            </div>
          </div>
        </aside>
      </section>

      ${state.pos.result ? renderPosResult(order, state.pos.result, nextOrder) : ''}

      <!-- Mobile Sticky POS Summary Bar -->
      <div class="mobile-pos-bar">
        <div class="mobile-pos-bar-info">
          <strong>🧾 已录 ${state.pos.ticket.items.reduce((s, x) => s + x.qty, 0)} 件 · $${totalPrice.toFixed(2)}</strong>
          <span>${state.pos.ticket.orderType === 'dinein' ? '🍽️ 堂食' : state.pos.ticket.orderType === 'togo' ? '🛍️ 打包' : '⚠️ 尚未选堂食/打包'}</span>
        </div>
        <div style="display:flex;gap:6px;">
          <button class="btn btn-outline btn-sm" style="background:rgba(255,255,255,0.14);color:#fff;border-color:rgba(255,255,255,0.28);" id="btn-mobile-jump-receipt">查看小票</button>
          <button class="btn btn-primary btn-sm" id="btn-mobile-quick-submit">确认下单</button>
        </div>
      </div>
    `;
  }

  function renderPosResult(order, res, nextOrder) {
    const orbCls = res.score >= 85 ? 'great' : res.score >= 60 ? 'mid' : 'low';
    const headline = res.perfect
      ? '🎉 完美接单！外国顾客直接竖大拇指！'
      : res.score >= 75
      ? '👏 很接近满分了！核对一下下面标出的小细节吧'
      : '💡 漏掉了一些关键点单信息，对照原文再听一遍！';

    const orderTypeLabel = (t) => (t === 'dinein' ? '🍽️ 堂食 For Here' : t === 'togo' ? '🛍️ 打包 To Go' : '未选择');

    return `
      <section class="result-card" id="pos-result-panel">
        <div class="result-banner">
          <div style="display:flex;align-items:center;gap:14px;">
            <div class="score-orb ${orbCls}">
              <strong>${res.score}</strong>
              <small>${starsText(res.stars)}</small>
            </div>
            <div>
              <h3 style="margin:0 0 4px;font-size:19px;">${headline}</h3>
              <div style="display:flex;gap:8px;flex-wrap:wrap;">
                <span class="badge badge-amber">💵 获得小费 +$${res.earnedTip.toFixed(2)}</span>
                <span class="badge badge-green">⭐ 经验 +${res.xpGain} XP</span>
                <span class="badge ${res.orderTypeOk ? 'badge-green' : 'badge-red'}">
                  就餐方式：${res.orderTypeOk ? '✓ ' + orderTypeLabel(res.expectedOrderType) : `✗ 选了${orderTypeLabel(res.actualOrderType)}，顾客要的是 ${orderTypeLabel(res.expectedOrderType)}`}
                </span>
              </div>
            </div>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button class="btn btn-outline" id="btn-pos-retry">🔄 重练这单</button>
            ${nextOrder ? `<button class="btn btn-primary" id="btn-pos-next" data-next-order="${nextOrder.id}">➡️ 下一位顾客</button>` : `<button class="btn btn-green" id="btn-pos-switch-venue">🎉 本店已练完，换一家店</button>`}
          </div>
        </div>

        <h4 style="margin:0 0 10px;">🧾 小票逐项核对</h4>
        <div class="diff-list">
          ${res.lineResults
            .map((line) => {
              const statusBadge =
                line.status === 'perfect'
                  ? '<span class="badge badge-green">✓ 完全正确</span>'
                  : line.status === 'partial'
                  ? '<span class="badge badge-amber">⚠ 部分偏差</span>'
                  : '<span class="badge badge-red">✕ 漏点菜品</span>';

              return `
                <div class="diff-row ${line.status}">
                  <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
                    <strong>${line.icon} ${escHtml(line.itemName)} (${escHtml(line.itemZh)}) × ${line.expectedQty}</strong>
                    ${statusBadge}
                  </div>
                  ${
                    line.status === 'partial' && !line.qtyOk
                      ? `<div style="margin-top:6px;font-size:13px;color:var(--red);">数量不对：你点了 ×${line.actualQty}，顾客要的是 ×${line.expectedQty}</div>`
                      : ''
                  }
                  <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:8px;">
                    ${line.matchedMods.map((m) => `<span class="badge badge-green">✓ ${escHtml(m.en)} (${escHtml(m.zh)})</span>`).join('')}
                    ${line.missingMods.map((m) => `<span class="badge badge-red">漏选：${escHtml(m.en)} (${escHtml(m.zh)})</span>`).join('')}
                    ${line.extraMods.map((m) => `<span class="badge badge-amber">多选：${escHtml(m.en)} (${escHtml(m.zh)})</span>`).join('')}
                  </div>
                </div>
              `;
            })
            .join('')}

          ${res.extraItems
            .map(
              (ex) => `
              <div class="diff-row extra">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
                  <strong>${ex.icon} ${escHtml(ex.itemName)} (${escHtml(ex.itemZh)}) × ${ex.qty}</strong>
                  <span class="badge badge-red">✕ 多点了（顾客没要或中途改口取消）</span>
                </div>
              </div>
            `
            )
            .join('')}
        </div>

        <h4 style="margin:0 0 8px;">🎧 原文精听与地道表达</h4>
        <div class="transcript-box">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:8px;flex-wrap:wrap;">
            <span class="badge badge-amber">高亮处为关键点单信号</span>
            <button class="btn btn-outline btn-sm" id="btn-pos-replay-result">🔊 对照原文再听一遍</button>
          </div>
          <p class="transcript-en">${highlightClues(order.transcript, order.clues)}</p>
          <p class="transcript-zh">${escHtml(order.zhTranslation)}</p>
        </div>

        <div class="phrase-chips-list">
          ${(order.keyPhrases || [])
            .map((p) => {
              const saved = Storage.isPhraseSaved(p.en);
              return `
                <div class="phrase-inline-row">
                  <div>
                    <strong>${escHtml(p.en)}</strong>
                    <span style="color:var(--ink-soft);margin-left:8px;font-size:13.5px;">${escHtml(p.zh)}</span>
                  </div>
                  <div style="display:flex;gap:6px;">
                    <button class="btn btn-outline btn-sm" data-speak-text="${escHtml(p.en)}">🔊</button>
                    <button class="btn btn-outline btn-sm" data-save-en="${escHtml(p.en)}" data-save-zh="${escHtml(p.zh)}" data-save-cat="点单听力">
                      ${saved ? '⭐ 已收藏' : '☆ 收藏'}
                    </button>
                  </div>
                </div>
              `;
            })
            .join('')}
        </div>
      </section>
    `;
  }

  // ==================== VIEW 3: MODE 2 SPEAKING ROLE-PLAY ====================
  function getCurrentShift() {
    return Data.SPEAKING_SHIFTS.find((s) => s.id === state.speaking.shiftId) || Data.SPEAKING_SHIFTS[0];
  }

  function getCurrentTurn() {
    const shift = getCurrentShift();
    return shift.turns[state.speaking.turnIndex] || shift.turns[0];
  }

  function loadSpeakingShift(shiftId, autoSpeak = false) {
    stopAllMedia();
    state.speaking.shiftId = shiftId;
    state.speaking.turnIndex = 0;
    state.speaking.history = [];
    state.speaking.turnResult = null;
    state.speaking.shiftSummary = null;
    prepareSpeakingTurn(autoSpeak);
  }

  function prepareSpeakingTurn(autoSpeak = false) {
    clearSpeakingTimer();
    Audio.stopRecognition();
    const turn = getCurrentTurn();
    const settings = Storage.getSettings();
    state.speaking.recording = false;
    state.speaking.interimText = '';
    state.speaking.dictationDraft = '';
    state.speaking.micError = '';
    state.speaking.turnResult = null;
    state.speaking.timerTotal = settings.countdownSec != null ? settings.countdownSec : 8;
    state.speaking.timerLeft = state.speaking.timerTotal;
    state.speaking.shuffledChoices = shuffleArray(turn.choices || []);
    if (autoSpeak && state.view === 'speaking') {
      playSpeakingCustomerAudio(false);
    }
  }

  function startSpeakingCountdown() {
    clearSpeakingTimer();
    const sec = Storage.getSettings().countdownSec;
    if (!sec || sec <= 0 || state.speaking.turnResult || state.speaking.shiftSummary) return;

    state.speaking.timerTotal = sec;
    state.speaking.timerLeft = sec;
    state.speaking.timerRunning = true;
    render();

    state.speaking.timerHandle = setInterval(() => {
      if (state.view !== 'speaking' || state.speaking.turnResult || state.speaking.shiftSummary) {
        clearSpeakingTimer();
        return;
      }
      state.speaking.timerLeft -= 1;
      if (state.speaking.timerLeft > 0 && state.speaking.timerLeft <= 3) {
        Audio.sfx.tick();
      }
      if (state.speaking.timerLeft <= 0) {
        clearSpeakingTimer();
        if (state.speaking.recording) {
          Audio.stopRecognition();
        } else {
          showToast('⏰ 倒计时结束！别紧张，点麦克风或下方按钮随时可以作答');
        }
      }
      render();
    }, 1000);
  }

  function playSpeakingCustomerAudio(slow = false) {
    const shift = getCurrentShift();
    const turn = getCurrentTurn();
    const settings = Storage.getSettings();
    clearSpeakingTimer();
    state.speaking.customerSpeaking = true;
    render();

    Audio.speak(turn.customerEn, {
      gender: shift.customer.gender,
      rate: slow ? 0.72 : (settings.rate || 0.95),
      onEnd: () => {
        state.speaking.customerSpeaking = false;
        if (state.view !== 'speaking') return;
        render();
        if (!state.speaking.turnResult && !state.speaking.shiftSummary) {
          startSpeakingCountdown();
        }
      }
    });
  }

  function toggleMicRecording() {
    if (state.speaking.recording) {
      Audio.stopRecognition();
      return;
    }
    state.speaking.micError = '';
    state.speaking.interimText = '';
    const ok = Audio.startRecognition({
      onStart: () => {
        state.speaking.recording = true;
        render();
      },
      onInterim: (text) => {
        state.speaking.interimText = text;
        const box = document.getElementById('live-transcript-box');
        if (box) box.textContent = text || '正在聆听，请用英语开口回复……';
      },
      onFinal: (finalText) => {
        clearSpeakingTimer();
        state.speaking.recording = false;
        evaluateSpeakingInput(finalText, 'mic');
      },
      onError: (msg) => {
        state.speaking.recording = false;
        state.speaking.micError = msg;
        Audio.sfx.error();
        render();
      },
      onEnd: () => {
        state.speaking.recording = false;
        render();
      }
    });
    if (!ok) render();
  }

  function evaluateSpeakingInput(spokenText, mode) {
    const turn = getCurrentTurn();
    const res = Scoring.gradeSpokenResponse(spokenText, turn);
    state.speaking.turnResult = { ...res, mode };
    if (res.score >= 80) Audio.sfx.success();
    else if (res.score >= 55) Audio.sfx.partial();
    else Audio.sfx.error();
    render();
  }

  function submitSpeakingClickChoice(choiceIdx) {
    clearSpeakingTimer();
    const turn = getCurrentTurn();
    const choice = state.speaking.shuffledChoices[choiceIdx];
    if (!choice) return;

    Audio.speak(choice.en, { gender: 'female' });

    if (choice.correct) {
      Audio.sfx.success();
      state.speaking.turnResult = {
        mode: 'click',
        spokenText: choice.en,
        score: 95,
        stars: 3,
        bestRef: turn.targetEn,
        tokenFeedback: turn.targetEn.split(/\s+/).map((w) => ({ word: w, status: 'hit' })),
        keywordHits: (turn.keywords || []).length,
        keywordTotal: (turn.keywords || []).length,
        feedbackZh: '选得太地道了！建议点击下方“听标准示范”并大声跟读一遍，形成肌肉记忆！'
      };
    } else {
      Audio.sfx.error();
      state.speaking.turnResult = {
        mode: 'click',
        spokenText: choice.en,
        score: 40,
        stars: 0,
        bestRef: turn.targetEn,
        tokenFeedback: turn.targetEn.split(/\s+/).map((w) => ({ word: w, status: 'miss' })),
        keywordHits: 0,
        keywordTotal: (turn.keywords || []).length,
        feedbackZh: `这句不够地道：${choice.reason || '语气或用词偏中式直译。'} 看看下方参考表达再试试吧！`
      };
    }
    render();
  }

  function advanceSpeakingTurn() {
    const shift = getCurrentShift();
    const turn = getCurrentTurn();
    const res = state.speaking.turnResult;
    if (res) {
      state.speaking.history.push({
        customerEn: turn.customerEn,
        customerZh: turn.customerZh,
        waiterEn: res.spokenText || turn.targetEn,
        score: res.score
      });
    }

    if (state.speaking.turnIndex + 1 < shift.turns.length) {
      state.speaking.turnIndex += 1;
      prepareSpeakingTurn(true);
      render();
    } else {
      // Shift Complete!
      clearSpeakingTimer();
      const total = state.speaking.history.reduce((s, h) => s + h.score, 0);
      const avg = Math.round(total / Math.max(1, state.speaking.history.length));
      const stars = avg >= 85 ? 3 : avg >= 68 ? 2 : 1;
      const tipGain = Number((3.5 + (avg / 100) * 5).toFixed(2));
      const reward = Storage.recordSpeakingResult(shift.id, avg, stars, tipGain);
      Audio.sfx.success();
      state.speaking.shiftSummary = { avg, stars, tipGain, xpGain: reward.xpGain };
      render();
    }
  }

  function renderSpeaking() {
    const shift = getCurrentShift();
    const turn = getCurrentTurn();
    const st = Storage.getState();
    const settings = Storage.getSettings();
    const cueMode = settings.cueMode || 'skeleton';
    const countdownSec = settings.countdownSec != null ? settings.countdownSec : 8;
    const micSupported = Audio.isRecognitionSupported();
    const isFile = Audio.isFileProtocol();
    const secureMic = isSecureForMic();

    const radius = 28;
    const circumference = 2 * Math.PI * radius;
    const ratio = state.speaking.timerTotal > 0 ? Math.max(0, state.speaking.timerLeft / state.speaking.timerTotal) : 1;
    const dashOffset = circumference * (1 - ratio);

    return `
      <div class="speaking-layout">
        <!-- Left Shift Selector -->
        <aside class="shift-sidebar">
          <div style="display:flex;justify-content:space-between;align-items:center;padding:0 4px;">
            <strong style="font-size:15px;">🎙️ 选择对戏班次</strong>
            <span class="badge badge-neutral">${Data.SPEAKING_SHIFTS.length} 个场景</span>
          </div>
          ${Data.SPEAKING_SHIFTS.map((s) => {
            const rec = st.speakingCompleted[s.id];
            const d = diffLabel(s.difficulty);
            return `
              <button class="shift-card ${s.id === shift.id ? 'active' : ''}" data-select-shift="${s.id}">
                <div class="shift-card-icon">${s.icon}</div>
                <div style="flex:1;">
                  <h4>${escHtml(s.title)}</h4>
                  <small>${escHtml(s.enTitle)} · ${s.turns.length} 轮对话</small>
                  <div style="display:flex;gap:6px;margin-top:6px;align-items:center;">
                    <span class="badge ${d.cls}" style="font-size:10.5px;">${d.text}</span>
                    ${rec ? `<span style="color:var(--gold);font-size:12px;font-weight:800;">${starsText(rec.stars)} ${rec.bestScore}分</span>` : ''}
                  </div>
                </div>
              </button>
            `;
          }).join('')}
        </aside>

        <!-- Main Speaking Stage -->
        <section class="speaking-stage">
          <div class="stage-top-bar">
            <div>
              <strong>${shift.icon} ${escHtml(shift.title)}</strong>
              <span class="badge badge-accent" style="margin-left:8px;">
                第 ${Math.min(state.speaking.turnIndex + 1, shift.turns.length)} / ${shift.turns.length} 轮
              </span>
            </div>

            <div class="control-pills">
              <span style="font-size:12px;color:var(--ink-muted);font-weight:700;">提示：</span>
              <button class="mini-pill ${cueMode === 'blind' ? 'active' : ''}" data-cue-mode="blind">🧠 盲说</button>
              <button class="mini-pill ${cueMode === 'skeleton' ? 'active' : ''}" data-cue-mode="skeleton">🧩 骨架</button>
              <button class="mini-pill ${cueMode === 'shadow' ? 'active' : ''}" data-cue-mode="shadow">📖 跟读</button>

              <span style="font-size:12px;color:var(--ink-muted);font-weight:700;margin-left:6px;">倒计时：</span>
              ${[5, 8, 12, 0]
                .map(
                  (sec) => `
                  <button class="mini-pill ${countdownSec === sec ? 'active' : ''}" data-countdown="${sec}">
                    ${sec === 0 ? '不限' : sec + 's'}
                  </button>
                `
                )
                .join('')}
            </div>
          </div>

          ${
            !micSupported || isFile || !secureMic
              ? `
              <div class="notice-banner">
                <span>
                  ${
                    isFile
                      ? '💡 当前是直接双击 HTML 打开，浏览器可能限制麦克风；如需网页直录请运行「启动服务员英语练习.bat」，或切换下方「键盘语音 / 点击选答」练习！'
                      : !secureMic
                      ? '📱 手机局域网 HTTP 下浏览器会拦截网页麦克风，推荐使用下方「⌨️ 手机键盘语音」：点击输入框后按手机键盘自带的 🎤 英文听写键说话，照样获得逐词精准评分！'
                      : '💡 当前浏览器不支持网页直录麦克风，已为你提供「⌨️ 手机键盘语音」与「👆 点击选答」模式！'
                  }
                </span>
              </div>
            `
              : ''
          }

          <!-- Conversation Dialogue Feed -->
          <div class="dialogue-feed">
            ${state.speaking.history
              .map(
                (h) => `
                <div class="bubble-row">
                  <div class="bubble-avatar">${shift.customer.avatar}</div>
                  <div class="bubble" style="opacity:0.72;">
                    <p class="bubble-en" style="font-size:14.5px;">${escHtml(h.customerEn)}</p>
                    <p class="bubble-zh">${escHtml(h.customerZh)}</p>
                  </div>
                </div>
                <div class="bubble-row waiter">
                  <div class="bubble-avatar">🧑‍🍳</div>
                  <div class="bubble" style="opacity:0.82;">
                    <p class="bubble-en" style="font-size:14.5px;">${escHtml(h.waiterEn)}</p>
                    <p class="bubble-zh">本轮得分：${h.score} 分</p>
                  </div>
                </div>
              `
              )
              .join('')}

            ${
              !state.speaking.shiftSummary
                ? `
                <div class="bubble-row">
                  <div class="bubble-avatar ${state.speaking.customerSpeaking ? 'speaking' : ''}">${shift.customer.avatar}</div>
                  <div class="bubble">
                    <div style="display:flex;align-items:center;gap:8px;margin-bottom:4px;">
                      <strong style="font-size:13px;color:var(--accent);">${escHtml(shift.customer.name)}（顾客）</strong>
                      <span class="waveform ${state.speaking.customerSpeaking ? 'active' : ''}">
                        <span></span><span></span><span></span><span></span><span></span>
                      </span>
                    </div>
                    ${
                      state.speaking.showCustomerSub
                        ? `
                        <p class="bubble-en">${escHtml(turn.customerEn)}</p>
                        <p class="bubble-zh">${escHtml(turn.customerZh)}</p>
                      `
                        : `<p class="bubble-en" style="color:var(--ink-muted);">🎧 盲听模式已开启（点击下方按钮听顾客台词或显示字幕）</p>`
                    }
                    <div class="bubble-tools">
                      <button class="btn btn-primary btn-sm" id="btn-spk-play-cust">🔊 播放顾客台词</button>
                      <button class="btn btn-outline btn-sm" id="btn-spk-slow-cust">🐢 0.75x 慢速</button>
                      <button class="btn btn-outline btn-sm" id="btn-spk-toggle-sub">
                        ${state.speaking.showCustomerSub ? '🙈 隐藏字幕练盲听' : '👁️ 显示顾客字幕'}
                      </button>
                    </div>
                  </div>
                </div>
              `
                : ''
            }
          </div>

          <!-- Active Turn Console OR Shift Summary -->
          <div class="turn-console">
            ${
              state.speaking.shiftSummary
                ? renderSpeakingSummary(shift, state.speaking.shiftSummary)
                : `
                <div class="turn-prompt-header">
                  <div class="intent-box">
                    <small>🧑‍🍳 轮到你扮演服务员回复（Your Turn）</small>
                    <strong>任务意图：${escHtml(turn.intentZh)}</strong>
                    ${
                      cueMode === 'skeleton'
                        ? `<div class="hint-script">🧩 提示骨架：${escHtml(turn.skeletonHint)}</div>`
                        : cueMode === 'shadow'
                        ? `
                          <div class="hint-script" style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
                            <span>📖 跟读台词：${escHtml(turn.targetEn)}</span>
                            <button class="btn btn-outline btn-sm" data-speak-text="${escHtml(turn.targetEn)}">🔊 听示范读音</button>
                          </div>
                        `
                        : `<div class="hint-script" style="font-size:13px;color:var(--ink-muted);">🧠 盲说挑战：只看中文意图，试着自己用英语组织地道回复！</div>`
                    }
                  </div>

                  ${
                    countdownSec > 0
                      ? `
                      <div class="timer-ring-wrap" title="开口倒计时">
                        <svg width="68" height="68" viewBox="0 0 68 68">
                          <circle class="timer-ring-bg" cx="34" cy="34" r="${radius}"></circle>
                          <circle class="timer-ring-fg ${state.speaking.timerLeft <= 3 && state.speaking.timerRunning ? 'urgent' : ''}"
                            cx="34" cy="34" r="${radius}"
                            stroke-dasharray="${circumference}"
                            stroke-dashoffset="${dashOffset}"></circle>
                        </svg>
                        <span class="timer-ring-text">${state.speaking.timerLeft}s</span>
                      </div>
                    `
                      : ''
                  }
                </div>

                <!-- Switch Input Mode (Mic vs Keyboard Dictation vs Click) -->
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;gap:10px;flex-wrap:wrap;">
                  <div class="control-pills">
                    <button class="mini-pill ${state.speaking.inputMode === 'mic' ? 'active' : ''}" data-spk-input="mic">🎙️ 网页麦克风</button>
                    <button class="mini-pill ${state.speaking.inputMode === 'dictation' ? 'active' : ''}" data-spk-input="dictation">⌨️ 手机键盘语音</button>
                    <button class="mini-pill ${state.speaking.inputMode === 'click' ? 'active' : ''}" data-spk-input="click">👆 点击选答</button>
                  </div>
                  <button class="btn btn-outline btn-sm" data-speak-text="${escHtml(turn.targetEn)}">🔊 偷听标准示范</button>
                </div>

                ${
                  state.speaking.inputMode === 'mic'
                    ? `
                    <div class="mic-area">
                      <button class="mic-btn ${state.speaking.recording ? 'recording' : ''}" id="btn-spk-mic">
                        ${state.speaking.recording ? '⏹️ 正在录音... 点击结束并评分' : '🎙️ 点击开口说英文（快捷键：空格）'}
                      </button>
                      <div class="live-transcript" id="live-transcript-box">
                        ${
                          state.speaking.recording
                            ? escHtml(state.speaking.interimText || '正在聆听，请清晰自然地说出你的回复……')
                            : state.speaking.interimText
                            ? `识别内容：“${escHtml(state.speaking.interimText)}”`
                            : '点击上方按钮后直接开口说英语，系统将自动识别并与地道表达比对打分'
                        }
                      </div>
                      ${state.speaking.micError ? `<div style="color:var(--red);font-size:13px;font-weight:700;text-align:center;">⚠️ ${escHtml(state.speaking.micError)}</div>` : ''}
                    </div>
                  `
                    : state.speaking.inputMode === 'dictation'
                    ? `
                    <div class="dictation-area">
                      <p class="dictation-tip">
                        📱 <strong>手机开口神技：</strong>点一下输入框，按手机输入法自带的 <strong>🎤 语音听写（英文）</strong> 说出你的回复，再点「提交评分」即可逐词打分！（也可直接打字练拼写）
                      </p>
                      <textarea class="dictation-input" id="spk-dictation-input" rows="2" lang="en" autocomplete="off" autocorrect="on" autocapitalize="sentences" placeholder="点此用手机键盘 🎤 英文语音输入，或直接输入你的英文回复...">${escHtml(state.speaking.dictationDraft)}</textarea>
                      <div class="dictation-actions">
                        <button class="btn btn-outline btn-sm" id="btn-dictation-clear">清空</button>
                        <button class="btn btn-primary" id="btn-dictation-submit">✅ 提交并逐词评分</button>
                      </div>
                    </div>
                  `
                    : `
                    <div class="click-choices-grid">
                      ${state.speaking.shuffledChoices
                        .map(
                          (ch, idx) => `
                          <button class="choice-btn" data-spk-choice="${idx}" ${state.speaking.turnResult ? 'disabled' : ''}>
                            <span><strong>${String.fromCharCode(65 + idx)}.</strong> ${escHtml(ch.en)}</span>
                            <span class="badge badge-neutral">选择</span>
                          </button>
                        `
                        )
                        .join('')}
                    </div>
                  `
                }

                ${state.speaking.turnResult ? renderSpeakingFeedback(turn, state.speaking.turnResult, shift) : ''}
              `
            }
          </div>
        </section>
      </div>
    `;
  }

  function renderSpeakingFeedback(turn, res, shift) {
    const orbCls = res.score >= 80 ? 'great' : res.score >= 55 ? 'mid' : 'low';
    const isLast = state.speaking.turnIndex + 1 >= shift.turns.length;
    const saved = Storage.isPhraseSaved(turn.targetEn);

    return `
      <div class="result-card" style="margin-top:16px;">
        <div class="result-banner">
          <div style="display:flex;align-items:center;gap:14px;">
            <div class="score-orb ${orbCls}">
              <strong>${res.score}</strong>
              <small>${starsText(res.stars)}</small>
            </div>
            <div>
              <h4 style="margin:0 0 4px;font-size:16.5px;">${escHtml(res.feedbackZh)}</h4>
              <p style="margin:0;font-size:13.5px;color:var(--ink-soft);">
                你的表达：<strong>“${escHtml(res.spokenText)}”</strong>
                ${res.mode === 'mic' ? ` · 核心词命中 ${res.keywordHits}/${res.keywordTotal}` : ''}
              </p>
            </div>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button class="btn btn-outline btn-sm" id="btn-spk-retry">🔁 再试一次</button>
            <button class="btn btn-primary btn-sm" id="btn-spk-next">${isLast ? '🏁 查看本班次总评' : '➡️ 下一轮对话'}</button>
          </div>
        </div>

        <div style="margin-bottom:12px;">
          <small style="color:var(--ink-muted);font-weight:700;">逐词对标参考句（绿=精准，黄=近似，红=漏读）：</small>
          <div class="word-diff-wrap">
            ${res.tokenFeedback
              .map((t) => `<span class="word-pill ${t.status}">${escHtml(t.word)}</span>`)
              .join('')}
          </div>
        </div>

        <div class="phrase-inline-row" style="margin-bottom:10px;">
          <div>
            <span class="badge badge-green" style="margin-right:6px;">标准地道示范</span>
            <strong>${escHtml(turn.targetEn)}</strong>
          </div>
          <div style="display:flex;gap:6px;">
            <button class="btn btn-outline btn-sm" data-speak-text="${escHtml(turn.targetEn)}">🔊 示范跟读</button>
            <button class="btn btn-outline btn-sm" data-save-en="${escHtml(turn.targetEn)}" data-save-zh="${escHtml(turn.intentZh)}" data-save-cat="口语对戏">
              ${saved ? '⭐ 已收藏' : '☆ 收藏'}
            </button>
          </div>
        </div>

        <p style="margin:0;font-size:13.5px;color:var(--ink-soft);">💡 <strong>教练点睛：</strong>${escHtml(turn.tip)}</p>
      </div>
    `;
  }

  function renderSpeakingSummary(shift, sum) {
    const idx = Data.SPEAKING_SHIFTS.findIndex((s) => s.id === shift.id);
    const nextShift = Data.SPEAKING_SHIFTS[idx + 1] || null;
    return `
      <div style="text-align:center;padding:18px 10px;">
        <div style="font-size:48px;margin-bottom:6px;">🏆</div>
        <h2 style="margin:0 0 6px;">班次通关：${escHtml(shift.title)}</h2>
        <p style="color:var(--ink-soft);margin:0 0 18px;">
          本场平均口语得分 <strong style="color:var(--accent);font-size:20px;">${sum.avg} 分</strong> · ${starsText(sum.stars)}
        </p>
        <div style="display:flex;justify-content:center;gap:10px;margin-bottom:22px;flex-wrap:wrap;">
          <span class="badge badge-amber" style="font-size:14px;padding:6px 14px;">💵 收获小费 +$${sum.tipGain.toFixed(2)}</span>
          <span class="badge badge-green" style="font-size:14px;padding:6px 14px;">⭐ 经验 +${sum.xpGain} XP</span>
        </div>
        <div style="display:flex;justify-content:center;gap:10px;flex-wrap:wrap;">
          <button class="btn btn-outline" id="btn-spk-restart-shift">🔄 再练一遍本班次</button>
          ${nextShift ? `<button class="btn btn-primary" data-select-shift="${nextShift.id}">➡️ 挑战下一班次：${escHtml(nextShift.title)}</button>` : `<button class="btn btn-green" data-view="home">🏠 返回大厅</button>`}
        </div>
      </div>
    `;
  }

  // ==================== VIEW 4: MODE 3 INTERACTIVE STORY ====================
  function getCurrentEpisode() {
    return Data.STORY_EPISODES.find((e) => e.id === state.story.episodeId) || Data.STORY_EPISODES[0];
  }

  function getCurrentStoryStep() {
    const ep = getCurrentEpisode();
    return ep.steps[state.story.stepIndex] || ep.steps[0];
  }

  function loadStoryEpisode(episodeId, autoSpeak = false) {
    stopAllMedia();
    state.story.episodeId = episodeId;
    state.story.stepIndex = 0;
    state.story.mood = 60;
    state.story.tips = 0;
    state.story.history = [];
    state.story.summary = null;
    prepareStoryStep(autoSpeak);
  }

  function prepareStoryStep(autoSpeak = false) {
    const step = getCurrentStoryStep();
    state.story.chosenOption = null;
    state.story.shuffledOptions = shuffleArray(step.options);
    if (autoSpeak && state.view === 'story') {
      playStoryCustomerAudio(false);
    }
  }

  function playStoryCustomerAudio(slow = false) {
    const ep = getCurrentEpisode();
    const step = getCurrentStoryStep();
    const settings = Storage.getSettings();
    state.story.customerSpeaking = true;
    render();
    Audio.speak(step.customerEn, {
      gender: ep.customer.gender,
      rate: slow ? 0.72 : (settings.rate || 0.95),
      onEnd: () => {
        state.story.customerSpeaking = false;
        render();
      }
    });
  }

  function chooseStoryOption(optId) {
    if (state.story.chosenOption) return;
    const ep = getCurrentEpisode();
    const step = getCurrentStoryStep();
    const opt = step.options.find((o) => o.id === optId);
    if (!opt) return;

    state.story.chosenOption = opt;
    state.story.mood = Math.max(0, Math.min(100, state.story.mood + opt.moodDelta));
    state.story.tips = Number((state.story.tips + opt.tipDelta).toFixed(2));
    state.story.history.push({ stepId: step.id, rating: opt.rating, opt });

    if (opt.rating === 'best') Audio.sfx.success();
    else if (opt.rating === 'ok') Audio.sfx.partial();
    else Audio.sfx.error();

    if (opt.rating !== 'best') {
      const best = step.options.find((o) => o.rating === 'best');
      Storage.addMistake({
        id: `story-${ep.id}-${step.id}`,
        type: 'story',
        refId: ep.id,
        title: `剧情选择 · ${ep.title}`,
        prompt: step.customerEn,
        answer: best ? best.en : opt.en,
        note: opt.analysis
      });
    } else {
      Storage.removeMistake(`story-${ep.id}-${step.id}`);
    }

    // Play customer's spoken reaction
    Audio.speak(opt.reactionEn, { gender: ep.customer.gender });
    render();
  }

  function advanceStoryStep() {
    const ep = getCurrentEpisode();
    if (state.story.stepIndex + 1 < ep.steps.length) {
      state.story.stepIndex += 1;
      prepareStoryStep(true);
      render();
    } else {
      const mood = state.story.mood;
      const grade = mood >= 90 ? 'S' : mood >= 75 ? 'A' : mood >= 55 ? 'B' : 'C';
      const reward = Storage.recordStoryResult(ep.id, mood, grade, state.story.tips);
      Audio.sfx.success();
      state.story.summary = { mood, grade, tips: state.story.tips, xpGain: reward.xpGain };
      render();
    }
  }

  function getMoodVisual(mood) {
    if (mood >= 85) return { emoji: '🤩', label: '超级满意', color: '#39b57a' };
    if (mood >= 60) return { emoji: '😊', label: '心情愉快', color: '#7bc96f' };
    if (mood >= 40) return { emoji: '😕', label: '略感不满', color: '#e5a432' };
    return { emoji: '😠', label: '情绪告急', color: '#e0524f' };
  }

  function renderStory() {
    const ep = getCurrentEpisode();
    const step = getCurrentStoryStep();
    const st = Storage.getState();
    const moodInfo = getMoodVisual(state.story.mood);
    const chosen = state.story.chosenOption;
    const bestOpt = step.options.find((o) => o.rating === 'best');

    return `
      <div class="story-layout">
        <aside class="shift-sidebar">
          <div style="display:flex;justify-content:space-between;align-items:center;padding:0 4px;">
            <strong style="font-size:15px;">🎭 餐厅剧情剧集</strong>
            <span class="badge badge-neutral">${Data.STORY_EPISODES.length} 幕</span>
          </div>
          ${Data.STORY_EPISODES.map((e) => {
            const rec = st.storyCompleted[e.id];
            return `
              <button class="shift-card ${e.id === ep.id ? 'active' : ''}" data-select-ep="${e.id}">
                <div class="shift-card-icon">${e.icon}</div>
                <div style="flex:1;">
                  <h4>${escHtml(e.title)}</h4>
                  <small>${escHtml(e.enTitle)}</small>
                  <div style="display:flex;gap:6px;margin-top:6px;">
                    <span class="badge badge-neutral" style="font-size:10.5px;">${e.steps.length} 个抉择</span>
                    ${rec ? `<span class="badge badge-green" style="font-size:10.5px;">最高评级 ${rec.grade}</span>` : ''}
                  </div>
                </div>
              </button>
            `;
          }).join('')}
        </aside>

        <section class="speaking-stage">
          <div class="story-scene-header">
            <div>
              <span class="badge" style="background:rgba(255,255,255,0.14);color:#fff;margin-bottom:6px;">
                📍 ${escHtml(ep.scene)} · 进度 ${Math.min(state.story.stepIndex + 1, ep.steps.length)}/${ep.steps.length}
              </span>
              <h3 style="margin:0;font-size:19px;">${ep.icon} ${escHtml(ep.title)}</h3>
            </div>

            <div style="display:flex;align-items:center;gap:16px;flex-wrap:wrap;">
              <div class="mood-meter-box">
                <div class="mood-meter-label">
                  <span>${moodInfo.emoji} 顾客满意度：${moodInfo.label}</span>
                  <span>${state.story.mood}%</span>
                </div>
                <div class="mood-track">
                  <div class="mood-fill" style="width:${state.story.mood}%;background:${moodInfo.color};"></div>
                </div>
              </div>
              <div class="badge badge-amber" style="font-size:14px;padding:7px 12px;">
                💵 本局小费 $${state.story.tips.toFixed(2)}
              </div>
            </div>
          </div>

          <div class="story-body">
            ${
              state.story.summary
                ? renderStorySummary(ep, state.story.summary)
                : `
                <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:12px;">
                  <div class="situation-tag" style="margin-bottom:0;">🎬 情境：${escHtml(step.situation)}</div>
                  <button class="mini-pill" id="btn-story-toggle-zh">
                    ${state.story.showZh ? '🔤 隐藏中文翻译（进阶挑战）' : '🈶 显示中文翻译'}
                  </button>
                </div>

                <div class="story-customer-card">
                  <div class="avatar-circle ${state.story.customerSpeaking ? 'speaking' : ''}">
                    ${chosen ? moodInfo.emoji : ep.customer.avatar}
                  </div>
                  <div style="flex:1;">
                    <div style="display:flex;align-items:center;gap:8px;margin-bottom:5px;">
                      <strong>${escHtml(ep.customer.name)}</strong>
                      <span class="waveform ${state.story.customerSpeaking ? 'active' : ''}">
                        <span></span><span></span><span></span><span></span><span></span>
                      </span>
                    </div>
                    <p class="bubble-en" style="font-size:17px;">“${escHtml(step.customerEn)}”</p>
                    ${state.story.showZh ? `<p class="bubble-zh">${escHtml(step.customerZh)}</p>` : ''}
                    <div class="bubble-tools">
                      <button class="btn btn-primary btn-sm" id="btn-story-play">🔊 播放顾客台词</button>
                      <button class="btn btn-outline btn-sm" id="btn-story-slow">🐢 0.75x 慢速</button>
                    </div>
                  </div>
                </div>

                <h4 style="margin:0 0 10px;">🧑‍🍳 作为服务员，你会怎么用英语回应？</h4>
                <div class="story-options-list">
                  ${state.story.shuffledOptions
                    .map((opt, idx) => {
                      let cls = '';
                      if (chosen) {
                        cls += ' locked';
                        if (chosen.id === opt.id) cls += ` chosen-${opt.rating}`;
                        else if (opt.rating === 'best') cls += ' reveal-best';
                      }
                      return `
                        <div class="story-option-card ${cls}">
                          <button class="story-option-main" data-story-choose="${opt.id}" ${chosen ? 'disabled' : ''}>
                            <div class="story-option-row">
                              <span class="story-option-letter">${String.fromCharCode(65 + idx)}</span>
                              <span class="story-option-en">${escHtml(opt.en)}</span>
                            </div>
                            ${state.story.showZh || chosen ? `<span class="story-option-zh">${escHtml(opt.zh)}</span>` : ''}
                          </button>
                          <button class="story-option-audio" data-speak-text="${escHtml(opt.en)}" title="试听这句英文读音">🔊</button>
                        </div>
                      `;
                    })
                    .join('')}
                </div>

                ${chosen ? renderStoryCoaching(ep, step, chosen, bestOpt) : ''}
              `
            }
          </div>
        </section>
      </div>
    `;
  }

  function renderStoryCoaching(ep, step, chosen, bestOpt) {
    const isLast = state.story.stepIndex + 1 >= ep.steps.length;
    const badgeHtml =
      chosen.rating === 'best'
        ? '<span class="badge badge-green" style="font-size:13px;">🌟 满分地道服务！</span>'
        : chosen.rating === 'ok'
        ? '<span class="badge badge-amber" style="font-size:13px;">👌 基本过关，但还有更优雅的说法</span>'
        : '<span class="badge badge-red" style="font-size:13px;">⚠️ 踩雷了！老外听起来会觉得生硬或冒犯</span>';

    const moodText = chosen.moodDelta >= 0 ? `+${chosen.moodDelta}% 满意度` : `${chosen.moodDelta}% 满意度`;
    const takeaway = (chosen.rating === 'best' ? chosen.takeaway : (bestOpt && bestOpt.takeaway)) || chosen.takeaway;
    const saved = takeaway ? Storage.isPhraseSaved(takeaway.en) : false;

    return `
      <div class="coaching-panel">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
          <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
            ${badgeHtml}
            <span class="badge ${chosen.moodDelta >= 0 ? 'badge-green' : 'badge-red'}">${moodText}</span>
            ${chosen.tipDelta > 0 ? `<span class="badge badge-amber">+$${chosen.tipDelta} 小费</span>` : ''}
          </div>
          <button class="btn btn-primary" id="btn-story-next">${isLast ? '🏁 查看本幕服务评级' : '➡️ 进入下一幕'}</button>
        </div>

        <div class="customer-reaction-box">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:4px;">
            <strong style="font-size:13px;color:var(--accent);">💬 顾客听完后的反应：</strong>
            <button class="btn btn-outline btn-sm" data-speak-text="${escHtml(chosen.reactionEn)}">🔊 重听反应</button>
          </div>
          <p class="bubble-en" style="font-size:15px;">“${escHtml(chosen.reactionEn)}”</p>
          <p class="bubble-zh">${escHtml(chosen.reactionZh)}</p>
        </div>

        <p style="margin:0 0 12px;font-size:14px;">
          <strong>🧠 表达解析：</strong>${escHtml(chosen.analysis)}
        </p>

        ${
          chosen.rating !== 'best' && bestOpt
            ? `
            <div style="padding:10px 13px;border-radius:10px;background:var(--green-soft);border:1px solid #b3dec7;margin-bottom:12px;font-size:13.5px;">
              <strong>✨ 满分参考答法：</strong>${escHtml(bestOpt.en)}
              <div style="color:var(--ink-soft);margin-top:3px;">${escHtml(bestOpt.analysis)}</div>
            </div>
          `
            : ''
        }

        ${
          takeaway
            ? `
            <div class="phrase-inline-row">
              <div>
                <span class="badge badge-amber" style="margin-right:6px;">📌 打包带走金句</span>
                <strong>${escHtml(takeaway.en)}</strong>
                <span style="color:var(--ink-soft);margin-left:8px;font-size:13px;">${escHtml(takeaway.zh)}</span>
              </div>
              <div style="display:flex;gap:6px;">
                <button class="btn btn-outline btn-sm" data-speak-text="${escHtml(takeaway.en)}">🔊</button>
                <button class="btn btn-outline btn-sm" data-save-en="${escHtml(takeaway.en)}" data-save-zh="${escHtml(takeaway.zh)}" data-save-cat="剧情金句">
                  ${saved ? '⭐ 已收藏' : '☆ 收藏'}
                </button>
              </div>
            </div>
          `
            : ''
        }
      </div>
    `;
  }

  function renderStorySummary(ep, sum) {
    const idx = Data.STORY_EPISODES.findIndex((e) => e.id === ep.id);
    const nextEp = Data.STORY_EPISODES[idx + 1] || null;
    const bestCount = state.story.history.filter((h) => h.rating === 'best').length;
    return `
      <div style="text-align:center;padding:18px 10px;">
        <div style="font-size:52px;margin-bottom:6px;">${sum.grade === 'S' ? '👑' : sum.grade === 'A' ? '🌟' : '👍'}</div>
        <h2 style="margin:0 0 6px;">${escHtml(ep.title)} · 结业评价</h2>
        <p style="font-size:16px;color:var(--ink-soft);margin:0 0 16px;">
          综合评级 <strong style="color:var(--accent);font-size:26px;">${sum.grade}</strong> · 最终满意度 ${sum.mood}% · 满分选择 ${bestCount}/${ep.steps.length}
        </p>
        <div style="display:flex;justify-content:center;gap:10px;margin-bottom:22px;flex-wrap:wrap;">
          <span class="badge badge-amber" style="font-size:14px;padding:6px 14px;">💵 赢得小费 +$${sum.tips.toFixed(2)}</span>
          <span class="badge badge-green" style="font-size:14px;padding:6px 14px;">⭐ 经验 +${sum.xpGain} XP</span>
        </div>
        <div style="display:flex;justify-content:center;gap:10px;flex-wrap:wrap;">
          <button class="btn btn-outline" id="btn-story-restart">🔄 重玩这一幕</button>
          ${nextEp ? `<button class="btn btn-primary" data-select-ep="${nextEp.id}">➡️ 下一幕：${escHtml(nextEp.title)}</button>` : `<button class="btn btn-green" data-view="home">🏠 返回大厅</button>`}
        </div>
      </div>
    `;
  }

  // ==================== MODALS: PHRASEBOOK & SETTINGS ====================
  function openModal(type) {
    state.modal.open = type;
    const backdrop = document.getElementById('modal-backdrop');
    backdrop.classList.remove('hidden');
    if (type === 'mobile') {
      loadLanInfo();
    }
    renderModal();
  }

  function isLocalHostEnv() {
    const h = window.location.hostname;
    return h === 'localhost' || h === '127.0.0.1' || /^\d{1,3}(\.\d{1,3}){3}$/.test(h);
  }

  function loadLanInfo() {
    if (window.location.protocol === 'file:' || !isLocalHostEnv()) {
      state.modal.lanInfo = null;
      state.modal.lanLoading = false;
      return;
    }
    state.modal.lanLoading = true;
    fetch('/api/lan-info')
      .then((r) => (r.ok ? r.json() : null))
      .then((info) => {
        state.modal.lanLoading = false;
        state.modal.lanInfo = info;
        if (info && info.primaryUrl && !state.modal.selectedLanUrl) {
          state.modal.selectedLanUrl = info.primaryUrl;
        }
        if (state.modal.open === 'mobile') renderModal();
      })
      .catch(() => {
        state.modal.lanLoading = false;
        state.modal.lanInfo = null;
        if (state.modal.open === 'mobile') renderModal();
      });
  }

  function closeModal() {
    state.modal.open = null;
    const backdrop = document.getElementById('modal-backdrop');
    backdrop.classList.add('hidden');
  }

  function renderModal() {
    if (!state.modal.open) return;
    const titleEl = document.getElementById('modal-title');
    const bodyEl = document.getElementById('modal-body');

    if (state.modal.open === 'phrasebook') {
      titleEl.textContent = '📖 随身服务员句库 & 错题本';
      bodyEl.innerHTML = renderPhrasebookModal();
    } else if (state.modal.open === 'settings') {
      titleEl.textContent = '⚙️ 语音朗读与练习偏好设置';
      bodyEl.innerHTML = renderSettingsModal();
    } else if (state.modal.open === 'mobile') {
      titleEl.textContent = '📱 手机扫码打开 · 移动端使用指南';
      bodyEl.innerHTML = renderMobileModal();
    }
  }

  function renderMobileModal() {
    const info = state.modal.lanInfo;
    const activeUrl =
      state.modal.selectedLanUrl ||
      (info && info.primaryUrl) ||
      (window.location.protocol !== 'file:' ? window.location.href.split('#')[0].split('?')[0] : '');

    let qrSvg = '';
    if (activeUrl && window.WaiterQR) {
      try {
        qrSvg = window.WaiterQR.toSvg(activeUrl, 190);
      } catch (e) {
        qrSvg = '';
      }
    }

    const isPublicSite = window.location.protocol !== 'file:' && !isLocalHostEnv();
    const candidates = (info && info.candidates) || [];

    return `
      ${
        window.location.protocol === 'file:'
          ? `
          <div class="notice-banner" style="margin:0 0 14px;">
            <span>⚠️ 你当前是直接双击 HTML 打开的，手机无法直连本地文件。请先双击文件夹里的「启动服务员英语练习.bat」，再点这里扫码！</span>
          </div>
        `
          : state.modal.lanLoading
          ? `<p style="text-align:center;padding:24px;color:var(--ink-muted);">正在检测本机局域网地址并生成二维码……</p>`
          : `
          <div class="qr-modal-grid">
            <div class="qr-box">
              ${qrSvg || '<span style="color:var(--ink-muted);font-size:13px;">未检测到访问地址</span>'}
            </div>
            <div>
              <span class="badge badge-green">${isPublicSite ? '🌐 公网 HTTPS 直连 · 任何人扫码即开' : '✓ 同一 Wi-Fi / 热点扫码即开'}</span>
              <h3 style="margin:8px 0 4px;font-size:17px;">手机相机或微信扫一扫</h3>
              <p style="margin:0;font-size:13.5px;color:var(--ink-soft);">
                ${
                  isPublicSite
                    ? '把这个二维码或网址发给朋友，不限网络、不限设备，点开就能直接练习三大模式！'
                    : '手机和电脑连在同一个 Wi-Fi（或手机开热点给电脑连），扫码即可直接练习三大模式！'
                }
              </p>
              ${
                activeUrl
                  ? `
                  <div class="lan-url-row">
                    <code id="lan-url-code">${escHtml(activeUrl)}</code>
                    <button class="btn btn-outline btn-sm" id="btn-copy-lan-url">📋 复制</button>
                  </div>
                `
                  : ''
              }
              ${
                candidates.length > 1
                  ? `
                  <div style="margin-top:8px;">
                    <small style="display:block;color:var(--ink-muted);margin-bottom:5px;">检测到多个网卡，若当前扫码打不开可切换：</small>
                    <div class="control-pills">
                      ${candidates
                        .map(
                          (c) => `
                          <button class="mini-pill ${activeUrl === c.url ? 'active' : ''}" data-pick-lan="${escHtml(c.url)}">
                            ${escHtml(c.name)} (${escHtml(c.address)})
                          </button>
                        `
                        )
                        .join('')}
                    </div>
                  </div>
                `
                  : ''
              }
            </div>
          </div>
        `
      }

      <div style="background:var(--surface-alt);border:1px solid var(--border);border-radius:14px;padding:14px 16px;">
        <strong style="display:block;margin-bottom:8px;font-size:14.5px;">📲 手机上更好用的 3 个小贴士</strong>
        <ol class="mobile-guide-list">
          <li><strong>添加到桌面像 App 一样全屏用：</strong>iPhone 用 Safari 打开后点底部「分享 → 添加到主屏幕」；安卓 Chrome/Edge 点右上角菜单「添加到主屏幕 / 安装应用」。</li>
          <li><strong>手机练「口语对戏」超顺手：</strong>选「⌨️ 手机键盘语音」，点输入框再点键盘自带的 <strong>🎤 英文语音听写</strong> 直接开口说话，无需代理也无需 HTTPS，照样逐词打分！</li>
          <li><strong>如果连校园网/公司网扫不开：</strong>说明路由器开了“AP 隔离”或 Windows 防火墙拦截了 8765 端口——可以让电脑连手机个人热点，或将整个文件夹免费部署到 Cloudflare Pages / GitHub Pages，出门坐地铁 5G 也能随时练！</li>
        </ol>
      </div>
    `;
  }

  function renderPhrasebookModal() {
    const st = Storage.getState();
    const tab = state.modal.pbTab;
    const categories = ['全部', ...Array.from(new Set(Data.CORE_PHRASEBOOK.map((p) => p.category)))];

    let contentHtml = '';
    if (tab === 'core') {
      const filtered =
        state.modal.pbCategory === '全部'
          ? Data.CORE_PHRASEBOOK
          : Data.CORE_PHRASEBOOK.filter((p) => p.category === state.modal.pbCategory);
      contentHtml = `
        <div class="control-pills" style="margin-bottom:14px;">
          ${categories
            .map(
              (c) => `
              <button class="mini-pill ${state.modal.pbCategory === c ? 'active' : ''}" data-pb-cat="${escHtml(c)}">${escHtml(c)}</button>
            `
            )
            .join('')}
        </div>
        <div class="phrase-chips-list">
          ${filtered
            .map((p) => {
              const saved = Storage.isPhraseSaved(p.en);
              return `
                <div class="phrase-inline-row">
                  <div style="flex:1;">
                    <span class="badge badge-neutral" style="margin-right:6px;">${escHtml(p.category)}</span>
                    <strong>${escHtml(p.en)}</strong>
                    <div style="font-size:13px;color:var(--ink-soft);margin-top:2px;">${escHtml(p.zh)}</div>
                  </div>
                  <div style="display:flex;gap:6px;">
                    <button class="btn btn-outline btn-sm" data-speak-text="${escHtml(p.en)}">🔊</button>
                    <button class="btn btn-outline btn-sm" data-save-en="${escHtml(p.en)}" data-save-zh="${escHtml(p.zh)}" data-save-cat="${escHtml(p.category)}">
                      ${saved ? '⭐' : '☆'}
                    </button>
                  </div>
                </div>
              `;
            })
            .join('')}
        </div>
      `;
    } else if (tab === 'saved') {
      contentHtml =
        st.savedPhrases.length === 0
          ? `<div style="text-align:center;padding:36px 12px;color:var(--ink-muted);">还没有收藏句子哦～在练习结果或高频句库中点击 ☆ 即可收藏到这里随时复习！</div>`
          : `
            <div class="phrase-chips-list">
              ${st.savedPhrases
                .map(
                  (p) => `
                  <div class="phrase-inline-row">
                    <div style="flex:1;">
                      <span class="badge badge-amber" style="margin-right:6px;">${escHtml(p.category)}</span>
                      <strong>${escHtml(p.en)}</strong>
                      <div style="font-size:13px;color:var(--ink-soft);margin-top:2px;">${escHtml(p.zh)}</div>
                    </div>
                    <div style="display:flex;gap:6px;">
                      <button class="btn btn-outline btn-sm" data-speak-text="${escHtml(p.en)}">🔊</button>
                      <button class="btn btn-outline btn-sm" data-save-en="${escHtml(p.en)}" data-save-zh="${escHtml(p.zh)}">🗑️</button>
                    </div>
                  </div>
                `
                )
                .join('')}
            </div>
          `;
    } else if (tab === 'flashcard') {
      const pool = st.savedPhrases.length >= 3 ? st.savedPhrases : Data.CORE_PHRASEBOOK;
      const card = pool[state.modal.flashIndex % pool.length];
      contentHtml = `
        <p style="margin:0 0 12px;font-size:13px;color:var(--ink-soft);">
          🎴 闪卡自测（共 ${pool.length} 张 · 第 ${(state.modal.flashIndex % pool.length) + 1} 张）：先看中文自己开口说出英文，再点击卡片翻转核对并听发音！
        </p>
        <div class="flashcard-box" id="btn-flash-flip">
          <span class="badge" style="background:rgba(255,255,255,0.16);color:#fff;">${escHtml(card.category || '高频表达')}</span>
          ${
            state.modal.flashFlipped
              ? `<h3>${escHtml(card.en)}</h3><p>${escHtml(card.zh)}</p>`
              : `<h3>${escHtml(card.zh)}</h3><p style="margin-top:8px;">👆 点击翻转查看地道英文</p>`
          }
        </div>
        <div style="display:flex;justify-content:center;gap:10px;flex-wrap:wrap;">
          <button class="btn btn-outline btn-sm" id="btn-flash-prev">← 上一张</button>
          <button class="btn btn-primary btn-sm" data-speak-text="${escHtml(card.en)}">🔊 朗读英文</button>
          <button class="btn btn-outline btn-sm" id="btn-flash-next">下一张 →</button>
        </div>
      `;
    } else if (tab === 'mistakes') {
      contentHtml =
        st.mistakes.length === 0
          ? `<div style="text-align:center;padding:36px 12px;color:var(--ink-muted);">🎉 太棒了！目前没有未攻克的错题记录。</div>`
          : `
            <div class="phrase-chips-list">
              ${st.mistakes
                .map(
                  (m) => `
                  <div class="phrase-inline-row" style="flex-direction:column;align-items:stretch;">
                    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
                      <strong>${escHtml(m.title)}</strong>
                      <div style="display:flex;gap:6px;">
                        <button class="btn btn-primary btn-sm" data-retry-mistake="${escHtml(m.id)}">🔄 立刻重练</button>
                        <button class="btn btn-outline btn-sm" data-del-mistake="${escHtml(m.id)}">✓ 已掌握</button>
                      </div>
                    </div>
                    <div style="font-size:13.5px;margin-top:4px;"><strong>原句：</strong>${escHtml(m.prompt)}</div>
                    <div style="font-size:13px;color:var(--green);"><strong>要点：</strong>${escHtml(m.answer)}</div>
                    <div style="font-size:12.5px;color:var(--ink-muted);">${escHtml(m.note)}</div>
                  </div>
                `
                )
                .join('')}
            </div>
          `;
    }

    return `
      <div class="control-pills" style="margin-bottom:16px;">
        <button class="mini-pill ${tab === 'core' ? 'active' : ''}" data-pb-tab="core">🔥 高频 20 句</button>
        <button class="mini-pill ${tab === 'saved' ? 'active' : ''}" data-pb-tab="saved">⭐ 我的收藏 (${st.savedPhrases.length})</button>
        <button class="mini-pill ${tab === 'flashcard' ? 'active' : ''}" data-pb-tab="flashcard">🎴 闪卡自测</button>
        <button class="mini-pill ${tab === 'mistakes' ? 'active' : ''}" data-pb-tab="mistakes">📝 错题本 (${st.mistakes.length})</button>
      </div>
      ${contentHtml}
    `;
  }

  function renderSettingsModal() {
    const settings = Storage.getSettings();
    const voices = Audio.getEnglishVoices();
    const isNeural = settings.audioMode !== 'browser';
    return `
      <div class="setting-row">
        <label>
          <strong>朗读语音引擎（已内置 255 条真人神经 MP3）</strong>
          <small>微信、iPhone、华为/小米等所有手机 100% 原生出声，且音质像真老外！</small>
        </label>
        <div class="control-pills">
          <button class="mini-pill ${isNeural ? 'active' : ''}" data-audio-mode="neural">🎙️ 内置高清真人语音（推荐）</button>
          <button class="mini-pill ${!isNeural ? 'active' : ''}" data-audio-mode="browser">💻 系统语音</button>
        </div>
      </div>

      <div class="setting-row">
        <label>
          <strong>默认英语口音（用于语音识别${isNeural ? '' : '与系统朗读'}）</strong>
          <small>美式英语最贴近北美咖啡馆/汉堡屋场景，也可切换英式</small>
        </label>
        <select class="select-input" id="set-accent">
          <option value="en-US" ${settings.accent === 'en-US' ? 'selected' : ''}>🇺🇸 美式英语 (en-US)</option>
          <option value="en-GB" ${settings.accent === 'en-GB' ? 'selected' : ''}>🇬🇧 英式英语 (en-GB)</option>
          <option value="en-AU" ${settings.accent === 'en-AU' ? 'selected' : ''}>🇦🇺 澳式英语 (en-AU)</option>
        </select>
      </div>

      <div class="setting-row">
        <label>
          <strong>${isNeural ? '试听内置高清真人语音' : `指定系统朗读音色（共 ${voices.length} 个英文语音）`}</strong>
          <small>${isNeural ? '每位男女顾客与英伦游客均已配好专属真人音色，点右侧试听' : '留空“自动匹配”时会根据男女顾客自动分配系统音色'}</small>
        </label>
        <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
          ${
            isNeural
              ? ''
              : `
              <select class="select-input" id="set-voice">
                <option value="">✨ 自动按男女顾客分配</option>
                ${voices
                  .map(
                    (v) => `
                    <option value="${escHtml(v.name)}" ${settings.voiceName === v.name ? 'selected' : ''}>
                      ${escHtml(v.name)} (${escHtml(v.lang)})
                    </option>
                  `
                  )
                  .join('')}
              </select>
            `
          }
          <button class="btn btn-outline btn-sm" id="btn-test-voice">🔊 试听语音</button>
        </div>
      </div>

      <div class="setting-row">
        <label>
          <strong>默认语速：<span id="rate-display">${Number(settings.rate || 0.95).toFixed(2)}x</span></strong>
          <small>入门建议 0.85x，进阶挑战真实老外语速可调到 1.10x</small>
        </label>
        <input type="range" id="set-rate" min="0.7" max="1.25" step="0.05" value="${settings.rate || 0.95}" style="width:200px;" />
      </div>

      <div class="setting-row">
        <label>
          <strong>餐厅交互音效（收银机嘀声 / 服务铃 / 结算提示音）</strong>
          <small>关闭后仅保留英语人声朗读</small>
        </label>
        <button class="btn ${settings.sfxEnabled !== false ? 'btn-green' : 'btn-outline'} btn-sm" id="btn-toggle-sfx">
          ${settings.sfxEnabled !== false ? '🔔 已开启音效' : '🔇 已静音音效'}
        </button>
      </div>

      <div class="setting-row">
        <label>
          <strong>重置所有学习记录与小费进度</strong>
          <small>清空后无法恢复，仅在想从零开始时点击</small>
        </label>
        <button class="btn btn-outline btn-sm" style="color:var(--red);border-color:#e8b4b3;" id="btn-reset-progress">🗑️ 清空进度</button>
      </div>
    `;
  }

  // ==================== Master Render & Event Delegation ====================
  function render() {
    updateHud();
    const stage = document.getElementById('main-stage');
    if (!stage) return;

    if (state.view === 'home') stage.innerHTML = renderHome();
    else if (state.view === 'pos') stage.innerHTML = renderPos();
    else if (state.view === 'speaking') stage.innerHTML = renderSpeaking();
    else if (state.view === 'story') stage.innerHTML = renderStory();

    if (state.modal.open) renderModal();
  }

  function bindGlobalEvents() {
    // Topbar & mobile bottom navigation
    document.getElementById('btn-brand-home').addEventListener('click', () => navigate('home'));
    document.querySelectorAll('.nav-pill, .mobile-nav-item[data-view]').forEach((btn) => {
      btn.addEventListener('click', () => {
        closeModal();
        navigate(btn.dataset.view);
      });
    });
    const mobBtn = document.getElementById('btn-open-mobile');
    if (mobBtn) mobBtn.addEventListener('click', () => openModal('mobile'));
    document.getElementById('btn-open-phrasebook').addEventListener('click', () => openModal('phrasebook'));
    const mobPbBtn = document.getElementById('btn-mobile-phrasebook');
    if (mobPbBtn) mobPbBtn.addEventListener('click', () => openModal('phrasebook'));
    document.getElementById('btn-open-settings').addEventListener('click', () => openModal('settings'));

    // Unlock WebAudio & mobile media on first gesture for iOS Safari / WeChat
    const unlockOnce = () => {
      Audio.unlockMobileAudio();
      document.removeEventListener('touchstart', unlockOnce);
      document.removeEventListener('pointerdown', unlockOnce);
    };
    document.addEventListener('touchstart', unlockOnce, { passive: true });
    document.addEventListener('pointerdown', unlockOnce, { passive: true });

    // Modal close
    document.getElementById('modal-close').addEventListener('click', closeModal);
    document.getElementById('modal-backdrop').addEventListener('click', (e) => {
      if (e.target.id === 'modal-backdrop') closeModal();
    });

    // Voices ready refresh (if settings modal open)
    window.addEventListener('waiter:voices-ready', () => {
      if (state.modal.open === 'settings') renderModal();
    });

    // Keyboard shortcut: Spacebar to start/stop mic in Speaking mode, Escape to close modal
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && state.modal.open) {
        closeModal();
        return;
      }
      if (
        e.code === 'Space' &&
        state.view === 'speaking' &&
        !state.modal.open &&
        state.speaking.inputMode === 'mic' &&
        !state.speaking.shiftSummary &&
        document.activeElement.tagName !== 'BUTTON' &&
        document.activeElement.tagName !== 'INPUT' &&
        document.activeElement.tagName !== 'TEXTAREA' &&
        document.activeElement.tagName !== 'SELECT'
      ) {
        e.preventDefault();
        toggleMicRecording();
      }
      if (
        e.key === 'Enter' &&
        !e.shiftKey &&
        document.activeElement &&
        document.activeElement.id === 'spk-dictation-input'
      ) {
        e.preventDefault();
        const text = (document.activeElement.value || '').trim();
        if (text) {
          clearSpeakingTimer();
          evaluateSpeakingInput(text, 'dictation');
        }
      }
    });

    // Delegated click handler for entire document
    document.addEventListener('click', (e) => {
      const target = e.target.closest('button, article[data-launch], .receipt-line, .flashcard-box');
      if (!target) return;

      // Global speak text button
      if (target.dataset.speakText) {
        e.stopPropagation();
        Audio.speak(target.dataset.speakText);
        return;
      }

      // Global save phrase button
      if (target.dataset.saveEn) {
        e.stopPropagation();
        const saved = Storage.toggleSavedPhrase({
          en: target.dataset.saveEn,
          zh: target.dataset.saveZh || '',
          category: target.dataset.saveCat || '我的收藏'
        });
        Audio.sfx.tap();
        showToast(saved ? '⭐ 已收藏到随身句库！' : '已取消收藏');
        render();
        return;
      }

      // Generic data-view jump buttons inside views
      if (target.dataset.view && !target.classList.contains('nav-pill')) {
        navigate(target.dataset.view);
        return;
      }

      // Home actions
      if (target.dataset.launch) {
        Audio.sfx.bell();
        navigate(target.dataset.launch);
        return;
      }
      if (target.id === 'btn-random-shift') {
        launchRandomShift();
        return;
      }
      if (target.id === 'btn-home-pb') {
        openModal('phrasebook');
        return;
      }
      if (target.id === 'btn-daily-speak') {
        const p = Data.CORE_PHRASEBOOK[state.dailyPhraseIndex];
        Audio.speak(p.en);
        return;
      }
      if (target.id === 'btn-daily-save') {
        const p = Data.CORE_PHRASEBOOK[state.dailyPhraseIndex];
        const saved = Storage.toggleSavedPhrase(p);
        showToast(saved ? '⭐ 已收藏今日金句！' : '已取消收藏');
        render();
        return;
      }
      if (target.id === 'btn-daily-next') {
        Audio.sfx.tap();
        state.dailyPhraseIndex = (state.dailyPhraseIndex + 1) % Data.CORE_PHRASEBOOK.length;
        render();
        return;
      }

      // ---- POS MODE ----
      if (target.dataset.posVenue) {
        Audio.sfx.tap();
        const venueOrders = Data.POS_ORDERS.filter((o) => o.venue === target.dataset.posVenue);
        loadPosOrder(venueOrders[0].id, false);
        render();
        return;
      }
      if (target.dataset.posOrder) {
        Audio.sfx.bell();
        loadPosOrder(target.dataset.posOrder, true);
        render();
        return;
      }
      if (target.id === 'btn-pos-play' || target.id === 'btn-pos-replay-result') {
        playCurrentPosAudio(false);
        return;
      }
      if (target.id === 'btn-pos-slow') {
        playCurrentPosAudio(true);
        return;
      }
      if (target.id === 'btn-pos-hint') {
        Audio.sfx.tap();
        state.pos.showHints = !state.pos.showHints;
        render();
        return;
      }
      if (target.id === 'btn-pos-peek') {
        Audio.sfx.tap();
        state.pos.showTranscript = !state.pos.showTranscript;
        render();
        return;
      }
      if (target.dataset.posCat) {
        Audio.sfx.tap();
        state.pos.activeCat = target.dataset.posCat;
        render();
        return;
      }
      if (target.id === 'btn-pos-toggle-zh') {
        const cur = Storage.getSettings().showPosZh !== false;
        Storage.updateSettings({ showPosZh: !cur });
        Audio.sfx.tap();
        render();
        return;
      }
      if (target.dataset.posAdd) {
        addPosMenuItem(target.dataset.posAdd);
        return;
      }
      if (target.dataset.modGroup && target.dataset.modId) {
        togglePosModifier(target.dataset.modGroup, target.dataset.modId);
        return;
      }
      if (target.id === 'btn-clear-line-mods') {
        const line = state.pos.ticket.items.find((it) => it.uid === state.pos.selectedLineUid);
        if (line) {
          line.mods = [];
          Audio.sfx.remove();
          render();
        }
        return;
      }
      if (target.dataset.orderType) {
        Audio.sfx.tap();
        state.pos.ticket.orderType = target.dataset.orderType;
        state.pos.orderTypeWarn = false;
        render();
        return;
      }
      if (target.dataset.qtyDelta) {
        e.stopPropagation();
        const uid = Number(target.dataset.lineUid);
        const delta = Number(target.dataset.qtyDelta);
        const line = state.pos.ticket.items.find((it) => it.uid === uid);
        if (line) {
          line.qty = Math.max(1, Math.min(9, line.qty + delta));
          Audio.sfx.tap();
          render();
        }
        return;
      }
      if (target.dataset.delLine) {
        e.stopPropagation();
        const uid = Number(target.dataset.delLine);
        state.pos.ticket.items = state.pos.ticket.items.filter((it) => it.uid !== uid);
        if (state.pos.selectedLineUid === uid) {
          const last = state.pos.ticket.items[state.pos.ticket.items.length - 1];
          state.pos.selectedLineUid = last ? last.uid : null;
        }
        Audio.sfx.remove();
        render();
        return;
      }
      if (target.dataset.selectLine) {
        state.pos.selectedLineUid = Number(target.dataset.selectLine);
        Audio.sfx.tap();
        render();
        return;
      }
      if (target.id === 'btn-pos-clear') {
        state.pos.ticket = { orderType: '', items: [] };
        state.pos.selectedLineUid = null;
        state.pos.result = null;
        Audio.sfx.remove();
        render();
        return;
      }
      if (target.id === 'btn-pos-submit' || target.id === 'btn-mobile-quick-submit') {
        submitPosTicket();
        return;
      }
      if (target.id === 'btn-mobile-jump-receipt') {
        const el = document.getElementById('pos-receipt-card');
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
      if (target.id === 'btn-pos-retry') {
        loadPosOrder(state.pos.orderId, true);
        render();
        return;
      }
      if (target.id === 'btn-pos-next' && target.dataset.nextOrder) {
        Audio.sfx.bell();
        loadPosOrder(target.dataset.nextOrder, true);
        render();
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      if (target.id === 'btn-pos-switch-venue') {
        const venueIds = Object.keys(Data.POS_VENUES);
        const nextId = venueIds[(venueIds.indexOf(state.pos.venueId) + 1) % venueIds.length];
        const nextOrders = Data.POS_ORDERS.filter((o) => o.venue === nextId);
        Audio.sfx.bell();
        loadPosOrder(nextOrders[0].id, true);
        render();
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      // ---- SPEAKING MODE ----
      if (target.dataset.selectShift) {
        Audio.sfx.bell();
        loadSpeakingShift(target.dataset.selectShift, true);
        render();
        return;
      }
      if (target.dataset.cueMode) {
        Storage.updateSettings({ cueMode: target.dataset.cueMode });
        Audio.sfx.tap();
        render();
        return;
      }
      if (target.dataset.countdown !== undefined) {
        const sec = Number(target.dataset.countdown);
        Storage.updateSettings({ countdownSec: sec });
        state.speaking.timerTotal = sec;
        state.speaking.timerLeft = sec;
        clearSpeakingTimer();
        Audio.sfx.tap();
        render();
        return;
      }
      if (target.dataset.spkInput) {
        Audio.stopRecognition();
        state.speaking.recording = false;
        state.speaking.inputMode = target.dataset.spkInput;
        Audio.sfx.tap();
        render();
        return;
      }
      if (target.id === 'btn-spk-play-cust') {
        playSpeakingCustomerAudio(false);
        return;
      }
      if (target.id === 'btn-spk-slow-cust') {
        playSpeakingCustomerAudio(true);
        return;
      }
      if (target.id === 'btn-spk-toggle-sub') {
        state.speaking.showCustomerSub = !state.speaking.showCustomerSub;
        Audio.sfx.tap();
        render();
        return;
      }
      if (target.id === 'btn-spk-mic') {
        toggleMicRecording();
        return;
      }
      if (target.id === 'btn-dictation-clear') {
        state.speaking.dictationDraft = '';
        Audio.sfx.tap();
        render();
        return;
      }
      if (target.id === 'btn-dictation-submit') {
        const inp = document.getElementById('spk-dictation-input');
        const text = ((inp ? inp.value : state.speaking.dictationDraft) || '').trim();
        if (!text) {
          Audio.sfx.error();
          showToast('请先用手机键盘 🎤 语音听写或输入你的英文回复！');
          return;
        }
        state.speaking.dictationDraft = text;
        clearSpeakingTimer();
        evaluateSpeakingInput(text, 'dictation');
        return;
      }
      if (target.dataset.spkChoice !== undefined) {
        submitSpeakingClickChoice(Number(target.dataset.spkChoice));
        return;
      }
      if (target.id === 'btn-spk-retry') {
        prepareSpeakingTurn(false);
        render();
        return;
      }
      if (target.id === 'btn-spk-next') {
        advanceSpeakingTurn();
        return;
      }
      if (target.id === 'btn-spk-restart-shift') {
        loadSpeakingShift(state.speaking.shiftId, true);
        render();
        return;
      }

      // ---- STORY MODE ----
      if (target.dataset.selectEp) {
        Audio.sfx.bell();
        loadStoryEpisode(target.dataset.selectEp, true);
        render();
        return;
      }
      if (target.id === 'btn-story-play') {
        playStoryCustomerAudio(false);
        return;
      }
      if (target.id === 'btn-story-slow') {
        playStoryCustomerAudio(true);
        return;
      }
      if (target.id === 'btn-story-toggle-zh') {
        state.story.showZh = !state.story.showZh;
        Audio.sfx.tap();
        render();
        return;
      }
      if (target.dataset.storyChoose) {
        chooseStoryOption(target.dataset.storyChoose);
        return;
      }
      if (target.id === 'btn-story-next') {
        advanceStoryStep();
        return;
      }
      if (target.id === 'btn-story-restart') {
        loadStoryEpisode(state.story.episodeId, true);
        render();
        return;
      }

      // ---- MODAL ACTIONS ----
      if (target.dataset.pbTab) {
        state.modal.pbTab = target.dataset.pbTab;
        state.modal.flashFlipped = false;
        Audio.sfx.tap();
        renderModal();
        return;
      }
      if (target.dataset.pbCat) {
        state.modal.pbCategory = target.dataset.pbCat;
        Audio.sfx.tap();
        renderModal();
        return;
      }
      if (target.id === 'btn-flash-flip') {
        state.modal.flashFlipped = !state.modal.flashFlipped;
        Audio.sfx.tap();
        renderModal();
        return;
      }
      if (target.id === 'btn-flash-prev') {
        const st = Storage.getState();
        const pool = st.savedPhrases.length >= 3 ? st.savedPhrases : Data.CORE_PHRASEBOOK;
        state.modal.flashIndex = (state.modal.flashIndex - 1 + pool.length) % pool.length;
        state.modal.flashFlipped = false;
        renderModal();
        return;
      }
      if (target.id === 'btn-flash-next') {
        const st = Storage.getState();
        const pool = st.savedPhrases.length >= 3 ? st.savedPhrases : Data.CORE_PHRASEBOOK;
        state.modal.flashIndex = (state.modal.flashIndex + 1) % pool.length;
        state.modal.flashFlipped = false;
        renderModal();
        return;
      }
      if (target.dataset.delMistake) {
        Storage.removeMistake(target.dataset.delMistake);
        Audio.sfx.tap();
        renderModal();
        return;
      }
      if (target.dataset.retryMistake) {
        const m = Storage.getState().mistakes.find((x) => x.id === target.dataset.retryMistake);
        closeModal();
        if (m && m.type === 'pos') {
          navigate('pos', { venueId: m.venueId, orderId: m.refId });
          setTimeout(() => playCurrentPosAudio(false), 260);
        } else if (m && m.type === 'story') {
          navigate('story', { episodeId: m.refId });
          setTimeout(() => playStoryCustomerAudio(false), 260);
        }
        return;
      }
      if (target.dataset.audioMode) {
        Storage.updateSettings({ audioMode: target.dataset.audioMode });
        Audio.sfx.tap();
        renderModal();
        showToast(target.dataset.audioMode === 'neural' ? '🎙️ 已切换为内置高清真人语音' : '💻 已切换为系统浏览器语音');
        return;
      }
      if (target.id === 'btn-test-voice') {
        Audio.speak('Welcome in! What can I get started for you today?');
        return;
      }
      if (target.id === 'btn-toggle-sfx') {
        const cur = Storage.getSettings().sfxEnabled !== false;
        Storage.updateSettings({ sfxEnabled: !cur });
        if (!cur) Audio.sfx.bell();
        renderModal();
        return;
      }
      if (target.dataset.pickLan) {
        state.modal.selectedLanUrl = target.dataset.pickLan;
        Audio.sfx.tap();
        renderModal();
        return;
      }
      if (target.id === 'btn-copy-lan-url') {
        const codeEl = document.getElementById('lan-url-code');
        const urlText = codeEl ? codeEl.textContent : '';
        if (urlText) {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(urlText).then(() => showToast('📋 已复制手机访问地址！')).catch(() => showToast('请手动长按或选中链接复制'));
          } else {
            showToast('请手动选中上方网址复制');
          }
        }
        return;
      }
      if (target.id === 'btn-reset-progress') {
        if (window.confirm('确定要清空所有练习记录、经验值、小费和收藏句吗？')) {
          Storage.resetAll();
          showToast('已重置所有记录，重新开启实习班次！');
          closeModal();
          render();
        }
        return;
      }
    });

    // Settings inputs (change / input events)
    document.addEventListener('change', (e) => {
      if (e.target.id === 'set-accent') {
        Storage.updateSettings({ accent: e.target.value });
        showToast('已切换英语口音设置');
      } else if (e.target.id === 'set-voice') {
        Storage.updateSettings({ voiceName: e.target.value });
      }
    });

    document.addEventListener('input', (e) => {
      if (e.target.id === 'set-rate') {
        const val = Number(e.target.value);
        Storage.updateSettings({ rate: val });
        const disp = document.getElementById('rate-display');
        if (disp) disp.textContent = `${val.toFixed(2)}x`;
      } else if (e.target.id === 'spk-dictation-input') {
        state.speaking.dictationDraft = e.target.value;
      }
    });
  }

  // ==================== Boot ====================
  function init() {
    loadPosOrder('cafe-1', false);
    prepareSpeakingTurn(false);
    prepareStoryStep(false);
    bindGlobalEvents();
    render();
    if ('serviceWorker' in navigator && (window.location.protocol === 'http:' || window.location.protocol === 'https:')) {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
