(function(){
  'use strict';
  const esc=s=>String(s??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
  const $=id=>document.getElementById(id);
  const SYL=window.CC_SYLLABUS,QDB=window.CC_QUESTION_DB;
  if(!SYL||!QDB){
    document.getElementById('root').innerHTML='<div class="scr"><div class="err">Syllabus modules failed to load. Please refresh.</div></div>';
    return;
  }
  const getCh=id=>{const c=SYL.getChapter(id);return c?{...c,questions:QDB.getQuestions(c.id)}:null;};
  const QN=10,MSEC=180,UK='cc_u2',SK='cc_s2',RK='cc_r2';
  const sr=s=>{const x=Math.sin(s)*10000;return x-Math.floor(x);};
  const shuf=(a,s)=>{const c=a.slice();for(let i=c.length-1;i>0;i--){const j=Math.floor(sr(s+i)*(i+1));[c[i],c[j]]=[c[j],c[i]];}return c;};
  function pickQ(qs,s){
    const p=[...shuf(qs.filter(q=>q.diff==='easy'),s+11).slice(0,3),...shuf(qs.filter(q=>q.diff==='medium'),s+23).slice(0,5),...shuf(qs.filter(q=>q.diff==='hard'),s+37).slice(0,2)];
    if(p.length<QN){const u=new Set(p.map(x=>x.id));p.push(...shuf(qs.filter(x=>!u.has(x.id)),s+51).slice(0,QN-p.length));}
    return shuf(p.slice(0,QN),s+79);
  }
  const cPts=(ok,t)=>!ok?0:100+Math.round(50*((18-Math.max(.3,Math.min(t,18)))/18));
  function sum(a){
    const sc=a.reduce((s,x)=>s+x.pts,0),ok=a.filter(x=>x.ok).length,tt=a.reduce((s,x)=>s+x.sec,0);
    return {score:sc,correct:ok,acc:Math.round((ok/QN)*100),avgSec:a.length?+(tt/a.length).toFixed(1):0,totalSec:+tt.toFixed(1)};
  }
  const win=(a,b)=>a.score!==b.score?(a.score>b.score?'p1':'p2'):a.acc!==b.acc?(a.acc>b.acc?'p1':'p2'):a.totalSec!==b.totalSec?(a.totalSec<b.totalSec?'p1':'p2'):'draw';
  const fmt=s=>`${String(Math.floor(Math.max(0,s)/60)).padStart(2,'0')}:${String(Math.max(0,s)%60).padStart(2,'0')}`;
  const load=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))||d;}catch{return d;}};
  const save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));}catch{}};
  const RIV=[{u:'Diya_Med',ex:'NEET',acc:82,spd:8.4},{u:'Rohan_JEE',ex:'JEE',acc:85,spd:7.9},{u:'Ananya_AIIMS',ex:'NEET',acc:76,spd:9.5},{u:'Kabir_IIT',ex:'JEE',acc:88,spd:7.2}];
  const GUEST={username:'Aarav_NEET',exam:'NEET',isGuest:true,stats:{matches:12,wins:8,xp:1840,bestScore:1380}};
  const S={
    user:load(SK,{...GUEST}),scr:'home',tab:'create',mode:'same',c1:'bio-cell-cycle',c2:'chem-atom',inv:'Diya_Med',wr:null,jn:null,jc:'',rm:null,cd:3,left:MSEC,qi:0,a1:[],a2:[],pk:null,ts:null,qs:0,res:null,au:false,at:'reg',ae:'NEET',err:'',
    psub:'biology',pcls:11,pstr:'botany',
    vsub:'physics',vcls:11,vstr:'physics',
    openCh:'',pmsg:'',vmsg:'',
    qModal:null,fCh:'',formErr:''
  };
  let tIv=null,bIv=null,cdT=null,ch=null;
  const clr=()=>{clearInterval(tIv);clearInterval(bIv);clearTimeout(cdT);if(ch){ch.close();ch=null;}};

  /* ---------- Syllabus picker helpers ---------- */
  function getSelection(prefix){
    const subs=SYL.getSubjects();
    const sub=subs.find(s=>s.id===S[prefix+'sub'])||subs[0];
    const cls=sub.classes.find(c=>c.classNo===+S[prefix+'cls'])||sub.classes[0];
    const st=cls.streams.find(s=>s.id===S[prefix+'str'])||cls.streams[0];
    return {sub,cls,st};
  }
  function allChapterOptions(selectedId){
    const out=[];
    SYL.getSubjects().forEach(sub=>{
      sub.classes.forEach(cl=>{
        cl.streams.forEach(st=>{
          out.push(`<optgroup label="${esc(sub.name)} · Class ${cl.classNo} · ${esc(st.name)}">`);
          st.chapters.forEach(c=>out.push(`<option value="${esc(c.id)}" ${selectedId===c.id?'selected':''}>${esc(c.title)}</option>`));
          out.push('</optgroup>');
        });
      });
    });
    return out.join('');
  }
  function chapterDBHTML(c){
    const qs=QDB.getQuestions(c.id);
    return `<div class="ch-db">
      <div class="row"><b class="sub">TOPICS (${c.topics.length})</b><button class="chip" data-a="addTopicOpen" data-v="${esc(c.id)}">＋ Topic</button></div>
      <div class="chips">${c.topics.length?c.topics.map(t=>`<span class="chip static">${esc(t)}</span>`).join(''):'<span class="sub">No topics yet — add one anytime.</span>'}</div>
      <div class="row"><b class="sub">QUESTION DATABASE (${qs.length})</b><button class="chip" data-a="addQOpen" data-v="${esc(c.id)}">＋ Question</button></div>
      ${qs.length?qs.map((q,i)=>`<details class="qdb-item">
        <summary>Q${i+1}. ${esc(q.q)}</summary>
        <div class="sub">${q.opts.map((o,j)=>`<div style="color:${j===q.ans?'#34d399':'#94a3b8'}">${'ABCD'[j]}. ${esc(o)}</div>`).join('')}</div>
        ${q.exp?`<p class="exp">${esc(q.exp)}</p>`:''}
        <div class="row"><span class="badge ${q.diff==='hard'?'b-purp':'b-blue'}">${esc((q.diff||'medium').toUpperCase())}</span>${q.custom?`<button class="chip" data-a="delQ" data-v="${esc(c.id)}|${esc(q.id)}">Delete</button>`:'<span class="sub">Existing question</span>'}</div>
      </details>`).join(''):`<p class="sub">No questions added yet. Use “＋ Question” to add real questions to this chapter — saved instantly, no rebuild needed.</p>`}
    </div>`;
  }
  function pickerHTML(selKey,prefix){
    const {sub,cls,st}=getSelection(prefix);
    let h=`<div class="tabs">${SYL.getSubjects().map(s=>`<button type="button" class="${s.id===sub.id?'on':''}" data-a="pickNav" data-v="subject|${prefix}|${esc(s.id)}">${esc(s.name)}</button>`).join('')}</div>`;
    h+=`<div class="tabs">${sub.classes.map(c=>`<button type="button" class="${c.classNo===cls.classNo?'on':''}" data-a="pickNav" data-v="class|${prefix}|${c.classNo}">Class ${c.classNo}</button>`).join('')}</div>`;
    if(cls.streams.length>1){
      h+=`<div class="tabs">${cls.streams.map(s=>`<button type="button" class="${s.id===st.id?'on':''}" data-a="pickNav" data-v="stream|${prefix}|${esc(s.id)}">${esc(s.name)}</button>`).join('')}</div>`;
    }
    h+=`<p class="sub">${esc(sub.name)} › Class ${cls.classNo}${cls.streams.length>1?' › '+esc(st.name):''} • ${st.chapters.length} chapters</p>`;
    h+=`<div style="display:flex;flex-direction:column;gap:9px">`+st.chapters.map(c=>{
      const selected=S[selKey]===c.id,open=S.openCh===c.id,cnt=QDB.count(c.id);
      return `<div class="ch-wrap">
        <div class="ch-row">
          <button class="ch-item ${selected?'on':''}" data-a="pick" data-k="${selKey}" data-v="${esc(c.id)}">
            <span class="badge b-purp">Class ${c.classNo} · ${esc(st.name)}${c.custom?' · Custom':''}</span>
            <b>${esc(c.title)}</b>
            <span class="sub">${cnt} question${cnt===1?'':'s'} in database</span>
          </button>
          <button type="button" class="ch-qbtn" data-a="chToggle" data-v="${esc(c.id)}" title="Expand chapter question database">${open?'▾ DB':'▸ DB'}</button>
        </div>
        ${open?chapterDBHTML(c):''}
      </div>`;
    }).join('')+`</div>`;
    return h;
  }
  function focusChapter(c){
    if(!c)return;
    S.openCh=c.id;
    S.psub=c.subjectId;S.pcls=c.classNo;S.pstr=c.streamId;
    S.vsub=c.subjectId;S.vcls=c.classNo;S.vstr=c.streamId;
  }
  function allChaptersHTML(){
    return SYL.getSubjects().map(sub=>`<div style="margin-top:10px"><b style="color:#c4b5fd">${esc(sub.name)}</b>${sub.classes.map(cl=>cl.streams.map(st=>`<div class="sub" style="margin-top:7px;color:#93c5fd">Class ${cl.classNo} • ${esc(st.name)}</div><div class="chips">${st.chapters.map(c=>`<button class="chip ${S.c1===c.id?'on':''}" data-a="pick" data-k="c1" data-v="${esc(c.id)}">${esc(c.title)}</button>`).join('')}</div>`).join('')).join('')}</div>`).join('');
  }
  function blockIfNoQuestions(ids){
    for(const id of ids){
      const c=SYL.getChapter(id);
      if(!c||QDB.count(id)===0){
        S.pmsg=`No questions yet in “${c?c.title:id}”. Expand the chapter and use “＋ Question” to add questions to its database first.`;
        return true;
      }
    }
    return false;
  }
  function dbModalHTML(){
    if(!S.qModal)return '';
    if(S.qModal==='question'){
      return `<div class="modal-bg" data-a="qmX"><div class="modal" onclick="event.stopPropagation()">
        <div class="row"><h3>Add Question</h3><button data-a="qmX">✕</button></div>
        <form id="qForm" class="form-grid">
          <select id="qfCh" class="inp">${allChapterOptions(S.fCh)}</select>
          <textarea id="qfText" class="inp" rows="3" placeholder="Question text" required></textarea>
          ${['A','B','C','D'].map((l,i)=>`<input id="qfO${i}" class="inp" placeholder="Option ${l}" required />`).join('')}
          <div class="form-row"><label>Correct option</label><select id="qfAns" class="inp"><option value="0">A</option><option value="1">B</option><option value="2">C</option><option value="3">D</option></select></div>
          <div class="form-row"><label>Difficulty</label><select id="qfDiff" class="inp"><option value="easy">Easy</option><option value="medium" selected>Medium</option><option value="hard">Hard</option></select></div>
          <textarea id="qfExp" class="inp" rows="2" placeholder="Explanation (optional)"></textarea>
          <input id="qfTopic" class="inp" placeholder="Topic (optional)" />
          ${S.formErr?`<div class="err">${esc(S.formErr)}</div>`:''}
          <button type="submit" class="btn-full">Save Question</button>
        </form>
      </div></div>`;
    }
    if(S.qModal==='topic'){
      return `<div class="modal-bg" data-a="qmX"><div class="modal" onclick="event.stopPropagation()">
        <div class="row"><h3>Add Topic</h3><button data-a="qmX">✕</button></div>
        <form id="tForm" class="form-grid">
          <select id="tfCh" class="inp">${allChapterOptions(S.fCh)}</select>
          <input id="tfTitle" class="inp" placeholder="New topic name" required />
          ${S.formErr?`<div class="err">${esc(S.formErr)}</div>`:''}
          <button type="submit" class="btn-full">Save Topic</button>
        </form>
      </div></div>`;
    }
    if(S.qModal==='chapter'){
      const targets=[];
      SYL.getSubjects().forEach(sub=>sub.classes.forEach(cl=>cl.streams.forEach(st=>targets.push({sub,cl,st}))));
      return `<div class="modal-bg" data-a="qmX"><div class="modal" onclick="event.stopPropagation()">
        <div class="row"><h3>Add Chapter</h3><button data-a="qmX">✕</button></div>
        <form id="cForm" class="form-grid">
          <select id="cfTarget" class="inp">${targets.map(t=>`<option value="${esc(t.sub.id)}|${t.cl.classNo}|${esc(t.st.id)}">${esc(t.sub.name)} · Class ${t.cl.classNo} · ${esc(t.st.name)}</option>`).join('')}</select>
          <input id="cfTitle" class="inp" placeholder="Chapter title" required />
          <textarea id="cfTopics" class="inp" rows="3" placeholder="Topics (optional, comma or new line separated)"></textarea>
          ${S.formErr?`<div class="err">${esc(S.formErr)}</div>`:''}
          <button type="submit" class="btn-full">Save Chapter</button>
        </form>
      </div></div>`;
    }
    if(S.qModal==='export'){
      const txt=JSON.stringify(QDB.exportBank(),null,2);
      return `<div class="modal-bg" data-a="qmX"><div class="modal" onclick="event.stopPropagation()">
        <div class="row"><h3>Export Question Database</h3><button data-a="qmX">✕</button></div>
        <p class="sub">Your added questions backup (JSON).</p>
        <textarea id="exTxt" class="inp" rows="10" readonly>${esc(txt)}</textarea>
        <button class="btn-full" data-a="copyEx">Copy JSON</button>
      </div></div>`;
    }
    if(S.qModal==='import'){
      return `<div class="modal-bg" data-a="qmX"><div class="modal" onclick="event.stopPropagation()">
        <div class="row"><h3>Import Question Database</h3><button data-a="qmX">✕</button></div>
        <form id="iForm" class="form-grid">
          <textarea id="impTxt" class="inp" rows="8" placeholder='{"version":1,"questions":{"chapter-id":[...]}}' required></textarea>
          ${S.formErr?`<div class="err">${esc(S.formErr)}</div>`:''}
          <button type="submit" class="btn-full">Import JSON</button>
        </form>
      </div></div>`;
    }
    return '';
  }

  function mkRoom(mode,c1,c2,inv){
    const cs='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',code=mode==='demo'?'DEMO-1V1':'CC-'+Array.from({length:4},()=>cs[Math.floor(Math.random()*cs.length)]).join('');
    const sd=Math.floor(Math.random()*99999)+1,ch1=getCh(c1),ch2=getCh(mode==='same'?c1:c2);
    const q1=pickQ(ch1.questions,sd),q2=mode==='same'?q1:pickQ(ch2.questions,sd+500);
    const rv=RIV.find(r=>r.u.toLowerCase()===(inv||'').trim().toLowerCase())||RIV[0];
    const r={code,mode,host:{username:S.user.username,exam:S.user.exam,chapterId:ch1.id,chapterTitle:ch1.title},guest:mode==='solo'?null:{username:(inv||'').trim()||rv.u,exam:rv.ex,chapterId:ch2.id,chapterTitle:ch2.title,isBot:true,profile:rv},q1,q2,rem:false};
    const rms=load(RK,{});rms[code]=r;save(RK,rms);return r;
  }
  function botAns(q,p){
    const ok=Math.random()<((p?.acc||80)/100+(q.diff==='hard'?-.14:q.diff==='medium'?-.04:.05));
    const sec=+Math.max(2.4,Math.min(16.5,(p?.spd||8.5)+(Math.random()*5-2.5))).toFixed(1),w=[0,1,2,3].filter(i=>i!==q.ans);
    return {id:q.id,picked:ok?q.ans:w[Math.floor(Math.random()*w.length)],ok,sec,pts:cPts(ok,sec)};
  }
  function start(r){
    if(!r||!r.q1||!r.q1.length){S.scr='lobby';S.pmsg='This chapter has no questions yet. Add questions to its database first.';render();return;}
    clr();S.rm=r;S.scr='battle';S.cd=3;S.left=MSEC;S.qi=0;S.a1=[];S.a2=[];S.pk=null;S.ts=null;
    if(r.mode!=='solo'&&typeof BroadcastChannel!=='undefined'){ch=new BroadcastChannel('cc_'+r.code);ch.onmessage=e=>{if(e.data?.t==='P'&&S.rm?.rem){S.a2=e.data.a;hud();}};}
    render();cdLoop();
  }
  function cdLoop(){
    if(S.cd<=0){
      S.qs=Date.now();render();
      tIv=setInterval(()=>{S.left--;if(S.left<=0){S.left=0;end();}else hud();},1000);
      if(S.rm.mode!=='solo'&&!S.rm.rem&&S.rm.guest?.isBot){bIv=setInterval(()=>{const o=S.rm.q2||S.rm.q1;if(S.a2.length<o.length){S.a2.push(botAns(o[S.a2.length],S.rm.guest.profile));hud();}},7000);}
      return;
    }
    cdT=setTimeout(()=>{S.cd--;render();cdLoop();},750);
  }
  function hud(){
    if($('tp')){$('tp').textContent='⏱ '+fmt(S.left);$('tp').className='t-pill'+(S.left<=30?' urg':'');}
    if($('tb')){$('tb').style.width=((S.left/MSEC)*100)+'%';$('tb').className='bar-in'+(S.left<=30?' urg':'');}
    if($('p2s'))$('p2s').textContent=S.a2.reduce((s,x)=>s+x.pts,0);
    if($('p2b'))$('p2b').style.width=(S.a2.length*10)+'%';
  }
  function end(){
    if(S.scr!=='battle')return;clr();
    const r=S.rm,solo=r.mode==='solo',o=r.q2||r.q1;
    if(!solo&&r.guest?.isBot&&S.a2.length<o.length)for(let i=S.a2.length;i<o.length;i++)S.a2.push(botAns(o[i],r.guest.profile));
    const p1=sum(S.a1),p2=solo?null:sum(S.a2),wn=solo?'p1':win(p1,p2),ok=wn==='p1',st=S.user.stats||{};
    S.user.stats={matches:(st.matches||0)+1,wins:(st.wins||0)+(ok?1:0),xp:(st.xp||0)+Math.round(p1.score/10)+(ok?50:15),bestScore:Math.max(st.bestScore||0,p1.score)};
    save(SK,S.user);S.res={rm:r,qs:r.q1,a1:S.a1,a2:S.a2,p1,p2,wn};S.scr='results';render();
  }
  const logo=`<svg width="34" height="34" viewBox="0 0 64 64" fill="none"><path d="M32 4L56 14V30C56 44.5 45.8 56.2 32 60C18.2 56.2 8 44.5 8 30V14L32 4Z" fill="#0F172A" stroke="#6366F1" stroke-width="3"/><path d="M35 16L22 34H32L29 48L42 30H32L35 16Z" fill="#60A5FA"/></svg>`;

  function render(){
    const u=S.user,st=u.stats||{},wr=st.matches?Math.round((st.wins/st.matches)*100):0;
    let h='';
    if(S.scr==='home'){
      h=`<div class="scr"><div class="row"><div class="row-l">${logo}<div><div class="brand">CONCEPT CLASH</div><div class="sub">NEET &amp; JEE 1v1</div></div></div>
      <button class="pill-prof" data-a="nav" data-v="profile"><div class="av">${esc(u.username[0].toUpperCase())}</div><div class="sub"><b style="color:#fff">${esc(u.username)}</b><br>${esc(u.exam)}</div></button></div>
      <div class="hero"><div class="row"><span class="badge b-purp">SEASON 1</span><span class="badge b-blue">${st.xp||0} XP</span></div><h2>Challenge friends. Master chapters.</h2><p class="sub">10 MCQs • 180s • Speed + accuracy wins.</p><div class="stats3"><div><b>${st.matches||0}</b><span>Matches</span></div><div><b>${wr}%</b><span>Win Rate</span></div><div><b>${st.bestScore||0}</b><span>Best</span></div></div></div>
      <button class="act act-main" data-a="lob" data-v="create"><div class="ibox">⚔️</div><div class="act-txt"><b>Create Battle</b><span>Same or Different chapter</span></div><span>›</span></button>
      <button class="act act-sec" data-a="lob" data-v="join"><div class="ibox bl">🔑</div><div class="act-txt"><b>Join Battle</b><span>Enter room code</span></div><span>›</span></button>
      <button class="act act-sec" data-a="lob" data-v="solo"><div class="ibox pr">📘</div><div class="act-txt"><b>Practice Solo</b><span>10-MCQ timed sprint</span></div><span>›</span></button>
      <button class="act act-sec" data-a="nav" data-v="syllabus"><div class="ibox bl">📚</div><div class="act-txt"><b>NEET UG Syllabus</b><span>All subjects • classes • chapters • topics</span></div><span>›</span></button>
      <div class="demo-box"><b style="color:#93c5fd">⚡ Instant 1v1 Demo</b><p class="sub" style="color:#cbd5e1">${esc(u.username)} vs Diya_Med • Cell Cycle</p><button class="btn-blue" data-a="demo">Play Demo 1v1</button></div>
      <div class="nav"><button class="on" data-a="nav" data-v="home">⚔️<span>Arena</span></button><button data-a="nav" data-v="profile">🏆<span>Profile</span></button><button data-a="auOpen">👤<span>${u.isGuest?'Sign In':'Account'}</span></button></div></div>`;
    } else if(S.scr==='lobby'){
      h=`<div class="scr"><div class="row"><button style="color:#93c5fd" data-a="nav" data-v="home">← Home</button><h3>Battle Setup</h3><span class="badge b-blue">${esc(u.exam)}</span></div>
      <div class="tabs">${[['create','Create'],['join','Join Code'],['solo','Solo']].map(([k,l])=>`<button class="${S.tab===k?'on':''}" data-a="ltab" data-v="${k}">${l}</button>`).join('')}</div>`;
      if(S.tab==='create'&&!S.wr){
        h+=`<div class="panel"><b class="sub">1. MODE</b><div class="g2"><button class="mcard ${S.mode==='same'?'on':''}" data-a="md" data-v="same"><b>Same Chapter</b><span>Identical MCQs</span></button><button class="mcard ${S.mode==='different'?'on':''}" data-a="md" data-v="different"><b>Diff. Chapter</b><span>Balanced</span></button></div></div>
        <div class="panel"><b class="sub">2. CHAPTER</b>${pickerHTML('c1','p')}${S.mode==='different'?`<div class="form-grid"><span class="sub">Opponent chapter</span><select id="c2s" class="inp">${allChapterOptions(S.c2)}</select></div>`:''}${S.pmsg?`<div class="err">${esc(S.pmsg)}</div>`:''}</div>
        <div class="panel"><b class="sub">3. INVITE FRIEND</b><input id="invi" class="inp" value="${esc(S.inv)}" placeholder="Username..." /><div class="chips">${RIV.map(r=>`<button class="chip ${S.inv===r.u?'on':''}" data-a="inv" data-v="${r.u}">@${r.u}</button>`).join('')}</div></div>
        <button class="btn-full" data-a="gen">Generate Room Code</button>`;
      } else if(S.tab==='create'&&S.wr){
        const w=S.wr;
        h+=`<div class="panel" style="text-align:center"><div class="code-box"><span class="sub">ROOM CODE</span><div class="code-big">${w.code}</div><button class="chip" data-a="cp">Copy Code</button></div><div class="row" style="justify-content:space-around"><div><b>${esc(u.username)}</b><div class="sub">${esc(w.host.chapterTitle)}</div></div><b style="color:#a78bfa">VS</b><div><b>${esc(S.jn||w.guest.username)}</b><div class="sub">${esc(w.guest.chapterTitle)}</div></div></div><button class="btn-full" data-a="go">Start 1v1 Battle</button><button class="btn-ghost" data-a="rst">Change</button></div>`;
      } else if(S.tab==='join'){
        h+=`<form id="jf" class="panel"><h3>Room Code</h3><input id="ji" class="inp inp-code" value="${esc(S.jc)}" placeholder="CC-4829" required /><button type="submit" class="btn-full">Enter Battle</button></form>`;
      } else {
        h+=`<div class="panel"><b class="sub">CHAPTER</b>${pickerHTML('c1','p')}${S.pmsg?`<div class="err">${esc(S.pmsg)}</div>`:''}</div><button class="btn-full" data-a="solo">Start 180s Solo</button>`;
      }
      h+=`</div>`;
    } else if(S.scr==='syllabus'){
      const all=SYL.allChapters(),withQ=all.filter(c=>QDB.count(c.id)>0).length;
      const sel=getCh(S.c1)||all[0];
      h=`<div class="scr"><div class="row"><button style="color:#93c5fd" data-a="nav" data-v="home">← Home</button><h3>NEET UG Syllabus</h3><span class="badge b-blue">${all.length} Chapters</span></div>
      <div class="panel"><div class="row"><b class="sub">SYLLABUS BROWSER</b><span class="sub">${SYL.getTopicCount()} topics • ${withQ} with questions</span></div>
        ${pickerHTML('c1','v')}
        <div class="row" style="border-top:1px solid var(--bdr);padding-top:10px"><span class="sub">Selected: <b style="color:#fff">${esc(sel?sel.title:'None')}</b></span><button class="chip" data-a="lob" data-v="solo">Practice →</button></div>
      </div>
      <div class="panel syl-tools">
        <div class="row"><b class="sub">EXPANDABLE QUESTION DATABASE</b><button class="chip" data-a="addChapterOpen">＋ New Chapter</button></div>
        <p class="sub">Every chapter has its own database. Add questions, topics or new chapters anytime — changes save in this browser instantly, with no rebuild. Use Export JSON to back up your additions.</p>
        <div class="g2"><button class="chip" data-a="dbExport">Export JSON</button><button class="chip" data-a="dbImportOpen">Import JSON</button></div>
        ${S.vmsg?`<div class="${S.vmsg.startsWith('Error')?'err':'okmsg'}">${esc(S.vmsg)}</div>`:''}
      </div>
      <details class="panel syl-all"><summary style="cursor:pointer;color:#c4b5fd;font-weight:700">FULL SYLLABUS OUTLINE — ${all.length} chapters, ${SYL.getTopicCount()} topics</summary>${allChaptersHTML()}</details></div>`;
    } else if(S.scr==='battle'){
      const r=S.rm,solo=r.mode==='solo';
      if(S.cd>0){
        h=`<div class="cd-wrap"><span class="badge b-purp">${solo?'SOLO':'1V1'}</span><div class="cd-num">${S.cd}</div><h2>Get Ready, ${esc(u.username)}!</h2><p class="sub">${solo?esc(r.host.chapterTitle):esc(u.username)+' vs '+esc(r.guest.username)}</p></div>`;
      } else {
        const q=r.q1[S.qi],s1=S.a1.reduce((s,x)=>s+x.pts,0),s2=S.a2.reduce((s,x)=>s+x.pts,0);
        h=`<div class="scr arena"><div class="panel"><div class="row"><button class="chip" data-a="quit">Quit</button><div id="tp" class="t-pill ${S.left<=30?'urg':''}">⏱ ${fmt(S.left)}</div><b>Q${S.qi+1}/10</b></div><div class="bar-bg"><div id="tb" class="bar-in ${S.left<=30?'urg':''}" style="width:${(S.left/MSEC)*100}%"></div></div><div class="row"><div style="flex:1"><div class="row sub"><b>${esc(u.username)}</b><b style="color:#60a5fa">${s1}</b></div><div class="bar-bg"><div class="bar-in bl" style="width:${S.a1.length*10}%"></div></div></div>${!solo?`<div style="flex:1"><div class="row sub"><b id="p2s" style="color:#c4b5fd">${s2}</b><b>${esc(r.guest.username)}</b></div><div class="bar-bg"><div id="p2b" class="bar-in pr" style="width:${S.a2.length*10}%"></div></div></div>`:''}</div></div>
        <div class="panel"><div class="row"><span class="badge b-purp">${q.diff.toUpperCase()}</span><span class="sub">${esc(r.host.chapterTitle)}</span></div><b>${esc(q.q)}</b>
        ${q.opts.map((o,i)=>`<button class="opt ${S.pk!==null?(i===q.ans?'ok':i===S.pk?'no':''):''}" ${S.pk!==null?'disabled':''} data-a="opt" data-v="${i}"><span class="opt-l">${'ABCD'[i]}</span><span>${esc(o)}</span></button>`).join('')}
        ${S.ts!==null?`<div class="toast ${S.ts>0?'ok':'no'}">${S.ts>0?'Correct! +'+S.ts+' pts':'Incorrect — 0 pts'}</div>`:''}</div></div>`;
      }
    } else if(S.scr==='results'&&S.res){
      const rs=S.res,solo=rs.rm.mode==='solo',b=solo||rs.wn==='p1'?'win':rs.wn==='p2'?'loss':'draw';
      h=`<div class="scr"><div class="banner ${b}"><h2>🏆 ${solo?'SOLO COMPLETE':rs.wn==='p1'?'VICTORY!':rs.wn==='p2'?'DEFEAT':'DRAW!'}</h2><p class="sub" style="color:#e2e8f0">${solo?rs.p1.correct+'/'+rs.qs.length+' Correct':esc(u.username)+' vs '+esc(rs.rm.guest.username)}</p></div>
      <div class="${solo?'':'g2'}"><div class="panel"><span class="sub">${esc(u.username)}</span><b style="font-size:1.3rem;color:#60a5fa">${rs.p1.score} pts</b><span class="sub">Acc: ${rs.p1.acc}% • ${rs.p1.avgSec}s</span></div>${rs.p2?`<div class="panel"><span class="sub">${esc(rs.rm.guest.username)}</span><b style="font-size:1.3rem;color:#c4b5fd">${rs.p2.score} pts</b><span class="sub">Acc: ${rs.p2.acc}% • ${rs.p2.avgSec}s</span></div>`:''}</div>
      <div class="g2"><button class="btn-full" data-a="rem">⚔️ Rematch</button><button class="btn-ghost" data-a="nav" data-v="home">Home</button></div><h3>Explanations</h3>
      ${rs.qs.map((q,i)=>{const a=rs.a1[i];return `<div class="panel"><div class="row"><span class="sub">Q${i+1}</span><b style="color:${a?.ok?'#34d399':'#f87171'}">${a?.ok?'+'+a.pts:'0'} pts</b></div><b>${esc(q.q)}</b><div class="sub">Yours: ${a?esc(q.opts[a.picked]):'None'}${!a?.ok?' | Ans: '+esc(q.opts[q.ans]):''}</div><p class="exp">${esc(q.exp)}</p></div>`;}).join('')}</div>`;
    } else if(S.scr==='profile'){
      h=`<div class="scr"><div class="row"><button style="color:#93c5fd" data-a="nav" data-v="home">← Back</button><h3>Profile</h3><button style="color:#93c5fd" data-a="auOpen">${u.isGuest?'Sign In':'Account'}</button></div>
      <div class="panel" style="text-align:center"><div class="av av-lg">${esc(u.username[0].toUpperCase())}</div><h3>${esc(u.username)}</h3><span class="badge b-blue">${esc(u.exam)}</span></div>
      <div class="g2"><div class="panel"><b>${st.matches||0}</b><span class="sub">Battles</span></div><div class="panel"><b>${st.wins||0}</b><span class="sub">Wins</span></div><div class="panel"><b>${st.xp||0}</b><span class="sub">XP</span></div><div class="panel"><b>${st.bestScore||0}</b><span class="sub">Best</span></div></div></div>`;
    }
    if(S.au){
      h+=`<div class="modal-bg" data-a="auX"><div class="modal" onclick="event.stopPropagation()"><div class="row"><h3>${u.isGuest?'Account':esc(u.username)}</h3><button data-a="auX">✕</button></div>
      ${!u.isGuest?`<button class="btn-ghost" data-a="out">Log Out</button>`:`<div class="tabs"><button class="${S.at==='reg'?'on':''}" data-a="at" data-v="reg">Register</button><button class="${S.at==='log'?'on':''}" data-a="at" data-v="log">Log In</button></div>
      <form id="af" style="display:flex;flex-direction:column;gap:9px"><input id="auU" class="inp" placeholder="Username" required /><input id="auP" type="password" class="inp" placeholder="Password (4+)" minlength="4" required />${S.at==='reg'?`<div class="g2">${['NEET','JEE'].map(e=>`<button type="button" class="mcard ${S.ae===e?'on':''}" data-a="ae" data-v="${e}"><b>${e}</b></button>`).join('')}</div>`:''}${S.err?`<div class="err">${esc(S.err)}</div>`:''}<button type="submit" class="btn-full">${S.at==='reg'?'Create':'Log In'}</button></form><button class="btn-ghost" data-a="gst">Demo Mode</button>`}</div></div>`;
    }
    h+=dbModalHTML();
    $('root').innerHTML=h;
    if($('invi'))$('invi').oninput=e=>{S.inv=e.target.value;};
    if($('c2s'))$('c2s').onchange=e=>{S.c2=e.target.value;};
    if($('ji'))$('ji').oninput=e=>{S.jc=e.target.value.toUpperCase();};
    if($('jf'))$('jf').onsubmit=e=>{e.preventDefault();const c=S.jc.trim().toUpperCase(),ex=load(RK,{})[c];if(ex){if(typeof BroadcastChannel!=='undefined'){const b=new BroadcastChannel('cc_'+c);b.postMessage({t:'J',u:u.username});b.close();}start({...ex,rem:true,q1:ex.q2,q2:ex.q1,host:{...ex.guest,username:u.username},guest:{...ex.host,isBot:false}});}else{const r=mkRoom('same','bio-cell-cycle','bio-cell-cycle','Rohan_JEE');r.code=c||'CC-LIVE';start(r);}};
    if($('af'))$('af').onsubmit=e=>{e.preventDefault();const un=$('auU').value.trim(),pw=$('auP').value,us=load(UK,{}),k=un.toLowerCase();if(S.at==='reg'){if(un.length<3){S.err='Min 3 chars.';return render();}if(us[k]){S.err='Taken!';return render();}const nu={username:un,password:pw,exam:S.ae,isGuest:false,stats:{matches:0,wins:0,xp:100,bestScore:0}};us[k]=nu;save(UK,us);const{password,...cl}=nu;S.user=cl;save(SK,cl);S.au=false;render();}else{const f=us[k];if(!f||f.password!==pw){S.err='Wrong details.';return render();}const{password,...cl}=f;S.user=cl;save(SK,cl);S.au=false;render();}};
    if($('qForm'))$('qForm').onsubmit=e=>{
      e.preventDefault();
      const chId=$('qfCh').value;
      const q=QDB.addQuestion(chId,{q:$('qfText').value,opts:[0,1,2,3].map(i=>$('qfO'+i).value),ans:+$('qfAns').value,diff:$('qfDiff').value,exp:$('qfExp').value,topic:$('qfTopic').value});
      if(!q){S.formErr='Please enter the question, all four options and choose a valid chapter.';return render();}
      const c=SYL.getChapter(chId);focusChapter(c);
      S.qModal=null;S.formErr='';S.pmsg='';S.vmsg=`Question added to “${c.title}”. Database now has ${QDB.count(chId)} questions.`;
      render();
    };
    if($('tForm'))$('tForm').onsubmit=e=>{
      e.preventDefault();
      const chId=$('tfCh').value,title=$('tfTitle').value.trim();
      if(!title){S.formErr='Enter a topic name.';return render();}
      if(!SYL.addTopic(chId,title)){S.formErr='That topic already exists in this chapter.';return render();}
      const c=SYL.getChapter(chId);focusChapter(c);
      S.qModal=null;S.formErr='';S.vmsg=`Topic “${title}” added to “${c.title}”.`;
      render();
    };
    if($('cForm'))$('cForm').onsubmit=e=>{
      e.preventDefault();
      const parts=$('cfTarget').value.split('|'),title=$('cfTitle').value.trim();
      if(!title){S.formErr='Enter a chapter title.';return render();}
      const c=SYL.addChapter({subjectId:parts[0],classNo:+parts[1],streamId:parts[2],title,topics:$('cfTopics').value});
      if(!c){S.formErr='Could not add chapter — a chapter with this title already exists in that section.';return render();}
      focusChapter(c);S.c1=c.id;S.qModal=null;S.formErr='';
      S.vmsg=`New chapter “${c.title}” added. It is selectable now and has its own expandable question database.`;
      render();
    };
    if($('iForm'))$('iForm').onsubmit=e=>{
      e.preventDefault();
      const n=QDB.importBank($('impTxt').value);
      if(!n){S.formErr='No valid questions found. Check the JSON and chapter ids.';return render();}
      S.qModal=null;S.formErr='';S.vmsg=`Imported ${n} question${n===1?'':'s'} into the database.`;
      render();
    };
  }

  $('root').addEventListener('click',e=>{
    const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a,v=b.dataset.v;
    if(a==='nav'){clr();S.scr=v;S.pmsg='';S.formErr='';if(S.scr!=='syllabus')S.qModal=null;render();}
    else if(a==='lob'){S.tab=v;S.wr=null;S.scr='lobby';S.pmsg='';S.qModal=null;render();}
    else if(a==='ltab'){S.tab=v;S.wr=null;S.pmsg='';render();}
    else if(a==='md'){S.mode=v;S.pmsg='';render();}
    else if(a==='pick'){
      S[b.dataset.k]=v;S.pmsg='';
      const c=SYL.getChapter(v);if(c){S.psub=S.vsub=c.subjectId;S.pcls=S.vcls=c.classNo;S.pstr=S.vstr=c.streamId;if(S.scr==='syllabus')S.openCh=c.id;}
      render();
    }
    else if(a==='pickNav'){
      const [kind,prefix,val]=v.split('|');
      if(kind==='subject'){
        S[prefix+'sub']=val;
        const sub=SYL.getSubjects().find(s=>s.id===val);
        if(sub){S[prefix+'cls']=sub.classes[0].classNo;S[prefix+'str']=sub.classes[0].streams[0].id;}
      } else if(kind==='class'){
        S[prefix+'cls']=+val;
        const sub=SYL.getSubjects().find(s=>s.id===S[prefix+'sub']);
        const cls=sub&&sub.classes.find(c=>c.classNo===+val);
        if(cls&&!cls.streams.some(s=>s.id===S[prefix+'str']))S[prefix+'str']=cls.streams[0].id;
      } else {
        S[prefix+'str']=val;
      }
      render();
    }
    else if(a==='chToggle'){S.openCh=S.openCh===v?'':v;render();}
    else if(a==='addQOpen'){S.qModal='question';S.fCh=v||S.c1;S.formErr='';render();}
    else if(a==='addTopicOpen'){S.qModal='topic';S.fCh=v||S.c1;S.formErr='';render();}
    else if(a==='addChapterOpen'){S.qModal='chapter';S.formErr='';render();}
    else if(a==='dbExport'){S.qModal='export';S.formErr='';render();}
    else if(a==='dbImportOpen'){S.qModal='import';S.formErr='';render();}
    else if(a==='qmX'){S.qModal=null;S.formErr='';render();}
    else if(a==='copyEx'){const t=$('exTxt');if(t){if(navigator.clipboard)navigator.clipboard.writeText(t.value);t.select?.();}b.textContent='Copied!';}
    else if(a==='delQ'){
      const [chId,qid]=v.split('|');
      if(QDB.deleteQuestion(chId,qid)){const c=SYL.getChapter(chId);focusChapter(c);S.vmsg='Question removed from database.';render();}
    }
    else if(a==='inv'){S.inv=v;render();}
    else if(a==='rst'){S.wr=null;render();}
    else if(a==='demo')start(mkRoom('demo','bio-cell-cycle','bio-cell-cycle','Diya_Med'));
    else if(a==='gen'){
      if(blockIfNoQuestions(S.mode==='same'?[S.c1]:[S.c1,S.c2])){render();return;}
      S.jn=null;S.wr=mkRoom(S.mode,S.c1,S.c2,S.inv);
      if(typeof BroadcastChannel!=='undefined'){const w=new BroadcastChannel('cc_'+S.wr.code);w.onmessage=ev=>{if(ev.data?.t==='J'){S.jn=ev.data.u;render();}};}
      render();
    }
    else if(a==='cp'){navigator.clipboard?.writeText(S.wr.code);b.textContent='Copied!';}
    else if(a==='go')start(S.jn?{...S.wr,rem:true,guest:{...S.wr.guest,username:S.jn,isBot:false}}:S.wr);
    else if(a==='solo'){
      if(blockIfNoQuestions([S.c1])){render();return;}
      start(mkRoom('solo',S.c1,S.c1,''));
    }
    else if(a==='quit'){clr();S.scr='home';render();}
    else if(a==='opt'&&S.pk===null){
      const i=+v,q=S.rm.q1[S.qi],sec=+((Date.now()-S.qs)/1000).toFixed(1),ok=i===q.ans,pts=cPts(ok,sec);
      S.pk=i;S.ts=pts;S.a1.push({id:q.id,picked:i,ok,sec,pts});if(ch&&S.rm.rem)ch.postMessage({t:'P',a:S.a1});render();
      setTimeout(()=>{S.pk=null;S.ts=null;if(S.qi+1<S.rm.q1.length){S.qi++;S.qs=Date.now();render();}else end();},650);
    }
    else if(a==='rem'){const r=S.res.rm;start(mkRoom(r.mode,r.host.chapterId,r.guest?.chapterId||r.host.chapterId,r.guest?.username||''));}
    else if(a==='auOpen'){S.au=true;S.err='';render();}
    else if(a==='auX'){S.au=false;render();}
    else if(a==='at'){S.at=v;S.err='';render();}
    else if(a==='ae'){S.ae=v;render();}
    else if(a==='gst'){S.user={...GUEST};save(SK,S.user);S.au=false;render();}
    else if(a==='out'){localStorage.removeItem(SK);S.user={...GUEST};S.au=false;render();}
  });
  render();
})();
// END OF APP
