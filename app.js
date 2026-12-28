(function(){
  const esc=s=>String(s??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
  const $=id=>document.getElementById(id),CH=window.CC_CHAPTERS||[],getCh=window.CC_GET_CH;
  const MSEC=180,UK='cc_u2',SK='cc_s2',RK='cc_r2',BK='cc_bm2';
  const CH_WT={
    'bio-living-world':'~1-2 Qs/yr','bio-biological-classification':'~2-3 Qs/yr',
    'bio-plant-kingdom':'~2-3 Qs/yr','bio-animal-kingdom':'~3-4 Qs/yr',
    'bio-morphology-plants':'~3-4 Qs/yr','bio-anatomy-plants':'~2-3 Qs/yr',
    'bio-structural-animals':'~2-3 Qs/yr','bio-cell-unit':'~3-4 Qs/yr',
    'bio-biomolecules':'~3-4 Qs/yr','bio-cell-cycle':'~3-5 Qs/yr',
    'bio-photosynthesis':'~2-3 Qs/yr','bio-respiration':'~1-2 Qs/yr',
    'bio-plant-growth':'~2-3 Qs/yr','bio-breathing':'~2 Qs/yr',
    'bio-body-fluids':'~2-3 Qs/yr','bio-excretion':'~2 Qs/yr',
    'bio-locomotion':'~2-3 Qs/yr','bio-neural-control':'~2 Qs/yr',
    'bio-chemical-coordination':'~2-3 Qs/yr'
  };
  const sr=s=>{const x=Math.sin(s)*10000;return x-Math.floor(x);};
  const shuf=(a,s)=>{const c=a.slice();for(let i=c.length-1;i>0;i--){const j=Math.floor(sr(s+i)*(i+1));[c[i],c[j]]=[c[j],c[i]];}return c;};

  function parseMeta(q){
    const m=String(q?.exp||'').match(/^\[Topic:\s*([^|\]]+)\|\s*([^\]]+)\]\s*(.*)$/i);
    if(!m)return {topic:'',src:'',isEx:false,isPyq:false,cleanExp:q?.exp||''};
    const topic=m[1].trim(),src=m[2].trim(),cleanExp=m[3].trim();
    return {topic,src,isEx:/exemplar/i.test(src),isPyq:/(neet|aipmt)/i.test(src),cleanExp};
  }
  function chStats(c){
    const qs=c?.questions||[],tm={};let pyq=0,ex=0;
    qs.forEach(q=>{
      const m=parseMeta(q);
      if(m.isPyq)pyq++;
      if(m.isEx)ex++;
      if(m.topic){
        if(!tm[m.topic])tm[m.topic]={topic:m.topic,total:0,pyq:0,ex:0};
        tm[m.topic].total++;if(m.isPyq)tm[m.topic].pyq++;if(m.isEx)tm[m.topic].ex++;
      }
    });
    const topics=Object.values(tm).sort((a,b)=>(b.pyq-a.pyq)||(b.total-a.total));
    return {total:qs.length,pyq,ex,wt:CH_WT[c?.id]||'~2-3 Qs/yr',topics,tm};
  }
  function metaInfo(q,chObj){
    const m=parseMeta(q);
    let tags='';
    if(m.isEx)tags+=`<span class="badge" style="background:rgba(16,185,129,.18);color:#6ee7b7;border:1px solid rgba(16,185,129,.35)">📘 NCERT EXEMPLAR</span>`;
    if(m.isPyq){
      const pyqTxt=m.src.replace(/NCERT Exemplar[^&]*&\s*/i,'').trim();
      tags+=`<span class="badge b-blue">🔥 PYQ • ${esc(pyqTxt)}</span>`;
    } else if(!m.isEx&&m.src){
      tags+=`<span class="badge b-blue">${esc(m.src)}</span>`;
    }
    const st=chObj?chStats(chObj):null,tp=m.topic&&st?.tm?.[m.topic]?st.tm[m.topic]:null;
    const yieldTxt=tp?`${tp.pyq} PYQs${tp.ex?' + '+tp.ex+' Ex':''} from this topic in bank • Ch. ${st.wt} in NEET`:(st?`Ch. Weightage: ${st.wt} in NEET`:'');
    return {...m,tags,yieldTxt};
  }
  function filterQ(qs,flt,top){
    let r=qs;
    if(top&&top!=='all'){const t=r.filter(q=>parseMeta(q).topic===top);if(t.length)r=t;}
    if(flt==='pyq'){const f=r.filter(q=>parseMeta(q).isPyq);if(f.length)r=f;}
    else if(flt==='ex'){const f=r.filter(q=>parseMeta(q).isEx);if(f.length)r=f;}
    return r;
  }
  function pickQ(qs,s,n){
    if(n==='all'||+n<=0)return shuf(qs,s+79);
    const lim=Math.min(+n||10,qs.length);
    const eN=Math.round(lim*.3),mN=Math.round(lim*.5),hN=Math.max(0,lim-eN-mN);
    const p=[...shuf(qs.filter(q=>q.diff==='easy'),s+11).slice(0,eN),...shuf(qs.filter(q=>q.diff==='medium'),s+23).slice(0,mN),...shuf(qs.filter(q=>q.diff==='hard'),s+37).slice(0,hN)];
    if(p.length<lim){const u=new Set(p.map(x=>x.id));p.push(...shuf(qs.filter(x=>!u.has(x.id)),s+51).slice(0,lim-p.length));}
    return shuf(p.slice(0,lim),s+79);
  }
  const cPts=(ok,t)=>!ok?0:100+Math.round(50*((18-Math.max(.3,Math.min(t,18)))/18));
  function sum(a,tot){
    const sc=a.reduce((s,x)=>s+x.pts,0),ok=a.filter(x=>x.ok).length,tt=a.reduce((s,x)=>s+x.sec,0),dv=tot||a.length||1;
    const neet=a.reduce((s,x)=>s+(x.ok?4:-1),0);
    return {score:sc,neet,maxNeet:dv*4,correct:ok,acc:Math.round((ok/dv)*100),avgSec:a.length?+(tt/a.length).toFixed(1):0,totalSec:+tt.toFixed(1)};
  }
  const win=(a,b)=>a.score!==b.score?(a.score>b.score?'p1':'p2'):a.acc!==b.acc?(a.acc>b.acc?'p1':'p2'):a.totalSec!==b.totalSec?(a.totalSec<b.totalSec?'p1':'p2'):'draw';
  const fmt=s=>`${String(Math.floor(Math.max(0,s)/60)).padStart(2,'0')}:${String(Math.max(0,s)%60).padStart(2,'0')}`;
  const load=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))||d;}catch{return d;}};
  const save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));}catch{}};
  const RIV=[{u:'Diya_Med',ex:'NEET',acc:82,spd:8.4},{u:'Rohan_JEE',ex:'JEE',acc:85,spd:7.9},{u:'Ananya_AIIMS',ex:'NEET',acc:76,spd:9.5},{u:'Kabir_IIT',ex:'JEE',acc:88,spd:7.2}];
  const GUEST={username:'Aarav_NEET',exam:'NEET',isGuest:true,stats:{matches:12,wins:8,xp:1840,bestScore:1380}};
  const defC1=CH[0]?.id||'bio-living-world',defC2=CH[1]?.id||defC1;
  const S={user:load(SK,{...GUEST}),bm:load(BK,[]),scr:'home',tab:'create',mode:'same',c1:defC1,c2:defC2,qn:10,flt:'all',top:'all',rf:'all',inv:'Diya_Med',wr:null,jn:null,jc:'',rm:null,cd:3,left:MSEC,qi:0,a1:[],a2:[],pk:null,ts:null,stk:0,bestStk:0,qs:0,res:null,au:false,at:'reg',ae:'NEET',err:''};
  let tIv=null,bIv=null,cdT=null,ch=null;
  const clr=()=>{clearInterval(tIv);clearInterval(bIv);clearTimeout(cdT);if(ch){ch.close();ch=null;}};

  function mkRoom(mode,c1,c2,inv,qn,flt,top){
    const cs='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',code=mode==='demo'?'DEMO-1V1':'CC-'+Array.from({length:4},()=>cs[Math.floor(Math.random()*cs.length)]).join('');
    const sd=Math.floor(Math.random()*99999)+1,ch1=getCh(c1),ch2=getCh(mode==='same'?c1:c2);
    if(!ch1||!ch1.questions?.length)return null;
    const n=qn||S.qn||10,f=flt||S.flt||'all',t=top||S.top||'all';
    const q1=pickQ(filterQ(ch1.questions,f,t),sd,n),q2=mode==='same'?q1:pickQ(filterQ((ch2||ch1).questions,f,'all'),sd+500,n);
    const rv=RIV.find(r=>r.u.toLowerCase()===(inv||'').trim().toLowerCase())||RIV[0];
    const r={code,mode,qn:q1.length,flt:f,top:t,sec:q1.length*18,host:{username:S.user.username,exam:S.user.exam,chapterId:ch1.id,chapterTitle:ch1.title},guest:mode==='solo'?null:{username:(inv||'').trim()||rv.u,exam:rv.ex,chapterId:(ch2||ch1).id,chapterTitle:(ch2||ch1).title,isBot:true,profile:rv},q1,q2,rem:false};
    const rms=load(RK,{});rms[code]=r;save(RK,rms);return r;
  }
  function mkVaultRoom(){
    const bmSet=new Set(S.bm),all=CH.flatMap(c=>c.questions.map(q=>({...q,_ch:c})));
    const qs=all.filter(q=>bmSet.has(q.id));
    if(!qs.length)return null;
    const picked=shuf(qs,Date.now()%99999).slice(0,25);
    return {code:'VAULT',mode:'vault',qn:picked.length,flt:'all',top:'all',sec:picked.length*18,host:{username:S.user.username,exam:S.user.exam,chapterId:picked[0]._ch.id,chapterTitle:'Revision Vault'},guest:null,q1:picked,q2:picked,rem:false};
  }
  function botAns(q,p){
    const ok=Math.random()<((p?.acc||80)/100+(q.diff==='hard'?-.14:q.diff==='medium'?-.04:.05));
    const sec=+Math.max(2.4,Math.min(16.5,(p?.spd||8.5)+(Math.random()*5-2.5))).toFixed(1),w=[0,1,2,3].filter(i=>i!==q.ans);
    return {id:q.id,picked:ok?q.ans:w[Math.floor(Math.random()*w.length)],ok,sec,pts:cPts(ok,sec)};
  }
  function start(r){
    if(!r||!r.q1?.length)return;
    clr();S.rm=r;S.scr='battle';S.cd=3;S.left=r.sec||MSEC;S.qi=0;S.a1=[];S.a2=[];S.pk=null;S.ts=null;S.stk=0;S.bestStk=0;S.rf='all';
    if(r.mode!=='solo'&&r.mode!=='vault'&&typeof BroadcastChannel!=='undefined'){ch=new BroadcastChannel('cc_'+r.code);ch.onmessage=e=>{if(e.data?.t==='P'&&S.rm?.rem){S.a2=e.data.a;hud();}};}
    render();cdLoop();
  }
  function cdLoop(){
    if(S.cd<=0){
      S.qs=Date.now();render();
      tIv=setInterval(()=>{S.left--;if(S.left<=0){S.left=0;end();}else hud();},1000);
      if(S.rm.mode!=='solo'&&S.rm.mode!=='vault'&&!S.rm.rem&&S.rm.guest?.isBot){bIv=setInterval(()=>{const o=S.rm.q2||S.rm.q1;if(S.a2.length<o.length){S.a2.push(botAns(o[S.a2.length],S.rm.guest.profile));hud();}},7000);}
      return;
    }
    cdT=setTimeout(()=>{S.cd--;render();cdLoop();},750);
  }
  function hud(){
    const tot=S.rm?.sec||MSEC,q2n=(S.rm?.q2||S.rm?.q1)?.length||1;
    if($('tp')){$('tp').textContent='⏱ '+fmt(S.left);$('tp').className='t-pill'+(S.left<=30?' urg':'');}
    if($('tb')){$('tb').style.width=((S.left/tot)*100)+'%';$('tb').className='bar-in'+(S.left<=30?' urg':'');}
    if($('p2s'))$('p2s').textContent=S.a2.reduce((s,x)=>s+x.pts,0);
    if($('p2b'))$('p2b').style.width=Math.round((S.a2.length/q2n)*100)+'%';
  }
  function end(){
    if(S.scr!=='battle')return;clr();
    const r=S.rm,solo=r.mode==='solo'||r.mode==='vault',o=r.q2||r.q1;
    if(!solo&&r.guest?.isBot&&S.a2.length<o.length)for(let i=S.a2.length;i<o.length;i++)S.a2.push(botAns(o[i],r.guest.profile));
    const p1=sum(S.a1,r.q1.length),p2=solo?null:sum(S.a2,o.length),wn=solo?'p1':win(p1,p2),ok=wn==='p1',st=S.user.stats||{};
    S.user.stats={matches:(st.matches||0)+1,wins:(st.wins||0)+(ok?1:0),xp:(st.xp||0)+Math.round(p1.score/10)+(ok?50:15),bestScore:Math.max(st.bestScore||0,p1.score)};
    save(SK,S.user);S.res={rm:r,qs:r.q1,a1:S.a1,a2:S.a2,p1,p2,wn,bestStk:S.bestStk};S.scr='results';render();
  }
  const logo=`<svg width="34" height="34" viewBox="0 0 64 64" fill="none"><path d="M32 4L56 14V30C56 44.5 45.8 56.2 32 60C18.2 56.2 8 44.5 8 30V14L32 4Z" fill="#0F172A" stroke="#6366F1" stroke-width="3"/><path d="M35 16L22 34H32L29 48L42 30H32L35 16Z" fill="#60A5FA"/></svg>`;
  const chList=()=>CH.length?CH.map(c=>{const cs=chStats(c);return `<button class="ch-item ${S.c1===c.id?'on':''}" data-a="c1" data-v="${c.id}"><div class="row"><span class="badge b-purp">${c.subject}</span><span class="sub">${cs.total} Qs • ${cs.wt}</span></div><b style="display:block;margin-top:4px">${c.title}</b><span class="sub">🔥 ${cs.pyq} PYQs • 📘 ${cs.ex} Exemplar</span></button>`;}).join(''):`<p class="sub">No chapters loaded yet.</p>`;

  function chInsightsAndOpts(){
    const c=getCh?.(S.c1);if(!c)return '';
    const cs=chStats(c),pool=filterQ(c.questions,S.flt,S.top),avail=pool.length;
    const topChips=cs.topics.length?`<b class="sub" style="margin-top:4px">NCERT TOPIC FOCUS (${cs.topics.length} Topics)</b><div class="chips"><button class="chip ${S.top==='all'?'on':''}" data-a="top" data-v="all">All Topics (${cs.total})</button>${cs.topics.map(t=>`<button class="chip ${S.top===t.topic?'on':''}" data-a="top" data-v="${esc(t.topic)}">${esc(t.topic)} (${t.pyq} PYQ)</button>`).join('')}</div>`:'';
    return `<div class="panel" style="border-color:rgba(139,92,246,.45)"><div class="row"><b class="sub" style="color:#c4b5fd">📊 CHAPTER INSIGHTS</b><span class="badge b-blue">${cs.wt} in NEET</span></div>
      <div class="stats3"><div><b>${cs.pyq}</b><span>PYQs</span></div><div><b>${cs.ex}</b><span>Exemplar</span></div><div><b>${cs.total}</b><span>Total Qs</span></div></div>
      ${topChips}</div>
      <div class="panel"><b class="sub">NO. OF QUESTIONS</b><div class="chips">${[10,15,20,'all'].map(n=>{const cnt=n==='all'?avail:Math.min(n,avail);return `<button class="chip ${S.qn===n?'on':''}" data-a="qn" data-v="${n}">${n==='all'?'All ('+avail+')':n+' MCQs'} • ${cnt*18}s</button>`;}).join('')}</div>
      <b class="sub" style="margin-top:4px">QUESTION SOURCE</b><div class="chips">${[['all','All (Mixed)'],['pyq','🔥 PYQs Only'],['ex','📘 NCERT Exemplar']].map(([k,l])=>`<button class="chip ${S.flt===k?'on':''}" data-a="flt" data-v="${k}">${l}</button>`).join('')}</div></div>`;
  }

  function render(){
    const u=S.user,st=u.stats||{},wr=st.matches?Math.round((st.wins/st.matches)*100):0;
    let h='';
    if(S.scr==='home'){
      h=`<div class="scr"><div class="row"><div class="row-l">${logo}<div><div class="brand">CONCEPT CLASH</div><div class="sub">NEET &amp; JEE 1v1</div></div></div>
      <button class="pill-prof" data-a="nav" data-v="profile"><div class="av">${esc(u.username[0].toUpperCase())}</div><div class="sub"><b style="color:#fff">${esc(u.username)}</b><br>${esc(u.exam)}</div></button></div>
      <div class="hero"><div class="row"><span class="badge b-purp">NEET &amp; NCERT ARENA</span><span class="badge b-blue">${st.xp||0} XP</span></div><h2>Challenge friends. Master NCERT.</h2><p class="sub">10 / 15 / 20 / All MCQs • Year-wise PYQs • NCERT Topic Weightage</p><div class="stats3"><div><b>${st.matches||0}</b><span>Matches</span></div><div><b>${wr}%</b><span>Win Rate</span></div><div><b>${st.bestScore||0}</b><span>Best</span></div></div></div>
      <button class="act act-main" data-a="lob" data-v="create"><div class="ibox">⚔️</div><div class="act-txt"><b>Create Battle</b><span>Same or Different chapter</span></div><span>›</span></button>
      <button class="act act-sec" data-a="lob" data-v="join"><div class="ibox bl">🔑</div><div class="act-txt"><b>Join Battle</b><span>Enter room code</span></div><span>›</span></button>
      <button class="act act-sec" data-a="lob" data-v="solo"><div class="ibox pr">📘</div><div class="act-txt"><b>Practice Solo</b><span>Choose 10 / 15 / 20 / All • Topic &amp; PYQ filter</span></div><span>›</span></button>
      <button class="act act-sec" data-a="vault"><div class="ibox" style="background:rgba(245,158,11,.18)">🔖</div><div class="act-txt"><b>Revision Vault</b><span>${S.bm.length?S.bm.length+' saved PYQs &amp; NCERT mistakes':'Bookmark tricky Qs after a test to revise here'}</span></div><span>›</span></button>
      <div class="demo-box"><b style="color:#93c5fd">⚡ Instant 1v1 Demo</b><p class="sub" style="color:#cbd5e1">${esc(u.username)} vs Diya_Med • ${esc(getCh?.(S.c1)?.title||'Biology')}</p><button class="btn-blue" data-a="demo">Play Demo 1v1</button></div>
      <div class="nav"><button class="on" data-a="nav" data-v="home">⚔️<span>Arena</span></button><button data-a="nav" data-v="profile">🏆<span>Profile</span></button><button data-a="auOpen">👤<span>${u.isGuest?'Sign In':'Account'}</span></button></div></div>`;
    } else if(S.scr==='lobby'){
      const curCh=getCh?.(S.c1),avail=curCh?filterQ(curCh.questions,S.flt,S.top).length:10,runN=S.qn==='all'?avail:Math.min(+S.qn||10,avail);
      h=`<div class="scr"><div class="row"><button style="color:#93c5fd" data-a="nav" data-v="home">← Home</button><h3>Battle Setup</h3><span class="badge b-blue">${esc(u.exam)}</span></div>
      <div class="tabs">${[['create','Create'],['join','Join Code'],['solo','Solo']].map(([k,l])=>`<button class="${S.tab===k?'on':''}" data-a="ltab" data-v="${k}">${l}</button>`).join('')}</div>`;
      if(S.tab==='create'&&!S.wr){
        h+=`<div class="panel"><b class="sub">1. MODE</b><div class="g2"><button class="mcard ${S.mode==='same'?'on':''}" data-a="md" data-v="same"><b>Same Chapter</b><span>Identical MCQs</span></button><button class="mcard ${S.mode==='different'?'on':''}" data-a="md" data-v="different"><b>Diff. Chapter</b><span>Balanced</span></button></div></div>
        <div class="panel"><b class="sub">2. CHAPTER</b>${chList()}${S.mode==='different'&&CH.length?`<select id="c2s" class="inp">${CH.map(c=>`<option value="${c.id}" ${S.c2===c.id?'selected':''}>Opp: ${c.subject} — ${c.title}</option>`).join('')}</select>`:''}</div>
        ${chInsightsAndOpts()}
        <div class="panel"><b class="sub">4. INVITE FRIEND</b><input id="invi" class="inp" value="${esc(S.inv)}" placeholder="Username..." /><div class="chips">${RIV.map(r=>`<button class="chip ${S.inv===r.u?'on':''}" data-a="inv" data-v="${r.u}">@${r.u}</button>`).join('')}</div></div>
        <button class="btn-full" data-a="gen">Generate Room Code (${runN} MCQs)</button>`;
      } else if(S.tab==='create'&&S.wr){
        const w=S.wr;
        h+=`<div class="panel" style="text-align:center"><div class="code-box"><span class="sub">ROOM CODE</span><div class="code-big">${w.code}</div><button class="chip" data-a="cp">Copy Code</button></div><div class="row" style="justify-content:space-around"><div><b>${esc(u.username)}</b><div class="sub">${esc(w.host.chapterTitle)}</div></div><b style="color:#a78bfa">VS</b><div><b>${esc(S.jn||w.guest.username)}</b><div class="sub">${esc(w.guest.chapterTitle)}</div></div></div><div class="sub">${w.qn} MCQs • ${w.sec}s</div><button class="btn-full" data-a="go">Start 1v1 Battle</button><button class="btn-ghost" data-a="rst">Change</button></div>`;
      } else if(S.tab==='join'){
        h+=`<form id="jf" class="panel"><h3>Room Code</h3><input id="ji" class="inp inp-code" value="${esc(S.jc)}" placeholder="CC-4829" required /><button type="submit" class="btn-full">Enter Battle</button></form>`;
      } else {
        h+=`<div class="panel"><b class="sub">CHAPTER</b>${chList()}</div>${chInsightsAndOpts()}<button class="btn-full" data-a="solo">Start ${runN} MCQs (${runN*18}s Solo)</button>`;
      }
      h+=`</div>`;
    } else if(S.scr==='battle'){
      const r=S.rm,solo=r.mode==='solo'||r.mode==='vault',tot=r.sec||MSEC,q2n=(r.q2||r.q1).length;
      if(S.cd>0){
        h=`<div class="cd-wrap"><span class="badge b-purp">${r.mode==='vault'?'REVISION VAULT':solo?'SOLO':'1V1'} • ${r.q1.length} MCQs</span><div class="cd-num">${S.cd}</div><h2>Get Ready, ${esc(u.username)}!</h2><p class="sub">${solo?esc(r.host.chapterTitle):esc(u.username)+' vs '+esc(r.guest.username)}</p></div>`;
      } else {
        const q=r.q1[S.qi],chObj=q._ch||getCh?.(r.host.chapterId),mi=metaInfo(q,chObj),s1=S.a1.reduce((s,x)=>s+x.pts,0),s2=S.a2.reduce((s,x)=>s+x.pts,0);
        h=`<div class="scr arena"><div class="panel"><div class="row"><button class="chip" data-a="quit">Quit</button><div id="tp" class="t-pill ${S.left<=30?'urg':''}">⏱ ${fmt(S.left)}</div><b>Q${S.qi+1}/${r.q1.length}</b></div><div class="bar-bg"><div id="tb" class="bar-in ${S.left<=30?'urg':''}" style="width:${(S.left/tot)*100}%"></div></div><div class="row"><div style="flex:1"><div class="row sub"><b>${esc(u.username)} ${S.stk>=2?`<span style="color:#fbbf24">🔥${S.stk}</span>`:''}</b><b style="color:#60a5fa">${s1}</b></div><div class="bar-bg"><div class="bar-in bl" style="width:${Math.round((S.a1.length/r.q1.length)*100)}%"></div></div></div>${!solo?`<div style="flex:1"><div class="row sub"><b id="p2s" style="color:#c4b5fd">${s2}</b><b>${esc(r.guest.username)}</b></div><div class="bar-bg"><div id="p2b" class="bar-in pr" style="width:${Math.round((S.a2.length/q2n)*100)}%"></div></div></div>`:''}</div></div>
        <div class="panel"><div class="row" style="flex-wrap:wrap;gap:6px"><div class="row-l" style="flex-wrap:wrap;gap:6px"><span class="badge b-purp">${esc((q.diff||'medium').toUpperCase())}</span>${mi.tags}</div><span class="sub">${esc(q._ch?.title||r.host.chapterTitle)}</span></div>
        ${mi.topic?`<div style="background:rgba(99,102,241,.12);border:1px solid rgba(99,102,241,.28);border-radius:10px;padding:7px 10px;font-size:.75rem;line-height:1.35"><b style="color:#a5b4fc">📌 NCERT Topic: ${esc(mi.topic)}</b>${mi.yieldTxt?`<div class="sub" style="margin-top:2px">📊 ${esc(mi.yieldTxt)}</div>`:''}</div>`:''}
        <b>${esc(q.q)}</b>
        ${q.opts.map((o,i)=>`<button class="opt ${S.pk!==null?(i===q.ans?'ok':i===S.pk?'no':''):''}" ${S.pk!==null?'disabled':''} data-a="opt" data-v="${i}"><span class="opt-l">${'ABCD'[i]}</span><span>${esc(o)}</span></button>`).join('')}
        ${S.ts!==null?`<div class="toast ${S.ts>0?'ok':'no'}">${S.ts>0?'Correct! +'+S.ts+' pts (+4 NEET)':'Incorrect — 0 pts (-1 NEET)'}</div>`:''}</div></div>`;
      }
    } else if(S.scr==='results'&&S.res){
      const rs=S.res,solo=rs.rm.mode==='solo'||rs.rm.mode==='vault',b=solo||rs.wn==='p1'?'win':rs.wn==='p2'?'loss':'draw';
      const wrongList=rs.qs.filter((q,i)=>!rs.a1[i]?.ok),shown=S.rf==='wrong'?rs.qs.map((q,i)=>({q,i})).filter(x=>!rs.a1[x.i]?.ok):rs.qs.map((q,i)=>({q,i}));
      const bmSet=new Set(S.bm);
      h=`<div class="scr"><div class="banner ${b}"><h2>🏆 ${rs.rm.mode==='vault'?'VAULT DRILL DONE':solo?'SOLO COMPLETE':rs.wn==='p1'?'VICTORY!':rs.wn==='p2'?'DEFEAT':'DRAW!'}</h2><p class="sub" style="color:#e2e8f0">${rs.p1.correct}/${rs.qs