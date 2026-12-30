// District rivals, opponent difficulty, dual history, tournament fields and tournament stats.
/* how much better opponents wrestle against you: [Assistant, Head coach, Hall of Fame]. d = duals, t = tournaments */
const EDGE={d:[0,3.6,5.4],t:[0,1.3,2.6]};
// better programs have a bigger target on their back
const edge=m=>EDGE[m][G.diff]*clamp((me().pr-28)/42,.2,1.2);
const PG=i=>i>=1e5?G.X[i-1e5]:G.P[i];      // in-state program, or an out-of-state guest team
const pk2=(p,s=G.st)=>p.n+'|'+s;

/* ---------- district ---------- */
const dName=()=>{const s=stagesFor(me().cl);return s.length?s[0][0]:'Class';};
function district(){ const k=[G.y,G.st,G.me].join(); if(G.dst&&G.dst.k===k) return G.dst.t; let t; if(stagesFor(me().cl).length) t=sites0(pcls().length>1?me().cl:0).find(l=>l.includes(G.me)); t=(t||[]).filter(i=>i!==G.me); if(t.length<4) t=near(10,p=>p.cl===me().cl);
  const m=me(); t=t.sort((a,b)=>dist(G.P[a],m)-dist(G.P[b],m)).slice(0,14); const rv=G.dst&&G.dst.st===G.st&&G.dst.m===G.me&&t.includes(G.dst.rv)?G.dst.rv:[...t].sort((a,b)=>dist(G.P[a],m)/22+Math.abs(G.P[a].pr-m.pr)/7-dist(G.P[b],m)/22-Math.abs(G.P[b].pr-m.pr)/7)[0];
  G.dst={k,st:G.st,m:G.me,t,rv}; return t; }
const rival=()=>{district();return G.dst.rv;};
const vsRec=i=>(G.coach.vs||{})[pk2(G.P[i])]||[0,0,0];
const wltx=v=>`${v[0]}-${v[1]}${v[2]?'-'+v[2]:''}`;
const rTag=i=>i===rival()?'<span class="tag c1">Rival</span>':district().includes(i)?`<span class="tag y1">${dName()} rival</span>`:'';
// real opponents find someone for most open weights
function fillIn(i){ const P=G.P[i],l=lineup(i); l.forEach((w,k)=>{ if(!w&&R()<.55+P.pr*.003){ const n=mkW(P,i,pick([9,9,10,11]),{wt:k,pr:P.pr*.75}); P.ro.push(n); W.set(n.id,n); } }); LU.delete(i); }

/* ---------- dual log ---------- */
const MILE=[25,50,100,150,200,250,300,400,500];
function logDual(D){ const [a,b]=D.sc,o=G.P[D.op],C=G.coach,v=(C.vs=C.vs||{})[pk2(o)]=(C.vs||{})[pk2(o)]||[0,0,0]; v[a>b?0:a<b?1:2]++;
  (C.dl=C.dl||[]).push({y:G.y,o:o.n,st:G.st,s:me().n,a,b,h:D.home===0?'N':D.home?'H':'A',rk:o.rk||0,lg:+(o.lg===me().lg),ds:+district().includes(D.op),rv:+(D.op===rival())}); if(C.dl.length>900) C.dl.shift();
  if(D.op===rival()&&a>b&&!C.tro.some(t=>t.k==='riv'&&t.y===G.y)) award('riv',`Beat ${o.n}, ${a}-${b}`,{r:`${a}-${b}`,s:`Series now ${wltx(v)}`});
  const tot=C.hist.reduce((s,h)=>s+h.w,0)+me().w; if(a>b&&MILE.includes(tot)) award('mile',`${tot} dual wins`,{num:tot,r:`Win over ${o.n}`}); }

/* ---------- tournament fields ---------- */
const TSIZE=[8,16,24,32];
function fieldOf(e){ if(e.tm) return e.tm; const m=me(); if(e.k==='lg'||e.lgj) return e.tm=G.lg[m.lg].t.filter(i=>i!==G.me);
  const n=[7,15,23,15][e.tier]; let t; if(e.tier>=2) t=near(170).sort((a,b)=>G.P[b].pr-G.P[a].pr+gauss(0,9)).slice(0,n); else t=near(n+(e.tier?12:6)).sort((a,b)=>G.P[b].pr*.6+gauss(0,10)-G.P[a].pr*.6-gauss(0,10)).slice(0,n);
  if(e.tier===3){ G.X=G.X||[]; const g=[...G.natT].sort((a,b)=>b.v-a.v+gauss(0,5)).slice(0,16); e.gt=g.map(x=>G.X.push({n:x.n,c:STATES[x.st].n,st:x.st,v:x.v})-1); } return e.tm=t; }
// out-of-state wrestlers for a national event
function guests(e){ return (e.gt||[]).map(i=>{ const T=G.X[i]; return Array.from({length:G.nw},(_,wi)=>{ if(R()>.78) return null; const N=G.nat.find(w=>w.st===T.st&&w.s===T.n&&w.wt===w14(wi)),g=N?N.g:pick([10,11,11,12,12]),o=N?N.o:clamp(gauss(70+(T.v-85)*.6,6.5),50,92),k=ri(16,30),l=Math.round(k*clamp((95-o)/45,.02,.6)); return {id:-ri(1e6,2e9),gx:1,n:N?N.n:rname(),sc:1e5+i,g,wt:wi,o:+o.toFixed(1),p:Math.min(99,o+3),s:ri(0,7),x:ri(1,2e9),e:Math.round(1000+(o-55)*11+gauss(0,30)),w:k-l,lo:l,inj:0}; }); }); }

/* ---------- tournament stats ---------- */
function tourStats(T){ const by=new Map(),ups=[]; let fast=null; const g=(b,i)=>{const k=b.wi+'-'+i;let r=by.get(k);if(!r)by.set(k,r={b,x:b.E[i],w:0,f:0,ft:0,tf:0,md:0,q:0});return r;}, sec=s=>{const [m,x]=s.split(':').map(Number);return m*60+x;};
  for(const b of T.br) for(const r of b.R) for(const m of r.m){ if(m.w==null||m.w<0||!m.r||m.r==='Bye') continue; const wi=m.w?m.B:m.A,li=m.w?m.A:m.B,W1=g(b,wi),L1=b.E[li]; W1.w++; W1.q+=Math.max(0,9-L1.sd); if(m.r.startsWith('Fall ')){ const t=sec(m.r.slice(5)); W1.f++; W1.ft+=t; if(!fast||t<fast.t) fast={t,x:W1.x,l:L1,b,r:r.nm}; } if(m.r.startsWith('TF')) W1.tf++; if(m.r.startsWith('MD')) W1.md++;
    if(L1.sd<=8&&W1.x.sd-L1.sd>=4) ups.push({x:W1.x,l:L1,b,r:r.nm,m:m.r,d:W1.x.sd-L1.sd}); }
  const l=[...by.values()],ow=T.done?l.filter(r=>r.b.pl&&r.b.E[r.b.pl[0]]===r.x).map(r=>({...r,v:r.f*2+r.tf*1.5+r.md+r.q*.35+(r.x.sd-1)*.5})).sort((a,b)=>b.v-a.v)[0]:null; return {falls:l.filter(r=>r.f).sort((a,b)=>b.f-a.f||a.ft-b.ft).slice(0,6),fast,ups:ups.sort((a,b)=>b.d-a.d).slice(0,8),ow}; }
function owAward(e){ const o=tourStats(e.T).ow; if(!o) return; e.ow=[o.x.n,o.x.p,wts()[o.b.wi]]; if(o.x.p===G.me){ const w=W.get(o.x.id); if(w){ (w.hon=w.hon||[]).unshift({y:G.y,n:e.T.nm,t:'Outstanding Wrestler'}); w.conf=clamp(w.conf+5,0,95); news('tour',`${w.n} is named Outstanding Wrestler at the ${e.T.nm}.`); G.coach.ow=(G.coach.ow||0)+1; (G.coach.hon=G.coach.hon||[]).unshift({y:G.y,n:w.n,t:e.T.nm,wt:wts()[o.b.wi]}); } } }

/* ---------- recommended wrestle-offs ---------- */
const lost5=w=>w.M.slice(0,5).filter(m=>m.res[0]==='L').length;
function woTips(){ if(G.phase!=='season') return []; const L=[],busy=new Set(G.wo.filter(o=>!o.done).flatMap(o=>[o.a,o.b]));
  const dy=wk()<2?14-G.day%7:0; for(let i=0;i<G.nw;i++){ const d=G.dep[i].map(x=>W.get(x)).filter(w=>w&&!w.inj&&!w.inel&&willMake(w,i,dy)),s=d[0]; if(!s||busy.has(s.id)||G.wo.some(o=>!o.done&&o.i===i)) continue;
    const near2=[i-1,i+1].filter(k=>k>=0&&k<G.nw).flatMap(k=>G.dep[k].slice(1,3).map(x=>W.get(x))).filter(w=>w&&!w.inj&&!w.inel&&willMake(w,i,dy)&&w.o>s.o-1); let bst=null;
    for(const c of [...d.slice(1,4),...near2]){ if(busy.has(c.id)||G.wo.some(o=>o.done&&o.i===i&&G.day-o.d<21&&[o.a,o.b].includes(c.id)&&[o.a,o.b].includes(s.id))) continue; const gap=eff(s)-eff(c),l=lost5(s),j=c.J.w+c.J.l,jp=j?c.J.w/j:0; let why='',v=0;
      if(gap<=0){why=`${c.n} rates higher than the starter right now`;v=14-gap;} else if(gap<=3){why=`Only ${gap<1.05?'a point':Math.round(gap)+' points'} apart`;v=11-gap;} else if(l>=4&&gap<=7){why=`${s.n} has lost ${l} of his last 5`;v=9-gap*.4;} else if(j>=6&&jp>=.8&&gap<=7){why=`${c.n} is ${c.J.w}-${c.J.l} on JV and pushing`;v=8-gap*.4;}
      if(c.wt!==i&&why) why+=`. He is stuck behind someone at ${wts()[c.wt]}`; if(v&&(!bst||v>bst.v)) bst={i,s,c,gap,why,v,bo:Math.abs(gap)<2?3:1}; }
    if(bst) L.push(bst); }
  const used=new Set(); return L.sort((a,b)=>b.v-a.v).filter(t=>{if(used.has(t.c.id)||used.has(t.s.id))return false;used.add(t.c.id);used.add(t.s.id);return true;}).slice(0,6); }
const woTipCard=()=>{ const l=woTips(); return card('Recommended wrestle-offs',l.length?l.map(t=>`<div class="tip"><div class="vs2">${portrait(t.s)}<span>vs</span>${portrait(t.c)}</div><div class="tx"><b>${wts()[t.i]}: ${wl(t.s)} vs ${wl(t.c)}</b><p class="mut">${esc(t.why)}. Chance ${esc(t.c.n.split(' ')[0])} takes the spot: ${pct(winP(t.c,t.s))}.</p></div>${btn(t.bo===3?'Best of three':'One match','wotip',[t.i,t.s.id,t.c.id,t.bo].join('|'),'s p')}</div>`).join(''):`<p class="mut">${G.phase==='season'?'No spots are in question right now. Tips show up when a backup closes the gap, gets hot on JV, or a starter slumps.':'Wrestle-offs return next season.'}</p>`,l.length>1?btn('Schedule all','wotips','','s'):''); };

/* ---------- moves an older save onto the new rules ---------- */
function migrate2(){ const C=G.coach; G.film??=4; C.of=C.of||{}; if(!C.dl){ C.dl=[]; C.vs={}; (G.ev||[]).forEach(e=>{ const L=e.k==='dual'&&e.lv==='V'&&e.done&&e.D?[[e.op,...e.D.sc,e.home?'H':'A']]:e.k==='dt'&&e.rs?e.rs.map(r=>[...r,'N']):[]; L.forEach(([op,a,b,h])=>{ const o=G.P[op],v=C.vs[pk2(o)]=C.vs[pk2(o)]||[0,0,0]; v[a>b?0:a<b?1:2]++; C.dl.push({y:G.y,o:o.n,st:G.st,s:me().n,a,b,h,rk:o.rk||0,lg:+(o.lg===me().lg),ds:+district().includes(op),rv:+(op===rival())}); }); });
    let t=0; C.hist.forEach(h=>{ if(h.w>=10&&!h.l) C.tro.unshift({k:'undef',n:`${h.w}-0 season`,y:h.y,s:h.s,st:h.st}); MILE.forEach(m=>{if(t<m&&t+h.w>=m) C.tro.unshift({k:'mile',n:`${m} dual wins`,y:h.y,s:h.s,st:h.st,num:m});}); t+=h.w; });
    if(G.phase==='season'){ const used=new Set(G.lg[me().lg].t); G.ev.filter(e=>e.k==='dual'&&e.d<=G.day).forEach(e=>used.add(e.op)); const nx=()=>{const i=district().find(x=>!used.has(x));if(i!=null)used.add(i);return i;}; const wk1=new Set(G.ev.filter(e=>e.k==='dual'&&!e.lgd&&!e.done&&!e.D&&e.d>G.day).map(e=>e.d)); wk1.forEach(d=>{const i=nx(); if(i!=null) G.ev.filter(e=>e.d===d&&e.k==='dual').forEach(e=>{e.op=i;delete e.oj;delete e.bk;});}); const dt=G.ev.find(e=>e.k==='dt'&&!e.done&&!e.D&&e.d>G.day); if(dt) dt.ops=dt.ops.map(o=>nx()??o); G.ev.filter(e=>e.k==='dual'&&e.d>G.day).forEach(e=>fillIn(e.op)); } } }
