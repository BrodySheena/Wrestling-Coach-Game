// The simulated state: programs, wrestlers, lineups, bouts, brackets, rankings and other schools' seasons.
let G=null;                      // the whole save file
const W=new Map();               // wrestler id -> wrestler (rebuilt on load)
let AC=new Map(), LU=new Map();  // caches: attributes, AI lineups

const hash=s=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return (h>>>0)/4294967296;};
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
const full=n=>/(School|Academy|Prep|Preparatory|College|Seminary|Institute|High)\b/.test(n)?n:n+' High School';
const parseState=st=>SCHOOLS[st].split('\n').map((l,i)=>{const [n,c,e,la,lo,x]=l.split('|');return {i,n,c:c||n,e:+e,la:+la,lo:+lo,pv:parseInt(x)||0,priv:/p$/.test(x||'')?1:0};});
const prestige=s=>s.pv||Math.round(clamp(24+hash(s.n+s.c)*40+Math.log(Math.max(s.e,80)/250)*5,12,77));
const wts=()=>weightsFor(G.st,G.y);
const RS=()=>STATES[G.st];
const me=()=>G.P[G.me];
const seasonName=y=>`${y}-${String(y+1).slice(2)}`;

function classOf(rows,st){
  const S=STATES[st],pub=rows.filter(r=>!(S.np&&r.priv)).sort((a,b)=>b.e-a.e),k=S.cl.length-(S.np?1:0),cut=S.cut||Array(k).fill(1/k);
  let at=0; const lim=[]; for(let c=0;c<k;c++){at+=cut[c]*pub.length; lim.push(c===k-1?0:pub[Math.min(pub.length-1,Math.floor(at))].e);}
  return r=>S.np&&r.priv?k:Math.max(0,lim.findIndex(x=>r.e>=x));
}
// split schools into k balanced areas by location
function geo(list,k){ if(k<=1) return [list]; const a=Math.floor(k/2),la=list.map(p=>p.la),lo=list.map(p=>p.lo);
  const wide=(Math.max(...lo)-Math.min(...lo))*.77>Math.max(...la)-Math.min(...la);
  const s=[...list].sort((x,y)=>wide?x.lo-y.lo:y.la-x.la),m=Math.round(s.length*a/k); return [...geo(s.slice(0,m),a),...geo(s.slice(m),k-a)]; }
const dist=(a,b)=>Math.hypot((a.lo-b.lo)*.77,a.la-b.la)*69;

/* ---------- wrestlers ---------- */
const GAP=[19,13,7,2.5];
const WTP=[.7,.9,1,1.1,1.1,1.15,1.15,1.1,1,1,.9,.8,.7,.65,.6];
const newId=()=>++G.nid;
const rname=()=>pick(FIRST)+' '+pick(LAST);
function rndWt(n,g){ const w=WTP.slice(0,n).map((v,i)=>v*Math.exp(-((i/(n-1)-(.32+.12*(g-9)))**2)*1.6)); let u=R()*w.reduce((a,b)=>a+b); for(let i=0;i<n;i++) if((u-=w[i])<=0) return i; return n-1; }
// coaches fill holes in the lineup when they can
function spot(p,g){ if(R()<.35+p.pr*.005){ const h=new Set(p.ro.map(w=>w.wt)),f=Array.from({length:G.nw},(_,i)=>i).filter(i=>!h.has(i)); if(f.length) return pick(f); } return rndWt(G.nw,g); }
function mkW(p,pi,g,o={}){
  const mean=48+(o.pr??p.pr)*.33+(STATES[G.st].str-75)*.14, blue=R()<.018+p.pr*.0004?9:0;
  const pot=clamp(gauss(mean+blue,8),38,99), ov=clamp(pot-GAP[g-9]+gauss(0,4),24,98);
  return {id:newId(),n:rname(),sc:pi,g,wt:o.wt??spot(p,g),o:+ov.toFixed(1),p:+Math.max(pot,ov).toFixed(1),s:ri(0,STYLES.length-1),x:ri(1,2e9),e:Math.round(1000+(ov-55)*11+gauss(0,g===9?55:28)),w:0,lo:0,inj:0};
}
function attrOf(w){
  if(w.a) return w.a; const key=Math.round(w.o), c=AC.get(w.id); if(c&&c.k===key) return c.a;
  const r=rng(w.x),st=STYLES[w.s][1],a={}; let sum=0;
  for(const k of AK){ a[k]=(st[k]||0)+(r()+r()-1)*11; sum+=a[k]*ATTR[k][1]; }
  for(const k of AK) a[k]=clamp(w.o+a[k]-sum,10,99);
  AC.set(w.id,{k:key,a}); return a;
}
const ovr=a=>{let s=0;for(const k of AK)s+=a[k]*ATTR[k][1];return s;};
const rec=w=>`${w.w}-${w.lo}`;
const GR={6:'6th',7:'7th',8:'8th',9:'Fr',10:'So',11:'Jr',12:'Sr'};

/* ---------- lineups ---------- */
function lineup(pi){ let l=LU.get(pi); if(l) return l; l=Array(G.nw).fill(null); for(const w of G.P[pi].ro) if(!w.inj&&(!l[w.wt]||w.o>l[w.wt].o)) l[w.wt]=w;
  // bump a spare up one class into an open spot
  for(let i=1;i<G.nw;i++) if(!l[i]){ const s=G.P[pi].ro.filter(w=>w.wt===i-1&&!w.inj&&l[i-1]!==w).sort((a,b)=>b.o-a.o)[0]; if(s) l[i]=s; }
  LU.set(pi,l); return l; }
const starters=pi=>pi===G.me?myLineup('V'):lineup(pi);

/* ---------- bouts ---------- */
const FF=w=>({w,type:'FF',sc:[0,0],t:'0:00'});
let MODE='t'; // 'd' while a dual is being wrestled, 't' in tournaments
function mkFighter(w,tac,foe){ const mine=w.sc===G.me&&w.a; return fighter({a:attrOf(w),n:w.n,fat:mine?w.fat:12,conf:mine?w.conf:55,cut:mine?cutPenalty(w):0,tac,form:mine&&G.diff===2?-1.2:mine&&G.diff===0?1.6:!mine&&foe&&foe.a&&foe.sc===G.me?edge(MODE):0}); }
function simBout(a,b){ if(!a||!b) return FF(a?0:1); const m=new Match(mkFighter(a,0,b),mkFighter(b,0,a),{rules:G.ru,quiet:1}); const r=m.run(); r.S=[m.F[0].s,m.F[1].s]; return r; }
// record a finished bout. lv: 'V','J' or 'W' (wrestle-off)
function applyRes(a,b,r,info={}){
  const lv=info.lv||'V', A=[a,b];
  if(r.type==='FF'||r.type==='Bye'){ const w=A[r.w]; if(w&&r.type==='FF'){ if(lv==='V') w.w++; if(w.a&&w.sc===G.me) myRes(w,null,r,r.w,info,lv);} return; }
  const x=A[r.w],y=A[1-r.w];
  if(lv==='V'){ x.w++; y.lo++;
    const ex=1/(1+10**((y.e-x.e)/400)),k=(info.big?34:24)*({Fall:1.2,TF:1.15,MD:1.08}[r.type]||1),d=k*(1-ex);
    if(!info.quiet&&(x.rk||y.rk)) matchNews(x,y,r,info);
    x.e=Math.round(x.e+d); y.e=Math.round(y.e-d); if(y.e>1130){ (x.b=x.b||[]).push(y.id); if(x.b.length>10) x.b.shift(); } }
  if(r.hurt!=null){ const h=A[r.hurt]; if(!h.inj){ h.inj=ri(1,4); h.injn='Match injury'; LU.delete(h.sc); } }
  A.forEach((w,i)=>{ if(w.a&&w.sc===G.me) myRes(w,A[1-i],r,i,info,lv); });
}
function matchNews(x,y,r,info){ const mine=x.sc===G.me||y.sc===G.me, ws=wts()[y.wt];
  if(y.rk&&y.rk<=5&&(!x.rk||x.rk>y.rk+8)&&(mine||R()<.35)) news('upset',`Upset at ${ws}: ${x.n} (${PG(x.sc).n}) beats No. ${y.rk} ${y.n} (${PG(y.sc).n}), ${resTxt(r)}.`);
  else if(x.rk&&y.rk&&x.rk<=3&&y.rk<=3&&(mine||R()<.5)) news('top',`Ranked matchup at ${ws}: No. ${x.rk} ${x.n} (${PG(x.sc).n}) beats No. ${y.rk} ${y.n} (${PG(y.sc).n}), ${resTxt(r)}.`); }
const news=(k,t)=>{ G.news.unshift({k,t,d:dateStr(G.day),y:G.y}); if(G.news.length>140) G.news.length=140; };

function dualResult(pa,pb,sa,sb){ // team result bookkeeping
  const A=G.P[pa],B=G.P[pb],t=sa===sb; if(t){A.t++;B.t++;} else {const [x,y]=sa>sb?[A,B]:[B,A]; x.w++;y.l++; if(A.lg===B.lg){x.lw++;y.ll++;}}
  const ex=1/(1+10**((B.el-A.el)/300)),s=t?.5:sa>sb?1:0,d=30*(s-ex); A.el+=d; B.el-=d; }
function simDual(pa,pb,quiet=1){ const a=starters(pa),b=starters(pb); let sa=0,sb=0;
  for(let i=0;i<G.nw;i++){ if(!a[i]&&!b[i]) continue; const r=simBout(a[i],b[i]); applyRes(a[i],b[i],r,{quiet:0,ev:'dual'}); const p=r.type==='FF'?6:teamPts(r.type); if(r.w) sb+=p; else sa+=p; }
  dualResult(pa,pb,sa,sb); return [sa,sb]; }

/* ---------- brackets ---------- */
const seedOrder=n=>{let o=[1];while(o.length<n){const m=o.length*2+1;o=o.flatMap(x=>[x,m-x]);}return o;};
function seedVal(w){ const g=w.w+w.lo; let v=w.e+(g>=5?w.w/g*70:20); const h=w.h&&w.h[w.h.length-1]; if(h&&h[0]===G.y-1) v+=h[1]?95-h[1]*9:12; if(w.rk) v+=(26-w.rk)*1.5; return v; }
function seedField(l){ const v=new Map(l.map(w=>[w,w.jv?w.o*10:seedVal(w)])); l=[...l].sort((a,b)=>v.get(b)-v.get(a));
  for(let i=0;i<l.length-1;i++){const a=l[i],b=l[i+1]; if(b.b&&b.b.includes(a.id)&&!(a.b&&a.b.includes(b.id))&&v.get(a)-v.get(b)<90) [l[i],l[i+1]]=[b,a];} return l; }
function mkBracket(wi,field){
  field=field.slice(0,32); const n=field.length; let k=Math.max(2,Math.ceil(Math.log2(Math.max(2,n)))); const N=2**k;
  const E=field.map((w,i)=>({id:w.id,n:w.n,p:w.sc,sd:i+1,r:rec(w),g:w.g,...(w.jv||w.gx?{t:w}:{})}));
  const so=seedOrder(N), Rn=[], nm=m=>({1:'Final',2:'Semifinals',4:'Quarterfinals',8:'Round of 16',16:'Round of 32'}[m]);
  const add=(side,name,m)=>Rn.push({side,nm:name,m:m.map(x=>({a:x[0],b:x[1]}))})-1;
  const e=i=>so[i]<=n?['e',so[i]-1]:null, pr=(t,r,c)=>Array.from({length:c/2},(_,i)=>[[t,r,2*i],[t,r,2*i+1]]);
  let win=add('C',nm(N/2),Array.from({length:N/2},(_,i)=>[e(2*i),e(2*i+1)])), prev=null,p7=null,cs=null,cn=1;
  if(k>=3){ prev=add('L','Consolation '+cn++,pr('l',win,N/2)); let c=N/4;
    for(let r=2;r<k;r++){ const sz=N/2**r; win=add('C',nm(sz),pr('w',win,sz*2)); const sf=r===k-1; if(sf) p7=prev;
      const j=add('L',sf?'Consolation semis':sz===4?'Placement round':'Consolation '+cn++,Array.from({length:sz},(_,i)=>[['l',win,sz-1-i],['w',prev,i]]));
      if(sf) cs=j; else prev=add('L',sz===4?'Consolation quarters':'Consolation '+cn++,pr('w',j,sz)); }
    add('P','7th place',[[['l',p7,0],['l',p7,1]]]); add('P','5th place',[[['l',cs,0],['l',cs,1]]]); add('P','3rd place',[[['w',cs,0],['w',cs,1]]]); }
  else add('P','3rd place',[[['l',win,0],['l',win,1]]]);
  add('C','Final',[[['w',win,0],['w',win,1]]]);
  return {wi,E,R:Rn,N};
}
const who=(br,s)=>{ if(!s) return -1; if(s[0]==='e') return s[1]; const m=br.R[s[1]].m[s[2]]; if(m.w==null) return -1; return s[0]==='w'?(m.w<0?-1:m.w?m.B:m.A):(m.w<0?-1:m.w?m.A:m.B); };
const eW=(br,i)=>i<0?null:br.E[i].t||W.get(br.E[i].id);
function mkT(o,fields){ // fields: per weight list of wrestlers
  const br=fields.map((f,i)=>mkBracket(i,seedField(f))); const mx=Math.max(...br.map(b=>b.R.length)); br.forEach(b=>b.off=mx-b.R.length);
  return {...o,br,rd:0,mx,tp:{},done:false}; }
const roundOf=(T,b)=>{const r=T.rd-b.off; return r>=0?b.R[r]:null;};
const CP={C:2,L:1,P:0}, PL=[16,12,9,7,5,3,2,1];
function prepRound(T){ for(const b of T.br){ const r=roundOf(T,b); if(r) for(const m of r.m){ m.A=who(b,m.a); m.B=who(b,m.b); } } }
function finishBout(T,b,r,m,res){ const A=eW(b,m.A),B=eW(b,m.B); m.w=res.w; m.r=resTxt(res); const wE=b.E[res.w?m.B:m.A];
  applyRes(A,B,res,{lv:T.lv,big:T.big,ev:T.nm,rd:r.nm,quiet:T.lv==='J'});
  T.tp[wE.p]=(T.tp[wE.p]||0)+(CP[r.side]*(r.nm==='Final'?0:1))+({Fall:2,Inj:2,TF:1.5,MD:1}[res.type]||0); }
function playRound(T){ MODE='t';
  prepRound(T);
  for(const b of T.br){ const r=roundOf(T,b); if(!r) continue; for(const m of r.m){ if(m.w!=null) continue; if(m.A<0&&m.B<0){m.w=-1;continue;} if(m.A<0||m.B<0){m.w=m.A<0?1:0;m.r='Bye';continue;} finishBout(T,b,r,m,simBout(eW(b,m.A),eW(b,m.B))); } }
  T.rd++; if(T.rd>=T.mx) endT(T); else prepRound(T);
}
function endT(T){ T.done=true; for(const b of T.br){ const f=(nm)=>b.R.find(r=>r.nm===nm)?.m[0],pl=Array(8).fill(-1); [['Final',0],['3rd place',2],['5th place',4],['7th place',6]].forEach(([n,i])=>{const m=f(n); if(m&&m.w>=0){pl[i]=m.w?m.B:m.A; pl[i+1]=m.w?m.A:m.B;}});
    if(b.E.length===1) pl[0]=0; b.pl=pl; pl.forEach((e,i)=>{ if(e>=0) T.tp[b.E[e].p]=(T.tp[b.E[e].p]||0)+PL[i]; }); }
  T.team=Object.entries(T.tp).map(([p,s])=>[+p,Math.round(s*2)/2]).sort((a,b)=>b[1]-a[1]); }
const runT=T=>{ while(!T.done) playRound(T); return T; };

/* ---------- rankings ---------- */
const rkc=p=>RS().open||RS().cl.length===1?0:p.cl;
const rkClasses=()=>RS().open||RS().cl.length===1?['Statewide']:RS().cl;
function rank(first){
  const cs=rkClasses(), L=cs.map(()=>Array.from({length:G.nw},()=>[])); G.old=G.old||{};
  G.P.forEach((p,pi)=>{ const c=rkc(p); starters(pi).forEach((w,i)=>{ if(w) L[c][i].push(w); }); });
  for(const w of W.values()) { w.pk=w.rk||0; w.rk=0; }
  G.rk=L.map(c=>c.map(l=>{ l.sort((a,b)=>seedVal2(b)-seedVal2(a)); l.slice(0,25).forEach((w,i)=>w.rk=i+1); return l.slice(0,25).map(w=>w.id); }));
  G.P.forEach(p=>{p.pk=p.rk||0;p.rk=0;}); G.trk=RS().cl.map((_,c)=>{const l=G.P.map((p,i)=>[p,i]).filter(x=>x[0].cl===c).sort((a,b)=>b[0].el-a[0].el).slice(0,25); l.forEach((x,i)=>x[0].rk=i+1); return l.map(x=>x[1]);});
  if(!first){ me().ro.forEach(w=>{ if(w.rk&&!w.pk) news('rank',`${w.n} enters the ${G.st} rankings at No. ${w.rk}, ${wts()[w.wt]} pounds.`); else if(w.rk===1&&w.pk!==1) news('rank',`${w.n} is the new No. 1 in ${G.st} at ${wts()[w.wt]} pounds.`); });
    G.rk.forEach((c,ci)=>c.forEach((l,wi)=>{ const w=W.get(l[0]); if(w&&w.pk>1&&w.sc!==G.me&&R()<.12) news('rank',`New No. 1 at ${wts()[wi]} (${rkClasses()[ci]}): ${w.n}, ${G.P[w.sc].n}, ${rec(w)}.`); })); }
  natRank();
}
const seedVal2=w=>w.e+(w.h&&w.h.length&&w.h[w.h.length-1][0]===G.y-1&&w.h[w.h.length-1][1]?45-w.h[w.h.length-1][1]*5:0);
// National picture: a pool of top wrestlers and teams from the other states, fictional names at real schools
const REG={NE:'CT DC DE MA MD ME NH NJ NY PA RI VT'.split(' '),SE:'AL AR FL GA KY LA MS NC SC TN VA WV'.split(' '),MW:'IA IL IN KS MI MN MO ND NE OH SD WI'.split(' '),W:'AK AZ CA CO HI ID MT NM NV OK OR TX UT WA WY'.split(' ')}, REGN={NE:'Northeast',SE:'Southeast',MW:'Midwest',W:'West'};
const regOf=st=>Object.keys(REG).find(k=>REG[k].includes(st));
const natV=(o,str)=>o+(str-80)*.12;
function mkNat(){ G.nat=[]; G.natT=[]; for(const st in STATES){ if(st===G.st) continue; const S=STATES[st],rows=parseState(st).slice(0,14); rows.filter(r=>r.pv).slice(0,6).forEach(r=>G.natT.push({n:r.n,st,v:r.pv+(S.str-80)*.25+gauss(0,2)}));
    for(let w=0;w<14;w++){ const n=Math.max(0,(S.str-52)/17+gauss(0,.5)); for(let i=0;i<n;i++) natAdd(st,w,rows,S,ri(9,12)); } } }
function natAdd(st,w,rows,S,g){ const o=clamp(gauss(80+(S.str-75)*.2+(g-9)*2.2,4.5),70,98),k=ri(18,34); G.nat.push({n:rname(),s:pick(rows).n,st,wt:w,o:+o.toFixed(1),g,p:Math.min(99,o+(12-g)*2.5+R()*3),w:0,lo:0,v:0}); }
const w14=i=>{const l=wts()[i],b=WEIGHTS.n14; let k=0; b.forEach((x,j)=>{if(Math.abs(x-l)<Math.abs(b[k]-l))k=j;}); return k;};
function natRank(){ const str=RS().str, L=Array.from({length:14},()=>[]); G.nat.forEach((w,i)=>L[w.wt].push({v:natV(w.o,STATES[w.st].str)+w.v,nat:i}));
  for(const c of G.rk) c.forEach((l,wi)=>l.slice(0,8).forEach(id=>{const w=W.get(id); if(w) L[w14(wi)].push({v:natV((w.e-1000)/11*.45+55*.45+w.o*.55,str),id});}));
  for(const w of W.values()) w.nr=0; const old=G.nrk;
  G.nrk=L.map(l=>l.sort((a,b)=>b.v-a.v).slice(0,40).map((x,i)=>{ if(x.id&&i<25) W.get(x.id).nr=i+1; return x.id?{id:x.id}:{nat:x.nat}; }));
  if(old) me().ro.forEach(w=>{ if(w.nr&&!w.pn) news('nat',`${w.n} is nationally ranked: No. ${w.nr} at ${WEIGHTS.n14[w14(w.wt)]} pounds.`); w.pn=w.nr; }); else me().ro.forEach(w=>w.pn=w.nr);
  const T=G.natT.map((t,i)=>({v:t.v,nat:i})); G.P.forEach((p,i)=>{ if(p.rk&&p.rk<=4) T.push({v:p.pr*.5+clamp(50+(p.el-1000)/8,20,99)*.5+(str-80)*.25,id:i}); }); G.ntr=T.sort((a,b)=>b.v-a.v).slice(0,50).map(x=>x.id!=null?{id:x.id}:{nat:x.nat}); }
const natInfo=x=>{ if(x.id){const w=W.get(x.id); return w?{n:w.n,s:G.P[w.sc].n,st:G.st,g:w.g,o:w.o,r:rec(w),id:w.id}:{n:'(graduated)',s:'',st:G.st,g:12,r:''};} const w=G.nat[x.nat]; return {n:w.n,s:w.s,st:w.st,g:w.g,o:w.o,r:rec(w)}; };

/* ---------- other schools' week ---------- */
function roundRobin(ids,r){ const a=[...ids]; if(a.length%2) a.push(-1); const n=a.length; r%=n-1; const rot=[a[0],...a.slice(1).map((_,i)=>a[1+(i+r)%(n-1)])],out=[]; for(let i=0;i<n/2;i++) if(rot[i]>=0&&rot[n-1-i]>=0) out.push([rot[i],rot[n-1-i]]); return out; }
function worldWeek(wk){ // league or nearby duals midweek, tournaments on Saturday
  LU.clear();
  for(const p of G.P) for(const w of p.ro) if(p!==me()){ if(w.inj) w.inj--; else if(R()<.012) w.inj=ri(1,5); w.o=+Math.min(w.p,w.o+Math.max(0,w.p-w.o)*.011*(.6+p.co.r/120)*(G.diff===2?1.15:1)).toFixed(2); }
  LU.clear(); const lr=LGW.indexOf(wk);
  if(lr>=0) G.lg.forEach(l=>{ if(lr<l.t.length-(l.t.length%2?0:1)) roundRobin(l.t,lr).forEach(([a,b])=>{ if(a!==G.me&&b!==G.me) simDual(a,b); }); });
  else if(wk>=2&&wk!==5&&wk<12) geo(G.P.map((p,i)=>({la:p.la,lo:p.lo,i})),Math.ceil(G.P.length/6)).forEach(g=>{ const s=g.map(x=>x.i).filter(i=>i!==G.me).sort(()=>R()-.5); for(let i=0;i+1<s.length;i+=2) simDual(s[i],s[i+1]); });
  if(wk>=2&&wk!==5&&wk<11) geo(G.P.map((p,i)=>({la:p.la+gauss(0,.35),lo:p.lo+gauss(0,.35),i})),Math.ceil(G.P.length/14)).forEach(g=>{ const s=g.map(x=>x.i).filter(i=>i!==G.me&&!G.busy.includes(i)&&R()<.8); if(s.length<4) return; runT(mkT({nm:'Invitational',lv:'V'},Array.from({length:G.nw},(_,w)=>s.map(i=>lineup(i)[w]).filter(Boolean)))); });
  G.nat.forEach(w=>{ const n=ri(1,4); for(let i=0;i<n;i++) R()<.8+(w.o-80)*.011?w.w++:w.lo++; w.v=clamp(w.v+gauss(0,.5),-3,3); w.o=+Math.min(w.p,w.o+.08).toFixed(2); });
  G.natT.forEach(t=>t.v+=gauss(0,.4));
}
const LGW=[2,3,4,7,8,9,10]; // weeks that hold league duals

/* ---------- new world ---------- */
function buildState(st,pickRow,ov){ // ov: null | 'low' | 'high' prestige override for the player's school
  const S=STATES[st],rows=parseState(st); let act=rows.slice(0,Math.min(S.pg,rows.length)); if(!act.some(r=>r.i===pickRow)) act[act.length-1]=rows[pickRow];
  G.st=st; G.nw=weightsFor(st,G.y).length; G.ru=RULES(G.y); const co=classOf(act,st);
  G.P=act.map(r=>{ const pr=prestige(r); return {n:r.n,c:r.c,e:r.e,la:r.la,lo:r.lo,pv:r.priv,row:r.i,cl:co(r),pr,co:{n:rname(),r:Math.round(clamp(gauss(30+pr*.5,10),20,96))},ro:[],w:0,l:0,t:0,lw:0,ll:0,el:1000}; });
  G.me=G.P.findIndex(p=>p.row===pickRow); const m=me(); if(ov==='low') m.pr=Math.min(m.pr,ri(18,28)); if(ov==='high') m.pr=Math.max(m.pr,ri(74,80));
  const gs=geo(G.P.map((p,i)=>({la:p.la,lo:p.lo,i})),Math.max(1,Math.round(G.P.length/8))), used={};
  G.lg=gs.map((g,li)=>{ const t=g.map(x=>x.i); t.forEach(i=>G.P[i].lg=li); const c=[...t].sort((a,b)=>G.P[b].e-G.P[a].e).map(i=>G.P[i].c); let nm=c.find(x=>!used[x])||c[0]; used[nm]=1; return {n:`${nm} ${pick(['Conference','League','Athletic Conference'])}`,t}; });
  G.P.forEach((p,i)=>{ const n=Math.round(clamp(6+p.pr*.15+Math.log(p.e/100)*2.6+gauss(0,2),8,30)); for(let k=0;k<n;k++) p.ro.push(mkW(p,i,[9,9,10,10,11,11,12,12][k%8])); priorYear(p); });
  reindex(); fakePlacers(); mkNat();
}
function reindex(){ W.clear(); LU.clear(); AC.clear(); for(const p of G.P) for(const w of p.ro) W.set(w.id,w); }
function priorYear(p){ // simulated history, never presented as real
  const g=ri(17,26),wp=clamp(gauss((p.pr-10)/85,.1),.03,.97); p.lr=[Math.round(g*wp),g-Math.round(g*wp)]; p.ch=Math.max(0,Math.round(gauss((p.pr-48)*.42,4))); p.tt=Math.max(0,Math.round((p.pr-76)*.3+gauss(0,1.2))); p.hs=ri(1948,2004); }
function fakePlacers(){ const by={}; G.P.forEach(p=>p.ro.forEach(w=>{ if(w.g>9){const k=rkc(p)+'-'+w.wt;(by[k]=by[k]||[]).push(w);} })); for(const k in by){ const l=by[k].sort((a,b)=>b.o-(12-b.g)*2+gauss(0,3)-(a.o-(12-a.g)*2)); let pl=1; for(const w of l){ if(R()<.45){pl++;continue;} if(pl>8) break; (w.h=w.h||[]).push([G.y-1,pl++,wts()[w.wt]]); } } }
