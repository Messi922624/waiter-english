/* ============================================================================
   LocalStorage Persistence — Progress, Waiter Rank, Tip Jar, Phrasebook & Log
   ============================================================================ */
window.WaiterStorage = (function () {
  const KEY = 'waiter_english_studio_v1';

  const RANKS = [
    { minXp: 0, title: '见习学徒', enTitle: 'Trainee Server', icon: '🥉' },
    { minXp: 150, title: '熟练服务员', enTitle: 'Junior Server', icon: '🥈' },
    { minXp: 400, title: '金牌服务员', enTitle: 'Senior Server', icon: '🥇' },
    { minXp: 800, title: '值班领班', enTitle: 'Shift Lead', icon: '🏅' },
    { minXp: 1400, title: '传奇店长', enTitle: 'Bistro Master', icon: '👑' }
  ];

  const DEFAULT_STATE = {
    xp: 0,
    tips: 0,
    streak: { count: 0, lastDate: '' },
    posCompleted: {},
    speakingCompleted: {},
    storyCompleted: {},
    savedPhrases: [],
    mistakes: [],
    settings: {
      audioMode: 'neural',
      rate: 0.95,
      accent: 'en-US',
      voiceName: '',
      sfxEnabled: true,
      showPosZh: true,
      countdownSec: 8,
      cueMode: 'skeleton'
    }
  };

  function todayKey() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return JSON.parse(JSON.stringify(DEFAULT_STATE));
      const parsed = JSON.parse(raw);
      return {
        ...JSON.parse(JSON.stringify(DEFAULT_STATE)),
        ...parsed,
        streak: { ...DEFAULT_STATE.streak, ...(parsed.streak || {}) },
        settings: { ...DEFAULT_STATE.settings, ...(parsed.settings || {}) }
      };
    } catch (e) {
      return JSON.parse(JSON.stringify(DEFAULT_STATE));
    }
  }

  let state = load();

  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch (e) {
      // ignore quota error
    }
  }

  function touchStreak() {
    const today = todayKey();
    if (state.streak.lastDate === today) return;
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yKey = `${yesterday.getFullYear()}-${String(yesterday.getMonth() + 1).padStart(2, '0')}-${String(yesterday.getDate()).padStart(2, '0')}`;
    if (state.streak.lastDate === yKey) {
      state.streak.count += 1;
    } else {
      state.streak.count = 1;
    }
    state.streak.lastDate = today;
  }

  function addReward(xpGain, tipGain) {
    touchStreak();
    state.xp = Math.round((state.xp || 0) + xpGain);
    state.tips = Number(((state.tips || 0) + tipGain).toFixed(2));
    save();
  }

  function recordPosResult(orderId, score, stars, tipGain) {
    const prev = state.posCompleted[orderId] || { bestScore: 0, stars: 0, attempts: 0 };
    const isNewBest = score > prev.bestScore;
    state.posCompleted[orderId] = {
      bestScore: Math.max(prev.bestScore, score),
      stars: Math.max(prev.stars, stars),
      attempts: prev.attempts + 1
    };
    const xpGain = Math.round(score * 0.35) + (isNewBest && score === 100 ? 15 : 0);
    addReward(xpGain, tipGain);
    return { xpGain, tipGain };
  }

  function recordSpeakingResult(shiftId, avgScore, stars, tipGain) {
    const prev = state.speakingCompleted[shiftId] || { bestScore: 0, stars: 0, attempts: 0 };
    state.speakingCompleted[shiftId] = {
      bestScore: Math.max(prev.bestScore, avgScore),
      stars: Math.max(prev.stars, stars),
      attempts: prev.attempts + 1
    };
    const xpGain = Math.round(avgScore * 0.5) + 15;
    addReward(xpGain, tipGain);
    return { xpGain, tipGain };
  }

  function recordStoryResult(episodeId, mood, grade, tipGain) {
    const prev = state.storyCompleted[episodeId] || { bestMood: 0, grade: 'C', attempts: 0 };
    state.storyCompleted[episodeId] = {
      bestMood: Math.max(prev.bestMood, mood),
      grade: mood >= prev.bestMood ? grade : prev.grade,
      attempts: prev.attempts + 1
    };
    const xpGain = Math.round(mood * 0.5) + 20;
    addReward(xpGain, tipGain);
    return { xpGain, tipGain };
  }

  function toggleSavedPhrase(phrase) {
    const existsIdx = state.savedPhrases.findIndex((p) => p.en.toLowerCase() === phrase.en.toLowerCase());
    if (existsIdx >= 0) {
      state.savedPhrases.splice(existsIdx, 1);
      save();
      return false;
    }
    state.savedPhrases.unshift({
      en: phrase.en,
      zh: phrase.zh,
      category: phrase.category || '我的收藏',
      addedAt: todayKey()
    });
    save();
    return true;
  }

  function isPhraseSaved(en) {
    return state.savedPhrases.some((p) => p.en.toLowerCase() === String(en || '').toLowerCase());
  }

  function addMistake(entry) {
    // Keep up to 30 most recent unique mistakes
    const filtered = state.mistakes.filter((m) => m.id !== entry.id);
    filtered.unshift({ ...entry, date: todayKey() });
    state.mistakes = filtered.slice(0, 30);
    save();
  }

  function removeMistake(id) {
    state.mistakes = state.mistakes.filter((m) => m.id !== id);
    save();
  }

  function updateSettings(patch) {
    state.settings = { ...state.settings, ...patch };
    save();
  }

  function getRank() {
    let current = RANKS[0];
    let next = RANKS[1];
    for (let i = 0; i < RANKS.length; i++) {
      if (state.xp >= RANKS[i].minXp) {
        current = RANKS[i];
        next = RANKS[i + 1] || null;
      }
    }
    const progressPct = next
      ? Math.min(100, Math.round(((state.xp - current.minXp) / (next.minXp - current.minXp)) * 100))
      : 100;
    return { current, next, progressPct };
  }

  function resetAll() {
    state = JSON.parse(JSON.stringify(DEFAULT_STATE));
    save();
  }

  return {
    getState: () => state,
    getSettings: () => state.settings,
    updateSettings,
    recordPosResult,
    recordSpeakingResult,
    recordStoryResult,
    toggleSavedPhrase,
    isPhraseSaved,
    addMistake,
    removeMistake,
    getRank,
    resetAll
  };
})();
