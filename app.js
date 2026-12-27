/* Concept Clash — application controller (no dependencies). */
(function () {
  'use strict';

  const SYL = window.CC_SYLLABUS;
  const QDB = window.CC_QUESTION_DB;
  const API = '/api';
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  if (!SYL || !QDB) {
    document.getElementById('root').innerHTML = '<div class="page"><div class="card card-pad">Could not load Concept Clash data. Please refresh.</div></div>';
    return;
  }

  const ICONS = {
    home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M9.5 21v-6h5v6"/></svg>',
    book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 5.5v15"/><path d="M8 8h8M8 12h5"/></svg>',
    bolt: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="m13 2-8 12h6l-1 8 8-12h-6z"/></svg>',
    swords: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="m4 4 12 12M4 4H2m2 0v2"/><path d="m20 4-12 12M20 4h2m-2 0v2"/><path d="m14 14 3 3M10 14l-3 3"/><path d="m17 17 3 3M7 17l-3 3"/></svg>',
    trophy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v5M8 21h8M9 18h6"/></svg>',
    repeat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M17 2l4 4-4 4"/><path d="M3 11V9a3 3 0 0 1 3-3h15"/><path d="M7 22l-4-4 4-4"/><path d="M21 13v2a3 3 0 0 1-3 3H3"/></svg>',
    flame: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 22c4 0 7-2.8 7-7 0-3-1.5-5-3.5-6.5C15 10 13 8 13 4.5 9.5 6 5 10 5 15c0 4.2 3 7 7 7z"/><path d="M12 22c-1.8 0-3-1.3-3-3 0-1.4.8-2.3 1.7-3.1.7 1 1.4 1.1 1.4 2.3 0 .9.7 1.3 1 1.4.4 1.1 0 2.4-1.1 2.4z"/></svg>',
    bookmark: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M6 3h12v18l-6-4-6 4z"/></svg>',
    user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.5-6 8-6s8 2 8 6"/></svg>',
    plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 5v14M5 12h14"/></svg>',
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
    clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m4 12 5 5L20 6"/></svg>',
    x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    download: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 3v12M7 11l5 5 5-5M4 21h16"/></svg>',
    logout: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M10 4H4v16h6M15 8l4 4-4 4M8 12h11"/></svg>',
    copy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/></svg>'
  };

  const ROUTE_TITLES = { home: 'Home', syllabus: 'Syllabus', practice: 'Practice', battle: '1v1 Battle', leaderboard: 'Leaderboard', revision: 'Revision', quiz: 'Practice' };
  const ROUTES = ['home', 'syllabus', 'practice', 'battle', 'leaderboard', 'revision'];
  const LB_KEY = 'cc_study_guest_v1';
  const MASTERY_KEY = 'cc_mastery_v1';
  const GUEST_DAILY_KEY = 'cc_guest_daily_v1';
  const QN = 10;
  const QTIME = 45;

  function readLS(key, fallback) {
    try { const v = JSON.parse(localStorage.getItem(key)); return v == null ? fallback : v; } catch (_) { return fallback; }
  }
  function writeLS(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (_) { /* storage may be unavailable */ }
  }
  function uid(prefix) { return prefix + '-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 7); }
  function fmtSec(sec) { const s = Math.max(0, Math.ceil(sec)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }
  function pct(a, b) { return b ? Math.round((a / b) * 100) : 0; }
  function shuffle(list) {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }
  function localDate() { return new Date().toISOString().slice(0, 10); }
  function nowMs() { return Date.now() + (S.serverOffset || 0); }

  const gStudy = readLS(LB_KEY, { bookmarks: [], mistakes: [] });
  const S = {
    booted: false, bootErr: '',
    user: null, serverOffset: 0, syncing: false, syncingMsg: '',
    route: 'home', search: '', subject: 'physics', openChapter: {}, dbOpen: {},
    bookmarks: Array.isArray(gStudy.bookmarks) ? gStudy.bookmarks : [],
    mistakes: Array.isArray(gStudy.mistakes) ? gStudy.mistakes : [],
    guestDaily: readLS(GUEST_DAILY_KEY, {}),
    mastery: readLS(MASTERY_KEY, {}),
    leaderboard: null, lbExam: 'ALL', lbLoading: false,
    modal: null, modalData: {}, formErr: '',
    practice: null, practiceTimer: null,
    room: null, roomPhase: null, roomCode: null, roomIdx: 0, roomFeedback: {},
    roomQStart: {}, roomBusy: false, roomTick: null, roomSSE: null, roomJoinCode: '',
    battleMode: 'same', battleCh: '', battleOppCh: '', battleCount: 5, battleErr: '',
    online: navigator.onLine, installPrompt: null, toastTimer: null
  };

  /* ---------------- API + sync ---------------- */
  async function api(path, opts) {
    const o = Object.assign({ credentials: 'same-origin' }, opts || {});
    o.headers = Object.assign({ 'X-Requested-With': 'ConceptClash' }, o.headers || {});
    if (o.body && typeof o.body !== 'string' && !(o.body instanceof FormData)) {
      o.headers['Content-Type'] = 'application/json';
      o.body = JSON.stringify(o.body);
    }
    let res;
    try { res = await fetch(API + path, o); }
    catch (_) { return { ok: false, status: 0, data: { error: 'Network error. Please check your connection.' } }; }
    const txt = await res.text();
    let data = {};
    try { data = txt ? JSON.parse(txt) : {}; } catch (_) { data = { error: 'Unexpected server response.' }; }
    return { ok: res.ok, status: res.status, data };
  }

  function toast(msg, isErr) {
    const el = $('#toast');
    if (!el) return;
    el.textContent = msg;
    el.className = 'toast show' + (isErr ? ' err' : '');
    clearTimeout(S.toastTimer);
    S.toastTimer = setTimeout(() => { el.className = 'toast'; }, 2600);
  }

  function setGuestStudy() {
    const g = readLS(LB_KEY, { bookmarks: [], mistakes: [] });
    S.bookmarks = Array.isArray(g.bookmarks) ? g.bookmarks : [];
    S.mistakes = Array.isArray(g.mistakes) ? g.mistakes : [];
  }

  function saveStudyLocal() {
    writeLS(LB_KEY, { bookmarks: S.bookmarks, mistakes: S.mistakes });
  }

  let studySaveTimer = null;
  function persistStudy(immediate) {
    if (!S.user) { saveStudyLocal(); return; }
    clearTimeout(studySaveTimer);
    const run = async () => {
      const r = await api('/study', { method: 'PUT', body: { bookmarks: S.bookmarks, mistakes: S.mistakes } });
      if (r.ok && r.data.user) S.user = r.data.user;
      else if (!r.ok) toast(r.data.error || 'Could not sync study list.', true);
    };
    if (immediate) return run(); else studySaveTimer = setTimeout(run, 350);
  }

  let contentTimer = null;
  function persistContent(immediate) {
    if (!S.user) return Promise.resolve();
    clearTimeout(contentTimer);
    const run = async () => {
      S.syncing = true; renderTopbar();
      const r = await api('/content', { method: 'PUT', body: { questionBank: QDB.getCustomBank(), syllabus: SYL.getCustomData() } });
      S.syncing = false; renderTopbar();
      if (r.ok) { S.syncingMsg = 'Synced to cloud'; toast('Saved and synced to your account.'); }
      else toast(r.data.error || 'Cloud sync failed — saved on this device only.', true);
    };
    if (immediate) return run();
    contentTimer = setTimeout(run, 300);
    return Promise.resolve();
  }

  function applyServerContent(data) {
    if (!data) return false;
    const bank = data.questionBank;
    const syl = data.syllabus;
    let applied = false;
    if (bank && typeof bank === 'object' && Object.keys(bank).length) { QDB.replaceCustomBank(bank); applied = true; }
    if (syl && typeof syl === 'object' && ((syl.chapters && syl.chapters.length) || (syl.topics && syl.topics.length))) { SYL.replaceCustomData(syl); applied = true; }
    return applied;
  }

  async function syncAfterAuth() {
    applyServerContent({});
    const localBank = QDB.getCustomBank();
    const localSyl = SYL.getCustomData();
    const localBookmarks = S.bookmarks.slice();
    const localMistakes = S.mistakes.slice();
    const hadGuestStudy = localBookmarks.length || localMistakes.length;
    const r = await api('/content');
    const serverApplied = r.ok ? applyServerContent(r.data) : false;
    if (r.ok) {
      const serverBank = r.data.questionBank || {};
      const serverSyl = r.data.syllabus || {};
      if (!Object.keys(serverBank).length && Object.keys(localBank).length) await persistContent(true);
      if (!(serverSyl.chapters && serverSyl.chapters.length) && (localSyl.chapters.length || localSyl.topics.length)) await persistContent(true);
    }
    if (hadGuestStudy && !S.bookmarks.length && !S.mistakes.length) {
      S.bookmarks = localBookmarks; S.mistakes = localMistakes;
      await persistStudy(true);
    }
    if (serverApplied) toast('Your cloud data was restored.');
  }

  /* ---------------- Auth ---------------- */
  async function handleAuthSubmit(e) {
    e.preventDefault();
    const form = e.target;
    const fd = new FormData(form);
    const mode = S.modalData.mode || 'login';
    const payload = { username: String(fd.get('username') || '').trim(), password: String(fd.get('password') || '') };
    if (mode === 'register') payload.exam = String(fd.get('exam') || 'NEET');
    S.formErr = '';
    const btn = form.querySelector('button[type="submit"]');
    if (btn) { btn.disabled = true; btn.innerHTML = '<span class="spinner"></span> Please wait…'; }
    const r = await api('/auth/' + (mode === 'register' ? 'register' : 'login'), { method: 'POST', body: payload });
    if (!r.ok) {
      S.formErr = r.data.error || 'Authentication failed.';
      renderModal();
      return;
    }
    if (typeof r.data.serverTime === 'number') S.serverOffset = r.data.serverTime - Date.now();
    S.user = r.data.user;
    S.bookmarks = Array.isArray(S.user.bookmarks) ? S.user.bookmarks : [];
    S.mistakes = Array.isArray(S.user.mistakes) ? S.user.mistakes : [];
    S.modal = null; S.modalData = {}; S.formErr = '';
    await syncAfterAuth();
    toast('Welcome, ' + S.user.username + '!');
    closeRoomSSE();
    if (S.route === 'leaderboard') loadLeaderboard(); else if (S.route === 'battle') render();
    render();
  }

  async function logout() {
    await api('/auth/logout', { method: 'POST' });
    S.user = null;
    setGuestStudy();
    closeRoomSSE();
    S.room = null; S.roomPhase = null;
    S.modal = null; S.modalData = {};
    toast('Signed out. Progress remains saved on this device.');
    if (S.route === 'battle') render(); else render();
  }

  /* ---------------- Content helpers ---------------- */
  function allChapters() { return SYL.allChapters(); }
  function chapterTitle(id) { const c = SYL.getChapter(id); return c ? c.title : 'Chapter'; }
  function findQuestion(chapterId, questionId) {
    return QDB.getQuestions(chapterId).find((q) => q.id === questionId) || null;
  }
  function isBookmarked(chapterId, questionId) {
    return S.bookmarks.some((b) => b.chapterId === chapterId && b.questionId === questionId);
  }
  function toggleBookmark(chapterId, questionId) {
    const i = S.bookmarks.findIndex((b) => b.chapterId === chapterId && b.questionId === questionId);
    if (i >= 0) { S.bookmarks.splice(i, 1); toast('Bookmark removed.'); }
    else { S.bookmarks.unshift({ chapterId, questionId, at: localDate() }); toast('Bookmarked for revision.'); }
    persistStudy();
    render();
  }
  function recordMistake(chapterId, questionId, picked) {
    const i = S.mistakes.findIndex((m) => m.chapterId === chapterId && m.questionId === questionId);
    const entry = { chapterId, questionId, picked, at: localDate() };
    if (i >= 0) S.mistakes.splice(i, 1);
    S.mistakes.unshift(entry);
    if (S.mistakes.length > 120) S.mistakes.length = 120;
    persistStudy();
  }
  function removeMistake(chapterId, questionId) {
    S.mistakes = S.mistakes.filter((m) => !(m.chapterId === chapterId && m.questionId === questionId));
    persistStudy();
  }
  function saveMastery(chapterId, percent) {
    if (!chapterId) return;
    const old = S.mastery[chapterId];
    S.mastery[chapterId] = { best: Math.max(old ? old.best || 0 : 0, percent), last: percent, at: localDate() };
    writeLS(MASTERY_KEY, S.mastery);
  }
  function getMastery(chapterId) { return (S.mastery[chapterId] && S.mastery[chapterId].best) || 0; }
  function totals() {
    let questions = 0, custom = 0;
    allChapters().forEach((c) => { const n = QDB.count(c.id); questions += n; custom += QDB.getCustomCount(c.id); });
    return { chapters: allChapters().length, topics: SYL.getTopicCount(), questions, custom };
  }
  function dailyDone() {
    if (S.user) return !!S.user.dailyDoneToday;
    return S.guestDaily.date === localDate() && (S.guestDaily.score || 0) > 0;
  }
  function streakCount() {
    if (S.user) return S.user.streak || 0;
    return dailyDone() ? 1 : 0;
  }

  /* ---------------- Boot ---------------- */
  async function boot() {
    S.bookmarks = readLS(LB_KEY, { bookmarks: [], mistakes: [] }).bookmarks || [];
    S.mistakes = readLS(LB_KEY, { bookmarks: [], mistakes: [] }).mistakes || [];
    const me = await api('/auth/me');
    if (me.ok && me.data.user) {
      S.user = me.data.user;
      if (typeof me.data.serverTime === 'number') S.serverOffset = me.data.serverTime - Date.now();
      S.bookmarks = Array.isArray(S.user.bookmarks) ? S.user.bookmarks : [];
      S.mistakes = Array.isArray(S.user.mistakes) ? S.user.mistakes : [];
      const c = await api('/content');
      if (c.ok) applyServerContent(c.data);
    }
    const hash = (location.hash || '').replace(/^#\/?/, '');
    if (ROUTES.includes(hash)) S.route = hash;
    S.booted = true;
    render();
    if (S.route === 'leaderboard') loadLeaderboard();
    if (navigator.onLine && 'serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => {});
    window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); S.installPrompt = e; renderTopbar(); });
    window.addEventListener('online', () => { S.online = true; render(); });
    window.addEventListener('offline', () => { S.online = false; render(); });
  }

  /* ---------------- Shell ---------------- */
  function navItems() {
    return [
      { id: 'home', label: 'Home', icon: 'home' },
      { id: 'syllabus', label: 'Syllabus', icon: 'book' },
      { id: 'practice', label: 'Practice', icon: 'bolt' },
      { id: 'battle', label: 'Battle', icon: 'swords' },
      { id: 'leaderboard', label: 'Rank', icon: 'trophy' },
      { id: 'revision', label: 'Revise', icon: 'repeat' }
    ];
  }

  function sidebarHTML() {
    const badge = { syllabus: totals().chapters, revision: S.mistakes.length };
    return `<aside class="sidebar">
      <button class="brand" data-act="go" data-val="home" type="button" aria-label="Concept Clash home">
        <span class="brand-mark">CC</span>
        <span class="brand-text"><b>Concept Clash</b><span>NEET UG Arena</span></span>
      </button>
      <div class="nav-label">Study arena</div>
      <nav class="nav" aria-label="Primary">
        ${navItems().map((it) => `<button type="button" class="nav-item ${S.route === it.id ? 'active' : ''}" data-act="go" data-val="${it.id}">${ICONS[it.icon]}<span>${it.label}</span>${badge[it.id] ? `<span class="nav-badge">${badge[it.id]}</span>` : ''}</button>`).join('')}
      </nav>
      <div class="sidebar-foot">
        ${S.user ? `<button type="button" class="side-account" data-act="account">
          <span class="avatar">${esc(S.user.username.slice(0, 1).toUpperCase())}</span>
          <span class="side-account-meta"><b>${esc(S.user.username)}</b><span>${esc(S.user.exam || 'NEET')} · ${S.user.stats ? S.user.stats.xp : 0} XP</span></span>
        </button>` : `<button type="button" class="side-account" data-act="auth-open" data-val="login">
          <span class="avatar">?</span>
          <span class="side-account-meta"><b>Sign in / Register</b><span>Sync progress across devices</span></span>
        </button>`}
        <div class="side-note">${S.online ? '<b>Online</b> · Cloud sync ready' : 'Offline mode — progress saved locally'}</div>
      </div>
    </aside>`;
  }

  function bottomNavHTML() {
    return `<nav class="bottomnav" aria-label="Mobile navigation">
      ${navItems().map((it) => `<button type="button" class="bn-item ${S.route === it.id ? 'active' : ''}" data-act="go" data-val="${it.id}">${ICONS[it.icon]}<span>${it.label}</span></button>`).join('')}
    </nav>`;
  }

  function renderTopbar() {
    const el = $('#topbar');
    if (!el) return;
    el.innerHTML = `<div class="mobile-brand">
        <span class="brand-mark">CC</span>
        <span class="topbar-title">${ROUTE_TITLES[S.route] || 'Concept Clash'}</span>
      </div>
      <div class="topbar-right">
        ${S.syncing ? '<span class="pill gray hide-mobile"><span class="spinner"></span> Syncing</span>' : ''}
        ${S.installPrompt ? `<button type="button" class="mm-chip hide-mobile" data-act="install">${ICONS.download} Install app</button>` : ''}
        <span class="mm-chip hide-mobile" title="Daily streak">${ICONS.flame}<span>${streakCount()} day streak</span></span>
        ${S.user ? `<button type="button" class="mm-chip" data-act="account">${ICONS.user}<span>${esc(S.user.username)}</span></button>`
          : `<button type="button" class="btn btn-sm btn-primary" data-act="auth-open" data-val="login">Sign in</button>`}
      </div>`;
  }

  function layoutHTML() {
    return `<a class="skip-link" href="#main">Skip to content</a>
    <div class="app-shell">
      ${sidebarHTML()}
      <div class="main-area">
        <header class="topbar" id="topbar"></header>
        ${!S.online ? '<div class="offline-banner">You are offline — synced features will resume when you reconnect.</div>' : ''}
        ${S.user && S.mistakes.length && S.route !== 'revision' && S.route !== 'quiz' ? `<div class="notice warn" style="margin:10px 20px 0">You have ${S.mistakes.length} mistake${S.mistakes.length === 1 ? '' : 's'} waiting in Revision. <button type="button" class="btn btn-sm btn-ghost" data-act="go" data-val="revision">Review now</button></div>` : ''}
        <main id="main" class="page ${S.route === 'quiz' ? 'quiz-mode' : ''}" tabindex="-1">${renderView()}</main>
      </div>
    </div>
    ${bottomNavHTML()}`;
  }

  function renderView() {
    if (S.route === 'syllabus') return viewSyllabus();
    if (S.route === 'battle') return viewBattle();
    if (S.route === 'leaderboard') return viewLeaderboard();
    if (S.route === 'revision') return viewRevision();
    if (S.route === 'practice') return viewPractice();
    return viewHome();
  }

  function render() {
    if (!S.booted) {
      $('#root').innerHTML = `<div class="app-shell"><div class="page"><div class="card card-pad center">Loading Concept Clash…</div></div></div>`;
      return;
    }
    $('#root').innerHTML = layoutHTML();
    renderTopbar();
    renderModal();
    if (S.route === 'quiz') tickPracticeTimer();
    if (S.route === 'battle' && S.room && S.roomPhase === 'playing') tickRoom();
  }

  function go(route) {
    if (route === S.route) { if (route === 'battle' && S.room) return; closeModal(); return; }
    if (S.route === 'battle' && S.room) exitRoom();
    if (S.route === 'quiz') stopPracticeTimer();
    S.route = route;
    S.search = '';
    if (location.hash !== '#/' + route) history.replaceState(null, '', '#/' + route);
    closeModal();
    render();
    if (route === 'leaderboard') loadLeaderboard();
    window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
  }

  function closeModal() { S.modal = null; S.modalData = {}; S.formErr = ''; renderModal(); }

  function openAuth(mode) {
    S.modal = 'auth'; S.modalData = { mode: mode || 'login' }; S.formErr = '';
    renderModal();
  }

  /* ---------------- Views ---------------- */
  function viewHome() {
    const t = totals();
    const st = (S.user && S.user.stats) || { matches: 0, wins: 0, xp: 0, bestScore: 0 };
    const done = dailyDone();
    const winRate = pct(st.wins, st.matches);
    return `
      <section class="hero card">
        <div class="eyebrow">NEET UG · Concept Clash</div>
        <h1>Clash with concepts.<br><span class="grad-text">Conquer NEET.</span></h1>
        <p>Chapter-wise practice, daily streaks, mistake revision, a global leaderboard and live 1v1 battles — built around the complete NEET UG syllabus.</p>
        <div class="row-wrap hero-cta">
          <button type="button" class="btn btn-primary btn-lg" data-act="daily-start">${ICONS.bolt} ${done ? 'Daily quiz done — play again' : 'Start daily quiz'}</button>
          <button type="button" class="btn btn-lg" data-act="go" data-val="battle">${ICONS.swords} Challenge a friend</button>
          <button type="button" class="btn btn-ghost btn-lg" data-act="go" data-val="syllabus">Explore syllabus</button>
        </div>
        <div class="row-wrap hero-facts">
          <div><b>${t.chapters}</b><span>Chapters</span></div>
          <div><b>${t.topics}</b><span>Topics</span></div>
          <div><b>${t.questions}</b><span>Questions</span></div>
          <div><b>${S.user ? S.user.longestStreak || 0 : 1}</b><span>Best streak</span></div>
        </div>
      </section>

      ${!S.user ? `<div class="notice mt16 row-wrap" style="justify-content:space-between">
        <span><b>Playing as guest.</b> Sign in to keep your streak, stats and custom questions on every device.</span>
        <button type="button" class="btn btn-sm btn-primary" data-act="auth-open" data-val="register">Create free account</button>
      </div>` : ''}

      <div class="grid grid-2 mt16">
        <div class="card card-pad daily-panel">
          <div class="result-ring" style="--p:${done ? 100 : Math.min(100, pct(1, 3))}">
            <div class="rr-in"><b>${done ? '✓' : (S.user ? 0 : 0)}/${10}</b><span>Daily</span></div>
          </div>
          <div>
            <div class="eyebrow">Daily quiz</div>
            <h2 style="margin:4px 0 5px;font-size:20px">${done ? 'Today\'s challenge complete' : '10 questions. Keep your streak alive.'}</h2>
            <p class="muted small">${done ? 'Come back tomorrow for a fresh mix. You can still replay for practice.' : 'Mixed questions across your NEET chapters. Earn +100 XP bonus on first completion.'}</p>
            <div class="row-wrap mt12">
              <span class="pill amber">${ICONS.flame} ${streakCount()} day streak</span>
              <button type="button" class="btn btn-primary btn-sm" data-act="daily-start">${done ? 'Replay' : 'Play daily'}</button>
            </div>
          </div>
        </div>
        <div class="card card-pad">
          <div class="row"><div><div class="eyebrow">Your progress</div><h2 style="margin:4px 0 0;font-size:20px">${S.user ? 'Hey, ' + esc(S.user.username) : 'Guest profile'}</h2></div>
          <button type="button" class="btn btn-sm btn-ghost" data-act="${S.user ? 'account' : 'auth-open'}" data-val="login">${S.user ? 'Account' : 'Sign in'}</button></div>
          <div class="stats-grid mt12">
            <div class="stat-card"><span class="stat-icon">${ICONS.bolt}</span><div class="stat-meta"><b>${st.xp}</b><span>Total XP</span></div></div>
            <div class="stat-card"><span class="stat-icon">${ICONS.swords}</span><div class="stat-meta"><b>${st.matches}</b><span>Matches</span></div></div>
            <div class="stat-card"><span class="stat-icon">${ICONS.trophy}</span><div class="stat-meta"><b>${winRate}%</b><span>Win rate</span></div></div>
            <div class="stat-card"><span class="stat-icon">${ICONS.flame}</span><div class="stat-meta"><b>${String(st.bestScore || 0).toLocaleString()}</b><span>Best score</span></div></div>
          </div>
        </div>
      </div>

      <div class="quick-grid mt16">
        <button type="button" class="card card-pad quick-card" data-act="go" data-val="practice"><span class="stat-icon">${ICONS.bolt}</span><b>Chapter practice</b><span>Pick any chapter and get instant explanations</span></button>
        <button type="button" class="card card-pad quick-card" data-act="go" data-val="battle"><span class="stat-icon">${ICONS.swords}</span><b>Live 1v1 battle</b><span>Same chapter or separate chapters — fastest learner wins</span></button>
        <button type="button" class="card card-pad quick-card" data-act="go" data-val="revision"><span class="stat-icon">${ICONS.repeat}</span><b>Revision & mistakes</b><span>Bookmarks and saved mistakes in one place</span></button>
        <button type="button" class="card card-pad quick-card" data-act="go" data-val="leaderboard"><span class="stat-icon">${ICONS.trophy}</span><b>Global leaderboard</b><span>See where you rank against other NEET aspirants</span></button>
      </div>

      <div class="section-title"><h2>Choose your subject</h2><button type="button" class="link-btn" data-act="go" data-val="syllabus">Full syllabus →</button></div>
      <div class="grid subject-grid">
        ${SYL.getSubjects().map((sub) => {
          const chs = sub.classes.flatMap((cl) => cl.streams.flatMap((st) => st.chapters));
          const qcount = chs.reduce((n, c) => n + QDB.count(c.id), 0);
          const mavg = chs.length ? Math.round(chs.reduce((n, c) => n + getMastery(c.id), 0) / chs.length) : 0;
          return `<button type="button" class="card card-pad subject-card" data-act="open-subject" data-val="${esc(sub.id)}">
            <span class="stat-icon">${sub.id === 'physics' ? '⚛' : sub.id === 'chemistry' ? '⚗' : '✦'}</span>
            <div><b>${esc(sub.name)}</b><span>${chs.length} chapters · ${qcount} questions</span><div class="progress-line"><i style="width:${mavg}%"></i></div></div>
            <span class="pill">${mavg}% mastered</span>
          </button>`;
        }).join('')}
      </div>`;
  }

  function chapterGroupsFor(subject, query) {
    const q = query.trim().toLowerCase();
    const groups = [];
    SYL.getSubjects().forEach((sub) => {
      if (subject && !q) { if (sub.id !== subject) return; }
      sub.classes.forEach((cl) => {
        cl.streams.forEach((st) => {
          const chapters = st.chapters.filter((c) => {
            if (!q) return true;
            if (c.title.toLowerCase().includes(q) || c.id.toLowerCase().includes(q)) return true;
            if (c.topics.some((t) => t.toLowerCase().includes(q))) return true;
            return QDB.getQuestions(c.id).some((x) => x.q.toLowerCase().includes(q) || String(x.topic || '').toLowerCase().includes(q));
          });
          if (chapters.length) groups.push({ sub, cl, st, chapters });
        });
      });
    });
    return groups;
  }

  function chapterCardHTML(c, sub, cl, st) {
    const qs = QDB.getQuestions(c.id);
    const open = !!S.openChapter[c.id];
    const dbOpen = !!S.dbOpen[c.id];
    const mastery = getMastery(c.id);
    const counts = { easy: 0, medium: 0, hard: 0 };
    qs.forEach((q) => { counts[q.diff || 'medium'] = (counts[q.diff || 'medium'] || 0) + 1; });
    return `<article class="card chapter-card ${open ? 'open' : ''}" id="ch-${esc(c.id)}">
      <button type="button" class="chapter-head" data-act="toggle-chapter" data-val="${esc(c.id)}" aria-expanded="${open}">
        <span class="ch-title"><b>${esc(c.title)}</b><span>Class ${cl.classNo} · ${esc(st.name)} · ${c.topics.length} topic${c.topics.length === 1 ? '' : 's'}</span></span>
        <span class="ch-badges"><span class="pill qcount ${qs.length ? 'green' : 'gray'}">${qs.length} Q${qs.length === 1 ? '' : 's'}</span>
        ${mastery ? `<span class="pill hide-mobile">${mastery}% best</span>` : ''}
        <span class="chev">${ICONS.check.replace('<path d="m4 12 5 5L20 6"/>', '<path d="m6 9 6 6 6-6"/>')}</span></span>
      </button>
      ${open ? `<div class="chapter-body">
        <div class="ch-block"><h4>Topics</h4><div class="row-wrap">${c.topics.length ? c.topics.map((t) => `<span class="pill gray">${esc(t)}</span>`).join('') : '<span class="muted small">No topics yet — add one without rebuilding.</span>'}
          <button type="button" class="btn btn-sm btn-ghost" data-act="topic-open" data-val="${esc(c.id)}">${ICONS.plus} Add topic</button></div></div>
        <div class="row-wrap">
          <button type="button" class="btn btn-primary btn-sm" data-act="practice-chapter" data-val="${esc(c.id)}" ${qs.length ? '' : 'disabled'}>${ICONS.bolt} Practice ${qs.length ? `(${Math.min(QN, qs.length)})` : ''}</button>
          <button type="button" class="btn btn-sm" data-act="battle-chapter" data-val="${esc(c.id)}" ${qs.length >= 2 ? '' : 'disabled'}>${ICONS.swords} Battle</button>
          <button type="button" class="btn btn-sm btn-ghost" data-act="q-open" data-val="${esc(c.id)}">${ICONS.plus} Add question</button>
          <button type="button" class="btn btn-sm btn-ghost" data-act="toggle-db" data-val="${esc(c.id)}">${dbOpen ? 'Hide' : 'View'} questions (${qs.length})</button>
          <button type="button" class="btn btn-sm btn-ghost" data-act="delete-chapter" data-val="${esc(c.id)}">Delete</button>
        </div>
        ${dbOpen ? `<div class="ch-db">
          ${qs.length ? `<div class="row-wrap" style="margin-bottom:8px"><span class="pill">Easy ${counts.easy}</span><span class="pill amber">Medium ${counts.medium}</span><span class="pill red">Hard ${counts.hard}</span></div>
          ${qs.map((q, i) => `<details class="qdb-item"><summary>Q${i + 1}. ${esc(q.q)} ${q.custom ? '<span class="pill green">custom</span>' : ''}</summary>
            <div class="qdb-opts">${q.opts.map((o, j) => `<div class="${j === q.ans ? 'right' : ''}">${'ABCD'[j]}. ${esc(o)}</div>`).join('')}</div>
            ${q.exp ? `<p class="rev-exp"><b>Explanation:</b> ${esc(q.exp)}</p>` : ''}
            <div class="row-wrap mt8"><button type="button" class="btn btn-sm btn-danger" data-act="q-delete" data-val="${esc(c.id)}|${esc(q.id)}">Delete question</button></div>
          </details>`).join('')}` : '<div class="empty"><h3>No questions yet</h3><p>Add verified questions to make this chapter playable.</p></div>'}
        </div>` : ''}
      </div>` : ''}
    </article>`;
  }

  function syllabusListHTML() {
    const groups = chapterGroupsFor(S.search ? '' : S.subject, S.search);
    if (!groups.length) return `<div class="empty"><div class="big">🔎</div><h3>No chapters match “${esc(S.search)}”</h3><p>Try a different topic, or add a new chapter.</p></div>`;
    return groups.map(({ sub, cl, st, chapters }) => `<div class="syl-group">
      <div class="syl-group-title"><span class="pill">Class ${cl.classNo}</span><b>${esc(sub.name)}</b><span class="muted small">${esc(st.name)} · ${chapters.length} chapters</span></div>
      ${chapters.map((c) => chapterCardHTML(c, sub, cl, st)).join('')}
    </div>`).join('');
  }

  function viewSyllabus() {
    const t = totals();
    const subjects = SYL.getSubjects();
    return `<div class="page-head">
      <div><div class="eyebrow">Complete NEET UG structure</div><h1>Syllabus & question bank</h1>
      <p>${t.chapters} chapters · ${t.topics} topics · ${t.questions} questions. Every chapter is selectable, and you can add chapters, topics and verified questions anytime.</p></div>
      <div class="head-actions">
        ${S.user ? `<span class="pill ${S.syncing ? 'gray' : 'green'}">${S.syncing ? 'Syncing…' : 'Cloud synced'}</span>` : `<span class="pill amber">Local only — sign in to sync</span>`}
        <button type="button" class="btn btn-sm btn-primary" data-act="chapter-open">${ICONS.plus} Add chapter</button>
        <button type="button" class="btn btn-sm btn-ghost" data-act="bank-open">Import</button>
        <button type="button" class="btn btn-sm btn-ghost" data-act="bank-export">Export</button>
      </div>
    </div>
    <div class="syl-controls card card-pad">
      <div class="search-wrap">${ICONS.search}<input class="input" id="sylSearch" type="search" placeholder="Search chapters, topics or questions…" value="${esc(S.search)}" autocomplete="off"></div>
      <div class="subj-tabs">
        ${subjects.map((s) => `<button type="button" class="subj-tab ${S.subject === s.id && !S.search ? 'active' : ''}" data-act="subject-tab" data-val="${esc(s.id)}">${esc(s.name)}</button>`).join('')}
      </div>
    </div>
    <div id="sylGroups" class="syl-groups">${syllabusListHTML()}</div>`;
  }

  function viewPractice() {
    if (S.practice && S.route === 'practice') return viewQuiz();
    const chapters = allChapters().filter((c) => QDB.count(c.id) > 0);
    const totalQ = chapters.reduce((n, c) => n + QDB.count(c.id), 0);
    return `<div class="page-head"><div><div class="eyebrow">Chapter practice</div><h1>Practice, learn, improve</h1>
      <p>Choose any chapter. You'll get 10 questions (or fewer when the chapter has less), instant answer feedback, explanations, and mistakes saved to Revision.</p></div></div>
      ${S.user && S.mistakes.length && !dailyDone() ? '' : ''}
      <div class="notice mb12 row-wrap"><span><b>Tip:</b> Wrong answers are automatically added to <b>Revision</b>. Correct answers mark your mistakes as mastered.</span><button type="button" class="btn btn-sm btn-primary" data-act="daily-start">${ICONS.bolt} Daily quiz</button></div>
      <div class="grid grid-2">
        ${chapters.map((c) => {
          const n = QDB.count(c.id);
          const m = getMastery(c.id);
          return `<button type="button" class="card card-pad chapter-pick" data-act="practice-chapter" data-val="${esc(c.id)}">
            <span class="stat-icon">${ICONS.bolt}</span>
            <div><b>${esc(c.title)}</b><span class="muted small">${n} questions · ${c.topics.length} topics</span><div class="progress-line mt8"><i style="width:${m}%"></i></div></div>
            <span class="pill green">${m ? m + '%' : 'Start'}</span>
          </button>`;
        }).join('')}
      </div>
      ${totalQ ? '' : '<div class="empty"><h3>No questions yet</h3><p>Add questions in Syllabus to start practicing.</p><button type="button" class="btn btn-primary" data-act="go" data-val="syllabus">Open syllabus</button></div>'}`;
  }

  function viewRevision() {
    const mistakes = S.mistakes.map((m) => ({ m, q: findQuestion(m.chapterId, m.questionId) })).filter((x) => x.q);
    const bookmarks = S.bookmarks.map((b) => ({ b, q: findQuestion(b.chapterId, b.questionId) })).filter((x) => x.q);
    return `<div class="page-head"><div><div class="eyebrow">Smart revision</div><h1>Mistakes & bookmarks</h1>
      <p>Revisit saved mistakes and bookmarked questions. Clear a mistake by answering it right, or start a revision quiz from your saved questions.</p></div>
      <div class="head-actions"><button type="button" class="btn btn-primary" data-act="revision-quiz">${ICONS.repeat} Revision quiz</button></div></div>
      <div class="section-title"><h2>Mistakes to fix <span class="pill red">${mistakes.length}</span></h2>
        ${mistakes.length ? '<button type="button" class="btn btn-sm btn-danger" data-act="clear-mistakes">Clear all</button>' : ''}</div>
      ${mistakes.length ? `<div class="grid grid-2">${mistakes.slice(0, 80).map(({ m, q }) => {
        const ch = SYL.getChapter(m.chapterId) || { title: m.chapterId };
        return `<div class="rev-item"><div class="ri-head"><div><h4>${esc(q.q)}</h4><div class="ri-sub">${esc(ch.title)} · your answer: ${typeof q.opts[m.picked] === 'string' ? esc(q.opts[m.picked]) : 'skipped'}</div></div>
          <button type="button" class="btn btn-icon btn-ghost" data-act="mistake-remove" data-val="${esc(m.chapterId)}|${esc(m.questionId)}" aria-label="Remove mistake">${ICONS.x}</button></div>
          <div class="rev-opts">${q.opts.map((o, j) => `<div class="rev-opt ${j === q.ans ? 'right' : (j === m.picked ? 'wrongpick' : '')}">${'ABCD'[j]}. ${esc(o)}</div>`).join('')}</div>
          ${q.exp ? `<p class="rev-exp"><b>Why:</b> ${esc(q.exp)}</p>` : ''}
          <button type="button" class="btn btn-sm btn-ghost mt8" data-act="bookmark-toggle" data-val="${esc(q.chapterId || m.chapterId)}|${esc(q.id)}">${isBookmarked(m.chapterId, q.id) ? 'Bookmarked' : 'Bookmark'}</button>
        </div>`;
      }).join('')}</div>` : `<div class="empty"><div class="big">🎉</div><h3>No mistakes pending</h3><p>Play a practice quiz to discover weak spots.</p><button type="button" class="btn btn-primary" data-act="go" data-val="practice">Start practicing</button></div>`}
      <div class="section-title"><h2>Bookmarked questions <span class="pill">${bookmarks.length}</span></h2></div>
      ${bookmarks.length ? `<div class="grid grid-2">${bookmarks.slice(0, 80).map(({ m, b, q }) => {
        const ch = SYL.getChapter(b.chapterId) || { title: b.chapterId };
        return `<div class="rev-item"><div class="ri-head"><div><h4>${esc(q.q)}</h4><div class="ri-sub">${esc(ch.title)}</div></div>
          <button type="button" class="btn btn-icon btn-ghost" data-act="bookmark-toggle" data-val="${esc(b.chapterId)}|${esc(q.id)}" aria-label="Remove bookmark">${ICONS.x}</button></div>
          <div class="rev-opts">${q.opts.map((o, j) => `<div class="rev-opt ${j === q.ans ? 'right' : ''}">${'ABCD'[j]}. ${esc(o)}</div>`).join('')}</div>
          ${q.exp ? `<p class="rev-exp">${esc(q.exp)}</p>` : ''}
        </div>`;
      }).join('')}</div>` : `<div class="empty"><h3>No bookmarks yet</h3><p>Tap the bookmark button while practicing to save hard questions here.</p></div>`}`;
  }

  async function loadLeaderboard() {
    S.lbLoading = true;
    const r = await api('/leaderboard');
    S.lbLoading = false;
    if (r.ok) S.leaderboard = r.data;
    else S.leaderboard = { leaderboard: [], totalUsers: 0, error: r.data.error || 'Could not load leaderboard.' };
    if (S.route === 'leaderboard') render();
  }

  function viewLeaderboard() {
    const data = S.leaderboard;
    const rows = (data && data.leaderboard) ? data.leaderboard : [];
    const filtered = S.lbExam === 'ALL' ? rows : rows.filter((r) => String(r.exam || '').toUpperCase() === S.lbExam);
    const myIdx = S.user ? rows.findIndex((r) => r.id === S.user.id) : -1;
    const meRow = myIdx >= 0 ? rows[myIdx] : null;
    return `<div class="page-head"><div><div class="eyebrow">Global ranking</div><h1>Leaderboard</h1>
      <p>Ranked by total XP earned through practice, daily quizzes and live battles.${data && data.totalUsers ? ` ${data.totalUsers} learners registered.` : ''}</p></div>
      <div class="head-actions">
        <div class="choice-row">${['ALL', 'NEET'].map((ex) => `<button type="button" class="btn btn-sm ${S.lbExam === ex ? 'btn-primary' : 'btn-ghost'}" data-act="lb-exam" data-val="${ex}">${ex === 'ALL' ? 'All exams' : 'NEET'}</button>`).join('')}</div>
        <button type="button" class="btn btn-sm btn-ghost" data-act="lb-refresh">Refresh</button>
      </div></div>
      ${!S.user ? `<div class="notice mb12 row-wrap"><span>Sign in to earn XP and claim your spot on the board.</span><button type="button" class="btn btn-sm btn-primary" data-act="auth-open" data-val="register">Create account</button></div>` : ''}
      ${meRow ? `<div class="card card-pad mb12 row-wrap" style="justify-content:space-between"><span><b>Your rank #${meRow.rank}</b> · ${esc(meRow.username)} · ${meRow.xp} XP</span><span class="pill green">${meRow.wins} wins</span></div>` : ''}
      ${S.lbLoading ? `<div class="card card-pad center"><span class="spinner"></span> Loading leaderboard…</div>` : ''}
      ${data && data.error ? `<div class="err">${esc(data.error)}</div>` : ''}
      ${!S.lbLoading && !(data && data.error) ? (filtered.length ? `<div class="card card-pad stack">
        ${filtered.map((r) => `<div class="lb-row ${S.user && r.id === S.user.id ? 'me' : ''}">
          <span class="lb-rank rank-${r.rank <= 3 ? r.rank : 'x'}">${r.rank}</span>
          <span class="avatar">${esc(String(r.username || '?').slice(0, 1).toUpperCase())}</span>
          <div class="lb-user"><b>${esc(r.username)}${S.user && r.id === S.user.id ? ' <span class="pill green">You</span>' : ''}</b><span class="lb-meta">${esc(r.exam || 'NEET')} · ${r.wins || 0} wins · ${r.matches || 0} matches · best ${r.bestScore || 0}</span></div>
          <div class="lb-xp"><b>${Number(r.xp || 0).toLocaleString()}</b><span>XP</span></div>
        </div>`).join('')}
      </div>` : `<div class="empty"><div class="big">🏆</div><h3>No players yet</h3><p>Be the first to play a quiz and claim rank #1.</p></div>`) : ''}`;
  }

  /* ---------------- Practice / daily / revision quiz ---------------- */
  function questionsForChapters(chapterIds, limit) {
    let pool = [];
    chapterIds.forEach((cid) => { pool = pool.concat(QDB.getQuestions(cid).map((q) => Object.assign({ chapterId: cid }, q))); });
    return shuffle(pool).slice(0, limit);
  }

  function stopPracticeTimer() {
    if (S.practiceTimer) { clearInterval(S.practiceTimer); S.practiceTimer = null; }
  }

  function startPractice(opts) {
    const mode = opts.mode;
    let questions = [];
    let title = 'Practice';
    let meta = '';
    let chapterId = opts.chapterId || null;
    let chIds = [];
    if (mode === 'daily') {
      const all = allChapters().filter((c) => QDB.count(c.id) > 0).map((c) => c.id);
      questions = questionsForChapters(all, QN);
      title = 'Daily Quiz';
      meta = 'Daily challenge';
      chIds = all;
    } else if (mode === 'revision') {
      const ids = [];
      S.mistakes.forEach((m) => { if (!ids.includes(m.chapterId) && QDB.count(m.chapterId)) ids.push(m.chapterId); });
      S.bookmarks.forEach((b) => { if (!ids.includes(b.chapterId) && QDB.count(b.chapterId)) ids.push(b.chapterId); });
      const seen = new Set();
      const pool = [];
      S.mistakes.concat(S.bookmarks).forEach((x) => {
        const key = x.chapterId + '|' + x.questionId;
        if (seen.has(key)) return;
        seen.add(key);
        const q = findQuestion(x.chapterId, x.questionId);
        if (q) pool.push(Object.assign({ chapterId: x.chapterId }, q));
      });
      questions = shuffle(pool).slice(0, QN);
      title = 'Revision Quiz';
      meta = 'Mistakes & bookmarks';
      chIds = ids.length ? ids : allChapters().filter((c) => QDB.count(c.id) > 0).map((c) => c.id);
    } else {
      const c = SYL.getChapter(chapterId);
      if (!c) { toast('Chapter not found.', true); return; }
      questions = questionsForChapters([chapterId], QN);
      title = c.title;
      meta = 'Class ' + c.classNo + ' · ' + c.streamName;
      chIds = [chapterId];
    }
    if (!questions.length) { toast('No questions available yet. Add questions in Syllabus first.', true); return; }
    S.practice = {
      mode, title, meta, chapterId, chapterIds: chIds, questions,
      idx: 0, picked: null, answered: null, correct: 0, score: 0,
      startedAt: nowMs(), qStart: nowMs(), answers: [], saved: false,
      xpGain: null, dailySaved: false, reviewMode: false
    };
    S.route = 'quiz';
    if (location.hash !== '#/quiz') history.replaceState(null, '', '#/quiz');
    stopPracticeTimer();
    S.practiceTimer = setInterval(tickPracticeTimer, 250);
    render();
  }

  function tickPracticeTimer() {
    const p = S.practice;
    if (!p || S.route !== 'quiz') return;
    const el = $('#pqTimer');
    if (!el) return;
    if (p.answered) { el.innerHTML = ICONS.clock + '<span>' + p.lastTimeText + '</span>'; return; }
    const left = Math.max(0, QTIME - (nowMs() - p.qStart) / 1000);
    const warn = left <= 10;
    el.className = 'timer' + (warn ? ' warn' : '');
    el.innerHTML = ICONS.clock + '<span>' + fmtSec(left) + '</span>';
    if (left <= 0) timeoutPractice();
  }

  function timeoutPractice() {
    const p = S.practice;
    if (!p || p.answered) return;
    p.picked = -1;
    p.answered = {
      picked: -1, ok: false, pts: 0, sec: QTIME,
      correctIndex: p.questions[p.idx].ans, exp: p.questions[p.idx].exp || '',
      timeText: 'Time up'
    };
    p.lastTimeText = 'Time up';
    p.qStart = 0;
    const q = p.questions[p.idx];
    if (p.mode === 'daily' || p.mode === 'revision' || p.mode === 'chapter') recordMistake(q.chapterId || p.chapterId, q.id, undefined);
    p.answers.push({ qIndex: p.idx, picked: -1, ok: false, pts: 0, sec: QTIME, correctIndex: q.ans, exp: q.exp || '', q });
    render();
  }

  function viewQuiz() {
    const p = S.practice;
    if (!p) return viewPractice();
    if (p.reviewMode || p.finished) return viewQuizResult();
    const q = p.questions[p.idx];
    const answered = p.answered;
    const total = p.questions.length;
    const picked = answered ? answered.picked : p.picked;
    const bookmarked = isBookmarked(q.chapterId || p.chapterId, q.id);
    return `<div class="quiz-top">
      <div class="quiz-title-wrap"><button type="button" class="btn btn-icon btn-ghost" data-act="quiz-exit" aria-label="Exit quiz">${ICONS.x}</button><h2>${esc(p.title)}</h2><span class="pill">${esc(p.meta)}</span></div>
      <div class="row-wrap"><span class="timer" id="pqTimer">${ICONS.clock}<span>${answered ? escape(p.lastTimeText) : fmtSec(QTIME)}</span></span></div>
    </div>
    <div class="progress-line"><i style="width:${Math.round((p.idx / total) * 100)}%"></i></div>
    <section class="card q-panel">
      <div class="q-counter"><span class="eyebrow">Question ${p.idx + 1} of ${total}</span><span class="pill">${esc(q.diff || 'medium')} · ${esc(q.topic || chapterTitle(q.chapterId || p.chapterId))}</span></div>
      <div class="q-text">${esc(q.q)}</div>
      <div class="options">
        ${q.opts.map((o, i) => {
          let cls = 'opt';
          if (answered) {
            if (i === q.ans || i === answered.correctIndex) cls += ' correct';
            if (i === picked && i !== q.ans && i !== answered.correctIndex) cls += ' wrong';
            if (i === picked) cls += ' picked';
          }
          return `<button type="button" class="${cls}" data-act="answer" data-val="${i}" ${answered ? 'disabled' : ''}>
            <span class="k">${'ABCD'[i]}</span><span>${esc(o)}</span>
          </button>`;
        }).join('')}
      </div>
      ${answered ? `<div class="explain ${answered.ok ? 'good' : ''}"><b>${answered.ok ? 'Correct +' + answered.pts + ' pts' : (picked === -1 ? 'Time up' : 'Not quite')}</b>${esc(answered.exp || (answered.ok ? 'Well done!' : 'Review this concept and try again.'))}</div>` : ''}
      <div class="quiz-actions">
        <button type="button" class="btn btn-sm btn-ghost bookmark-btn ${bookmarked ? 'on' : ''}" data-act="bookmark-toggle" data-val="${esc(q.chapterId || p.chapterId)}|${esc(q.id)}">${ICONS.bookmark} ${bookmarked ? 'Bookmarked' : 'Bookmark'}</button>
        <div class="row-wrap">
          ${answered ? `<button type="button" class="btn btn-primary" data-act="next">${p.idx + 1 >= total ? 'See results' : 'Next question'} →</button>` : '<span class="muted small">Select an answer</span>'}
        </div>
      </div>
    </section>`;
  }

  function escape(s) { return esc(s); }

  function submitPracticeAnswer(i) {
    const p = S.practice;
    if (!p || p.answered) return;
    const q = p.questions[p.idx];
    if (i < 0 || i >= q.opts.length) return;
    const sec = Math.max(0.3, Math.min(18, (nowMs() - p.qStart) / 1000));
    const ok = i === q.ans;
    const pts = ok ? 150 : 0;
    p.picked = i;
    p.answered = { picked: i, ok, pts, sec, correctIndex: q.ans, exp: q.exp || '', timeText: fmtSec(sec) };
    p.lastTimeText = fmtSec(sec);
    if (ok) {
      p.correct += 1;
      if (p.mode !== 'daily') removeMistake(q.chapterId || p.chapterId, q.id);
    } else {
      recordMistake(q.chapterId || p.chapterId, q.id, i);
    }
    p.score += pts;
    p.answers.push({ qIndex: p.idx, picked: i, ok, pts, sec, correctIndex: q.ans, exp: q.exp || '', q });
    render();
  }

  function nextPracticeQuestion() {
    const p = S.practice;
    if (!p || !p.answered) return;
    if (p.idx + 1 >= p.questions.length) return finishPractice();
    p.idx += 1; p.picked = null; p.answered = null; p.lastTimeText = '';
    p.qStart = nowMs();
    render();
  }

  async function finishPractice() {
    const p = S.practice;
    if (!p || p.finished) return;
    stopPracticeTimer();
    p.finished = true;
    const total = p.questions.length;
    const accuracy = pct(p.correct, total);
    p.accuracy = accuracy;
    if ((p.mode === 'chapter' || p.mode === 'revision') && p.chapterId) saveMastery(p.chapterId, accuracy);
    if (p.mode === 'daily') saveMastery(p.chapterId, accuracy);
    if (p.mode === 'chapter' && p.chapterId) {
      const ids = p.answers.map((a) => a.qIndex);
      saveMastery(p.chapterId, accuracy);
    }
    if (S.user) {
      p.saving = true;
      if (p.mode === 'daily') {
        const r = await api('/daily/complete', { method: 'POST', body: { score: p.score, correct: p.correct, total } });
        if (r.ok) { p.dailySaved = true; p.xpGain = r.data.bonus != null ? (r.data.awarded ? r.data.bonus : 0) : 100; if (r.data.user) S.user = r.data.user; }
        else toast(r.data.error || 'Daily save failed.', true);
      } else {
        const r = await api('/matches', { method: 'POST', body: {
          mode: p.mode === 'revision' ? 'revision' : 'solo',
          chapterId: p.chapterId || null,
          opponent: p.mode === 'revision' ? 'Revision' : 'Solo Practice',
          correct: p.correct, total, score: p.score,
          won: p.mode === 'revision' ? p.accuracy >= 60 : true
        } });
        if (r.ok) { p.xpGain = r.data.xpGain || 0; if (r.data.user) S.user = r.data.user; }
        else toast(r.data.error || 'Score save failed.', true);
      }
      p.saving = false;
    } else {
      if (p.mode === 'daily') {
        S.guestDaily = { date: localDate(), score: p.score, correct: p.correct, total };
        writeLS(GUEST_DAILY_KEY, S.guestDaily);
      }
      p.xpGain = 0;
    }
    p.saved = true;
    render();
  }

  function viewQuizResult() {
    const p = S.practice;
    const total = p.questions.length;
    const acc = pct(p.correct, total);
    const title = p.mode === 'daily' ? (acc >= 60 ? 'Daily quiz complete!' : 'Daily quiz finished') : (acc >= 80 ? 'Outstanding!' : acc >= 60 ? 'Well played!' : acc >= 40 ? 'Good effort!' : 'Keep building!');
    const wrong = p.answers.filter((a) => !a.ok);
    return `<div class="page-head"><div><div class="eyebrow">${esc(p.meta)}</div><h1>${esc(p.title)} — results</h1></div>
      <div class="head-actions"><button type="button" class="btn btn-sm btn-ghost" data-act="quiz-exit">Back</button></div></div>
      <section class="card result-hero">
        <div class="result-ring" style="--p:${acc}"><div class="rr-in"><b>${acc}%</b><span>accuracy</span></div></div>
        <h2>${title}</h2>
        <p class="muted">${p.correct} of ${total} correct${p.mode === 'daily' && S.user ? (dailyDone() ? ' · Daily streak updated' : '') : ''}</p>
        ${p.saving ? '<p class="muted small mt8"><span class="spinner"></span> Saving score…</p>' : ''}
        ${p.xpGain != null && S.user ? `<p class="pill green mt8">+${p.xpGain} XP earned</p>` : (!S.user ? '<div class="notice mt12 row-wrap" style="justify-content:center"><span>Sign in to save this score, XP and streak to your account.</span><button type="button" class="btn btn-sm btn-primary" data-act="auth-open" data-val="register">Sign in</button></div>' : '')}
        <div class="result-stats">
          <div class="rs-item"><b>${p.score}</b><span>Score</span></div>
          <div class="rs-item"><b>${p.correct}/${total}</b><span>Correct</span></div>
          <div class="rs-item"><b>${wrong.length}</b><span>Mistakes</span></div>
          <div class="rs-item"><b>${Math.round(p.answers.reduce((n, a) => n + (a.sec || 0), 0) / Math.max(1, p.answers.length))}s</b><span>Avg / Q</span></div>
        </div>
        <div class="row-wrap" style="justify-content:center">
          <button type="button" class="btn btn-primary" data-act="quiz-retry">Try again</button>
          ${p.mode === 'daily' ? '<button type="button" class="btn" data-act="daily-start">New daily mix</button>' : ''}
          <button type="button" class="btn btn-ghost" data-act="go" data-val="practice">Practice another chapter</button>
          <button type="button" class="btn btn-ghost" data-act="go" data-val="battle">Play 1v1</button>
        </div>
      </section>
      ${p.answers.length ? `<div class="section-title"><h2>Review answers</h2></div>
      <div class="review-list">
        ${p.answers.map((a, i) => `<div class="review-item">
          <div class="ri-q">Q${i + 1}. ${esc(a.q.q)}</div>
          <div class="ri-line ${a.ok ? 'ri-ok' : 'ri-no'}">${a.ok ? '✓ Correct' : '✕ ' + (a.picked === -1 ? 'Timed out' : 'Your answer: ' + esc(a.q.opts[a.picked]))} · Correct: ${esc(a.q.opts[a.correctIndex])}</div>
          ${a.exp ? `<div class="ri-exp">${esc(a.exp)}</div>` : ''}
        </div>`).join('')}
      </div>` : ''}`;
  }

  function retryPractice() {
    const p = S.practice;
    if (!p) { go('practice'); return; }
    if (p.mode === 'daily') startPractice({ mode: 'daily' });
    else if (p.mode === 'revision') startPractice({ mode: 'revision' });
    else startPractice({ mode: 'chapter', chapterId: p.chapterId });
  }

  function exitPractice() {
    stopPracticeTimer();
    S.practice = null;
    S.route = 'practice';
    if (location.hash !== '#/practice') history.replaceState(null, '', '#/practice');
    render();
  }

  /* ---------------- Battle rooms ---------------- */
  function closeRoomSSE() {
    if (S.roomSSE) { try { S.roomSSE.close(); } catch (_) {} S.roomSSE = null; }
    if (S.roomTick) { clearInterval(S.roomTick); S.roomTick = null; }
  }

  function exitRoom() {
    closeRoomSSE();
    S.room = null; S.roomPhase = null; S.roomCode = null; S.roomFeedback = {}; S.roomIdx = 0;
  }

  function connectRoomSSE(code) {
    closeRoomSSE();
    if (!('EventSource' in window)) return;
    const es = new EventSource(API + '/rooms/' + encodeURIComponent(code) + '/events', { withCredentials: true });
    S.roomSSE = es;
    es.onmessage = (ev) => {
      try {
        const data = JSON.parse(ev.data);
        if (data.type === 'final' && data.room) { S.room = data.room; S.roomPhase = 'finished'; es.close(); S.roomSSE = null; render(); return; }
        if (data.room) {
          const prevStatus = S.room && S.room.status;
          S.room = data.room;
          if (data.room.status === 'active') S.roomPhase = 'playing';
          if (data.room.status === 'waiting') S.roomPhase = 'lobby';
          if (data.room.status === 'finished') { S.roomPhase = 'finished'; es.close(); S.roomSSE = null; }
          if (S.route === 'battle') render();
        }
      } catch (_) {}
    };
    es.onerror = () => { /* browser reconnects automatically */ };
  }

  function roomQuestionList(room) {
    if (!room) return [];
    const isHost = S.user && room.host && room.host.id === S.user.id;
    return (isHost ? room.hostQuestions : room.guestQuestions) || room.questions || [];
  }
  function roomAnswers(room) {
    if (!room) return [];
    const isHost = S.user && room.host && room.host.id === S.user.id;
    return (isHost ? room.hostAnswers : room.guestAnswers) || room.answers || [];
  }
  function roomMyTurnInfo(room) {
    const isHost = S.user && room.host && room.host.id === S.user.id;
    const meKey = isHost ? 'p1' : 'p2';
    const oppKey = isHost ? 'p2' : 'p1';
    return { isHost, meKey, oppKey };
  }

  function viewBattle() {
    if (!S.user) {
      return `<div class="page-head"><div><div class="eyebrow">Live 1v1</div><h1>Battle a friend in real time</h1>
      <p>Create a private room and share the code. Both players answer on the same chapter — or different chapters — and the higher score wins.</p></div></div>
      <div class="card card-pad center" style="padding:38px 18px">
        <div class="stat-icon" style="margin:0 auto 12px">${ICONS.swords}</div>
        <h2>Sign in to play 1v1 battles</h2>
        <p class="muted mt8">Battles use cross-device rooms with separate accounts, saved scores and ranking.</p>
        <div class="row-wrap mt16" style="justify-content:center"><button type="button" class="btn btn-primary" data-act="auth-open" data-val="register">Create account</button><button type="button" class="btn btn-ghost" data-act="auth-open" data-val="login">I already have an account</button></div>
      </div>`;
    }
    if (S.room) {
      if (S.roomPhase === 'lobby' || S.room.status === 'waiting') return viewRoomLobby();
      if (S.roomPhase === 'finished' || S.room.status === 'finished') return viewRoomResult();
      return viewRoomPlay();
    }
    const chapters = allChapters().filter((c) => QDB.count(c.id) > 0);
    if (!S.battleCh && chapters.length) S.battleCh = chapters[0].id;
    if (!S.battleOppCh && chapters.length) S.battleOppCh = chapters[Math.min(1, chapters.length - 1)].id;
    const chOpts = (sel) => chapters.map((c) => `<option value="${esc(c.id)}" ${c.id === sel ? 'selected' : ''}>${esc(c.title)} (${QDB.count(c.id)} Q)</option>`).join('');
    const hostCount = QDB.count(S.battleCh);
    const oppCount = S.battleMode === 'different' ? QDB.count(S.battleOppCh) : hostCount;
    const maxQ = Math.min(20, hostCount, oppCount);
    if (S.battleCount > maxQ) S.battleCount = Math.max(2, maxQ);
    const counts = [3, 5, 10, 15, 20].filter((n) => n <= maxQ);
    return `<div class="page-head"><div><div class="eyebrow">Live 1v1</div><h1>Battle setup</h1>
      <p>Host a private room or join a friend with their code. You get ${S.battleMode === 'same' ? 'the same questions' : 'your own chapter questions'}, with speed bonuses and instant explanations.</p></div></div>
      ${S.battleErr ? `<div class="err mb12">${esc(S.battleErr)}</div>` : ''}
      <div class="setup-grid">
        <section class="card card-pad">
          <div class="eyebrow">Host a room</div>
          <h2 style="margin:4px 0 12px">Create battle</h2>
          <div class="form-grid">
            <div class="field"><label>Battle format</label>
              <div class="choice-row">
                <button type="button" class="btn btn-sm ${S.battleMode === 'same' ? 'btn-primary' : 'btn-ghost'}" data-act="battle-mode" data-val="same">Same chapter</button>
                <button type="button" class="btn btn-sm ${S.battleMode === 'different' ? 'btn-primary' : 'btn-ghost'}" data-act="battle-mode" data-val="different">Different chapters</button>
              </div>
            </div>
            <div class="field"><label>Your chapter</label><select class="select" data-change="battle-ch">${chOpts(S.battleCh)}</select></div>
            ${S.battleMode === 'different' ? `<div class="field"><label>Opponent's chapter</label><select class="select" data-change="battle-opp">${chOpts(S.battleOppCh)}</select></div>` : ''}
            <div class="field"><label>Questions each</label>
              <div class="choice-row">${counts.map((n) => `<button type="button" class="btn btn-sm ${S.battleCount === n ? 'btn-primary' : 'btn-ghost'}" data-act="battle-count" data-val="${n}">${n}</button>`).join('')}</div>
              <span class="hint">${S.battleMode === 'same' ? 'Same questions for both players.' : 'Each player gets their own chapter; scores decide the winner.'}</span>
            </div>
            <button type="button" class="btn btn-primary btn-lg btn-block" data-act="room-create" ${maxQ < 2 ? 'disabled' : ''}>${ICONS.swords} Create room</button>
            ${maxQ < 2 ? '<div class="notice warn">Add at least 2 verified questions to both selected chapters first.</div>' : ''}
          </div>
        </section>
        <section class="card card-pad">
          <div class="eyebrow">Join a room</div>
          <h2 style="margin:4px 0 12px">Have a code?</h2>
          <form class="form-grid" data-form="join-room">
            <div class="field"><label>Room code</label><input class="input" name="code" placeholder="CC-XXXX" maxlength="12" autocomplete="off" required style="text-transform:uppercase;letter-spacing:.08em" value="${esc(S.roomJoinCode)}"></div>
            <button type="submit" class="btn btn-lg btn-block">Join battle</button>
          </form>
          <div class="notice mt16">Share the room code with your friend. They need their own account on this site to join from any device.</div>
          <div class="mt16"><span class="eyebrow">How scoring works</span>
            <ul class="muted small" style="padding-left:18px;margin-top:6px;line-height:1.8">
              <li>Correct answer = 100 pts + up to 50 speed bonus</li>
              <li>Wrong or skipped = 0 pts</li>
              <li>Higher total score wins; accuracy then speed breaks ties</li>
            </ul>
          </div>
        </section>
      </div>`;
  }

  function viewRoomLobby() {
    const r = S.room;
    const isHost = S.user && r.host && r.host.id === S.user.id;
    const me = isHost ? r.host : r.guest;
    const opp = isHost ? r.guest : r.host;
    return `<div class="page-head"><div><div class="eyebrow">Private room</div><h1>Waiting for opponent</h1><p>Share this code with your friend. The battle starts as soon as the host clicks Start.</p></div>
      <div class="head-actions"><button type="button" class="btn btn-sm btn-ghost" data-act="room-exit">Exit room</button></div></div>
      <section class="card card-pad">
        <div class="code-box"><span>Room code</span><div class="row-wrap"><b id="roomCode" style="font-size:26px;letter-spacing:.12em">${esc(r.code)}</b><button type="button" class="btn btn-sm btn-ghost" data-act="copy-code" data-val="${esc(r.code)}">${ICONS.copy} Copy</button></div></div>
        <div class="room-players mt16">
          <div class="player-card"><span class="avatar">${esc((me && me.username || '?').slice(0, 1).toUpperCase())}</span><b>${esc(me && me.username || 'You')} ${isHost ? '<span class="pill">Host</span>' : ''}</b><span class="muted small">${esc((r.hostChapterTitle) || 'Ready')}</span></div>
          <div class="vs">VS</div>
          <div class="player-card ${opp ? '' : 'waiting'}"><span class="avatar">${opp ? esc(opp.username.slice(0, 1).toUpperCase()) : '?'}</span><b>${opp ? esc(opp.username) : 'Waiting…'}</b><span class="muted small">${opp ? 'Ready to battle' : 'Share the code to invite'}</span></div>
        </div>
        <div class="row-wrap mt16" style="justify-content:center">
          ${isHost
            ? `<button type="button" class="btn btn-primary btn-lg" data-act="room-start" ${r.guest ? '' : 'disabled'}>${ICONS.swords} ${r.guest ? 'Start battle' : 'Waiting for opponent to join…'}</button>`
            : '<span class="pill amber"><span class="spinner"></span> Waiting for host to start…</span>'}
        </div>
        ${r.guest && isHost ? '<div class="notice good mt12 center">Opponent joined! Both players can see the countdown once you start.</div>' : ''}
      </section>`;
  }

  function viewRoomPlay() {
    const r = S.room;
    const qs = roomQuestionList(r);
    const answers = roomAnswers(r);
    const total = qs.length;
    const info = roomMyTurnInfo(r);
    const myScore = Object.values(S.roomFeedback).reduce((n, a) => n + (a.pts || 0), 0);
    const oppScore = r[info.oppKey] ? r[info.oppKey].score || 0 : 0;
    if (!qs.length) return `<div class="empty"><h3>Room questions unavailable</h3><button type="button" class="btn btn-primary" data-act="room-exit">Back to battles</button></div>`;
    const idx = Math.min(S.roomIdx, total - 1);
    const q = qs[idx];
    const fb = S.roomFeedback[idx];
    const answered = !!fb;
    const fbPicked = answered ? fb.picked : null;
    const timeLeft = Math.max(0, ((r.endsAt || nowMs()) - nowMs()) / 1000);
    const oppDone = answers.length >= total;
    const myDone = Object.keys(S.roomFeedback).length >= total;
    return `<div class="quiz-top">
      <div class="quiz-title-wrap"><h2>${esc(r.hostChapterTitle || 'Battle')}${r.guestChapterTitle && r.guestChapterTitle !== r.hostChapterTitle ? ' vs ' + esc(r.guestChapterTitle) : ''}</h2><span class="pill">${total} questions</span></div>
      <div class="row-wrap"><span class="timer ${timeLeft <= 20 ? 'warn' : ''}" id="roomTimer">${ICONS.clock}<span>${fmtSec(timeLeft)}</span></span></div>
    </div>
    <div class="scoreboard-mini card card-pad mb12">
      <span><b>${esc(info.isHost ? r.host.username : r.guest.username)} (you)</b> <span class="pill green">${myScore} pts</span></span>
      <span class="vs">VS</span>
      <span><b>${esc(info.isHost ? (r.guest ? r.guest.username : 'Opponent') : r.host.username)}</b> <span class="pill">${oppScore} pts</span>${r.status === 'active' && !oppDone ? ' <span class="muted small">· playing</span>' : ''}</span>
    </div>
    <div class="progress-line"><i style="width:${Math.round(((idx + (answered ? 1 : 0)) / total) * 100)}%"></i></div>
    <section class="card q-panel">
      <div class="q-counter"><span class="eyebrow">Question ${idx + 1} of ${total}</span><span class="pill">${esc(q.diff || 'medium')}</span></div>
      <div class="q-text">${esc(q.q)}</div>
      <div class="options">
        ${q.opts.map((o, i) => {
          let cls = 'opt';
          if (answered) {
            if (i === fb.correctIndex) cls += ' correct';
            if (i === fbPicked && i !== fb.correctIndex) cls += ' wrong';
            if (i === fbPicked) cls += ' picked';
          }
          return `<button type="button" class="${cls}" data-act="room-answer" data-val="${i}" ${answered || S.roomBusy ? 'disabled' : ''}><span class="k">${'ABCD'[i]}</span><span>${esc(o)}</span></button>`;
        }).join('')}
      </div>
      ${answered ? `<div class="explain ${fb.ok ? 'good' : ''}"><b>${fb.ok ? 'Correct +' + fb.pts + ' pts' : (fbPicked === -1 ? 'Time up' : 'Wrong answer')}</b>${esc(fb.exp || '')}</div>` : ''}
      <div class="quiz-actions">
        <span class="muted small">${answered ? (myDone ? (oppDone ? 'All answered — finalizing…' : 'All your answers are in. Waiting for opponent or timer.') : 'Answer locked in.') : 'Choose the correct option.'}</span>
        <div class="row-wrap">
          ${answered && !myDone ? `<button type="button" class="btn btn-primary" data-act="room-next">Next →</button>` : ''}
          ${myDone && !oppDone ? `<span class="pill amber"><span class="spinner"></span> Waiting for opponent</span>` : ''}
          <button type="button" class="btn btn-sm btn-danger" data-act="room-exit">Leave</button>
        </div>
      </div>
    </section>`;
  }

  function viewRoomResult() {
    const r = S.room;
    const fin = r.final || {};
    const info = roomMyTurnInfo(r);
    const meFinal = fin[info.meKey] || {};
    const oppFinal = fin[info.oppKey] || {};
    const meName = S.user ? S.user.username : 'You';
    const oppName = info.isHost ? (r.guest ? r.guest.username : 'Opponent') : r.host.username;
    const winner = fin.winner === 'draw' ? 'draw' : (fin.winner === info.meKey ? 'me' : 'opp');
    return `<div class="page-head"><div><div class="eyebrow">Battle complete</div><h1>${winner === 'me' ? 'Victory!' : winner === 'opp' ? 'Good match!' : "It's a draw!"}</h1>
      <p>${winner === 'me' ? 'You outscored your opponent. Great clash!' : winner === 'opp' ? 'Your opponent edged ahead — review mistakes and rematch.' : 'Both players finished level on score, accuracy and speed.'}</p></div></div>
      <section class="card card-pad">
        <div class="vs-hero ${winner === 'me' ? 'win' : winner === 'opp' ? 'lose' : 'draw'}">${winner === 'me' ? '🏆 You win' : winner === 'opp' ? '💪 So close' : '🤝 Draw'}</div>
        <div class="room-players mt12">
          <div class="player-card ${winner === 'me' ? 'winner' : ''}"><span class="avatar">${esc(meName.slice(0, 1).toUpperCase())}</span><b>${esc(meName)} (you)</b><span class="pill green">${meFinal.score || 0} pts</span><span class="muted small">${meFinal.correct || 0}/${meFinal.answered || 0} correct · ${meFinal.acc || 0}% acc · avg ${meFinal.avgSec || 0}s</span></div>
          <div class="vs">VS</div>
          <div class="player-card ${winner === 'opp' ? 'winner' : ''}"><span class="avatar">${esc(oppName.slice(0, 1).toUpperCase())}</span><b>${esc(oppName)}</b><span class="pill">${oppFinal.score || 0} pts</span><span class="muted small">${oppFinal.correct || 0}/${oppFinal.answered || 0} correct · ${oppFinal.acc || 0}% acc · avg ${oppFinal.avgSec || 0}s</span></div>
        </div>
        <div class="row-wrap mt16" style="justify-content:center">
          <button type="button" class="btn btn-primary" data-act="room-exit">${ICONS.swords} New battle</button>
          <button type="button" class="btn btn-ghost" data-act="go" data-val="home">Home</button>
          <button type="button" class="btn btn-ghost" data-act="go" data-val="leaderboard">Leaderboard</button>
        </div>
      </section>`;
  }

  async function createRoom() {
    S.battleErr = '';
    const hostCh = SYL.getChapter(S.battleCh);
    if (!hostCh) { S.battleErr = 'Choose a chapter.'; render(); return; }
    const maxQ = Math.min(20, QDB.count(hostCh.id), S.battleMode === 'different' ? QDB.count(S.battleOppCh) : QDB.count(hostCh.id));
    const count = Math.min(S.battleCount, maxQ);
    if (count < 1) { S.battleErr = 'Selected chapter(s) need questions first.'; render(); return; }
    const pickShape = (qs) => qs.slice(0, count).map((q) => ({ id: q.id, q: q.q, opts: q.opts, ans: q.ans, exp: q.exp || '', diff: q.diff || 'medium' }));
    const hostQuestions = pickShape(shuffle(QDB.getQuestions(hostCh.id)));
    let guestChapter = hostCh;
    let guestQuestions = hostQuestions;
    if (S.battleMode === 'different') {
      guestChapter = SYL.getChapter(S.battleOppCh);
      if (!guestChapter) { S.battleErr = 'Choose an opponent chapter.'; render(); return; }
      guestQuestions = pickShape(shuffle(QDB.getQuestions(guestChapter.id)));
    }
    const r = await api('/rooms', { method: 'POST', body: {
      hostChapterId: hostCh.id, hostChapterTitle: hostCh.title,
      guestChapterId: S.battleMode === 'different' ? guestChapter.id : hostCh.id,
      guestChapterTitle: S.battleMode === 'different' ? guestChapter.title : hostCh.title,
      mode: S.battleMode, hostQuestions, guestQuestions, count: hostQuestions.length
    } });
    if (!r.ok) { S.battleErr = r.data.error || 'Could not create room.'; render(); return; }
    enterRoom(r.data.room);
  }

  async function joinRoom(code) {
    const clean = String(code || '').trim().toUpperCase();
    if (!clean) { S.battleErr = 'Enter a room code.'; render(); return; }
    const r = await api('/rooms/' + encodeURIComponent(clean) + '/join', { method: 'POST', body: {} });
    if (!r.ok) { S.battleErr = r.data.error || 'Could not join room.'; S.roomJoinCode = clean; render(); return; }
    enterRoom(r.data.room);
  }

  function enterRoom(room) {
    S.room = room; S.roomCode = room.code; S.roomIdx = 0; S.roomFeedback = {}; S.roomQStart = {};
    S.roomPhase = room.status === 'waiting' ? 'lobby' : room.status === 'finished' ? 'finished' : 'playing';
    connectRoomSSE(room.code);
    render();
  }

  async function startRoom() {
    if (!S.room) return;
    S.roomBusy = true;
    const r = await api('/rooms/' + encodeURIComponent(S.room.code) + '/start', { method: 'POST', body: {} });
    S.roomBusy = false;
    if (!r.ok) { toast(r.data.error || 'Could not start.', true); return; }
    S.room = r.data.room; S.roomPhase = 'playing'; S.roomIdx = 0; S.roomFeedback = {}; S.roomQStart = {};
    render();
  }

  function tickRoom() {
    const r = S.room;
    if (!r) return;
    if (r.status === 'active' && r.endsAt) {
      const left = Math.max(0, (r.endsAt - nowMs()) / 1000);
      const el = $('#roomTimer');
      if (el) { el.classList.toggle('warn', left <= 20); el.innerHTML = ICONS.clock + '<span>' + fmtSec(left) + '</span>'; }
      if (left <= 0 && !S.roomBusy) {
        const fbCount = Object.keys(S.roomFeedback).length;
        const qs = roomQuestionList(r);
        if (roomAnswers(r).length < qs.length || fbCount < qs.length) roomFinish();
        else roomFinish();
      }
    }
    if (r.status === 'finished' && S.roomPhase !== 'finished') { S.roomPhase = 'finished'; render(); }
  }
  function ensureRoomTicker() {
    if (S.roomTick) return;
    S.roomTick = setInterval(tickRoom, 500);
  }
  const _origEnterRoom = enterRoom;
  enterRoom = function (room) {
    _origEnterRoom(room);
    if (room.status === 'active') ensureRoomTicker();
  };

  async function submitRoomAnswer(i) {
    const r = S.room;
    if (!r || S.roomBusy) return;
    const qs = roomQuestionList(r);
    const idx = S.roomIdx;
    if (!qs[idx] || S.roomFeedback[idx]) return;
    S.roomBusy = true;
    const start = S.roomQStart[idx] || nowMs();
    const sec = Math.max(0.3, Math.min(18, (nowMs() - start) / 1000));
    const rr = await api('/rooms/' + encodeURIComponent(r.code) + '/answer', { method: 'POST', body: { qIndex: idx, picked: i, sec } });
    S.roomBusy = false;
    if (!rr.ok) {
      if (rr.status === 409 && !rr.data.answer) { if (rr.data.room) { S.room = rr.data.room; S.roomPhase = rr.data.room.status === 'finished' ? 'finished' : S.roomPhase; render(); } else render(); }
      toast(rr.data.error || 'Could not submit answer.', true);
      render();
      return;
    }
    const data = rr.data;
    if (data.finished && data.final) { finishRoomFromApi(data.final); return; }
    if (data.room) S.room = data.room;
    if (data.answer) {
      S.roomFeedback[idx] = { picked: i, ok: !!data.answer.ok, pts: data.answer.pts || 0, exp: data.answer.exp || '', correctIndex: data.answer.correctIndex };
      render();
      const allDone = Object.keys(S.roomFeedback).length >= qs.length;
      if (allDone) {
        // If the server auto-finalized on this answer we already handled it; otherwise wait for the opponent/timer.
        toast('All answers submitted. Waiting for opponent…');
      }
    }
  }

  async function roomFinish() {
    const r = S.room;
    if (!r || S.roomBusy) return;
    S.roomBusy = true;
    const rr = await api('/rooms/' + encodeURIComponent(r.code) + '/finish', { method: 'POST', body: {} });
    S.roomBusy = false;
    if (rr.ok && rr.data.final) { finishRoomFromApi(rr.data.final); return; }
    if (rr.status === 409 && rr.data.room) { S.room = rr.data.room; if (S.room.status === 'finished') S.roomPhase = 'finished'; render(); return; }
    if (!rr.ok) toast(rr.data.error || 'Could not finish room.', true);
  }
  function finishRoomFromApi(final) {
    if (!S.room) return;
    S.room = Object.assign({}, S.room, { status: 'finished', final });
    S.roomPhase = 'finished';
    closeRoomSSE();
    render();
  }

  /* ---------------- Modals ---------------- */
  function renderModal() {
    const root = $('#modal-root');
    if (!root) return;
    if (!S.modal) { root.innerHTML = ''; return; }
    if (S.modal === 'auth') { root.innerHTML = authModalHTML(); return; }
    if (S.modal === 'account') { root.innerHTML = accountModalHTML(); return; }
    if (S.modal === 'chapter') { root.innerHTML = chapterModalHTML(); return; }
    if (S.modal === 'topic') { root.innerHTML = topicModalHTML(); return; }
    if (S.modal === 'question') { root.innerHTML = questionModalHTML(); return; }
    if (S.modal === 'bank') { root.innerHTML = bankModalHTML(); return; }
  }

  function modalShell(title, body, wide) {
    return `<div class="modal-bg" data-act="modal-close"><div class="modal ${wide ? 'wide' : ''}" role="dialog" aria-modal="true" aria-label="${esc(title)}" onclick="event.stopPropagation()">
      <div class="modal-head"><h3>${esc(title)}</h3><button type="button" class="modal-x" data-act="modal-close" aria-label="Close">${ICONS.x}</button></div>${body}</div></div>`;
  }

  function authModalHTML() {
    const mode = S.modalData.mode || 'login';
    return modalShell(mode === 'register' ? 'Create your account' : 'Welcome back', `
      <div class="auth-switch">
        <button type="button" class="${mode === 'login' ? 'active' : ''}" data-act="auth-mode" data-val="login">Sign in</button>
        <button type="button" class="${mode === 'register' ? 'active' : ''}" data-act="auth-mode" data-val="register">Create account</button>
      </div>
      <div class="auth-benefits"><span>Sync progress, XP, streak and stats across devices</span><span>Custom chapters and questions saved to your account</span><span>Join live cross-device 1v1 battles and leaderboard</span></div>
      ${S.formErr ? `<div class="err mb12">${esc(S.formErr)}</div>` : ''}
      <form class="form-grid" data-form="auth">
        <div class="field"><label for="authUser">Username</label><input class="input" id="authUser" name="username" autocomplete="username" minlength="3" maxlength="24" required placeholder="e.g. neet_aspirant" value="${esc(S.modalData.username || '')}"></div>
        <div class="field"><label for="authPass">Password</label><input class="input" id="authPass" name="password" type="password" autocomplete="${mode === 'register' ? 'new-password' : 'current-password'}" minlength="8" maxlength="128" required placeholder="At least 8 characters"></div>
        ${mode === 'register' ? `<div class="field"><label for="authExam">Target exam</label><select class="select" id="authExam" name="exam"><option value="NEET">NEET</option><option value="JEE">JEE</option></select></div>` : ''}
        <button type="submit" class="btn btn-primary btn-lg btn-block">${mode === 'register' ? 'Create free account' : 'Sign in'}</button>
      </form>
      <p class="muted small center mt12">${mode === 'register' ? 'Already have an account? <button type="button" class="link-btn" data-act="auth-mode" data-val="login">Sign in</button>' : 'New to Concept Clash? <button type="button" class="link-btn" data-act="auth-mode" data-val="register">Create an account</button>'}</p>
      <p class="tiny dim center mt8">Passwords are stored securely hashed on the server. No plaintext browser storage.</p>`);
  }

  function accountModalHTML() {
    const u = S.user;
    if (!u) return '';
    const st = u.stats || {};
    return modalShell('Your account', `
      <div class="row-wrap mb12"><span class="avatar">${esc(u.username.slice(0, 1).toUpperCase())}</span><div><b>${esc(u.username)}</b><div class="muted small">${esc(u.exam || 'NEET')} · joined ${esc((u.joinedAt || '').slice(0, 10))}</div></div></div>
      <div class="result-stats" style="margin-top:8px">
        <div class="rs-item"><b>${st.xp || 0}</b><span>XP</span></div>
        <div class="rs-item"><b>${st.matches || 0}</b><span>Matches</span></div>
        <div class="rs-item"><b>${st.wins || 0}</b><span>Wins</span></div>
        <div class="rs-item"><b>${u.streak || 0}</b><span>Streak</span></div>
      </div>
      <div class="notice good">Cloud sync is active. Bookmarks, mistakes, custom chapters and custom questions are saved to this account.</div>
      <div class="row-wrap mt16" style="justify-content:space-between">
        <button type="button" class="btn btn-sm btn-ghost" data-act="go" data-val="leaderboard">View leaderboard</button>
        <button type="button" class="btn btn-sm btn-danger" data-act="logout">${ICONS.logout} Sign out</button>
      </div>`);
  }

  function subjectFields(selectedSub, selectedCls, selectedSt) {
    const sub = SYL.getSubjects().find((s) => s.id === selectedSub) || SYL.getSubjects()[0];
    const cls = sub.classes.find((c) => c.classNo === +selectedCls) || sub.classes[0];
    const st = cls.streams.find((s) => s.id === selectedSt) || cls.streams[0];
    return { sub, cls, st };
  }

  function chapterModalHTML() {
    const d = S.modalData;
    const { sub, cls, st } = subjectFields(d.subject || S.subject, d.cls || 11, d.str);
    return modalShell('Add a chapter', `
      ${S.formErr ? `<div class="err mb12">${esc(S.formErr)}</div>` : ''}
      <form class="form-grid" data-form="chapter">
        <div class="form-row">
          <div class="field"><label>Subject</label><select class="select" name="subject" data-change="chap-field">
            ${SYL.getSubjects().map((s) => `<option value="${esc(s.id)}" ${s.id === sub.id ? 'selected' : ''}>${esc(s.name)}</option>`).join('')}
          </select></div>
          <div class="field"><label>Class</label><select class="select" name="cls" data-change="chap-field">
            ${sub.classes.map((c) => `<option value="${c.classNo}" ${c.classNo === cls.classNo ? 'selected' : ''}>Class ${c.classNo}</option>`).join('')}
          </select></div>
        </div>
        <div class="field"><label>Stream / division</label><select class="select" name="str" data-change="chap-field">
          ${cls.streams.map((s) => `<option value="${esc(s.id)}" ${s.id === st.id ? 'selected' : ''}>${esc(s.name)}</option>`).join('')}
        </select></div>
        <div class="field"><label for="chTitle">Chapter title</label><input class="input" id="chTitle" name="title" required maxlength="120" placeholder="e.g. Thermodynamics" value="${esc(d.title || '')}"></div>
        <div class="field"><label for="chTopics">Topics <span class="dim">(one per line or comma-separated)</span></label><textarea class="textarea" id="chTopics" name="topics" placeholder="Topic 1&#10;Topic 2&#10;Topic 3">${esc(d.topics || '')}</textarea></div>
        <button type="submit" class="btn btn-primary btn-lg btn-block">${ICONS.plus} Add chapter</button>
      </form>`);
  }

  function topicModalHTML() {
    const cid = S.modalData.chapterId;
    const ch = SYL.getChapter(cid) || { title: 'Chapter' };
    return modalShell('Add a topic', `
      <p class="muted small mb12">Chapter: <b>${esc(ch.title)}</b></p>
      ${S.formErr ? `<div class="err mb12">${esc(S.formErr)}</div>` : ''}
      <form class="form-grid" data-form="topic">
        <input type="hidden" name="chapterId" value="${esc(cid)}">
        <div class="field"><label for="tpTitle">Topic name</label><input class="input" id="tpTitle" name="title" required maxlength="140" placeholder="e.g. Work-energy theorem" value="${esc(S.modalData.title || '')}"></div>
        <button type="submit" class="btn btn-primary btn-block">${ICONS.plus} Add topic</button>
      </form>`);
  }

  function allChapterOptions(selectedId, filterIds) {
    const out = [];
    SYL.getSubjects().forEach((sub) => {
      sub.classes.forEach((cl) => {
        cl.streams.forEach((st) => {
          const chapters = st.chapters.filter((c) => !filterIds || filterIds.includes(c.id));
          if (!chapters.length) return;
          out.push(`<optgroup label="${esc(sub.name)} · Class ${cl.classNo} · ${esc(st.name)}">`);
          chapters.forEach((c) => out.push(`<option value="${esc(c.id)}" ${c.id === selectedId ? 'selected' : ''}>${esc(c.title)} (${QDB.count(c.id)} Q)</option>`));
          out.push('</optgroup>');
        });
      });
    });
    return out.join('');
  }

  function questionModalHTML() {
    const d = S.modalData;
    const chId = d.chId || S.battleCh || (allChapters()[0] && allChapters()[0].id);
    return modalShell('Add a verified question', `
      ${S.formErr ? `<div class="err mb12">${esc(S.formErr)}</div>` : ''}
      <form class="form-grid" data-form="question">
        <div class="field"><label for="qfCh">Chapter</label><select class="select" id="qfCh" name="chapterId">${allChapterOptions(chId)}</select></div>
        <div class="field"><label for="qfText">Question</label><textarea class="textarea" id="qfText" name="q" required rows="3" placeholder="Question text (only verified NEET UG content)">${esc(d.q || '')}</textarea></div>
        ${['A', 'B', 'C', 'D'].map((l, i) => `<div class="field"><label for="qfO${i}">Option ${l}</label><input class="input" id="qfO${i}" name="opt${i}" required maxlength="240" placeholder="Option ${l} text" value="${esc(d['opt' + i] || '')}"></div>`).join('')}
        <div class="form-row">
          <div class="field"><label for="qfAns">Correct option</label><select class="select" id="qfAns" name="ans"><option value="0">A</option><option value="1">B</option><option value="2">C</option><option value="3">D</option></select></div>
          <div class="field"><label for="qfDiff">Difficulty</label><select class="select" id="qfDiff" name="diff"><option value="easy">Easy</option><option value="medium" selected>Medium</option><option value="hard">Hard</option></select></div>
        </div>
        <div class="field"><label for="qfExp">Explanation</label><textarea class="textarea" id="qfExp" name="exp" rows="2" placeholder="Why is this the correct answer? Helps learners in review mode.">${esc(d.exp || '')}</textarea></div>
        <div class="field"><label for="qfTopic">Topic tag <span class="dim">(optional)</span></label><input class="input" id="qfTopic" name="topic" maxlength="120" placeholder="e.g. Projectile Motion" value="${esc(d.topic || '')}"></div>
        <button type="submit" class="btn btn-primary btn-block">${ICONS.plus} Add question to chapter</button>
      </form>`, true);
  }

  function bankModalHTML() {
    return modalShell('Import custom bank', `
      ${S.formErr ? `<div class="err mb12">${esc(S.formErr)}</div>` : ''}
      <p class="muted small mb12">Paste JSON exported from Concept Clash (format: <code>{"version":1,"questions":{"chapter-id":[...]}}</code>). Imported questions are merged and synced to your account when signed in.</p>
      <form class="form-grid" data-form="bank">
        <textarea class="textarea" name="json" rows="9" required placeholder='{"version":1,"questions":{"phy11-units":[{"q":"...","opts":["...","...","...","..."],"ans":0,"exp":"...","diff":"easy"}]}}' style="font-family:ui-monospace,monospace;font-size:12px"></textarea>
        <div class="row-wrap" style="justify-content:flex-end">
          <button type="button" class="btn btn-sm btn-ghost" data-act="bank-export">Export current custom bank</button>
          <button type="submit" class="btn btn-primary">Import questions</button>
        </div>
      </form>`, true);
  }

  /* ---------------- Event handling ---------------- */
  document.addEventListener('click', async (e) => {
    const target = e.target.closest('[data-act]');
    if (!target) return;
    const act = target.getAttribute('data-act');
    const val = target.getAttribute('data-val');
    if (target.disabled) return;

    if (act === 'go') { go(val); return; }
    if (act === 'modal-close') { closeModal(); return; }
    if (act === 'auth-open') { openAuth(val || 'login'); return; }
    if (act === 'auth-mode') { S.modalData.mode = val; S.formErr = ''; renderModal(); return; }
    if (act === 'account') {
      if (S.user) { S.modal = 'account'; renderModal(); } else openAuth('login');
      return;
    }
    if (act === 'logout') { await logout(); return; }
    if (act === 'install') {
      if (S.installPrompt) { S.installPrompt.prompt(); S.installPrompt = null; renderTopbar(); }
      return;
    }
    if (act === 'subject-tab') { S.subject = val; S.search = ''; render(); return; }
    if (act === 'open-subject') { S.subject = val || S.subject; S.search = ''; go('syllabus'); return; }
    if (act === 'toggle-chapter') { S.openChapter[val] = !S.openChapter[val]; render(); return; }
    if (act === 'toggle-db') { S.dbOpen[val] = !S.dbOpen[val]; render(); return; }
    if (act === 'practice-chapter') { startPractice({ mode: 'chapter', chapterId: val }); return; }
    if (act === 'battle-chapter') {
      S.battleCh = val;
      if (S.battleMode === 'different' && S.battleOppCh === val) {
        const alt = allChapters().find((c) => c.id !== val && QDB.count(c.id) >= 2);
        if (alt) S.battleOppCh = alt.id;
      }
      go('battle');
      return;
    }
    if (act === 'daily-start') { startPractice({ mode: 'daily' }); return; }
    if (act === 'revision-quiz') { startPractice({ mode: 'revision' }); return; }
    if (act === 'quiz-exit') { exitPractice(); return; }
    if (act === 'quiz-retry') { retryPractice(); return; }
    if (act === 'answer') { submitPracticeAnswer(Number(val)); return; }
    if (act === 'next') { nextPracticeQuestion(); return; }
    if (act === 'bookmark-toggle') {
      const [cid, qid] = String(val).split('|');
      toggleBookmark(cid, qid);
      return;
    }
    if (act === 'mistake-remove') {
      const [cid, qid] = String(val).split('|');
      removeMistake(cid, qid); render(); return;
    }
    if (act === 'clear-mistakes') {
      if (confirm('Clear all saved mistakes?')) { S.mistakes = []; persistStudy(); render(); }
      return;
    }
    if (act === 'lb-exam') { S.lbExam = val; render(); return; }
    if (act === 'lb-refresh') { loadLeaderboard(); return; }
    if (act === 'chapter-open') { S.modal = 'chapter'; S.modalData = { subject: S.subject, cls: 11 }; S.formErr = ''; renderModal(); return; }
    if (act === 'topic-open') { S.modal = 'topic'; S.modalData = { chapterId: val }; S.formErr = ''; renderModal(); return; }
    if (act === 'q-open') { S.modal = 'question'; S.modalData = { chId: val }; S.formErr = ''; renderModal(); return; }
    if (act === 'q-delete') {
      const [cid, qid] = String(val).split('|');
      if (confirm('Delete this custom question?')) {
        if (QDB.deleteQuestion(cid, qid)) { persistContent(); toast('Question deleted.'); render(); }
        else toast('Only custom questions can be deleted.', true);
      }
      return;
    }
    if (act === 'delete-chapter') {
      const ch = SYL.getChapter(val);
      if (!ch) return;
      if (!ch.custom) { toast('Built-in NEET chapters cannot be deleted.', true); return; }
      if (!confirm('Delete custom chapter "' + ch.title + '"? Its questions will no longer appear.')) return;
      const data = SYL.getCustomData();
      data.chapters = data.chapters.filter((c) => c.id !== val);
      data.topics = data.topics.filter((t) => t.chapterId !== val);
      SYL.replaceCustomData(data);
      const bank = QDB.getCustomBank(); delete bank[val]; QDB.replaceCustomBank(bank);
      await persistContent(true);
      toast('Chapter deleted.');
      render();
      return;
    }
    if (act === 'bank-open') { S.modal = 'bank'; S.formErr = ''; renderModal(); return; }
    if (act === 'bank-export') {
      const data = JSON.stringify(QDB.exportBank(), null, 2);
      try {
        const blob = new Blob([data], { type: 'application/json' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'concept-clash-custom-questions.json';
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(a.href), 2000);
        toast('Custom bank exported.');
      } catch (_) { toast('Export failed in this browser.', true); }
      return;
    }
    if (act === 'battle-mode') { S.battleMode = val; S.battleErr = ''; render(); return; }
    if (act === 'battle-count') { S.battleCount = Number(val); render(); return; }
    if (act === 'room-create') { createRoom(); return; }
    if (act === 'room-exit') {
      exitRoom(); S.battleErr = ''; S.route = 'battle';
      if (location.hash !== '#/battle') history.replaceState(null, '', '#/battle');
      render(); return;
    }
    if (act === 'copy-code') {
      const code = val || (S.room && S.room.code) || '';
      try {
        if (navigator.clipboard) await navigator.clipboard.writeText(code);
        else throw new Error('no clipboard');
        toast('Room code copied: ' + code);
      } catch (_) { toast('Room code: ' + code + ' (copy manually)', true); }
      return;
    }
    if (act === 'room-start') { await startRoom(); ensureRoomTicker(); return; }
    if (act === 'room-answer') { await submitRoomAnswer(Number(val)); return; }
    if (act === 'room-next') {
      if (!S.room) return;
      const qs = roomQuestionList(S.room);
      let next = S.roomIdx + 1;
      while (next < qs.length && S.roomFeedback[next]) next++;
      if (next < qs.length) { S.roomIdx = next; S.roomQStart[next] = nowMs(); render(); }
      else if (Object.keys(S.roomFeedback).length >= qs.length) { /* wait for opponent or timer */ }
      return;
    }
  });

  document.addEventListener('change', (e) => {
    const el = e.target.closest('[data-change]');
    if (!el) return;
    const kind = el.getAttribute('data-change');
    if (kind === 'battle-ch') { S.battleCh = el.value; render(); }
    else if (kind === 'battle-opp') { S.battleOppCh = el.value; render(); }
    else if (kind === 'chap-field') {
      const form = el.closest('form');
      const fd = new FormData(form);
      S.modalData = Object.assign({}, S.modalData, {
        subject: fd.get('subject'), cls: Number(fd.get('cls') || 11), str: fd.get('str'),
        title: fd.get('title') || '', topics: fd.get('topics') || ''
      });
      // Keep selected stream valid when subject/class changes.
      const sf = subjectFields(S.modalData.subject, S.modalData.cls, S.modalData.str);
      S.modalData.cls = sf.cls.classNo; S.modalData.str = sf.st.id;
      renderModal();
    }
  });

  document.addEventListener('input', (e) => {
    const el = e.target;
    if (el && el.id === 'sylSearch') {
      S.search = el.value;
      const groups = document.getElementById('sylGroups');
      if (groups) groups.innerHTML = syllabusListHTML();
      document.querySelectorAll('.subj-tab').forEach((b) => b.classList.toggle('active', !S.search && b.getAttribute('data-val') === S.subject));
      const pos = el.selectionStart;
      const input = document.getElementById('sylSearch');
      if (input && document.activeElement !== input) { input.focus(); try { input.setSelectionRange(pos, pos); } catch (_) {} }
    }
  });

  document.addEventListener('submit', async (e) => {
    const form = e.target;
    const kind = form.getAttribute('data-form');
    if (!kind) return;
    e.preventDefault();
    if (kind === 'auth') { await handleAuthSubmit(e); return; }
    const fd = new FormData(form);
    if (kind === 'join-room') {
      S.roomJoinCode = String(fd.get('code') || '');
      await joinRoom(S.roomJoinCode);
      return;
    }
    if (kind === 'topic') {
      const chapterId = String(fd.get('chapterId') || '');
      const title = String(fd.get('title') || '').trim();
      if (!title) { S.formErr = 'Topic name is required.'; renderModal(); return; }
      if (!SYL.addTopic(chapterId, title)) { S.formErr = 'That topic already exists.'; renderModal(); return; }
      await persistContent();
      S.modal = null; S.modalData = {}; S.openChapter[chapterId] = true;
      toast('Topic added.');
      render();
      return;
    }
    if (kind === 'chapter') {
      const subjectId = String(fd.get('subject') || '');
      const cls = Number(fd.get('cls') || 11);
      const str = String(fd.get('str') || '');
      const title = String(fd.get('title') || '').trim();
      const topics = String(fd.get('topics') || '').split(/[\n,]/).map((t) => t.trim()).filter(Boolean);
      if (!title) {
        S.modalData = Object.assign({}, S.modalData, { subject: subjectId, cls, str, title, topics: String(fd.get('topics') || '') });
        S.formErr = 'Chapter title is required.'; renderModal(); return;
      }
      const ch = SYL.addChapter({ subjectId, classNo: cls, streamId: str, title, topics });
      if (!ch) {
        S.modalData = Object.assign({}, S.modalData, { subject: subjectId, cls, str, title, topics: String(fd.get('topics') || '') });
        S.formErr = 'Could not add chapter (a chapter with this name may already exist).'; renderModal(); return;
      }
      await persistContent();
      S.modal = null; S.modalData = {}; S.subject = subjectId; S.search = ''; S.openChapter[ch.id] = true;
      toast('Chapter added.');
      go('syllabus');
      return;
    }
    if (kind === 'question') {
      const chapterId = String(fd.get('chapterId') || '');
      const q = String(fd.get('q') || '').trim();
      const opts = [0, 1, 2, 3].map((i) => String(fd.get('opt' + i) || '').trim());
      const ans = Number(fd.get('ans'));
      const exp = String(fd.get('exp') || '').trim();
      const diff = String(fd.get('diff') || 'medium');
      const topic = String(fd.get('topic') || '').trim();
      if (!q || opts.some((o) => !o)) {
        S.modalData = Object.assign({}, S.modalData, { chId: chapterId, q, opt0: opts[0], opt1: opts[1], opt2: opts[2], opt3: opts[3], exp, topic });
        S.formErr = 'Fill in the question and all four options.'; renderModal(); return;
      }
      const saved = QDB.addQuestion(chapterId, { q, opts, ans, exp, diff, topic: topic || undefined });
      if (!saved) {
        S.modalData = Object.assign({}, S.modalData, { chId: chapterId, q, opt0: opts[0], opt1: opts[1], opt2: opts[2], opt3: opts[3], exp, topic });
        S.formErr = 'Question is invalid. Check the fields and correct option.'; renderModal(); return;
      }
      await persistContent();
      S.modal = null; S.modalData = {};
      S.openChapter[chapterId] = true; S.dbOpen[chapterId] = true;
      toast('Question added.');
      render();
      return;
    }
    if (kind === 'bank') {
      const raw = String(fd.get('json') || '');
      const added = QDB.importBank(raw);
      if (!added) { S.formErr = 'No valid questions found. Check the JSON format and chapter IDs.'; renderModal(); return; }
      await persistContent();
      S.modal = null; S.modalData = {};
      toast(added + ' question' + (added === 1 ? '' : 's') + ' imported.');
      render();
      return;
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && S.modal) closeModal();
  });

  window.addEventListener('hashchange', () => {
    if (!S.booted) return;
    const r = (location.hash || '').replace(/^#\/?/, '');
    if (r === 'quiz' && S.practice) { S.route = 'quiz'; render(); return; }
    if (ROUTES.includes(r) && r !== S.route) {
      if (S.route === 'battle' && S.room) exitRoom();
      if (S.route === 'quiz' && S.practice && r !== 'practice') { stopPracticeTimer(); S.practice = null; }
      S.route = r; render();
      if (r === 'leaderboard') loadLeaderboard();
    }
  });

  // Smooth reload of company? no-op.
  boot();
})();
