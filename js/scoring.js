/* ============================================================================
   Scoring Engine — POS Order Ticket Matcher & Spoken English Evaluator
   ============================================================================ */
window.WaiterScoring = (function () {
  // ---------------- POS Order Grading ----------------
  function getMenuItemMap(venue) {
    const map = {};
    venue.menu.forEach((m) => {
      map[m.id] = m;
    });
    return map;
  }

  function getModMap(venue) {
    const map = {};
    venue.modifierGroups.forEach((g) => {
      g.options.forEach((o) => {
        map[o.id] = o;
      });
    });
    return map;
  }

  function gradePosOrder(venue, expected, actual) {
    const menuMap = getMenuItemMap(venue);
    const modMap = getModMap(venue);

    const orderTypeOk = actual.orderType === expected.orderType;

    // Clone actual lines so we can greedily pair each expected line with best matching actual line
    const remainingActual = actual.items.map((it, idx) => ({
      ...it,
      _idx: idx,
      mods: Array.from(new Set(it.mods || []))
    }));

    const lineResults = [];
    let totalPoints = 1; // orderType counts as 1 checkpoint
    let earnedPoints = orderTypeOk ? 1 : 0;

    expected.items.forEach((exp) => {
      const expMods = Array.from(new Set(exp.mods || []));
      // Item presence (2 pts) + Qty (1 pt) + each expected mod (1 pt each)
      const lineMax = 3 + expMods.length;
      totalPoints += lineMax;

      // Find best matching actual item with same itemId
      let bestMatchIndex = -1;
      let bestOverlap = -1;
      remainingActual.forEach((act, idx) => {
        if (act.itemId !== exp.itemId) return;
        const overlap = expMods.filter((m) => act.mods.includes(m)).length;
        const extraPenalty = act.mods.filter((m) => !expMods.includes(m)).length * 0.25;
        const qtyBonus = act.qty === exp.qty ? 0.5 : 0;
        const val = overlap + qtyBonus - extraPenalty;
        if (val > bestOverlap) {
          bestOverlap = val;
          bestMatchIndex = idx;
        }
      });

      const menuInfo = menuMap[exp.itemId] || { name: exp.itemId, zh: exp.itemId, icon: '🍽️' };

      if (bestMatchIndex === -1) {
        lineResults.push({
          status: 'missing',
          itemId: exp.itemId,
          itemName: menuInfo.name,
          itemZh: menuInfo.zh,
          icon: menuInfo.icon,
          expectedQty: exp.qty,
          actualQty: 0,
          matchedMods: [],
          missingMods: expMods.map((id) => modMap[id] || { id, en: id, zh: id }),
          extraMods: []
        });
        return;
      }

      const matchedActual = remainingActual.splice(bestMatchIndex, 1)[0];
      const matchedMods = expMods.filter((m) => matchedActual.mods.includes(m));
      const missingMods = expMods.filter((m) => !matchedActual.mods.includes(m));
      const extraMods = matchedActual.mods.filter((m) => !expMods.includes(m));
      const qtyOk = matchedActual.qty === exp.qty;

      let pts = 2 + (qtyOk ? 1 : 0) + matchedMods.length - extraMods.length * 0.5;
      pts = Math.max(0.5, Math.min(lineMax, pts));
      earnedPoints += pts;

      const isPerfectLine = qtyOk && missingMods.length === 0 && extraMods.length === 0;
      lineResults.push({
        status: isPerfectLine ? 'perfect' : 'partial',
        itemId: exp.itemId,
        itemName: menuInfo.name,
        itemZh: menuInfo.zh,
        icon: menuInfo.icon,
        expectedQty: exp.qty,
        actualQty: matchedActual.qty,
        qtyOk,
        matchedMods: matchedMods.map((id) => modMap[id] || { id, en: id, zh: id }),
        missingMods: missingMods.map((id) => modMap[id] || { id, en: id, zh: id }),
        extraMods: extraMods.map((id) => modMap[id] || { id, en: id, zh: id })
      });
    });

    // Extra items wrongly added (e.g., fell for customer's "scratch the cola" self-correction!)
    const extraItems = remainingActual.map((act) => {
      const menuInfo = menuMap[act.itemId] || { name: act.itemId, zh: act.itemId, icon: '🍽️' };
      return {
        itemId: act.itemId,
        itemName: menuInfo.name,
        itemZh: menuInfo.zh,
        icon: menuInfo.icon,
        qty: act.qty,
        mods: act.mods.map((id) => modMap[id] || { id, en: id, zh: id })
      };
    });

    // Deduct penalty for extra items
    const extraPenaltyPts = extraItems.length * 1.5;
    const rawRatio = Math.max(0, (earnedPoints - extraPenaltyPts) / Math.max(1, totalPoints));
    const perfect =
      orderTypeOk &&
      extraItems.length === 0 &&
      lineResults.every((r) => r.status === 'perfect');

    const score = perfect ? 100 : Math.min(99, Math.round(rawRatio * 100));
    const stars = score === 100 ? 3 : score >= 75 ? 2 : score >= 50 ? 1 : 0;

    return {
      score,
      stars,
      perfect,
      orderTypeOk,
      expectedOrderType: expected.orderType,
      actualOrderType: actual.orderType,
      lineResults,
      extraItems
    };
  }

  // ---------------- Spoken English Evaluator ----------------
  const CONTRACTIONS = [
    [/\bi'm\b/g, 'i am'],
    [/\bi'll\b/g, 'i will'],
    [/\bi'd\b/g, 'i would'],
    [/\bi've\b/g, 'i have'],
    [/\byou're\b/g, 'you are'],
    [/\byou'll\b/g, 'you will'],
    [/\byou'd\b/g, 'you would'],
    [/\bit's\b/g, 'it is'],
    [/\bthat's\b/g, 'that is'],
    [/\bwhat's\b/g, 'what is'],
    [/\bhere's\b/g, 'here is'],
    [/\bthere's\b/g, 'there is'],
    [/\bwe're\b/g, 'we are'],
    [/\bwe'll\b/g, 'we will'],
    [/\blet's\b/g, 'let us'],
    [/\bdon't\b/g, 'do not'],
    [/\bdoesn't\b/g, 'does not'],
    [/\bdidn't\b/g, 'did not'],
    [/\bwon't\b/g, 'will not'],
    [/\bcan't\b/g, 'can not'],
    [/\bcannot\b/g, 'can not'],
    [/\bwouldn't\b/g, 'would not'],
    [/\bshouldn't\b/g, 'should not'],
    [/\bain't\b/g, 'is not'],
    [/\bwanna\b/g, 'want to'],
    [/\bgonna\b/g, 'going to']
  ];

  const NUMBER_WORDS = {
    '0': 'zero', '1': 'one', '2': 'two', '3': 'three', '4': 'four',
    '5': 'five', '6': 'six', '7': 'seven', '8': 'eight', '9': 'nine',
    '10': 'ten', '15': 'fifteen', '20': 'twenty', '25': 'twenty five', '30': 'thirty', '50': 'fifty'
  };

  function normalizeText(str) {
    let s = String(str || '').toLowerCase().replace(/[’‘]/g, "'");
    CONTRACTIONS.forEach(([regex, rep]) => {
      s = s.replace(regex, rep);
    });
    s = s.replace(/[^a-z0-9\s]/g, ' ');
    Object.keys(NUMBER_WORDS).forEach((num) => {
      s = s.replace(new RegExp('\\b' + num + '\\b', 'g'), NUMBER_WORDS[num]);
    });
    return s.replace(/\s+/g, ' ').trim();
  }

  function levenshtein(a, b) {
    const m = a.length;
    const n = b.length;
    const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
    for (let i = 0; i <= m; i++) dp[i][0] = i;
    for (let j = 0; j <= n; j++) dp[0][j] = j;
    for (let i = 1; i <= m; i++) {
      for (let j = 1; j <= n; j++) {
        const cost = a[i - 1] === b[j - 1] ? 0 : 1;
        dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
      }
    }
    return dp[m][n];
  }

  function wordSimilarity(a, b) {
    if (a === b) return 1;
    if (!a || !b) return 0;
    // Allow simple plural/tense tolerance (e.g. menu/menus, iced/ice, warmed/warm)
    if (a + 's' === b || b + 's' === a || a + 'd' === b || b + 'd' === a || a + 'ed' === b || b + 'ed' === a) {
      return 0.92;
    }
    const maxLen = Math.max(a.length, b.length);
    const dist = levenshtein(a, b);
    return Math.max(0, 1 - dist / maxLen);
  }

  function evaluateAgainstRef(spokenNorm, refOriginal) {
    const refNorm = normalizeText(refOriginal);
    const spokenWords = spokenNorm ? spokenNorm.split(' ') : [];
    const refWords = refNorm ? refNorm.split(' ') : [];

    const usedSpoken = new Set();
    const tokens = refOriginal.trim().split(/\s+/);
    let weightedHits = 0;

    // Build word-level feedback based on original display tokens
    const tokenFeedback = tokens.map((rawToken) => {
      const normSub = normalizeText(rawToken);
      const subWords = normSub ? normSub.split(' ') : [];
      if (subWords.length === 0) return { word: rawToken, status: 'hit' };

      let bestSubScore = 0;
      subWords.forEach((rw) => {
        let bestIdx = -1;
        let bestSim = 0;
        spokenWords.forEach((sw, idx) => {
          if (usedSpoken.has(idx)) return;
          const sim = wordSimilarity(rw, sw);
          if (sim > bestSim) {
            bestSim = sim;
            bestIdx = idx;
          }
        });
        if (bestSim >= 0.72 && bestIdx !== -1) {
          usedSpoken.add(bestIdx);
        }
        bestSubScore += bestSim;
      });
      const avgSim = bestSubScore / subWords.length;
      if (avgSim >= 0.85) {
        weightedHits += 1;
        return { word: rawToken, status: 'hit' };
      }
      if (avgSim >= 0.65) {
        weightedHits += 0.65;
        return { word: rawToken, status: 'close' };
      }
      return { word: rawToken, status: 'miss' };
    });

    const coverage = tokens.length > 0 ? weightedHits / tokens.length : 0;
    // Slight penalty if user spoke way too many unrelated words
    const lenRatio = spokenWords.length / Math.max(1, refWords.length);
    const verbosityPenalty = lenRatio > 1.8 ? Math.min(0.18, (lenRatio - 1.8) * 0.08) : 0;

    return {
      ref: refOriginal,
      ratio: Math.max(0, Math.min(1, coverage - verbosityPenalty)),
      tokenFeedback
    };
  }

  function gradeSpokenResponse(spokenText, turn) {
    const spokenNorm = normalizeText(spokenText);
    const spokenWords = spokenNorm ? spokenNorm.split(' ') : [];
    const refs = turn.accepted && turn.accepted.length > 0 ? turn.accepted : [turn.targetEn];

    let bestEval = null;
    refs.forEach((ref) => {
      const ev = evaluateAgainstRef(spokenNorm, ref);
      if (!bestEval || ev.ratio > bestEval.ratio) {
        bestEval = ev;
      }
    });

    // Keyword hits check
    const keywords = turn.keywords || [];
    let keywordHits = 0;
    keywords.forEach((kw) => {
      const kNorm = normalizeText(kw);
      const hit = spokenWords.some((sw) => wordSimilarity(sw, kNorm) >= 0.75);
      if (hit) keywordHits += 1;
    });

    const kwRatio = keywords.length > 0 ? keywordHits / keywords.length : bestEval.ratio;
    // Blend 68% sentence similarity + 32% core keyword accuracy (rewards valid natural paraphrasing!)
    const blended = bestEval.ratio * 0.68 + kwRatio * 0.32;
    const score = spokenWords.length === 0 ? 0 : Math.min(100, Math.round(blended * 100));
    const stars = score >= 85 ? 3 : score >= 65 ? 2 : score >= 45 ? 1 : 0;

    let feedbackZh = '';
    if (score >= 90) {
      feedbackZh = '太地道了！发音清晰、用词精准，外国客人瞬间秒懂！';
    } else if (score >= 75) {
      feedbackZh = '表达很自然！核心意思完全到位，可以跟读一遍参考句打磨连读。';
    } else if (score >= 55) {
      feedbackZh = '基本沟通成功，但漏掉了几个关键表达（见下方红色词汇），建议再试一次！';
    } else {
      feedbackZh = '关键词命中较少，先点击听一遍标准示范，然后跟着大声开口试试看！';
    }

    return {
      spokenText,
      score,
      stars,
      bestRef: bestEval.ref,
      tokenFeedback: bestEval.tokenFeedback,
      keywordHits,
      keywordTotal: keywords.length,
      feedbackZh
    };
  }

  return {
    gradePosOrder,
    gradeSpokenResponse
  };
})();
