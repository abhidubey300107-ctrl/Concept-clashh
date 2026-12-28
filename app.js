 (function(){
  const esc=s=>String(s??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
  const $=id=>document.getElementById(id),CH=window.CC_CHAPTERS||[],getCh=window.CC_GET_CH;
  const MSEC=180,SK='cc_s2',RK='cc_r2',BK='cc_bm2',TK='cc_tr2',TPK='cc_tp2';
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
  const AVS=['🩺','🧬','⚛️','🏆','🔥','🧠'];
  const rankOf=xp=>xp>=5000?'Emerald AIIMS/IIT Tier':xp>=2500?'Gold Ranker':xp>=1000?'Silver Scholar':'Bronze Aspirant';
  const sr=s=>{const x=Math.sin(s)*10000;return x-Math.floor(x);};
  const shuf=(a,s)=>{const c=a.slice();for(let i=c.length-1;i>0;i--){const j=Math.floor(sr(s+i)*(i+1));[c[i],c[j]]=[c[j],c[i]];}return c;};
  const dStr=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;

  function parseMeta(q){
    const m=String(q?.exp||'').match(/^\[Topic:\s*([^|\]]+)\|\s*([^\]]+)\]\s*(.*)$/i);
    if(!m)return {topic:'',src:'',isEx:false,isPyq:false,cleanExp:q?.exp||''};
    const topic=m[1].trim(),src=m[2].trim(),cleanExp=m[3].trim();
    return {topic,src,isEx:/exemplar/i.test(src),isPyq:/(neet|aipmt)/i.test(src),cleanExp};
  }
  function chStats(c){
    const qs=c?.questions||[],tm={};let pyq=0,ex=0;
    qs.forEach(q=>{
      const m=parseMeta(q);if(m.isPyq)pyq++;if(m.isEx)ex++;
      if(m.topic){if(!tm[m.topic])tm[m.topic]={topic:m.topic,total:0,pyq:0,ex:0};tm[m.topic].total++;if(m.isPyq)tm[m.topic].pyq++;if(m.isEx)tm[m.topic].ex++;}
    });
    return {total:qs.length,pyq,ex,wt:CH_WT[c?.id]||'~2-3 Qs/yr',topics:Object.values(tm).sort((a,b)=>(b.pyq-a.pyq)||(b.total-a.total)),tm};
  }
  function metaInfo(q,chObj){
    const m=parseMeta(q);let tags='';
    if(m.isEx)tags+=`<span class="badge b-purp">📘 NCERT EXEMPLAR</span>`;
    if(m.isPyq){const pyqTxt=m.src.replace(/NCERT Exemplar[^&]*&\s*/i,'').trim();tags+=`<span class="badge b-blue">🔥 PYQ • ${esc(pyqTxt)}</span>`;}
    else if(!m.isEx&&m.src){tags+=`<span class="badge b-blue">${esc(m.src)}</span>`;}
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
    const lim=Math.min(+n||10,qs.length),eN=Math.round(lim*.3),mN=Math.round(lim*.5),hN=Math.max(0,lim-eN-mN);
    const p=[...shuf(qs.filter(q=>q.diff==='easy'),s+11).slice(0,eN),...shuf(qs.filter(q=>q.diff==='medium'),s+23).slice(0,mN),...shuf(qs.filter(q=>q.diff==='hard'),s+37).slice(0,hN)];
    if(p.length<lim){const u=new Set(p.map(x=>x.id));p.push(...shuf(qs.filter(x=>!u.has(x.id)),s+51).slice(0,lim-p.length));}
    return shuf(p.slice(0,lim),s+79);
  }
  function findQsByIds(ids){
    const map=new Map();CH.forEach(c=>(c.questions||[]).forEach(q=>map.set(q.id,{...q,_ch:c})));
    return (ids||[]).map(id=>map.get(id)).filter(Boolean);
  }
  const cPts=(ok,t)=>!ok?0:100+Math.round(50*((18-Math.max(.3,Math.min(t,18)))/18));
  function sum(a,tot){
    const sc=a.reduce((s,x)=>s+x.pts,0),ok=a.filter(x=>x.ok).length,tt=a.reduce((s,x)=>s+x.sec,0),dv=tot||a.length||1;
    return {score:sc,neet:a.reduce((s,x)=>s+(x.ok?4:-1),0),maxNeet:dv*4,correct:ok,acc:Math.round((ok/dv)*100),avgSec:a.length?+(tt/a.length).toFixed(1):0,totalSec:+tt.toFixed(1)};
  }
  const win=(a,b)=>a.score!==b.score?(a.score>b.score?'p1':'p2'):a.isLive||b.isLive?'draw':a.acc!==b.acc?(a.acc>b.acc?'p1':'p2'):a.totalSec!==b.totalSec?(a.totalSec<b.totalSec?'p1':'p2'):'draw';
  const fmt=s=>`${String(Math.floor(Math.max(0,s)/60)).padStart(2,'0')}:${String(Math.max(0,s)%60).padStart(2,'0')}`;
  const load=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))||d;}catch{return d;}};
  const save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));}catch{}};
  function loadTrk(){
    const td=dStr(new Date()),yest=dStr(new Date(Date.now()-864e5)),d=load(TK,{date:td,qToday:0,okToday:0,goal:30,dayStk:0,lastActive:'',hist:{},exDate:'2027-05-02',tScore:680});
    if(!d.hist)d.hist={};if(!d.exDate)d.exDate='2027-05-02';if(!d.tScore)d.tScore=680;
    if(d.date!==td){const keep=(d.lastActive===yest)?d.dayStk:0;const nr={...d,date:td,qToday:0,okToday:0,dayStk:keep};save(TK,nr);return nr;}
    return d;
  }
  function weekDots(tr){
    const days=[];
    for(let i=6;i>=0;i--){
      const dt=new Date(Date.now()-i*864e5),k=dStr(dt),lbl='SMTWTFS'[dt.getDay()],h=tr.hist?.[k],q=i===0?tr.qToday:(h?.q||0),g=i===0?(tr.goal||30):(h?.goal||30);
      const hit=q>=g,part=q>0&&!hit,isT=i===0,bg=hit?'#10b981':part?'rgba(16,185,129,.35)':'#14171d',bdr=isT?'#f59e0b':hit?'#34d399':'rgba(255,255,255,.1)';
      days.push(`<div style="text-align:center"><div style="width:24px;height:24px;border-radius:50%;background:${bg};border:2px solid ${bdr};margin:0 auto 2px;display:grid;place-items:center;font-size:.65rem;font-weight:800;color:${hit?'#03170f':'#9ca3af'}">${hit?'✓':lbl}</div><span style="font-size:.6rem;color:${isT?'#fbbf24':'#6b7280'}">${isT?'Today':lbl}</span></div>`);
    }
    return `<div style="display:grid;grid-template-columns:repeat(7,1fr);gap:4px">${days.join('')}</div>`;
  }
  function weakTopic(){
    const list=Object.entries(S.tp||{}).filter(([,v])=>v.t>=3).map(([topic,v])=>({topic,acc:Math.round((v.ok/v.t)*100),t:v.t,chId:v.chId})).filter(x=>x.acc<80).sort((a,b)=>(a.acc-b.acc)||(b.t-a.t));
    return list[0]||null;
  }

  const RIV=[{u:'Diya_Med',ex:'NEET',acc:82,spd:8.4},{u:'Rohan_JEE',ex:'JEE',acc:85,spd:7.9},{u:'Ananya_AIIMS',ex:'NEET',acc:76,spd:9.5},{u:'Kabir_IIT',ex:'JEE',acc:88,spd:7.2}];
  const GUEST={username:'Aarav_NEET',exam:'NEET',av:'🩺',isGuest:true,stats:{matches:12,wins:8,xp:1840,bestScore:1380}};
  const defC1=CH[0]?.id||'bio-living-world',defC2=CH[1]?.id||defC1;
  const S={
    user:load(SK,{...GUEST}),bm:load(BK,[]),trk:loadTrk(),tp:load(TPK,{}),
    scr:'home',tab:'create',mode:'same',c1:defC1,c2:defC2,qn:10,flt:'all',top:'all',rf:'all',inv:'Diya_Med',
    wr:null,jn:null,jc:'',rm:null,cd:3,left:MSEC,qi:0,a1:[],a2:[],pk:null,ts:null,stk:0,bestStk:0,qs:0,res:null,
    au:false,at:'reg',ae:'NEET',err:'',busy:false,
    liveUser:null,students:[],chatWith:null,msgs:[],oppLive:null,jErr:''
  };

  let tIv=null,bIv=null,cdT=null,ch=null,stUnsub=null,chatUnsub=null,btUnsub=null,liveInit=false;
  const clrB=()=>{clearInterval(tIv);clearInterval(bIv);clearTimeout(cdT);if(ch){ch.close();ch=null;}};
  const clrBt=()=>{if(btUnsub){btUnsub();btUnsub=null;}};
  const clrChat=()=>{if(chatUnsub){chatUnsub();chatUnsub=null;}};
  const clr=()=>{clrB();clrBt();};

  function authErr(e){
    const c=e?.code||'';
    if(c==='auth/email-already-in-use')return 'Email already registered. Try Log In.';
    if(c==='auth/invalid-email')return 'Enter a valid email address.';
    if(c==='auth/weak-password')return 'Password must be at least 6 characters.';
    if(c==='auth/invalid-credential'||c==='auth/wrong-password'||c==='auth/user-not-found')return 'Wrong email or password.';
    return e?.message||'Could not sign in.';
  }

  function startStudentsWatch(){
    if(stUnsub||!window.Live||!S.liveUser)return;
    stUnsub=window.Live.watchStudents(list=>{
      S.students=list.sort((a,b)=>((b.online?1:0)-(a.online?1:0))||String(a.name||'').localeCompare(String(b.name||'')));
      if(S.scr==='chat'&&!S.chatWith)render();
    });
  }
  function stopStudentsWatch(){if(stUnsub){stUnsub();stUnsub=null;}S.students=[];}

  function initLive(){
    if(liveInit||!window.Live)return;liveInit=true;
    window.Live.onAuth(u=>{
      S.liveUser=u||null;
      if(u){
        const ex=load(SK,{...GUEST});
        S.user={...ex,username:u.displayName||u.email?.split('@')[0]||ex.username,email:u.email||'',uid:u.uid,isGuest:false,stats:ex.stats||{matches:0,wins:0,xp:100,bestScore:0}};
        save(SK,S.user);startStudentsWatch();
      } else {
        stopStudentsWatch();clrChat();S.chatWith=null;S.msgs=[];
        if(!S.user.isGuest)S.user={...GUEST};
      }
      render();
    });
  }
  if(window.Live)initLive();else window.addEventListener('live-ready',initLive,{once:true});

  function renderMsgsHtml(){
    if(!S.msgs.length)return `<div class="sub" style="text-align:center;margin:auto">Say hi or tap <b>⚔️ Battle</b> to challenge ${esc(S.chatWith?.name||'them')}!</div>`;
    const my=S.liveUser?.uid;
    return S.msgs.map(m=>{
      const me=m.senderId===my;
      const invBox=m.type==='battle_invite'&&m.roomCode?`<div class="msg-inv"><b style="color:#fbbf24">⚔️ Room: ${esc(m.roomCode)}</b>${!me?`<button class="btn-blue" style="padding:7px" data-a="joinInv" data-v="${esc(m.roomCode)}">Join Live Battle</button>`:`<span class="sub">Waiting for opponent...</span>`}</div>`:'';
      return `<div class="msg ${me?'me':'them'}"><div>${esc(m.text)}</div>${invBox}</div>`;
    }).join('');
  }
  function updateChatMsgs(){
    const box=$('chatMsgs');if(!box)return;
    box.innerHTML=renderMsgsHtml();box.scrollTop=box.scrollHeight;
  }
  function openChat(st){
    clrChat();S.chatWith=st;S.msgs=[];S.scr='chat';render();
    if(window.Live&&S.liveUser){
      chatUnsub=window.Live.watchChat(st.uid,list=>{S.msgs=list;updateChatMsgs();});
    }
  }

  function mkRoom(mode,c1,c2,inv,qn,flt,top){
    const cs='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',code=mode==='demo'?'DEMO-1V1':'CC-'+Array.from({length:4},()=>cs[Math.floor(Math.random()*cs.length)]).join('');
    const sd=Math.floor(Math.random()*99999)+1,ch1=getCh(c1),ch2=getCh(mode==='same'?c1:c2);
    if(!ch1||!ch1.questions?.length)return null;
    const n=qn||S.qn||10,f=flt||S.flt||'all',t=top||S.top||'all';
    const q1=pickQ(filterQ(ch1.questions,f,t),sd,n),q2=mode==='same'?q1:pickQ(filterQ((ch2||ch1).questions,f,'all'),sd+500,n);
    const rv=RIV.find(r=>r.u.toLowerCase()===(inv||'').trim().toLowerCase())||RIV[0];
    const r={code,mode,qn:q1.length,flt:f,top:t,sec:q1.length*18,host:{username:S.user.username,exam:S.user.exam,chapterId:ch1.id,chapterTitle:ch1.title},guest:mode==='solo'?null:{username:(inv||'').trim()||rv.u,exam:rv.ex,chapterId:(ch2||ch1).id,chapterTitle:(ch2||ch1).title,isBot:true,profile:rv},q1,q2,rem:false,live:false};
    const rms=load(RK,{});rms[code]=r;save(RK,rms);return r;
  }
  async function publishLiveRoom(r){
    if(!window.Live||!S.liveUser||!r)return r;
    const meta={mode:r.mode,ch1Id:r.host.chapterId,ch1Title:r.host.chapterTitle,ch2Id:r.guest?.chapterId||r.host.chapterId,ch2Title:r.guest?.chapterTitle||r.host.chapterTitle,qn:r.qn,flt:r.flt,top:r.top,sec:r.sec,q1Ids:r.q1.map(q=>q.id),q2Ids:(r.q2||r.q1).map(q=>q.id),hostName:S.user.username};
    await window.Live.createBattle(r.code,meta.q1Ids,meta);
    r.live=true;return r;
  }
  function watchLiveBattle(code){
    clrBt();if(!window.Live||!S.liveUser)return;
    btUnsub=window.Live.watchBattle(code,data=>{
      if(!data)return;
      const my=S.liveUser.uid,pls=Object.values(data.players||{}),opp=pls.find(p=>p.uid!==my)||null;
      if(S.scr==='lobby'&&S.wr?.code===code){
        if(opp&&S.jn!==opp.name){S.jn=opp.name;S.wr.live=true;render();}
      } else if(S.scr==='battle'&&S.rm?.live&&S.rm?.code===code&&opp){
        S.oppLive=opp;S.rm.guest={...S.rm.guest,username:opp.name,isBot:false};hud();
      } else if(S.scr==='results'&&S.res?.rm?.live&&S.res?.rm?.code===code&&opp){
        const prev=S.res.p2;
        if(!prev||prev.score!==opp.score||prev.progress!==opp.progress||prev.done!==opp.done){
          S.oppLive=opp;
          S.res.p2={score:opp.score||0,progress:opp.progress||0,done:!!opp.done,total:(S.res.rm.q2||S.res.rm.q1).length,isLive:true};
          S.res.wn=win(S.res.p1,S.res.p2);render();
        }
      }
    });
  }
  async function enterLiveRoom(code){
    if(!window.Live||!S.liveUser){S.au=true;S.err='Log in first to join a live battle.';return render();}
    S.jErr='';
    try{
      const data=await window.Live.joinBattle(code),m=data.meta||{};
      const hostQ=findQsByIds(m.q1Ids||data.questionIds),guestQ=findQsByIds(m.q2Ids||data.questionIds);
      if(!hostQ.length)throw new Error('Could not load questions for this room.');
      const myUid=S.liveUser.uid,opp=Object.values(data.players||{}).find(p=>p.uid!==myUid);
      const isSame=(m.mode||'same')==='same';
      const r={code:data.code,mode:m.mode||'same',qn:(isSame?hostQ:guestQ).length,flt:m.flt||'all',top:m.top||'all',sec:m.sec||hostQ.length*18,host:{username:S.user.username,exam:S.user.exam,chapterId:isSame?m.ch1Id:m.ch2Id,chapterTitle:isSame?m.ch1Title:m.ch2Title},guest:{username:opp?.name||m.hostName||'Opponent',exam:'',chapterId:m.ch1Id,chapterTitle:m.ch1Title,isBot:false},q1:isSame?hostQ:guestQ,q2:isSame?hostQ:hostQ,rem:true,live:true};
      S.oppLive=opp||null;start(r);
    }catch(err){
      S.jErr=err?.message||'Room code not found.';
      if(S.scr==='chat')alert(S.jErr);else render();
    }
  }
  function mkVaultRoom(){
    const bmSet=new Set(S.bm),qs=CH.flatMap(c=>c.questions.map(q=>({...q,_ch:c}))).filter(q=>bmSet.has(q.id));
    if(!qs.length)return null;
    const picked=shuf(qs,Date.now()%99999).slice(0,25);
    return {code:'VAULT',mode:'vault',qn:picked.length,flt:'all',top:'all',sec:picked.length*18,host:{username:S.user.username,exam:S.user.exam,chapterId:picked[0]._ch.id,chapterTitle:'Revision Vault'},guest:null,q1:picked,q2:picked,rem:false,live:false};
  }
  function botAns(q,p){
    const ok=Math.random()<((p?.acc||80)/100+(q.diff==='hard'?-.14:q.diff==='medium'?-.04:.05));
    const sec=+Math.max(2.4,Math.min(16.5,(p?.spd||8.5)+(Math.random()*5-2.5))).toFixed(1),w=[0,1,2,3].filter(i=>i!==q.ans);
    return {id:q.id,picked:ok?q.ans:w[Math.floor(Math.random()*w.length)],ok,sec,pts:cPts(ok,sec)};
  }
  function start(r){
    if(!r||!r.q1?.length)return;
    clrB();if(!r.live)clrBt();
    S.rm=r;S.scr='battle';S.cd=3;S.left=r.sec||MSEC;S.qi=0;S.a1=[];S.a2=[];S.pk=null;S.ts=null;S.stk=0;S.bestStk=0;S.rf='all';
    if(r.live)watchLiveBattle(r.code);
    else if(r.mode!=='solo'&&r.mode!=='vault'&&typeof BroadcastChannel!=='undefined'){ch=new BroadcastChannel('cc_'+r.code);ch.onmessage=e=>{if(e.data?.t==='P'&&S.rm?.rem){S.a2=e.data.a;hud();}};}
    render();cdLoop();
  }
  function cdLoop(){
    if(S.cd<=0){
      S.qs=Date.now();render();
      tIv=setInterval(()=>{S.left--;if(S.left<=0){S.left=0;end();}else hud();},1000);
      if(S.rm.mode!=='solo'&&S.rm.mode!=='vault'&&!S.rm.live&&!S.rm.rem&&S.rm.guest?.isBot){bIv=setInterval(()=>{const o=S.rm.q2||S.rm.q1;if(S.a2.length<o.length){S.a2.push(botAns(o[S.a2.length],S.rm.guest.profile));hud();}},7000);}
      return;
    }
    cdT=setTimeout(()=>{S.cd--;render();cdLoop();},750);
  }
  function hud(){
    const tot=S.rm?.sec||MSEC,q2n=(S.rm?.q2||S.rm?.q1)?.length||1;
    if($('tp')){$('tp').textContent='⏱ '+fmt(S.left);$('tp').className='t-pill'+(S.left<=30?' urg':'');}
    if($('tb')){$('tb').style.width=((S.left/tot)*100)+'%';$('tb').className='bar-in'+(S.left<=30?' urg':'');}
    if(S.rm?.live&&S.oppLive){
      if($('p2s'))$('p2s').textContent=S.oppLive.score||0;
      if($('p2b'))$('p2b').style.width=Math.round(((S.oppLive.progress||0)/q2n)*100)+'%';
    } else {
      if($('p2s'))$('p2s').textContent=S.a2.reduce((s,x)=>s+x.pts,0);
      if($('p2b'))$('p2b').style.width=Math.round((S.a2.length/q2n)*100)+'%';
    }
  }
  function end(){
    if(S.scr!=='battle')return;clrB();
    const r=S.rm,solo=r.mode==='solo'||r.mode==='vault',o=r.q2||r.q1;
    if(!solo&&!r.live&&r.guest?.isBot&&S.a2.length<o.length)for(let i=S.a2.length;i<o.length;i++)S.a2.push(botAns(o[i],r.guest.profile));
    const p1=sum(S.a1,r.q1.length);
    const p2=solo?null:r.live?{score:S.oppLive?.score||0,progress:S.oppLive?.progress||0,done:!!S.oppLive?.done,total:o.length,isLive:true}:sum(S.a2,o.length);
    if(r.live&&window.Live&&S.liveUser){
      window.Live.updateScore(r.code,p1.score,S.a1.length,true);
      if(S.oppLive?.done)window.Live.finishBattle(r.code);
    }
    const wn=solo?'p1':win(p1,p2),ok=wn==='p1',st=S.user.stats||{};
    S.user.stats={matches:(st.matches||0)+1,wins:(st.wins||0)+(ok?1:0),xp:(st.xp||0)+Math.round(p1.score/10)+(ok?50:15),bestScore:Math.max(st.bestScore||0,p1.score)};
    save(SK,S.user);
    if(S.a1.length>0){
      const tr=loadTrk(),td=dStr(new Date()),yest=dStr(new Date(Date.now()-864e5)),firstToday=tr.qToday===0;
      tr.qToday+=S.a1.length;tr.okToday+=p1.correct;tr.hist[td]={q:tr.qToday,goal:tr.goal||30};
      if(firstToday&&tr.lastActive!==td){tr.dayStk=(tr.lastActive===yest)?(tr.dayStk||0)+1:1;tr.lastActive=td;}
      save(TK,tr);S.trk=tr;
      const tp=load(TPK,{});
      r.q1.forEach((q,i)=>{const a=S.a1[i],k=parseMeta(q).topic;if(a&&k){if(!tp[k])tp[k]={t:0,ok:0,chId:q._ch?.id||r.host.chapterId};tp[k].t++;if(a.ok)tp[k].ok++;tp[k].chId=q._ch?.id||r.host.chapterId;}});
      save(TPK,tp);S.tp=tp;
    }
    S.res={rm:r,qs:r.q1,a1:S.a1,a2:S.a2,p1,p2,wn,bestStk:S.bestStk};S.scr='results';render();
  }

  const logo=`<svg width="34" height="34" viewBox="0 0 64 64" fill="none"><path d="M32 4L56 14V30C56 44.5 45.8 56.2 32 60C18.2 56.2 8 44.5 8 30V14L32 4Z" fill="#0A0D10" stroke="#10B981" stroke-width="3"/><path d="M35 16L22 34H32L29 48L42 30H32L35 16Z" fill="#FBBF24"/></svg>`;
  const navBar=(act,isGuest)=>`<div class="nav"><button class="${act==='home'?'on':''}" data-a="nav" data-v="home">⚔️<span>Arena</span></button><button class="${act==='chat'?'on':''}" data-a="nav" data-v="chat">💬<span>Chat</span></button><button class="${act==='profile'?'on':''}" data-a="nav" data-v="profile">🏆<span>Profile</span></button><button data-a="auOpen">👤<span>${isGuest?'Sign In':'Account'}</span></button></div>`;
  const chList=()=>CH.length?CH.map(c=>{const cs=chStats(c);return `<button class="ch-item ${S.c1===c.id?'on':''}" data-a="c1" data-v="${c.id}"><div class="row"><span class="badge b-purp">${c.subject}</span><span class="sub">${cs.total} Qs • ${cs.wt}</span></div><b style="display:block;margin-top:4px">${c.title}</b><span class="sub">🔥 ${cs.pyq} PYQs • 📘 ${cs.ex} Exemplar</span></button>`;}).join(''):`<p class="sub">No chapters loaded yet.</p>`;

  function chInsightsAndOpts(){
    const c=getCh?.(S.c1);if(!c)return '';
    const cs=chStats(c),avail=filterQ(c.questions,S.flt,S.top).length;
    const topChips=cs.topics.length?`<b class="sub" style="margin-top:4px">NCERT TOPIC FOCUS (${cs.topics.length} Topics)</b><div class="chips scroll"><button class="chip ${S.top==='all'?'on':''}" data-a="top" data-v="all">All Topics (${cs.total})</button>${cs.topics.map(t=>`<button class="chip ${S.top===t.topic?'on':''}" data-a="top" data-v="${esc(t.topic)}">${esc(t.topic)} (${t.pyq} PYQ)</button>`).join('')}</div>`:'';
    return `<div class="panel" style="border-color:rgba(16,185,129,.35)"><div class="row"><b class="sub" style="color:#34d399">📊 CHAPTER INSIGHTS</b><span class="badge b-blue">${cs.wt} in NEET</span></div>
      <div class="stats3"><div><b>${cs.pyq}</b><span>PYQs</span></div><div><b>${cs.ex}</b><span>