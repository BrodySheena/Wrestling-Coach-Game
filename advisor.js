// Matchup advisor: labels every dual and picks spots to give backups mat time.
const eff=w=>w.a&&w.sc===G.me?w.o+(w.conf-55)*.06-w.fat*.07-cutPenalty(w)*7-(G.diff===2?1.2:G.diff===0?-1.6:0):w.o+edge('d');
const winP=(a,b)=>sig((eff(a)-eff(b))*.225); // wrestlers on the same team compare evenly
// expected dual score and chance to win, tuned to the match engine
function project(v,o){ let f=0,g=0,s2=0; const p=v.map((x,i)=>{ const a=dW(x),b=dW(o[i]); if(!a&&!b) return null; if(!b){f+=6;return 1;} if(!a){g+=6;return 0;} const d=eff(a)-eff(b),q=winP(a,b),W1=clamp(4.36+d*.075,3.9,6),L1=clamp(4.36-d*.075,3.9,6); f+=q*W1; g+=(1-q)*L1; s2+=q*W1*W1+(1-q)*L1*L1-(q*W1-(1-q)*L1)**2; return q; });
  const z=(f-g)/Math.sqrt(s2+1); return {f:Math.round(f),g:Math.round(g),win:1/(1+Math.exp(-1.7*z)),p}; }
const LAB=[['Easy matchup','g1'],['Favored','g1'],['Even matchup','y1'],['Tough matchup','r1'],['Big underdog','r1']];
const level=j=>j.win>=.95&&j.f-j.g>=18?0:j.win>=.7?1:j.win>=.35?2:j.win>=.08?3:4;
const label=j=>{const [t,c]=LAB[level(j)];return `<span class="tag ${c}">${t}</span>`;};
const pct=x=>x>.99?'over 99%':x<.01?'under 1%':Math.round(x*100)+'%';
const ids=l=>l.map(w=>w?w.id:0);
const mats=(w,lv)=>lv==='V'?w.S.w+w.S.l:w.J.w+w.J.l+w.S.w+w.S.l;
// v: lineup ids, o: opponents, lv: 'V' or 'J'. Swaps in backups while the dual stays safe.
function backupPlan(lv,v,o,days=0){ const base=project(v,o),out={base,l:[],v:[...v]}; if(level(base)) return out; const c=[],VL=myLineup('V',days);
  v.forEach((x,i)=>{ const s=dW(x),b=dW(o[i]); if(!s||!b) return; const first=VL[i],l=G.dep[i].map(q=>W.get(q)).filter(w=>w&&w!==s&&willMake(w,i,days)&&!v.includes(w.id)&&(lv==='V'||w!==first)&&w.fat<60&&eff(w)>eff(b)-14);
    if(!l.length) return; const w=l.sort((m,n)=>(mats(m,lv)*2-m.o*.12)-(mats(n,lv)*2-n.o*.12))[0]; if(lv==='V'&&G.dep[i].indexOf(w.id)<G.dep[i].indexOf(s.id)) return; c.push({i,out:s,in:w,v:12-Math.min(12,mats(w,lv))+s.fat/8-Math.max(0,(winP(s,b)-winP(w,b)))*9}); });
  for(const k of c.sort((a,b)=>b.v-a.v)){ const t=[...out.v]; t[k.i]=k.in.id; const j=project(t,o); if(j.win>=.93&&j.f-j.g>=10){ out.v=t; out.l.push(k); } }
  out.l.sort((a,b)=>a.i-b.i); out.now=project(out.v,o); return out; }
const foes=e=>e.lv==='J'?(e.oj=e.oj||jvOf(e.op)):lineup(e.op);
const advise=e=>backupPlan(e.lv,ids(myLineup(e.lv,e.d-G.day)),foes(e),e.d-G.day);
const soon=()=>['J','V'].map(l=>G.ev.find(e=>!e.done&&e.k==='dual'&&e.lv===l&&!e.D)).filter(Boolean).sort((a,b)=>a.d-b.d);
const names=l=>l.map(k=>`${wl(k.in)} <span class="mut">at ${wts()[k.i]}</span>`).join(', ');
function adviceCard(){ const l=soon(); return card('Lineup advice',(l.length?l.map(e=>{ const a=advise(e),n=a.l.length; return `<div class="adv"><div class="row"><b>${esc(evName(e))}</b>${label(a.base)}</div><p class="mut">Projected ${a.base.f}-${a.base.g}, ${pct(a.base.win)} to win with your ${e.lv==='J'?'usual JV lineup':'starters'}.</p>${n?`<p style="margin:5px 0 8px"><b>Good night to play ${n} backup${n>1?'s':''}:</b> ${names(a.l)}. Still ${pct(a.now.win)} to win.</p>${btn(e.bk?'Backups are starting. Undo':'Start these backups','bk',e.id,e.bk?'s':'s p')}`:level(a.base)?'<p style="margin-top:4px">Keep your best lineup in for this one.</p>':'<p style="margin-top:4px">An easy one, but no healthy backup fits a safe spot.</p>'}</div>`; }).join(''):'<p class="mut">No regular duals left this season.</p>')+((n=>n?`<div class="adv"><b>${n} wrestle-off${n>1?'s':''} recommended</b><div style="margin-top:6px">${btn('See matchups','tab','Wrestle-Offs','s')}</div></div>`:'')(woTips().length))); }
const schedTag=e=>e.done||G.phase!=='season'?'':e.k==='dual'?(e.lv==='V'||e.d-G.day<8?(()=>{const a=advise(e);return label(a.base)+(a.l.length?` <span class="tag">${e.bk?'Backups starting':`Play ${a.l.length} backup${a.l.length>1?'s':''}`}</span>`:'');})():'<span class="mut">Set that week</span>'):e.k==='dt'?label(e.ops.map(i=>project(ids(myLineup('V',e.d-G.day)),lineup(i))).sort((a,b)=>a.win-b.win)[0])+' <span class="mut sm">hardest opponent</span>':'';
// panel on the dual screen before the first bout
function dualAdvice(e,D){ const st=ids(myLineup(D.lv)),a=backupPlan(D.lv,st,D.o),now=project(D.v,D.o),n=a.l.length,on=n&&a.v.every((x,i)=>x===D.v[i]); D.sg={}; if(!on) a.l.forEach(k=>{ if(D.v[k.i]===k.out.id) D.sg[k.i]=k.in.id; }); D.pj=now.p;
  return `<section class="card" style="margin-bottom:14px"><div class="in"><div class="row"><h2>${e.k==='sd'?'State duals':'Matchup'}</h2>${label(now)}<span class="mut">Projected ${now.f}-${now.g}, ${pct(now.win)} to win with this lineup</span></div>${n&&e.k!=='sd'?`<p style="margin:8px 0">${on?`<b>${n} backup${n>1?'s are':' is'} in the lineup:</b> ${names(a.l)}. Your starters get the night off.`:`<b>Recommended: give ${n} backup${n>1?'s':''} mat time.</b> ${names(a.l)}. You would still be ${pct(a.now.win)} to win.`}</p><div class="row">${on?'':btn('Start these backups','dbk','','s p')}${on||D.v.some((x,i)=>x!==st[i])?btn('Put starters back','dst','','s'):''}</div>`:`<p style="margin-top:6px">${e.k==='sd'?'This is the postseason. Go with your best.':level(a.base)?'Close enough that your best lineup should go.':'You are well ahead here, but no healthy backup fits a safe spot.'}</p>`}</div></section>`; }
function matTime(D){ // called when a dual ends
  let n=0; D.v.forEach((x,i)=>{ const w=W.get(x),k=w?G.dep[i].indexOf(x):0,b=D.b.find(q=>q.i===i); if(!w||k<=(D.lv==='V'?0:1)||!b||b.r==='Forfeit') return; n++; w.mor=clamp(w.mor+4,5,99); w.bt=(w.bt||0)+1; const h=clamp((w.p-w.o)/13,.05,1.2); for(const a of AK) w.a[a]=Math.min(99,w.a[a]+.09*h); w.o=+ovr(w.a).toFixed(2); if(D.lv==='V'){ const s=W.get(G.dep[i][0]); if(s&&!D.v.includes(s.id)) s.fat=Math.max(0,s.fat-7); } });
  if(n){ G.par=clamp(G.par+n*.25,5,99); news('jv',`${n} backup${n>1?'s':''} got mat time ${D.lv==='J'?'with the JV ':''}against ${G.P[D.op].n}.`); } }
