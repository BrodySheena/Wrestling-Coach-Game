// Your program: calendar, practice, weight, events, postseason, recruiting, offseason, saves.
/* ---------- calendar ---------- */
const startDate=y=>{const d=new Date(y,10,14);while(d.getDay()!==1)d.setDate(d.getDate()+1);return d;};
const dateOf=(day,y=G.y)=>{const d=startDate(y);d.setDate(d.getDate()+day);return d;};
const dateStr=(day,y)=>dateOf(day,y).toLocaleDateString('en-US',{month:'short',day:'numeric'});
const dateLong=day=>dateOf(day).toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric',year:'numeric'});
const wk=()=>Math.floor(G.day/7), dow=()=>G.day%7;
const allow=()=>dateOf(G.day).getFullYear()>G.y?2:0;   // growth allowance after January 1
const stagesFor=c=>RS().np&&!RS().open&&c===RS().cl.length-1?[]:RS().st;
const today=()=>G.ev.filter(e=>e.d===G.day&&!e.done);

/* ---------- my wrestlers ---------- */
const zS=()=>({w:0,l:0,pin:0,tf:0,md:0,td:0,esc:0,rev:0,nf:0,pf:0,pa:0});
function makeMine(w){
  const at={...attrOf(w)}; for(const k of AK) at[k]=+at[k].toFixed(1);
  const L=wts(), lim=L[w.wt], lo=w.wt?L[w.wt-1]:lim-9, nat=w.nlb||+(w.wt===L.length-1?gauss(245,18):lo+(lim-lo)*(.35+R()*.95)).toFixed(1); delete w.nlb;
  const bf=w.wt===L.length-1?ri(16,26):7.5+R()*8;
  Object.assign(w,{a:at,age:w.g+5+(R()<.4?1:0),ht:Math.round(clamp(59+Math.sqrt(Math.max(0,nat-85))*1.05+gauss(0,1.4),59,78)),nat,min:+(nat*(1-bf/100)/.93).toFixed(1),bf:+bf.toFixed(1),cw:nat,
    yrs:clamp(Math.round((w.o-30)/6+gauss(0,1.5)),0,w.g+1),we:ri(35,95),co:ri(35,95),ld:clamp(Math.round(gauss(35+(w.g-9)*10,15)),5,99),conf:ri(45,68),ipr:ri(20,80),gpa:+clamp(gauss(3,.55),1.5,4).toFixed(2),fat:8,mor:ri(60,80),foc:'none',inel:0,rest:0,aw:w.aw||[],ot:[],S:zS(),J:zS(),C:w.C||[],M:[],rc:w.rc||[],wo:w.o});
  w.o=+ovr(at).toFixed(2); while(w.wt<L.length-1&&L[w.wt]<w.min) w.wt++; w.cw=Math.min(w.cw,L[L.length-1]);
}
const unMine=w=>{ for(const k of ['a','age','ht','nat','min','bf','cw','yrs','we','co','ld','conf','ipr','gpa','fat','mor','foc','inel','rest','S','J','M','rc','wo','pn','com','club','aw','ot','bt','hon','ml']) delete w[k]; };
const clsOf=x=>{const i=wts().findIndex(l=>l+allow()>=x);return i<0?G.nw-1:i;};
const minCls=w=>{const i=wts().findIndex(l=>l>=w.min);return i<0?G.nw-1:i;};
const makes=(w,i)=>i>=minCls(w)&&w.cw<=wts()[i]+allow()+.01&&i<=clsOf(w.cw)+1;
const why=(w,i)=>w.inj?`Injured, ${w.inj} wk`:w.inel?'Academically ineligible':w.rest?'Held out':i<minCls(w)?'Below certified minimum':w.cw>wts()[i]+allow()+.01?`${(w.cw-wts()[i]-allow()).toFixed(1)} lb over`:i>clsOf(w.cw)+1?'Too light for this class':'';
const avail=(w,i)=>!why(w,i);
const cutPenalty=w=>clamp(((w.nat-wts()[w.wt]-allow())/w.nat-.025)*(w.wm?9:15),0,1);
const mine=()=>me().ro;
function autoDepth(){ G.dep=Array.from({length:G.nw},()=>[]); mine().forEach(w=>G.dep[w.wt].push(w.id)); G.dep.forEach(l=>l.sort((a,b)=>W.get(b).o-W.get(a).o)); }
function setClass(w,i){ G.dep.forEach((l,k)=>G.dep[k]=l.filter(x=>x!==w.id)); w.wt=i; const l=G.dep[i]; let k=l.findIndex(x=>W.get(x).o<w.o); l.splice(k<0?l.length:Math.max(k,1),0,w.id); LU.clear(); }
// starting lineup: V = first available man in each class, J = next one
// days: look ahead that far, so men still working down to weight count if they will make it
function willMake(w,i,days){ if(days<4) return avail(w,i); const n=Math.floor((days+6)/7),lim=wts()[i]+(dateOf(G.day+days).getFullYear()>G.y?2:0),cw=Math.max(Math.min(w.nat,lim-.1),w.cw*.985**n); return w.inj<=n&&w.inel<=n&&!w.rest&&i>=minCls(w)&&cw<=lim+.01&&i<=clsOf(cw)+1; }
function myLineup(lv,days=0){ const f=(l,i,no)=>l.map(x=>W.get(x)).find(w=>w&&w!==no&&willMake(w,i,days))||null, v=G.dep.map((l,i)=>f(l,i)); return lv==='V'?v:G.dep.map((l,i)=>f(l,i,v[i])); }
function myRes(w,op,r,i,info,lv){
  const win=r.w===i,S=lv==='V'?w.S:lv==='J'?w.J:null; if(S){ if(op||r.type==='FF'){win?S.w++:S.l++;} if(win&&r.type==='Fall')S.pin++; if(win&&r.type==='TF')S.tf++; if(win&&r.type==='MD')S.md++; if(r.S){const s=r.S[i]; S.td+=s.td;S.esc+=s.esc;S.rev+=s.rev;S.nf+=s.nf;S.pf+=r.sc[i];S.pa+=r.sc[1-i];} }
  if(op){ const d=op.o-w.o; w.conf=clamp(w.conf+(win?1.6+Math.max(0,d)*.18:-1.8+Math.min(0,d)*-.12-(r.type==='Fall'?.8:0)),15,95); w.fat=clamp(w.fat+4,0,100); w.mor=clamp(w.mor+(win?.8:-.6),5,99);
    w.M.unshift({d:G.day,op:op.n,sc:PG(op.sc)?.n||'',rk:op.rk||0,res:(win?'W ':'L ')+resTxt(r),ev:info.ev||'',lv}); if(w.M.length>50) w.M.length=50;
    for(const k of ['men','iq']) w.a[k]=Math.min(99,w.a[k]+.05); }
}

/* ---------- career start ---------- */
function newCareer(o){ G={v:1,coach:{n:o.name,rep:30,col:o.col,hist:[],alum:[],tro:[],dl:[],vs:{},of:{}},diff:o.diff,y:o.y,day:0,nid:0,news:[],phase:'season',set:{spd:2,auto:1},busy:[],slot:o.slot};
  buildState(o.st,o.row,o.ov); G.coach.rep=clamp(Math.round(me().pr*.5+8),18,60); takeOver(); beginSeason(); news('club',`${G.coach.n} takes over at ${full(me().n)}.`); }
function takeOver(){ // turn the AI roster into a full one
  const p=me(); p.co={n:G.coach.n,r:60}; const want=Math.round(clamp(16+p.pr*.12+Math.log(p.e/100)*4.5,20,40)); while(p.ro.length<want) p.ro.push(mkW(p,G.me,pick([9,9,9,10,10,11,12]),{pr:p.pr*.55}));
  reindex(); p.ro.forEach(makeMine); G.fac=clamp(Math.ceil(p.pr/22),1,5); G.eq=clamp(Math.ceil(p.pr/25),1,5); G.staff=[mkAsst(p.pr)]; if(p.pr>60) G.staff.push(mkAsst(p.pr)); G.bud=0; G.sec=60; G.par=60; G.chem=55; G.auto=G.auto||{...AUTO}; delete G.pipe; mkMS();
  G.plan=Array.from({length:5},(_,i)=>[['drill','live'],['tdn','cond'],['topw','botw'],['situ','lift'],['drill','film']][i].map((c,k)=>({c,m:k?45:60,i:2}))); }
const mkAsst=pr=>({n:rname(),sp:pick(SPEC),r:Math.round(clamp(gauss(28+pr*.42,12),15,95))});
const pay=a=>Math.round((900+a.r*a.r*.75)/50)*50;
function beginSeason(){
  G.day=0; G.phase='season'; G.pc={}; G.X=[]; G.film=4; G.ru=RULES(G.y); G.post=null; G.stT=null; G.sum={ch:[],pl:[],q:[],lg:0,sd:'',st:''}; G.wo=[]; G.lu=null; G.old=null; G.nrk=null; G.rep=[];
  const p=me(); G.bud=Math.round(G.bud*.35+5200+p.pr*85+Math.min(p.e,2500)*1.6); G.staff.forEach(a=>G.bud-=pay(a)); G.fund=0;
  autoDepth(); schedule(); G.cn=COLLEGES.map(c=>({w:Array.from({length:5},()=>ri(0,13)),s:ri(3,9),k:rname()}));
  if(!G.ms) mkMS(); G.op=msPts(); G.talk=3;
  const q=Math.round(clamp((p.pr-35)/8,0,9)); G.goal=[['win',clamp(Math.round((.2+p.pr*.005)*100),25,75)],['lg',p.pr>75?1:p.pr>50?3:5],['q',Math.max(1,q)]];
  rank(1); news('club',`${seasonName(G.y)} season opens. ${RS().a} rules: ${G.ru.txt}.`);
}

/* ---------- schedule ---------- */
function near(n,f=()=>1){ const m=me(); return G.P.map((p,i)=>i).filter(i=>i!==G.me&&f(G.P[i])).sort((a,b)=>dist(G.P[a],m)-dist(G.P[b],m)).slice(0,n); }
const TIER=['Local','Regional','Elite','National'];
function schedule(){ // league duals, then district rivals fill every open night
  const ev=[],lg=G.lg[me().lg],m=me(),add=(w,d,o)=>ev.push({id:ev.length+1,d:w*7+d,...o}), nr=near(40), used=new Set(lg.t), ds=district(), rv=rival();
  const take=l=>{const i=l.find(x=>!used.has(x));if(i!=null)used.add(i);return i;}, non=()=>take(ds)??take(near(60,p=>p.cl===m.cl))??pick(nr);
  const rvOut=!used.has(rv); if(rvOut) used.add(rv);
  let home=R()<.5; const dual=(w,op,lgd)=>{ home=!home; add(w,2,{k:'dual',lv:'J',op,home,lgd}); add(w,2,{k:'dual',lv:'V',op,home,lgd}); };
  LGW.forEach((w,r)=>{ const n=lg.t.length, x=r<n-(n%2?0:1)?roundRobin(lg.t,r).find(q=>q.includes(G.me)):null; dual(w,x?(x[0]===G.me?x[1]:x[0]):non(),!!x); });
  dual(6,non()); dual(11,rvOut?rv:non()); // the rival closes the regular season
  const big=nr.filter(i=>G.P[i].e>350), host=()=>G.P[pick((big.length>5?big:nr).slice(0,20))], t=m.pr>74?2:m.pr>45?1:0;
  [[2,0],[4,0],[6,1],[8,0]].forEach(([w,h])=>{ const H=host(); add(w,5,{k:'inv',lv:'V',nm:`${H.n} ${h?'Holiday Classic':pick(['Invitational','Classic','Open','Scramble'])}`,tier:h?Math.min(3,t+1):t,host:H.c}); });
  const H3=host(),H9=host(),even=near(170).filter(i=>!used.has(i)).sort((a,b)=>Math.abs(G.P[a].pr-m.pr-4)-Math.abs(G.P[b].pr-m.pr-4)).slice(0,14).sort(()=>R()-.5).slice(0,3);
  add(3,5,{k:'dt',lv:'V',nm:`${H3.n} ${dName()} Duals`,host:H3.c,ops:[non(),non(),non()]}); add(9,5,{k:'dt',lv:'V',nm:`${H9.n} Power Duals`,host:H9.c,ops:even,pw:1});
  [4,7,9].forEach(w=>{ const H=host(); add(w,5,{k:'inv',lv:'J',nm:`${H.n} JV Invitational`,tier:0,host:H.c}); });
  add(10,5,{k:'inv',lv:'J',nm:`${lg.n} JV Tournament`,tier:0,host:'',lgj:1});
  add(11,5,{k:'lg',lv:'V',nm:`${lg.n} Championship`});
  const S=RS(),n=S.st.length, my=stagesFor(m.cl);
  S.st.forEach((s,i)=>add(12+i,5,{k:'ps',lv:'V',nm:s[0],i,off:my.length?0:1}));
  if(S.sd) add(12+n,5,{k:'sd',lv:'V',nm:`${S.a} Team Dual Championship`});
  G.sw=12+n+(S.sd?1:0); add(G.sw,5,{k:'state',lv:'V',nm:`${S.a} State Championships`});
  G.ev=ev.sort((a,b)=>a.d-b.d||(a.lv==='J'?-1:0)-(b.lv==='J'?-1:0));
  new Set(G.ev.flatMap(e=>e.k==='dual'?[e.op]:e.k==='dt'?e.ops:[])).forEach(fillIn); LU.clear();
}
const evName=e=>e.k==='dual'?`${e.lv==='J'?'JV ':''}${e.home?'vs':'at'} ${G.P[e.op].n}`:e.nm;

/* ---------- practice ---------- */
const FIT={drill:'Technique',tdn:'Technique',film:'Technique',situ:'Technique',cond:'Conditioning',lift:'Conditioning',defn:'Defensive wrestling',botw:'Defensive wrestling'};
const staffMul=(c,w)=>{let m=1;for(const a of G.staff){m+=a.r*.0006; if(FIT[c]===a.sp||(a.sp==='Upper weights'&&w.wt>=G.nw*.6)||(a.sp==='Lower weights'&&w.wt<G.nw*.4)) m+=a.r*.0022;}return m;};
function practice(){
  const bl=G.plan[dow()]; if(!bl||!bl.length) return; G.wm=G.wm||{};
  for(const b of bl) G.wm[b.c]=(G.wm[b.c]||0)+b.m;
  const nOut=mine().filter(w=>w.inj).length;
  for(const w of mine()){
    if(w.inj) continue; const lite=G.auto&&G.auto.health&&w.fat>40?.45:1; if(lite<1) G.lite=(G.lite||0)+1; const head=clamp((w.p-w.o)/13,.05,1.35), dev=(.5+w.we/130)*(.7+w.co/250)*head*(.85+G.fac*.06)*(1-Math.max(0,w.fat-45)*.009)*[1.15,1,.88][G.diff];
    let mins=0;
    for(const b of bl){ const P=PRAC[b.c],it=[0,.7,1,1.25][b.i],h=b.m/60*lite; mins+=b.m*lite; const dim=G.wm[b.c]>150?150/G.wm[b.c]:1;
      for(const k in P[1]) w.a[k]=Math.min(99,w.p+14,w.a[k]+h*it*P[1][k]*dev*dim*staffMul(b.c,w)*.62);
      w.fat=clamp(w.fat+h*P[2]*it*(1.35-w.a.con/200),0,100); if(b.c==='wtm') w.wm=1; if(b.c==='film') w.conf=clamp(w.conf+.15,0,95);
      if(P[3]>0&&R()<h*P[3]*it*INJK*(nOut>2?.4:1)*(1+w.fat/40)*(w.ipr/50)*(1.35-G.eq*.1)){ hurt(w,b); break; } }
    if(w.foc!=='none') for(const k of FOCUSK[w.foc]) w.a[k]=Math.min(99,w.p+14,w.a[k]+mins/60*.085*dev/FOCUSK[w.foc].length*2);
    w.o=+ovr(w.a).toFixed(2);
  }
  G.chem=clamp(G.chem+.12+(bl.some(b=>b.c==='live'||b.c==='situ')?.08:0)-(bl.reduce((s,b)=>s+b.m,0)>150?.3:0),10,99);
}
const INJK=.0008; // practice injury rate: raise it for a rougher game
const INJ=[['Sprained ankle',1,2],['Mat burn infection',1,2],['Jammed fingers',1,1],['Bruised ribs',1,3],['Shoulder strain',2,4],['Knee sprain',2,5],['Concussion protocol',2,3],['Separated shoulder',4,8],['Broken hand',5,8],['Torn ligament in the knee',14,20]];
function hurt(w,b){ const i=pick(R()<.8?INJ.slice(0,5):R()<.85?INJ.slice(5,8):INJ.slice(8)); w.inj=ri(i[1],i[2]); w.injn=i[0]; news('inj',`${w.n} is out ${w.inj} week${w.inj>1?'s':''}: ${i[0].toLowerCase()}${b?` in ${PRAC[b.c][0].toLowerCase()}`:''}.`); LU.delete(G.me); }

/* ---------- day and week ---------- */
function endDay(){ // finish today and move to tomorrow
  if(dow()<5&&!G.ev.some(e=>e.d===G.day&&e.k!=='x')) practice();
  mine().forEach(w=>w.fat=Math.max(0,w.fat-(dow()>=5?13:8.5)));
  if(dow()===6) weekly(); G.day++;
}
function weekly(){
  const w0=wk(); worldWeek(w0); G.wm={};
  if(!G.set) G.set={spd:2,auto:1};
  G.rep=mine().map(w=>({id:w.id,d:+(w.o-w.wo).toFixed(2)})).sort((a,b)=>b.d-a.d); G.repw=w0;
  const L=wts(); let bench=0;
  for(const w of mine()){
    w.wo=w.o; (w.ot=w.ot||[]).push([w0,+w.o.toFixed(1)]); if(w.inj&&!--w.inj) news('inj',`${w.n} is cleared to return.`); if(w.inel) w.inel--;
    w.nat+=w.g<12?.12:.05; const tg=Math.min(w.nat,Math.max(L[w.wt]+allow()-.3,w.min)); w.cw=+(w.cw>tg?Math.max(tg,w.cw*(1-.015)):Math.min(tg,w.cw*1.012)).toFixed(1); // no more than 1.5% per week
    if(cutPenalty(w)>.3){ w.fat+=5; w.mor-=1; } w.wm=0;
    w.conf=clamp(w.conf+(57-w.conf)*.06+(w.ld>75?.2:0),15,95); w.gpa=+clamp(w.gpa+gauss(0,.05),1.2,4).toFixed(2); w.mor=clamp(w.mor+(65-w.mor)*.05+(G.chem-55)*.02,5,99);
    if(w0%4===3&&w.gpa<2&&!w.inel){ w.inel=2; news('inj',`${w.n} is academically ineligible for two weeks (${w.gpa.toFixed(2)} GPA).`); }
    if(w.S.w+w.S.l+w.J.w+w.J.l===0) bench++;
  }
  const wp=me().w/(me().w+me().l||1); G.par=clamp(G.par+(wp-.5)*2-(bench>mine().length*.3&&w0>5?1:0)-mine().filter(w=>cutPenalty(w)>.3).length*.4,5,99);
  colleges(); recruitWeek(); msWeek(); G.talk=3; G.film=4; autoWeek(); rank(); if(w0===1) news('club','Weight certification is complete. Every wrestler has a minimum class he may not go below.');
}
// run the calendar until something needs the coach. Returns what stopped it.
function advance(toDay){ let n=0; while(G.phase==='season'&&n++<200){
  const p=today(); if(p.length) return p[0]; if(G.wo.some(x=>x.d===G.day&&!x.done)) return {k:'wo'};
  if(G.day>=G.sw*7+6){ endSeason(); return {k:'end'}; }
  if(toDay!=null&&G.day>=toDay&&n>1) return {k:'day'};
  endDay(); if(toDay==null&&dow()===0){ return today()[0]||{k:'week'}; }
} }

/* ---------- duals ---------- */
const tmpJV=(p,i)=>{const P=G.P[p];return {id:-ri(1,1e9),n:rname(),sc:p,g:pick([9,9,10,10,11]),wt:i,o:clamp(gauss(36+P.pr*.16,6),22,66),p:70,s:ri(0,7),x:ri(1,2e9),e:950,w:ri(0,9),lo:ri(0,9),jv:1};};
function jvOf(p){ const v=lineup(p),P=G.P[p]; return Array.from({length:G.nw},(_,i)=>{const b=P.ro.filter(w=>w.wt===i&&!w.inj&&!v.includes(w))[0]; return b?{...b,jv:1}:R()<clamp(.3+P.e/2600,.3,.85)?tmpJV(p,i):null;}); }
function mkDual(op,lv,home){ return {op,lv,home,v:myLineup(lv).map(w=>w?w.id:0),o:lv==='J'?jvOf(op):lineup(op).map(w=>w?w.id:0),st:lv==='V'?ri(0,G.nw-1):0,i:0,sc:[0,0],b:[]}; }
const dW=x=>x?(typeof x==='object'?x:W.get(x)):null;
const dAt=(D,k=D.i)=>(D.st+k)%G.nw;
function dualCommit(D,r){ const i=dAt(D),a=dW(D.v[i]),b=dW(D.o[i]); if(r){ applyRes(a,b,r,{lv:D.lv,ev:`${D.home?'vs':'at'} ${G.P[D.op].n}`}); const p=r.type==='FF'?6:teamPts(r.type); D.sc[r.w]+=p; D.b.push({i,w:r.w,r:resTxt(r),p}); } else D.b.push({i,w:-1,r:'No match',p:0}); D.i++; if(D.i>=G.nw) endDual(D); }
function dualSim(D){ MODE='d'; const i=dAt(D),a=dW(D.v[i]),b=dW(D.o[i]); dualCommit(D,a||b?simBout(a,b):null); }
function endDual(D){ D.done=1; matTime(D); const [a,b]=D.sc,m=me(); if(D.lv==='V'){ dualResult(G.me,D.op,a,b); logDual(D); G.chem=clamp(G.chem+(a>b?.7:-.4),10,99); if(D.home) G.bud+=Math.round(180+m.pr*4+G.P[D.op].pr*2); const o=G.P[D.op]; news('dual',`${m.n} ${a>b?'beats':a<b?'falls to':'ties'} ${o.n}, ${Math.max(a,b)}-${Math.min(a,b)}.`); } else { m.jw=(m.jw||0)+(a>b); m.jl=(m.jl||0)+(a<b); } }

/* ---------- events ---------- */
function startEvent(e){
  if(e.T||e.D) return e; if(G.auto&&G.auto.line) fixLineup().forEach(note);
  if(e.k==='dual'){ e.D=mkDual(e.op,e.lv,e.home); if(e.oj) e.D.o=e.oj; delete e.oj; if(e.bk) e.D.v=backupPlan(e.lv,e.D.v,e.D.o).v; }
  else if(e.k==='dt'){ e.x=0; e.rs=[]; e.D=mkDual(e.ops[0],'V',0); }
  else if(e.k==='inv'||e.k==='lg'){
    const tm=fieldOf(e);
    if(e.lv==='V'){ G.busy=tm; const v=myLineup('V'),gx=guests(e); e.T=mkT({nm:e.nm,lv:'V',big:e.tier>=2},Array.from({length:G.nw},(_,i)=>[v[i],...tm.map(t=>lineup(t)[i]),...gx.map(g=>g[i])].filter(Boolean))); }
    else { const v=myLineup('V'),o=tm.map(jvOf); e.T=mkT({nm:e.nm,lv:'J'},Array.from({length:G.nw},(_,i)=>[...G.dep[i].map(x=>W.get(x)).filter(w=>w!==v[i]&&avail(w,i)).slice(0,3),...o.map(j=>j[i])].filter(Boolean))); }
    prepRound(e.T);
  }
  else if(e.k==='ps') stage(e); else if(e.k==='sd') teamDuals(e); else if(e.k==='state') stateMeet(e);
  return e;
}
function finishEvent(e){ // called once everything in it has been wrestled
  if(e.done) return;
  if(e.k==='dt'){ e.rs.push([e.D.op,...e.D.sc]); if(++e.x<e.ops.length){ e.D=mkDual(e.ops[e.x],'V',0); return; } const w=e.rs.filter(r=>r[1]>r[2]).length; e.res=`${w}-${e.rs.length-w}`; e.D=null; if(w===e.rs.length) award(e.pw?'elite':'inv',e.nm,{r:e.res}); }
  else if(e.k==='dual'){ const [a,b]=e.D.sc; e.res=`${a>b?'W':a<b?'L':'T'} ${a}-${b}`; }
  else if(e.k==='sd'){ if(e.D){ sdNext(e); if(!e.over) return; } }
  else { const T=e.T; if(T){ const i=T.team.findIndex(x=>x[0]===G.me); e.res=i<0?'No points':`${ord(i+1)} of ${new Set(T.br.flatMap(b=>b.E.map(x=>x.p))).size}`;
      const ch=T.br.filter(b=>b.pl[0]>=0&&b.E[b.pl[0]].p===G.me).map(b=>b.E[b.pl[0]].n); if(e.k==='inv'||e.k==='lg') news(e.lv==='J'?'jv':'tour',`${e.nm}: ${me().n} takes ${e.res}.${ch.length?` Champions: ${ch.join(', ')}.`:''}`);
      if(e.k==='lg'){ const w=T.team[0][0]; G.sum.lg=i+1; if(w===G.me) G.sum.lgw=1; news('tour',`${G.P[w].n} wins the ${e.nm}.`); lgSim(e); } }
    if(e.k==='ps') stageDone(e); if(e.k==='state') stateDone(e); }
  if(e.T&&!e.none){ placeAwards(e); owAward(e); const i=e.T.team.findIndex(x=>x[0]===G.me); if(i===0) award(e.k==='state'?'state':e.k==='lg'?'league':e.k==='ps'?'dist':e.lv==='J'?'jv':e.tier===3?'natl':e.tier===2?'elite':'inv',e.T.nm,{r:`${e.T.team[0][1]} points`,ch:e.T.br.filter(b=>b.pl[0]>=0&&b.E[b.pl[0]].p===G.me).map(b=>`${b.E[b.pl[0]].n} (${wts()[b.wi]})`)}); else if(i===1&&e.k==='state') award('stateRU',e.T.nm); if(e.k==='state'&&G.sum.pl.length) G.pop=[...(G.pop||[]),{md:[...G.sum.pl].sort((a,b)=>a[1]-b[1])}]; }
  e.done=1; G.lu=null;
  if(e.lv==='V'&&e.k!=='dual'&&e.T) rank();
}
const ord=n=>n+(n%100>10&&n%100<14?'th':['th','st','nd','rd'][n%10]||'th');
function lgSim(){ G.lg.forEach((l,li)=>{ if(li===me().lg||l.t.length<3) return; const T=runT(mkT({nm:l.n,lv:'V'},Array.from({length:G.nw},(_,w)=>l.t.map(i=>lineup(i)[w]).filter(Boolean)))); l.ch=T.team[0]&&T.team[0][0]; }); }

/* ---------- postseason ---------- */
function sites0(c){ const S=RS(),n=S.st[0][1],ix=(l)=>l.map(i=>({la:G.P[i].la,lo:G.P[i].lo,i})),all=G.P.map((p,i)=>i);
  if(S.open==='class'){ const nc=S.cl.length; return S.cl.flatMap((_,k)=>geo(ix(all.filter(i=>G.P[i].cl===k)),n/nc)).map(g=>g.map(x=>x.i)); }
  return geo(ix(all.filter(i=>S.open||S.cl.length===1||G.P[i].cl===c)),n).map(g=>g.map(x=>x.i)); }
const pcls=()=>RS().open||RS().cl.length===1?[0]:RS().cl.map((_,i)=>i);
function stage(e){
  const S=RS(),i=e.i,[nm,ns,adv]=S.st[i]; if(!i) G.post={q:{}}; e.all={}; e.T=null; LU.clear();
  for(const c of pcls()){ if(!stagesFor(c).length) continue; let F;
    if(!i) F=sites0(c).map(l=>Array.from({length:G.nw},(_,w)=>l.map(p=>starters(p)[w]).filter(Boolean)));
    else { const q=G.post.q[c],pn=S.st[i-1][1]; F=Array.from({length:ns},()=>Array.from({length:G.nw},()=>[])); q.forEach((s,k)=>s.forEach((l,w)=>F[Math.floor(k*ns/pn)][w].push(...l.map(id=>W.get(id))))); }
    e.all[c]=F.map((f,k)=>{ const T=mkT({nm:`${S.open==='class'&&ns===S.cl.length?S.cl[k]+' ':''}${nm}${ns>1&&!(S.open==='class'&&ns===S.cl.length)?' '+(k+1):''}`,lv:'V',big:1,adv,site:k,c},f); const my=!e.T&&T.br.some(b=>b.E.some(x=>x.p===G.me)); if(my){e.T=T;prepRound(T);return null;} runT(T); return qual(T,adv); });
  }
  if(!e.T) e.none=1;
}
const qual=(T,adv)=>T.br.map(b=>{const n=b.E.length; return n<=adv?b.E.map(x=>x.id):b.pl.slice(0,adv).filter(x=>x>=0).map(x=>b.E[x].id);});
function stageDone(e){ for(const c in e.all) G.post.q[c]=e.all[c].map(x=>x||qual(e.T,e.T.adv));
  if(e.T){ const q=qual(e.T,e.T.adv).flat().filter(id=>W.get(id).sc===G.me).map(id=>W.get(id).n); e.qn=q; news('post',q.length?`${e.T.nm}: ${q.length} ${me().n} wrestler${q.length>1?'s':''} advance: ${q.join(', ')}.`:`${e.T.nm}: no ${me().n} wrestlers advance.`); if(e.i===RS().st.length-1) G.sum.q=qual(e.T,e.T.adv).flat().filter(id=>W.get(id).sc===G.me); }
  delete e.all; }
function stateMeet(e){ const S=RS(); G.stT=pcls().map(c=>{ let f; const q=G.post&&G.post.q[c]; if(!q){ const l=G.P.map((p,i)=>i).filter(i=>S.open||S.cl.length===1||G.P[i].cl===c); f=Array.from({length:G.nw},(_,w)=>l.map(p=>starters(p)[w]).filter(Boolean)); if(c===me().cl||S.cl.length===1) G.sum.q=f.flat().filter(w=>w.sc===G.me).map(w=>w.id); }
    else f=Array.from({length:G.nw},(_,w)=>q.flatMap(s=>s[w]).map(id=>W.get(id)));
    const T=mkT({nm:`${S.a} ${S.cl.length===1||S.open?'':S.cl[c]+' '}State Championships`,lv:'V',big:1,c,st:1},f); prepRound(T); return T; });
  const i=pcls().length>1?me().cl:0; e.ti=i; e.T=G.stT[i]; G.stT.forEach((T,k)=>{if(k!==i)runT(T);}); if(!e.T.br.some(b=>b.E.some(x=>x.p===G.me))) e.none=1; }
function stateDone(e){ G.stT[e.ti]=e.T; const L=wts();
  G.stT.forEach((T,c)=>{ T.br.forEach((b,wi)=>b.E.forEach((x,i)=>{ const w=W.get(x.id); if(!w) return; const pl=b.pl.indexOf(i)+1; (w.h=w.h||[]).push([G.y,pl,L[wi]]); const P=G.P[x.p]; if(pl===1) P.ch++;
      if(x.p===G.me){ if(pl===1){G.sum.ch.push(w.n);news('state',`STATE CHAMPION: ${w.n} wins the ${L[wi]}-pound title at ${rec(w)}.`);w.conf=95;w.mor=99;} else if(pl) news('state',`${w.n} places ${ord(pl)} at state, ${L[wi]} pounds. All-State.`); if(pl) G.sum.pl.push([w.n,pl,L[wi]]); }
      else if(pl===1&&(c===e.ti||G.stT.length===1)) news('champ',`${L[wi]}: ${w.n} (${P.n}) wins the state title.`); }));
    const tm=T.team[0]; if(tm&&!RS().sd){ G.P[tm[0]].tt++; news('champ',`${G.P[tm[0]].n} wins the ${T.nm} team title with ${tm[1]} points.`); if(tm[0]===G.me) G.sum.st='State champions'; } });
  const i=e.T.team.findIndex(x=>x[0]===G.me); if(!G.sum.st&&i>=0) G.sum.st=`${ord(i+1)} at state`;
  G.lgcy=G.stT.map((T,c)=>({nm:T.nm,y:G.y,l:T.br.map((b,w)=>{const x=b.E[b.pl[0]];return x?[L[w],x.n,G.P[x.p].n]:[L[w],'','']})})); (G.champs=G.champs||[]).unshift(...G.lgcy); G.champs.length=Math.min(G.champs.length,30); delete G.lgcy;
}
function teamDuals(e){ // top eight teams in each class
  e.cl={}; RS().cl.forEach((_,c)=>{ const t=G.P.map((p,i)=>i).filter(i=>G.P[i].cl===c).sort((a,b)=>G.P[b].el-G.P[a].el).slice(0,8); if(t.length<2) return; if(t.includes(G.me)){ e.tm=t.length<8?t.slice(0,t.length<4?2:4):t; e.log=[]; return; } let l=t.length<8?t.slice(0,t.length<4?2:4):t; l=seedOrder(l.length).map(s=>l[s-1]); while(l.length>1){const n=[];for(let i=0;i<l.length;i+=2){const s=simDual(l[i],l[i+1]);n.push(s[0]>=s[1]?l[i]:l[i+1]);}l=n;} title(l[0],c); });
  if(e.tm){ e.tm=seedOrder(e.tm.length).map(s=>e.tm[s-1]); sdPair(e); G.sum.sd=`State duals, ${e.tm.length===8?'quarterfinalist':'semifinalist'}`; } else { e.none=1; e.over=1; } }
const title=(p,c)=>{ G.P[p].tt++; news('champ',`${G.P[p].n} wins the ${RS().cl[c]} team dual title.`); };
function sdPair(e){ const i=e.tm.indexOf(G.me); e.D=mkDual(e.tm[i^1],'V',0); }
function sdNext(e){ const n=[],[a,b]=e.D.sc,win=a>b||(a===b&&R()<.5); for(let i=0;i<e.tm.length;i+=2){ const x=e.tm[i],y=e.tm[i+1]; if(x===G.me||y===G.me){ const o=x===G.me?y:x; e.log.push([G.me,o,a,b]); n.push(win?G.me:o); } else { const s=simDual(x,y); e.log.push([x,y,...s]); n.push(s[0]>=s[1]?x:y); } }
  e.tm=n; if(!win){ e.over=1; e.res=n.length===1?'Runner-up':n.length===2?'Lost in the semifinals':'Lost in the quarterfinals'; if(n.length===1) award('dualsRU',e.nm); G.sum.sd=n.length===1?'State duals runner-up':n.length===2?'State duals semifinalist':G.sum.sd; let l=n; while(l.length>1){const m=[];for(let i=0;i<l.length;i+=2){const s=simDual(l[i],l[i+1]);m.push(s[0]>=s[1]?l[i]:l[i+1]);}l=m;} title(l[0],me().cl); }
  else if(n.length===1){ e.over=1; e.res='State dual champions'; G.sum.sd='State dual champions'; award('duals',e.nm); title(G.me,me().cl); } else sdPair(e); }

/* ---------- wrestle-offs ---------- */
const nextPractice=()=>{let d=G.day; while(d%7>4||G.ev.some(e=>e.d===d)) d++; return d;};
function addWO(i,a,b,bo){ G.wo.push({id:newId(),i,a,b,bo,d:nextPractice(),m:[],w:[0,0]}); }
function woCommit(o,r){ applyRes(W.get(o.a),W.get(o.b),r,{lv:'W',ev:'Wrestle-off'}); o.m.push({r:resTxt(r),w:r.w}); o.w[r.w]++; if(Math.max(...o.w)>o.bo/2) o.over=1; }
function woDecide(o,id){ const w=W.get(id),x=W.get(id===o.a?o.b:o.a); setClass(w,o.i); G.dep[o.i]=[w.id,...G.dep[o.i].filter(k=>k!==w.id)]; if(x.wt===o.i){ G.dep[o.i]=G.dep[o.i].filter(k=>k!==x.id); G.dep[o.i].splice(1,0,x.id); } o.done=1; w.conf=clamp(w.conf+4,0,95); const won=o.w[id===o.a?0:1]>o.w[id===o.a?1:0]; if(!won){ x.mor-=18; G.chem=clamp(G.chem-3,5,99); } o.pick=id; LU.clear(); news('wo',`${w.n} takes the ${wts()[o.i]}-pound varsity spot over ${x.n}.`); }

/* ---------- college recruiting ---------- */
const best=w=>Math.min(9,...(w.h||[]).filter(h=>h[1]).map(h=>h[1]));
function score(w){ const g=w.S.w+w.S.l,b=best(w); return w.o*.62+w.p*.18+clamp((w.e-1000)/12,-10,40)*.35+(b===1?10:b<=3?7:b<=8?4:(w.h||[]).length?2:0)+(w.nr?(26-w.nr)*.3:0)+(g>=8?(w.S.w/g-.6)*10:0)+(w.C.length&&w.o-w.C[0].o>14?2:0); }
const need=c=>({D1:74+(c.p-60)*.62,D2:62+(c.p-60)*.7,D3:53+(c.p-60)*.8,NAIA:57+(c.p-60)*.65,JUCO:51+(c.p-58)*.7})[c.d];
const ACAD=['Stanford','Northwestern','Michigan','Duke','Virginia','North Carolina','Johns Hopkins','Williams','Chicago','Wesleyan','NYU','Davidson','Washington & Lee','Colorado School of Mines','Franklin & Marshall','WPI','Lehigh','Bucknell'];
const gpaMin=c=>c.conf==='Ivy League'?3.6:SERVICE.includes(c.n)?3.3:ACAD.includes(c.n)?3.4:c.d==='D1'?2.3:c.d==='JUCO'?0:2.2;
function colleges(){
  const rs=G.staff.filter(a=>a.sp==='Recruiting').reduce((s,a)=>s+a.r,0)*.02;
  for(const w of mine()){ if(w.g<10||w.com||w.S.w+w.S.l<4) continue; const s=score(w); const w4=w14(w.wt);
    for(let k=0;k<24&&w.rc.length<9;k++){ const c=pick(COLLEGES); if(w.rc.some(x=>x.c===c.id)) continue; const d=s-need(c); if(d<-4||d>15||w.gpa<gpaMin(c)) continue; if(R()<(.05+Math.max(0,d)*.006)*(c.st===G.st?2.6:1)*(w.g===10?.35:1)*(G.cn[c.id].w.some(x=>Math.abs(x-w4)<=1)?1.6:.6)) w.rc.push({c:c.id,i:ri(14,34),vis:0,ct:0}); }
    for(const x of w.rc){ const c=COLLEGES[x.c],d=s-need(c); x.i=Math.round(clamp(x.i+(clamp(50+d*4-Math.max(0,d-9)*7+(G.cn[x.c].w.some(q=>Math.abs(q-w4)<=1)?12:-6)+rs*4+x.vis*8,0,98)-x.i)*.2+gauss(0,2.5),0,99)); x.ct=0;
      if(x.of&&x.of.st==='open'&&wk()>=x.of.x){ x.of.st='expired'; news('rec',`${c.n}'s offer to ${w.n} has expired.`); }
      if(!x.of&&w.g>=11&&x.i>=60&&d>-5&&w.gpa>=gpaMin(c)&&G.cn[x.c].s>0&&R()<(w.g===12?.28:.14)) offer(w,x,d); }
    w.rc=w.rc.filter(x=>x.i>4||x.of).sort((a,b)=>b.i-a.i); }
}
function offer(w,x,d){ G.coach.of=G.coach.of||{}; G.coach.of[COLLEGES[x.c].d]=(G.coach.of[COLLEGES[x.c].d]||0)+1; const c=COLLEGES[x.c],ru=aidRule(c,G.y+(13-w.g)); let t,p=0;
  if(SERVICE.includes(c.n)){t='Academy appointment';p=100;} else if(!ru.ath){t=w.gpa>=3.4?'Academic scholarship':'Roster spot, need-based aid';p=Math.round(clamp((w.gpa-2.6)*32,0,60)/5)*5;}
  else if(d<-2) t='Walk-on opportunity'; else if(d<1.5) t='Preferred walk-on'; else {p=clamp(Math.round((d*5+18)/5)*5,10,ru.max); t=p>=100?'Full athletic scholarship':'Partial athletic scholarship';}
  x.of={t,p,x:w.g===12?Math.max(wk()+ri(4,7),G.sw+2):wk()+ri(7,11),st:'open'}; news('rec',`Offer: ${c.n} (${DIVN[c.d]}) offers ${w.n} ${t.match(/^[AEIOU]/)?'an':'a'} ${t.toLowerCase()}${p&&p<100?` worth ${p}%`:''}.`); }
function commit(w,x,force){ const op=w.rc.filter(y=>y.of&&y.of.st==='open'),b=Math.max(...op.map(y=>fitOf(w,y))); if(!force&&fitOf(w,x)<b-14) return `${w.n} isn't ready to commit there. He likes ${COLLEGES[op.find(y=>fitOf(w,y)===b).c].n} better.`;
  const c=COLLEGES[x.c]; w.com={c:c.id,t:x.of.t,p:x.of.p}; x.of.st='accepted'; op.forEach(y=>{if(y!==x)y.of.st='declined';}); G.cn[c.id].s--; news('rec',`Commitment: ${w.n} commits to ${c.n} (${DIVN[c.d]}).`); return ''; }

/* ---------- season end and offseason ---------- */
function endSeason(){
  const m=me(),wp=m.w/(m.w+m.l||1)*100,L=G.lg[m.lg].t.map(i=>G.P[i]).sort((a,b)=>b.lw/(b.lw+b.ll||1)-a.lw/(a.lw+a.ll||1)); const lp=L.indexOf(m)+1; G.sum.lp=lp;
  const met=[wp>=G.goal[0][1],lp<=G.goal[1][1]||G.sum.lg&&G.sum.lg<=G.goal[1][1],G.sum.q.length>=G.goal[2][1]]; G.sum.met=met;
  const n=met.filter(Boolean).length, team=G.sum.st==='State champions'||G.sum.sd==='State dual champions';
  G.sec=clamp(60+(G.sec-60)*.75+[-22,-7,6,15][n]+(team?20:0)+G.sum.ch.length*3+(G.par-55)*.12,0,100);
  const dr=(wp-50)*.06+G.sum.ch.length*2.2+G.sum.pl.length*.6+(team?9:0)+(lp===1?2:0)+(n-1.5)*1.2-1; G.sum.dr=Math.round(dr); G.coach.rep=clamp(G.coach.rep+dr*(1.25-G.coach.rep/130),3,99);
  mine().forEach(w=>{ const v=w.S.w+w.S.l,h=(w.h||[]).find(x=>x[0]===G.y); w.C.push({y:G.y,g:w.g,wt:wts()[w.wt],o:Math.round(w.o),v:`${w.S.w}-${w.S.l}`,j:`${w.J.w}-${w.J.l}`,pin:w.S.pin+w.J.pin,pl:h?h[1]||'Q':''}); });
  saveHall(); if(m.w>=10&&!m.l) award('undef',`${m.w}-0 season`,{r:`${m.w}-0`}); coachOfYear(); G.phase='review'; news('club',`${seasonName(G.y)} season complete. ${m.n} finishes ${m.w}-${m.l}${m.t?'-'+m.t:''}.`);
}
function coachOfYear(){ const c=me().cl,pts=i=>G.stT?Math.max(...G.stT.map(T=>T.tp[i]||0)):0, l=G.P.map((p,i)=>[p,i]).filter(([p])=>p.cl===c&&p.w+p.l>7).map(([p,i])=>[i,p.w/(p.w+p.l)*60+pts(i)*.22-p.pr*.62]).sort((a,b)=>b[1]-a[1]); const t=l[0]; if(!t) return; const P=G.P[t[0]]; G.sum.coy=t[0]===G.me?G.coach.n:P.co.n; if(t[0]===G.me) award('coy',`${RS().cl[c]} Coach of the Year`,{r:`${P.w}-${P.l}`}); else news('club',`${P.co.n} of ${P.n} is the ${RS().cl[c]} Coach of the Year.`); }
function signingDay(){ G.sign=mine().filter(w=>w.g===12).map(w=>{
    if(!w.com){ const op=w.rc.filter(x=>x.of&&x.of.st==='open').sort((a,b)=>fitOf(w,b)-fitOf(w,a)); if(op[0]) commit(w,op[0],1); else if(w.S.w+w.S.l>8&&score(w)>50){ // late offers: the best programs that still fit him
      const v=score(w),l=COLLEGES.filter(c=>need(c)<=v+1&&w.gpa>=gpaMin(c)).sort((a,b)=>need(b)-need(a)).slice(0,14); if(l.length&&R()<clamp((v-44)/26,.2,1)){ const x={c:pick(l).id,i:60,vis:0,ct:0}; offer(w,x,v-need(COLLEGES[x.c])); w.rc.push(x); commit(w,x,1); } } }
    if(w.com) G.coach.alum.push({id:w.id,n:w.n,c:w.com.c,t:w.com.t,p:w.com.p,y:G.y,o:Math.round(w.o),pt:Math.round(w.p),aa:0,sc:me().n,ch:(w.h||[]).filter(h=>h[1]===1).length});
    return {id:w.id,n:w.n,wt:wts()[w.wt],r:rec(w),com:w.com,no:w.com?'':pick(['Enrolling in college, not wrestling','Joining the workforce','Entering a trade program','Enlisting in the military'])}; });
  G.phase='sign'; jobs(); G.cand=Array.from({length:7},()=>mkAsst(me().pr)); }
function jobs(){ const r=G.coach.rep,l=[],f=(p,i)=>l.push({n:p.n,c:p.c,st:G.st,row:p.row,pi:i,pr:Math.round(p.pr),e:p.e});
  const c=G.P.map((p,i)=>i).filter(i=>i!==G.me&&G.P[i].pr<=r+14&&G.P[i].pr>=r-28).sort(()=>R()-.5).slice(0,3); c.forEach(i=>f(G.P[i],i));
  const o=Object.keys(STATES).filter(s=>s!==G.st).sort(()=>R()-.5).slice(0,2); o.forEach(st=>{ const rows=parseState(st).slice(0,STATES[st].pg).filter(x=>{const p=prestige(x);return p<=r+12&&p>=r-25;}); if(rows.length){const x=pick(rows);l.push({n:x.n,c:x.c,st,row:x.i,pr:prestige(x),e:x.e});} });
  G.jobs=l.sort((a,b)=>b.pr-a.pr); G.fired=G.sec<14; if(G.fired) news('club',`${me().n} has decided not to renew your contract.`); }
function seasonRow(){ const m=me(); const L=G.sum; G.coach.hist.push({y:G.y,s:m.n,st:G.st,cl:RS().cl[m.cl],w:m.w,l:m.l,t:m.t,jw:m.jw||0,jl:m.jl||0,lp:L.lp,lgw:!!L.lgw,sd:L.sd,stt:L.st,ch:L.ch,pl:L.pl,q:L.q.length,com:(G.sign||[]).filter(x=>x.com).length,ds:L.dw||0}); }
function newSeason(job){
  seasonRow(); alumni(); const y=G.y;
  if(job&&job.st!==G.st){ const keep={coach:G.coach,diff:G.diff,set:G.set,slot:G.slot,champs:G.champs}; G={v:1,day:0,nid:G.nid,news:[],busy:[],phase:'season',y:y+1,...keep}; buildState(job.st,job.row,null); takeOver(); G.sec=62; beginSeason(); news('club',`${G.coach.n} is the new head coach at ${full(me().n)}.`); return; }
  G.y++; const S=RS(), camp=G.camp?1.25:1; G.camp=0;
  G.P.forEach((p,pi)=>{ const mn=pi===G.me; const n0=p.ro.length;
    p.pr=clamp(p.pr+clamp((p.el-1000-(p.pr-50)*7)/90,-2.5,2.5)+(p.e>0?0:0)+gauss(0,.8),12,99); if(!mn&&R()<.05){ p.co={n:rname(),r:Math.round(clamp(gauss(30+p.pr*.5,11),20,96))}; if(p.rk) news('club',`${p.n} hires ${p.co.n} as head coach.`); }
    p.lr=[p.w,p.l]; p.ro=p.ro.filter(w=>w.g<12&&R()>(mn?clamp(.02+(45-w.mor)*.006,.015,.3):.05));
    for(const w of p.ro){ w.g++; const up=R(); if(!mn){ w.o=+Math.min(w.p,w.o+Math.max(0,w.p-w.o)*.27+gauss(.8,1)).toFixed(1); w.wt=Math.min(G.nw-1,w.wt+(up<.5?1:up<.62?2:0)); } else grow(w,camp); w.e=Math.round(w.e*.62+(1000+(w.o-55)*11)*.38); w.w=w.lo=0; w.inj=0; w.b=undefined; w.rk=0; }
    if(!mn){ const tgt=Math.round(clamp(6+p.pr*.15+Math.log(p.e/100)*2.6+gauss(0,1.5),8,30)); let k=0; while(p.ro.length<tgt||k<2){ p.ro.push(mkW(p,pi,k++<5?9:pick([9,9,10,11]))); if(p.ro.length>34) break; } }
    p.w=p.l=p.t=p.lw=p.ll=0; p.jw=p.jl=0; p.el=1000+(p.el-1000)*.6; });
  // my incoming class
  const p=me(); G.inc=[]; if(!job){ msGraduate(); const t=Math.round(clamp(15+p.pr*.1+Math.log(p.e/100)*4.5,20,40)); let g=0; while((p.ro.length<t||g<3)&&p.ro.length<46){ const w=mkW(p,G.me,g++<6?9:pick([9,10,11]),{pr:p.pr*.45}); p.ro.push(w); G.inc.push(w.id);} }
  G.nat=G.nat.filter(w=>w.g<12); G.nat.forEach(w=>{w.g++;w.o=+Math.min(w.p,w.o+2).toFixed(1);w.w=w.lo=0;w.v=0;if(R()<.4)w.wt=Math.min(13,w.wt+1);}); for(const st in STATES){ if(st===G.st) continue; const s=STATES[st],rows=parseState(st).slice(0,14),have=G.nat.filter(w=>w.st===st).length,want=Math.round(Math.max(0,(s.str-52)/17)*14); for(let i=have;i<want;i++) natAdd(st,ri(0,13),rows,s,pick([9,9,10,11])); } G.natT.forEach(t=>t.v+=gauss(0,1.5));
  if(job){ me().ro.forEach(unMine); G.me=job.pi; reindex(); takeOver(); G.sec=62; news('club',`${G.coach.n} is the new head coach at ${full(me().n)}.`); }
  else { reindex(); me().ro.forEach(w=>{ if(!w.a) makeMine(w); }); G.eq=Math.max(1,G.eq-(R()<.35?1:0)); }
  beginSeason();
}
function grow(w,camp){ const head=clamp((w.p-w.o)/12,.05,1.4),g=(1.6+w.we*.022)*head*camp*(.9+G.fac*.04); for(const k of AK) w.a[k]=Math.min(99,w.p+14,w.a[k]+g*(.6+R()*.8)+(k==='str'?1:0)); w.o=+ovr(w.a).toFixed(2); w.age++; w.yrs++;
  w.nat=+(w.nat*(1+[0,0,.055,.04,.025][w.g-8]*(.4+R()*1.2)*(w.nat<150?1+Math.min(1,(150-w.nat)/50):1))).toFixed(1);   // small kids hit growth spurts
  w.min=+(w.nat*(1-w.bf/100)/.93).toFixed(1); w.cw=w.nat; w.wt=Math.max(minCls(w),Math.min(G.nw-1,wts().findIndex(l=>l>=w.nat*.975)<0?G.nw-1:wts().findIndex(l=>l>=w.nat*.975)));
  Object.assign(w,{ot:[],bt:0,S:zS(),J:zS(),M:[],fat:5,inel:0,rest:0,inj:0,wo:w.o,ld:Math.min(99,w.ld+ri(3,10)),conf:clamp(w.conf,45,75)}); }
function alumni(){ G.coach.alum.forEach(a=>{ const yr=G.y-a.y; if(yr<1||yr>4) return; const c=COLLEGES[a.c],v=a.pt+yr*1.5+gauss(0,5),nd={D1:101,D2:89,D3:85,NAIA:86,JUCO:80}[c.d]; if((c.d!=='JUCO'||yr<=2)&&v>nd){ a.aa++; news('aa',`${a.n} (${a.sc} ${a.y+1}) earns All-American honors for ${c.n}.`); } }); }

/* ---------- saves (IndexedDB, plus export files) ---------- */
const DB=()=>new Promise((ok,no)=>{const r=indexedDB.open('hs-wrestling-coach',1);r.onupgradeneeded=()=>r.result.createObjectStore('s');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error);});
const dbOp=async(m,f)=>{const db=await DB();return new Promise((ok,no)=>{const t=db.transaction('s',m),q=f(t.objectStore('s'));t.oncomplete=()=>{db.close();ok(q&&q.result);};t.onerror=()=>{db.close();no(t.error);};});};
const meta=()=>({n:G.coach.n,s:me().n,st:G.st,y:G.y,d:dateStr(G.day),w:me().w,l:me().l,t:Date.now(),col:G.coach.col});
async function save(slot=G.slot){ G.slot=slot; const j=JSON.stringify(G),mt=meta(); await dbOp('readwrite',s=>{s.put(j,'g'+slot);return s.put(mt,'m'+slot);}); }
const slots=()=>Promise.all([1,2,3].map(i=>dbOp('readonly',s=>s.get('m'+i)).catch(()=>null)));
function loadText(j){ const g=JSON.parse(j); if(!g||!g.P||!g.coach) throw new Error('not a save'); G=g; reindex(); migrate(); migrate2(); migrate3(); }
async function load(slot){ const j=await dbOp('readonly',s=>s.get('g'+slot)); loadText(j); G.slot=slot; }
const wipe=slot=>dbOp('readwrite',s=>{s.delete('g'+slot);return s.delete('m'+slot);});
