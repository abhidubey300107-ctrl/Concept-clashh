(function(){
  const esc=s=>String(s??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
  const $=id=>document.getElementById(id),CH=window.CC_CHAPTERS,getCh=window.CC_GET_CH;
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
  const S={user:load(SK,{...GUEST}),scr:'home',tab:'create',mode:'same',c1:'bio-cell-cycle',c2:'chem-atom',inv:'Diya_Med',wr:null,jn:null,jc:'',rm:null,cd:3,left:MSEC,qi:0,a1:[],a2:[],pk:null,ts:null,qs:0,res:null,au:false,at:'reg',ae:'NEET',err:''};
  let tIv=null,bIv=null,cdT=null,ch=null;
  const clr=()=>{clearInterval(tIv);clearInterval(bIv);clearTimeout(cdT);if(ch){ch.close();ch=null;}};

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
      <div class="demo-box"><b style="color:#93c5fd">⚡ Instant 1v1 Demo</b><p class="sub" style="color:#cbd5e1">${esc(u.username)} vs Diya_Med • Cell Cycle</p><button class="btn-blue" data-a="demo">Play Demo 1v1</button></div>
      <div class="nav"><button class="on" data-a="nav" data-v="home">⚔️<span>Arena</span></button><button data-a="nav" data-v="profile">🏆<span>Profile</span></button><button data-a="auOpen">👤<span>${u.isGuest?'Sign In':'Account'}</span></button></div></div>`;
    } else if(S.scr==='lobby'){
      h=`<div class="scr"><div class="row"><button style="color:#93c5fd" data-a="nav" data-v="home">← Home</button><h3>Battle Setup</h3><span class="badge b-blue">${esc(u.exam)}</span></div>
      <div class="tabs">${[['create','Create'],['join','Join Code'],['solo','Solo']].map(([k,l])=>`<button class="${S.tab===k?'on':''}" data-a="ltab" data-v="${k}">${l}</button>`).join('')}</div>`;
      if(S.tab==='create'&&!S.wr){
        h+=`<div class="panel"><b class="sub">1. MODE</b><div class="g2"><button class="mcard ${S.mode==='same'?'on':''}" data-a="md" data-v="same"><b>Same Chapter</b><span>Identical MCQs</span></button><button class="mcard ${S.mode==='different'?'on':''}" data-a="md" data-v="different"><b>Diff. Chapter</b><span>Balanced</span></button></div></div>
        <div class="panel"><b class="sub">2. CHAPTER</b>${CH.map(c=>`<button class="ch-item ${S.c1===c.id?'on':''}" data-a="c1" data-v="${c.id}"><span class="badge b-purp">${c.subject}</span><b style="display:block;margin-top:4px">${c.title}</b></button>`).join('')}${S.mode==='different'?`<select id="c2s" class="inp">${CH.map(c=>`<option value="${c.id}" ${S.c2===c.id?'selected':''}>Opp: ${c.subject} — ${c.title}</option>`).join('')}</select>`:''}</div>
        <div class="panel"><b class="sub">3. INVITE FRIEND</b><input id="invi" class="inp" value="${esc(S.inv)}" placeholder="Username..." /><div class="chips">${RIV.map(r=>`<button class="chip ${S.inv===r.u?'on':''}" data-a="inv" data-v="${r.u}">@${r.u}</button>`).join('')}</div></div>
        <button class="btn-full" data-a="gen">Generate Room Code</button>`;
      } else if(S.tab==='create'&&S.wr){
        const w=S.wr;
        h+=`<div class="panel" style="text-align:center"><div class="code-box"><span class="sub">ROOM CODE</span><div class="code-big">${w.code}</div><button class="chip" data-a="cp">Copy Code</button></div><div class="row" style="justify-content:space-around"><div><b>${esc(u.username)}</b><div class="sub">${esc(w.host.chapterTitle)}</div></div><b style="color:#a78bfa">VS</b><div><b>${esc(S.jn||w.guest.username)}</b><div class="sub">${esc(w.guest.chapterTitle)}</div></div></div><button class="btn-full" data-a="go">Start 1v1 Battle</button><button class="btn-ghost" data-a="rst">Change</button></div>`;
      } else if(S.tab==='join'){
        h+=`<form id="jf" class="panel"><h3>Room Code</h3><input id="ji" class="inp inp-code" value="${esc(S.jc)}" placeholder="CC-4829" required /><button type="submit" class="btn-full">Enter Battle</button></form>`;
      } else {
        h+=`<div class="panel">${CH.map(c=>`<button class="ch-item ${S.c1===c.id?'on':''}" data-a="c1" data-v="${c.id}"><span class="badge b-purp">${c.subject}</span><b style="display:block;margin-top:4px">${c.title}</b></button>`).join('')}</div><button class="btn-full" data-a="solo">Start 180s Solo</button>`;
      }
      h+=`</div>`;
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
      h=`<div class="scr"><div class="banner ${b}"><h2>🏆 ${solo?'SOLO COMPLETE':rs.wn==='p1'?'VICTORY!':rs.wn==='p2'?'DEFEAT':'DRAW!'}</h2><p class="sub" style="color:#e2e8f0">${solo?rs.p1.correct+'/10 Correct':esc(u.username)+' vs '+esc(rs.rm.guest.username)}</p></div>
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
    $('root').innerHTML=h;
    if($('invi'))$('invi').oninput=e=>{S.inv=e.target.value;};
    if($('c2s'))$('c2s').onchange=e=>{S.c2=e.target.value;};
    if($('ji'))$('ji').oninput=e=>{S.jc=e.target.value.toUpperCase();};
    if($('jf'))$('jf').onsubmit=e=>{e.preventDefault();const c=S.jc.trim().toUpperCase(),ex=load(RK,{})[c];if(ex){if(typeof BroadcastChannel!=='undefined'){const b=new BroadcastChannel('cc_'+c);b.postMessage({t:'J',u:u.username});b.close();}start({...ex,rem:true,q1:ex.q2,q2:ex.q1,host:{...ex.guest,username:u.username},guest:{...ex.host,isBot:false}});}else{const r=mkRoom('same','bio-cell-cycle','bio-cell-cycle','Rohan_JEE');r.code=c||'CC-LIVE';start(r);}};
    if($('af'))$('af').onsubmit=e=>{e.preventDefault();const un=$('auU').value.trim(),pw=$('auP').value,us=load(UK,{}),k=un.toLowerCase();if(S.at==='reg'){if(un.length<3){S.err='Min 3 chars.';return render();}if(us[k]){S.err='Taken!';return render();}const nu={username:un,password:pw,exam:S.ae,isGuest:false,stats:{matches:0,wins:0,xp:100,bestScore:0}};us[k]=nu;save(UK,us);const{password,...cl}=nu;S.user=cl;save(SK,cl);S.au=false;render();}else{const f=us[k];if(!f||f.password!==pw){S.err='Wrong details.';return render();}const{password,...cl}=f;S.user=cl;save(SK,cl);S.au=false;render();}};
  }

  $('root').addEventListener('click',e=>{
    const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a,v=b.dataset.v;
    if(a==='nav'){clr();S.scr=v;render();}
    else if(a==='lob'){S.tab=v;S.wr=null;S.scr='lobby';render();}
    else if(a==='ltab'){S.tab=v;S.wr=null;render();}
    else if(a==='md'){S.mode=v;render();}
    else if(a==='c1'){S.c1=v;render();}
    else if(a==='inv'){S.inv=v;render();}
    else if(a==='rst'){S.wr=null;render();}
    else if(a==='demo')start(mkRoom('demo','bio-cell-cycle','bio-cell-cycle','Diya_Med'));
    else if(a==='gen'){S.jn=null;S.wr=mkRoom(S.mode,S.c1,S.c2,S.inv);if(typeof BroadcastChannel!=='undefined'){const w=new BroadcastChannel('cc_'+S.wr.code);w.onmessage=ev=>{if(ev.data?.t==='J'){S.jn=ev.data.u;render();}};}render();}
    else if(a==='cp'){navigator.clipboard?.writeText(S.wr.code);b.textContent='Copied!';}
    else if(a==='go')start(S.jn?{...S.wr,rem:true,guest:{...S.wr.guest,username:S.jn,isBot:false}}:S.wr);
    else if(a==='solo')start(mkRoom('solo',S.c1,S.c1,''));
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
