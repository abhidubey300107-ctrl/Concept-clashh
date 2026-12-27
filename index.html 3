(function(){
  const esc = s => String(s ?? '').replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
  const CHAPTERS = window.CC_CHAPTERS, getCh = window.CC_GET_CH;
  const TOTAL_Q = 10, MATCH_SEC = 180;
  const srand = s => { const x = Math.sin(s) * 10000; return x - Math.floor(x); };
  function shuffle(arr, seed) {
    const c = arr.slice();
    for (let i = c.length - 1; i > 0; i--) { const j = Math.floor(srand(seed + i) * (i + 1)); [c[i], c[j]] = [c[j], c[i]]; }
    return c;
  }
  function pickBalanced(qs, seed) {
    const e = shuffle(qs.filter(q => q.diff === 'easy'), seed + 11);
    const m = shuffle(qs.filter(q => q.diff === 'medium'), seed + 23);
    const h = shuffle(qs.filter(q => q.diff === 'hard'), seed + 37);
    const p = [...e.slice(0,3), ...m.slice(0,5), ...h.slice(0,2)];
    if (p.length < TOTAL_Q) {
      const used = new Set(p.map(x => x.id));
      p.push(...shuffle(qs.filter(x => !used.has(x.id)), seed + 51).slice(0, TOTAL_Q - p.length));
    }
    return shuffle(p.slice(0, TOTAL_Q), seed + 79);
  }
  const calcPts = (ok, sec) => !ok ? 0 : 100 + Math.round(50 * ((18 - Math.max(0.3, Math.min(sec, 18))) / 18));
  function summarize(ans) {
    const score = ans.reduce((s, a) => s + a.pts, 0), correct = ans.filter(a => a.ok).length;
    const totalSec = ans.reduce((s, a) => s + a.sec, 0);
    return { score, correct, acc: Math.round((correct / TOTAL_Q) * 100), avgSec: ans.length ? Number((totalSec / ans.length).toFixed(1)) : 0, totalSec: Number(totalSec.toFixed(1)) };
  }
  function getWinner(p1, p2) {
    if (p1.score !== p2.score) return p1.score > p2.score ? 'p1' : 'p2';
    if (p1.acc !== p2.acc) return p1.acc > p2.acc ? 'p1' : 'p2';
    if (p1.totalSec !== p2.totalSec) return p1.totalSec < p2.totalSec ? 'p1' : 'p2';
    return 'draw';
  }
  const fmtTime = s => `${String(Math.floor(Math.max(0,s)/60)).padStart(2,'0')}:${String(Math.max(0,s)%60).padStart(2,'0')}`;

  const UK = 'cc_u_v2', SK = 'cc_s_v2', RK = 'cc_r_v2';
  const RIVALS = [{ u:'Diya_Med', ex:'NEET', acc:82, spd:8.4 }, { u:'Rohan_JEE', ex:'JEE', acc:85, spd:7.9 }, { u:'Ananya_AIIMS', ex:'NEET', acc:76, spd:9.5 }, { u:'Kabir_IIT', ex:'JEE', acc:88, spd:7.2 }];
  const GUEST = { username:'Aarav_NEET', exam:'NEET', isGuest:true, stats:{ matches:12, wins:8, xp:1840, bestScore:1380, history:[] } };
  const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch { return d; } };
  const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };

  const S = {
    user: load(SK, { ...GUEST }), scr: 'home', tab: 'create', mode: 'same',
    c1: 'bio-cell-cycle', c2: 'chem-atom', inv: 'Diya_Med', waitRoom: null, joinedName: null, joinCode: '',
    room: null, cd: 3, left: MATCH_SEC, qIdx: 0, a1: [], a2: [], picked: null, toast: null, qStart: 0,
    res: null, showAuth: false, authTab: 'reg', authExam: 'NEET', authErr: ''
  };

  let timerIv = null, botIv = null, cdT = null, ch = null;
  function cleanup() { clearInterval(timerIv); clearInterval(botIv); clearTimeout(cdT); if (ch) { ch.close(); ch = null; } }

  function makeRoom(mode, c1, c2, inv) {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    const code = mode === 'demo' ? 'DEMO-1V1' : 'CC-' + Array.from({length:4}, () => chars[Math.floor(Math.random()*chars.length)]).join('');
    const seed = Math.floor(Math.random() * 99999) + 1;
    const ch1 = getCh(c1), ch2 = getCh(mode === 'same' ? c1 : c2);
    const q1 = pickBalanced(ch1.questions, seed), q2 = mode === 'same' ? q1 : pickBalanced(ch2.questions, seed + 500);
    const rival = RIVALS.find(r => r.u.toLowerCase() === (inv||'').trim().toLowerCase()) || RIVALS[0];
    const r = { code, mode, host:{ username:S.user.username, exam:S.user.exam, chapterId:ch1.id, chapterTitle:ch1.title }, guest: mode === 'solo' ? null : { username:(inv||'').trim() || rival.u, exam:rival.ex, chapterId:ch2.id, chapterTitle:ch2.title, isBot:true, profile:rival }, q1, q2, isRemote:false };
    const rooms = load(RK, {}); rooms[code] = r; save(RK, rooms);
    return r;
  }

  function simBot(q, prof) {
    const mod = q.diff === 'hard' ? -0.14 : q.diff === 'medium' ? -0.04 : 0.05;
    const ok = Math.random() < ((prof?.acc || 80) / 100 + mod);
    const sec = Number(Math.max(2.4, Math.min(16.5, (prof?.spd || 8.5) + (Math.random()*5 - 2.5))).toFixed(1));
    const wrong = [0,1,2,3].filter(i => i !== q.ans);
    return { id:q.id, picked: ok ? q.ans : wrong[Math.floor(Math.random()*wrong.length)], ok, sec, pts:calcPts(ok, sec) };
  }

  function startBattle(room) {
    cleanup(); S.room = room; S.scr = 'battle'; S.cd = 3; S.left = MATCH_SEC; S.qIdx = 0; S.a1 = []; S.a2 = []; S.picked = null; S.toast = null;
    if (room.mode !== 'solo' && typeof BroadcastChannel !== 'undefined') {
      ch = new BroadcastChannel('cc_' + room.code);
      ch.onmessage = e => { if (e.data?.t === 'PROG' && S.room?.isRemote) { S.a2 = e.data.a; updateHud(); } };
    }
    render(); runCountdown();
  }

  function runCountdown() {
    if (S.cd <= 0) {
      S.qStart = Date.now(); render();
      timerIv = setInterval(() => { S.left--; if (S.left <= 0) { S.left = 0; finishBattle(); } else updateHud(); }, 1000);
      if (S.room.mode !== 'solo' && !S.room.isRemote && S.room.guest?.isBot) {
        botIv = setInterval(() => { const oqs = S.room.q2 || S.room.q1; if (S.a2.length < oqs.length) { S.a2.push(simBot(oqs[S.a2.length], S.room.guest.profile)); updateHud(); } }, 7000);
      }
      return;
    }
    cdT = setTimeout(() => { S.cd--; render(); runCountdown(); }, 750);
  }

  function updateHud() {
    const tp = document.getElementById('timerPill'), tb = document.getElementById('timerBar');
    if (tp) { tp.textContent = '⏱ ' + fmtTime(S.left); tp.className = 't-pill' + (S.left <= 30 ? ' urg' : ''); }
    if (tb) { tb.style.width = ((S.left / MATCH_SEC) * 100) + '%'; tb.className = 'bar-in' + (S.left <= 30 ? ' urg' : ''); }
    const p2s = document.getElementById('p2Score'), p2b = document.getElementById('p2Bar');
    if (p2s) p2s.textContent = S.a2.reduce((s, x) => s + x.pts, 0);
    if (p2b) p2b.style.width = (S.a2.length * 10) + '%';
  }

  function finishBattle() {
    if (S.scr !== 'battle') return; cleanup();
    const r = S.room, isSolo = r.mode === 'solo', oqs = r.q2 || r.q1;
    if (!isSolo && r.guest?.isBot && S.a2.length < oqs.length) { for (let i = S.a2.length; i < oqs.length; i++) S.a2.push(simBot(oqs[i], r.guest.profile)); }
    const p1 = summarize(S.a1), p2 = isSolo ? null : summarize(S.a2), winner = isSolo ? 'p1' : getWinner(p1, p2), won = winner === 'p1';
    S.user.stats = { matches:(S.user.stats?.matches||0)+1, wins:(S.user.stats?.wins||0)+(won?1:0), xp:(S.user.stats?.xp||0)+Math.round(p1.score/10)+(won?50:15), bestScore:Math.max(S.user.stats?.bestScore||0,p1.score), history:[{ch:r.host.chapterTitle,opp:isSolo?null:r.guest.username,score:p1.score,acc:p1.acc,won},...(S.user.stats?.history||[])].slice(0,6) };
    save(SK, S.user); S.res = { room:r, qs:r.q1, a1:S.a1, a2:S.a2, p1, p2, winner }; S.scr = 'results'; render();
  }

  const logoSvg = `<svg width="38" height="38" viewBox="0 0 64 64" fill="none"><defs><linearGradient id="g" x1="6" y1="6" x2="58" y2="58" gradientUnits="userSpaceOnUse"><stop stop-color="#3B82F6"/><stop offset="1" stop-color="#8B5CF6"/></linearGradient></defs><path d="M32 4L56 14V30C56 44.5 45.8 56.2 32 60C18.2 56.2 8 44.5 8 30V14L32 4Z" fill="#0F172A" stroke="url(#g)" stroke-width="3"/><path d="M35 16L22 34H32L29 48L42 30H32L35 16Z" fill="url(#g)"/></svg>`;

  function render() {
    const root = document.getElementById('root'), u = S.user, st = u.stats || {};
    const wr = st.matches ? Math.round((st.wins / st.matches) * 100) : 0;
    let html = '';

    if (S.scr === 'home') {
      html = `<div class="scr">
        <div class="row"><div class="row-l">${logoSvg}<div><div class="brand">CONCEPT CLASH</div><div class="sub">NEET &amp; JEE 1v1 Arena</div></div></div>
          <button class="pill-prof" data-act="nav" data-val="profile"><div class="av">${esc(u.username[0].toUpperCase())}</div><div style="text-align:left;line-height:1.1"><div style="font-size:.78rem;font-weight:700">${esc(u.username)}</div><div style="font-size:.64rem;color:#93c5fd">${esc(u.exam)}</div></div></button>
        </div>
        <div class="hero">
          <div class="row"><span class="badge b-purp">SEASON 1 • LIVE</span><span class="badge b-blue">${st.xp||0} XP</span></div>
          <h2>Challenge friends. Master chapters under pressure.</h2>
          <p class="sub" style="font-size:.82rem">10 high-yield MCQs • 180 seconds • Speed + accuracy decides the winner.</p>
          <div class="stats3"><div><b>${st.matches||0}</b><span>Matches</span></div><div><b>${wr}%</b><span>Win Rate</span></div><div><b>${st.bestScore||0}</b><span>Best Score</span></div></div>
        </div>
        <button class="act act-main" data-act="openLobby" data-val="create"><div class="ibox">⚔️</div><div class="act-txt"><b>Create Battle</b><span>Private room • Same or Different chapter</span></div><span>›</span></button>
        <button class="act act-sec" data-act="openLobby" data-val="join"><div class="ibox bl">🔑</div><div class="act-txt"><b>Join Battle</b><span>Enter room code from a friend</span></div><span>›</span></button>
        <button class="act act-sec" data-act="openLobby" data-val="solo"><div class="ibox pr">📘</div><div class="act-txt"><b>Practice Solo</b><span>10-MCQ timed sprint on any chapter</span></div><span>›</span></button>
        <div class="demo-box"><div style="font-weight:700;font-size:.88rem;color:#93c5fd">⚡ Instant 1v1 Demo Battle</div><p style="font-size:.8rem;color:#cbd5e1;line-height:1.4">Test a live match (<b>${esc(u.username)}</b> vs <b>Diya_Med</b>) on <i>Cell Cycle &amp; Cell Division</i>—no sign-up needed.</p><button class="btn-blue" data-act="demo">Play Demo 1v1</button></div>
        <div class="nav"><button class="on" data-act="nav" data-val="home"><span>⚔️</span><span>Arena</span></button><button data-act="nav" data-val="profile"><span>🏆</span><span>Profile</span></button><button data-act="openAuth"><span>👤</span><span>${u.isGuest?'Sign In':'Account'}</span></button></div>
      </div>`;
    } else if (S.scr === 'lobby') {
      html = `<div class="scr"><div class="row"><button style="color:#93c5fd;font-weight:600" data-act="nav" data-val="home">← Home</button><h3>Battle Setup</h3><span class="badge b-blue">${esc(u.exam)}</span></div>
        <div class="tabs"><button class="${S.tab==='create'?'on':''}" data-act="lobbyTab" data-val="create">Create</button><button class="${S.tab==='join'?'on':''}" data-act="lobbyTab" data-val="join">Join Code</button><button class="${S.tab==='solo'?'on':''}" data-act="lobbyTab" data-val="solo">Solo Drill</button></div>`;
      if (S.tab === 'create' && !S.waitRoom) {
        html += `<div class="panel"><b style="font-size:.78rem;color:#cbd5e1">1. BATTLE MODE</b><div class="g2"><button class="mcard ${S.mode==='same'?'on':''}" data-act="setMode" data-val="same"><b>Same Chapter</b><span>Identical 10 MCQs</span></button><button class="mcard ${S.mode==='different'?'on':''}" data-act="setMode" data-val="different"><b>Diff. Chapter</b><span>Balanced difficulty</span></button></div></div>
        <div class="panel"><b style="font-size:.78rem;color:#cbd5e1">2. YOUR CHAPTER</b>${CHAPTERS.map(c => `<button class="ch-item ${S.c1===c.id?'on':''}" data-act="pickC1" data-val="${c.id}"><div class="row"><span class="badge b-purp">${c.subject}</span><span class="sub">${c.questions.length} MCQs</span></div><b style="display:block;margin-top:4px;font-size:.9rem">${c.title}</b></button>`).join('')}${S.mode==='different'?`<select id="c2Sel" class="inp">${CHAPTERS.map(c=>`<option value="${c.id}" ${S.c2===c.id?'selected':''}>Opponent: ${c.subject} — ${c.title}</option>`).join('')}</select>`:''}</div>
        <div class="panel"><b style="font-size:.78rem;color:#cbd5e1">3. INVITE FRIEND</b><input id="invInp" class="inp" value="${esc(S.inv)}" placeholder="Friend username..." /><div class="chips">${RIVALS.map(r=>`<button class="chip ${S.inv===r.u?'on':''}" data-act="pickInv" data-val="${r.u}">@${r.u}</button>`).join('')}</div></div>
        <button class="btn-full" data-act="genRoom">Generate Private Room Code</button>`;
      } else if (S.tab === 'create' && S.waitRoom) {
        const w = S.waitRoom;
        html += `<div class="panel" style="text-align:center;gap:14px"><div class="code-box"><span class="sub">ROOM CODE</span><div class="code-big">${w.code}</div><button class="chip" data-act="copyCode">Copy Code</button></div><div class="row" style="justify-content:space-around"><div><b>${esc(u.username)}</b><div class="sub">${esc(w.host.chapterTitle)}</div></div><b style="color:#a78bfa">VS</b><div><b>${esc(S.joinedName||w.guest.username)}</b><div class="sub">${esc(w.guest.chapterTitle)}</div></div></div><button class="btn-full" data-act="startCreated">Start 1v1 Battle Now</button><button class="btn-ghost" data-act="resetRoom">Change Settings</button></div>`;
      } else if (S.tab === 'join') {
        html += `<form id="joinForm" class="panel"><h3>Enter Friend's Room Code</h3><input id="joinInp" class="inp inp-code" value="${esc(S.joinCode)}" placeholder="CC-4829" required /><button type="submit" class="btn-full">Enter Battle Room</button></form>`;
      } else {
        html += `<div class="panel">${CHAPTERS.map(c=>`<button class="ch-item ${S.c1===c.id?'on':''}" data-act="pickC1" data-val="${c.id}"><span class="badge b-purp">${c.subject} • 10 MCQs</span><b style="display:block;margin-top:4px;font-size:.9rem">${c.title}</b></button>`).join('')}</div><button class="btn-full" data-act="startSolo">Start 180s Solo Sprint</button>`;
      }
      html += `</div>`;
    } else if (S.scr === 'battle') {
      const r = S.room, isSolo = r.mode === 'solo';
      if (S.cd > 0) {
        html = `<div class="cd-wrap"><span class="badge b-purp">${isSolo?'SOLO SPRINT':'1V1 CLASH'}</span><div class="cd-num">${S.cd}</div><h2>Get Ready, ${esc(u.username)}!</h2><p class="sub">${isSolo?esc(r.host.chapterTitle):esc(u.username)+' vs '+esc(r.guest.username)}</p></div>`;
      } else {
        const q = r.q1[S.qIdx], s1 = S.a1.reduce((s,x)=>s+x.pts,0), s2 = S.a2.reduce((s,x)=>s+x.pts,0);
        html = `<div class="scr arena"><div class="panel" style="padding:12px"><div class="row"><button class="chip" data-act="quitBattle">Quit</button><div id="timerPill" class="t-pill ${S.left<=30?'urg':''}">⏱ ${fmtTime(S.left)}</div><b style="font-size:.86rem">Q${S.qIdx+1}/10</b></div><div class="bar-bg"><div id="timerBar" class="bar-in ${S.left<=30?'urg':''}" style="width:${(S.left/MATCH_SEC)*100}%"></div></div><div class="row" style="gap:12px"><div style="flex:1"><div class="row" style="font-size:.78rem;margin-bottom:4px"><b>${esc(u.username)}</b><b style="color:#60a5fa">${s1}</b></div><div class="bar-bg"><div class="bar-in bl" style="width:${S.a1.length*10}%"></div></div></div>${!isSolo?`<div style="flex:1"><div class="row" style="font-size:.78rem;margin-bottom:4px"><b id="p2Score" style="color:#c4b5fd">${s2}</b><b>${esc(r.guest.username)}</b></div><div class="bar-bg"><div id="p2Bar" class="bar-in pr" style="width:${S.a2.length*10}%"></div></div></div>`:''}</div></div>
          <div class="panel" style="gap:12px"><div class="row"><span class="badge b-purp">${q.diff.toUpperCase()}</span><span class="sub">${esc(r.host.chapterTitle)}</span></div><div style="font-size:1.02rem;font-weight:600;line-height:1.42">${esc(q.q)}</div>
            <div style="display:flex;flex-direction:column;gap:9px">${q.opts.map((o,i)=>`<button class="opt ${S.picked!==null?(i===q.ans?'ok':i===S.picked?'no':''):''}" ${S.picked!==null?'disabled':''} data-act="pickOpt" data-val="${i}"><span class="opt-l">${'ABCD'[i]}</span><span style="font-size:.9rem">${esc(o)}</span></button>`).join('')}</div>
            ${S.toast!==null?`<div class="toast ${S.toast>0?'ok':'no'}">${S.toast>0?'Correct! +'+S.toast+' pts':'Incorrect — 0 pts'}</div>`:''}
          </div></div>`;
      }
    } else if (S.scr === 'results' && S.res) {
      const rs = S.res, isSolo = rs.room.mode === 'solo', bCls = isSolo || rs.winner==='p1' ? 'win' : rs.winner==='p2' ? 'loss' : 'draw';
      const title = isSolo ? 'SOLO COMPLETE' : rs.winner==='p1' ? 'VICTORY!' : rs.winner==='p2' ? 'DEFEAT' : 'DRAW!';
      html = `<div class="scr"><div class="banner ${bCls}"><div style="font-size:2rem">🏆</div><h2>${title}</h2><p class="sub" style="color:#e2e8f0">${isSolo?rs.p1.correct+'/10 Correct':esc(u.username)+' vs '+esc(rs.room.guest.username)}</p></div>
        <div class="${isSolo?'':'g2'}"><div class="panel"><span class="sub">${esc(u.username)}</span><b style="font-size:1.4rem;color:#60a5fa">${rs.p1.score} pts</b><span class="sub">Accuracy: <b style="color:#fff">${rs.p1.acc}%</b><br>Avg Time: <b style="color:#fff">${rs.p1.avgSec}s</b></span></div>${rs.p2?`<div class="panel"><span class="sub">${esc(rs.room.guest.username)}</span><b style="font-size:1.4rem;color:#c4b5fd">${rs.p2.score} pts</b><span class="sub">Accuracy: <b style="color:#fff">${rs.p2.acc}%</b><br>Avg Time: <b style="color:#fff">${rs.p2.avgSec}s</b></span></div>`:''}</div>
        <div class="g2"><button class="btn-full" data-act="rematch">⚔️ Rematch</button><button class="btn-ghost" data-act="nav" data-val="home">Home</button></div>
        <h3>Answer Review &amp; Explanations</h3>
        ${rs.qs.map((q,i)=>{ const ua=rs.a1[i]; return `<div class="panel"><div class="row"><span class="sub">Q${i+1}</span><b style="color:${ua?.ok?'#34d399':'#f87171'}">${ua?.ok?'+'+ua.pts+' pts':'0 pts'}</b></div><b style="font-size:.9rem">${esc(q.q)}</b><div class="sub">Yours: <span style="color:${ua?.ok?'#34d399':'#f87171'}">${ua?esc(q.opts[ua.picked]):'Timed out'}</span>${!ua?.ok?` | Correct: <span style="color:#34d399">${esc(q.opts[q.ans])}</span>`:''}</div><p class="exp">${esc(q.exp)}</p></div>`; }).join('')}
      </div>`;
    } else if (S.scr === 'profile') {
      html = `<div class="scr"><div class="row"><button style="color:#93c5fd;font-weight:600" data-act="nav" data-val="home">← Back</button><h3>Player Profile</h3><button style="color:#93c5fd;font-weight:600" data-act="openAuth">${u.isGuest?'Sign In':'Manage'}</button></div>
        <div class="panel" style="text-align:center"><div class="av av-lg">${esc(u.username[0].toUpperCase())}</div><h3>${esc(u.username)}</h3><div><span class="badge b-blue">${esc(u.exam)} Aspirant</span></div></div>
        <div class="g2"><div class="panel" style="text-align:center"><b style="font-size:1.3rem;color:#60a5fa">${st.matches||0}</b><span class="sub">Battles</span></div><div class="panel" style="text-align:center"><b style="font-size:1.3rem;color:#60a5fa">${st.wins||0}</b><span class="sub">Wins</span></div><div class="panel" style="text-align:center"><b style="font-size:1.3rem;color:#60a5fa">${st.xp||0}</b><span class="sub">XP</span></div><div class="panel" style="text-align:center"><b style="font-size:1.3rem;color:#60a5fa">${st.bestScore||0}</b><span class="sub">Best Score</span></div></div></div>`;
    }

    if (S.showAuth) {
      html += `<div class="modal-bg" data-act="closeAuth"><div class="modal" onclick="event.stopPropagation()">
        <div class="row"><h3>${u.isGuest?'Player Account':esc(u.username)}</h3><button data-act="closeAuth" style="font-size:1.1rem;color:var(--mut)">✕</button></div>
        ${!u.isGuest?`<button class="btn-ghost" data-act="logout">Log Out (Switch to Demo)</button>`:`<div class="tabs"><button class="${S.authTab==='reg'?'on':''}" data-act="authTab" data-val="reg">Register</button><button class="${S.authTab==='log'?'on':''}" data-act="authTab" data-val="log">Log In</button></div>
        <form id="authForm" style="display:flex;flex-direction:column;gap:10px"><input id="authU" class="inp" placeholder="Unique Username" required /><input id="authP" type="password" class="inp" placeholder="Password (min 4 chars)" minlength="4" r
