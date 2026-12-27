/* Concept Clash — expandable chapter-keyed question database.
   - Preserves existing questions from questions.js (mapped by chapter id).
   - New chapters start with an empty question array — no dummy questions.
   - Add questions/topics or new chapters at runtime via the Syllabus screen
     or window.CC_QUESTION_DB.addQuestion(chapterId, {...}).
   - User-added questions persist in localStorage under cc_question_bank_v1.
   - Editing seed questions later: add to questions.js using the chapter id,
     or call QDB.addQuestions(chapterId, [...]). No rebuild needed. */
(function () {
  'use strict';
  const STORE_KEY = 'cc_question_bank_v1';
  const SYL = window.CC_SYLLABUS;
  if (!SYL) return;

  function loadCustom() {
    try {
      const v = JSON.parse(localStorage.getItem(STORE_KEY) || 'null');
      if (v && typeof v === 'object' && !Array.isArray(v)) return v;
    } catch (_) {}
    return {};
  }
  function saveCustom() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(custom)); } catch (_) {}
  }

  /* Seed questions come from questions.js (legacy CC_CHAPTERS) and the
     curated NEET bank in neet-questions.js (CC_NEET_QUESTIONS). */
  const seed = {};
  const legacy = Array.isArray(window.CC_CHAPTERS) ? window.CC_CHAPTERS : [];
  legacy.forEach(ch => {
    if (!ch || !ch.id || !Array.isArray(ch.questions)) return;
    if (!SYL.getChapter(ch.id)) return;
    seed[ch.id] = ch.questions.map(q => ({
      id: q.id || ('seed-' + ch.id + '-' + Math.random().toString(36).slice(2)),
      q: q.q, opts: Array.isArray(q.opts) ? q.opts.slice() : [],
      ans: +q.ans || 0, exp: q.exp || '', diff: q.diff || 'medium',
      topic: q.topic || undefined
    }));
  });
  const curated = window.CC_NEET_QUESTIONS && typeof window.CC_NEET_QUESTIONS === 'object'
    ? window.CC_NEET_QUESTIONS : {};
  Object.keys(curated).forEach(chId => {
    if (!SYL.getChapter(chId) || !Array.isArray(curated[chId])) return;
    const existing = seed[chId] || [];
    const known = new Set(existing.map(q => q.id));
    curated[chId].forEach(raw => {
      const q = normalizeQuestion(raw, chId);
      if (!q || known.has(q.id)) return;
      known.add(q.id);
      existing.push(q);
    });
    seed[chId] = existing;
  });

  let custom = loadCustom();

  function normalizeQuestion(raw, chapterId) {
    if (!raw || typeof raw !== 'object') return null;
    const q = String(raw.q || '').trim();
    const opts = Array.isArray(raw.opts) ? raw.opts.map(o => String(o).trim()) : [];
    if (!q || opts.length !== 4 || opts.some(o => !o)) return null;
    const ans = Number(raw.ans);
    if (!Number.isInteger(ans) || ans < 0 || ans > 3) return null;
    const diff = ['easy', 'medium', 'hard'].indexOf(raw.diff) >= 0 ? raw.diff : 'medium';
    return {
      id: raw.id || ('custom-' + chapterId + '-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6)),
      q, opts, ans,
      exp: String(raw.exp || '').trim(),
      diff,
      topic: raw.topic ? String(raw.topic) : undefined
    };
  }

  function getQuestions(chapterId) {
    if (!chapterId || !SYL.getChapter(chapterId)) return [];
    const base = (seed[chapterId] || []).map(q => ({ ...q, opts: q.opts.slice(), custom: false }));
    const own = (custom[chapterId] || []).map(q => ({ ...q, opts: q.opts.slice(), custom: true }));
    return base.concat(own);
  }

  function count(chapterId) { return getQuestions(chapterId).length; }

  function getBonusTopics(chapterId) {
    const s = new Set();
    (seed[chapterId] || []).forEach(q => { if (q.topic) s.add(q.topic); });
    return Array.from(s);
  }

  function getSeedBank() { return seed; }

  function addQuestion(chapterId, data) {
    if (!SYL.getChapter(chapterId)) return null;
    const q = normalizeQuestion(data, chapterId);
    if (!q) return null;
    custom[chapterId] = (custom[chapterId] || []).concat([q]);
    saveCustom();
    return { ...q, opts: q.opts.slice(), custom: true };
  }

  function addQuestions(chapterId, list) {
    if (!SYL.getChapter(chapterId) || !Array.isArray(list)) return 0;
    const clean = list.map(x => normalizeQuestion(x, chapterId)).filter(Boolean);
    if (!clean.length) return 0;
    custom[chapterId] = (custom[chapterId] || []).concat(clean);
    saveCustom();
    return clean.length;
  }

  function deleteQuestion(chapterId, questionId) {
    const list = custom[chapterId] || [];
    const next = list.filter(q => q.id !== questionId);
    if (next.length === list.length) return false;
    if (next.length) custom[chapterId] = next; else delete custom[chapterId];
    saveCustom();
    return true;
  }

  function exportBank() {
    return { version: 1, key: 'cc_question_bank_v1', questions: custom };
  }

  function importBank(input) {
    let data = input;
    if (typeof input === 'string') {
      try { data = JSON.parse(input); } catch (_) { return 0; }
    }
    if (!data || typeof data !== 'object') return 0;
    const qs = data.questions && typeof data.questions === 'object' ? data.questions : data;
    let added = 0;
    Object.keys(qs).forEach(chId => {
      if (!SYL.getChapter(chId) || !Array.isArray(qs[chId])) return;
      qs[chId].forEach(raw => {
        const q = normalizeQuestion(raw, chId);
        if (!q) return;
        if ((custom[chId] || []).some(x => x.id === q.id)) return;
        custom[chId] = (custom[chId] || []).concat([q]);
        added++;
      });
    });
    if (added) saveCustom();
    return added;
  }

  function allChapterCounts() {
    const out = {};
    SYL.allChapters().forEach(c => { out[c.id] = count(c.id); });
    return out;
  }

  window.CC_QUESTION_DB = {
    getQuestions, count, addQuestion, addQuestions, deleteQuestion,
    exportBank, importBank, allChapterCounts, getBonusTopics, getSeedBank,
    getCustomBank: () => custom,
    replaceCustomBank: bank => {
      custom = {};
      if (bank && typeof bank === 'object' && !Array.isArray(bank)) {
        Object.keys(bank).forEach(chId => {
          if (!SYL.getChapter(chId) || !Array.isArray(bank[chId])) return;
          const list = bank[chId].map(raw => normalizeQuestion(raw, chId)).filter(Boolean);
          if (list.length) custom[chId] = list;
        });
      }
      saveCustom();
      return custom;
    },
    mergeCustomBank: bank => {
      let added = 0;
      if (bank && typeof bank === 'object' && !Array.isArray(bank)) {
        Object.keys(bank).forEach(chId => {
          if (!SYL.getChapter(chId) || !Array.isArray(bank[chId])) return;
          bank[chId].forEach(raw => {
            const q = normalizeQuestion(raw, chId);
            if (!q || (custom[chId] || []).some(x => x.id === q.id)) return;
            custom[chId] = (custom[chId] || []).concat([q]);
            added++;
          });
        });
      }
      if (added) saveCustom();
      return added;
    },
    getSeedCount: chapterId => (seed[chapterId] || []).length,
    getCustomCount: chapterId => (custom[chapterId] || []).length
  };
})();
