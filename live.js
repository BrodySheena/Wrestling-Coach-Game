// Watching a bout: scoreboard, clock, mat view, commentary, stats and corner decisions.
let LV=null;
// a,b wrestlers; done(res) is called with the finished result
function watch(a,b,title,done,o={}){
  const mi=a.sc===G.me&&a.a?0:b.sc===G.me&&b.a?1:-1, both=a.sc===G.me&&b.sc===G.me;
  const m=new Match(o.F?o.F[0]:mkFighter(a,0,b),o.F?o.F[1]:mkFighter(b,0,a),{len:o.len,rules:G.ru,ask:both?null:mi});
  LV={m,a,b,title,done,mi:both?-1:mi,sh:0,sp:G.set.spd,t:null,pos:-1,tw:0};
  $('#live').hidden=false; document.body.style.overflow='hidden'; drawLive(); tickLive();
}
const SPD={1:1500,2:750,3:260};
function tickLive(){ clearTimeout(LV.t); if(LV.sh<LV.m.log.length){ LV.sh++; upLive(); } else if(LV.m.need!=null){ askLive(); return; } else if(LV.m.done){ upLive(); return; } else { LV.m.step(); if(LV.sh<LV.m.log.length) LV.sh++; upLive(); }
  if(!(LV.m.done&&LV.sh>=LV.m.log.length)) LV.t=setTimeout(tickLive,SPD[LV.sp]); else upLive(); }
function skipLive(){ clearTimeout(LV.t); LV.m.run(); LV.sh=LV.m.log.length; upLive(); }
function closeLive(){ clearTimeout(LV.t); const {m,done}=LV; m.res.S=[m.F[0].s,m.F[1].s]; $('#live').hidden=true; document.body.style.overflow=''; LV=null; done(m.res); }
function askLive(){ $('#ask').innerHTML=`<b>${esc(LV.m.F[LV.m.need].n)} has the choice.</b> ${['bottom','top','neutral'].map(c=>`<button class="btn p" data-a="lvPick" data-v="${c}">${c[0].toUpperCase()+c.slice(1)}</button>`).join('')} <span class="mut">Suggested: ${LV.m.want(LV.m.need)}</span>`; }
const TAC=[['-1','Protect'],['0','Balanced'],['1','Attack']];
function drawLive(){ const {a,b,title,mi}=LV, side=(w,c)=>`<div class="w ${c}"><div><b>${esc(w.n)}</b><small>${esc(w.clb||PG(w.sc).n)}, ${GR[w.g]}, ${w.jv?'JV':rec(w)}${w.rk?`, No. ${w.rk} in ${G.st}`:''}</small></div><div class="pts" id="p${c}">0</div></div>`;
  $('#live').innerHTML=`<div class="sb">${side(a,'g0')}<div class="ck"><span id="lper">Period 1</span><b id="lclk">2:00</b><span class="sm">${esc(title)}</span></div>${side(b,'r0')}</div>
  <div class="lv"><div class="pan mat">${matSvg()}</div><div class="pan"><h3>Commentary</h3><div class="feed" id="feed" aria-live="polite"></div></div>
  <div class="pan"><h3>Match timeline</h3><div id="flow"></div></div><div class="pan"><h3>Match statistics</h3><div class="cmp" id="lst"></div></div></div>
  <div class="ctl"><span class="mut">Speed</span>${[1,2,3].map(s=>`<button class="btn s ${LV.sp===s?'on':''}" data-a="lvSpd" data-v="${s}">${['Slow','Normal','Fast'][s-1]}</button>`).join('')}
  ${mi>=0?`<span class="mut" style="margin-left:12px">Corner call</span>${TAC.map(t=>`<button class="btn s ${t[0]==='0'?'on':''}" data-a="lvTac" data-v="${t[0]}">${t[1]}</button>`).join('')}`:''}<span id="ask" class="row" style="margin-left:12px"></span><span style="flex:1"></span><button class="btn" id="lend" data-a="lvSkip">Skip to result</button></div>`; upLive(); }
function upLive(){ const {m}=LV,l=m.log[Math.max(0,LV.sh-1)],end=m.done&&LV.sh>=m.log.length; if(!l) return;
  $('#pg0').textContent=l.s[0]; $('#pr0').textContent=l.s[1]; $('#lclk').textContent=l.k==='end'?(m.res.type==='Fall'?'Fall':'Final'):l.t;
  $('#lper').textContent=l.ph==='reg'?`Period ${l.p}`:l.ph==='sv'?'Sudden victory':l.ph==='utb'?'Ultimate tiebreaker':'Tiebreaker';
  const f=$('#feed'); if(f.childElementCount>LV.sh) f.innerHTML=''; for(let i=f.childElementCount;i<LV.sh;i++){ const x=m.log[i],p=document.createElement('p'),sc=['td','rev','nf','esc','pen','end'].includes(x.k); p.className=x.k==='period'||x.k==='start'?'per':sc?`k k${x.by}`:''; p.innerHTML=`<time>${x.t}</time><span></span><span class="num">${sc?x.s.join('-'):''}</span>`; p.children[1].textContent=x.txt; f.append(p); } f.scrollTop=f.scrollHeight;
  const s=m.F.map(x=>x.s); $('#lst').innerHTML=[['Shots',x=>x.sh],['Takedowns',x=>x.td],['Escapes',x=>x.esc],['Reversals',x=>x.rev],['Near-fall points',x=>x.nf],['Time on top',x=>mmss(x.ride)],['Energy',(x,i)=>Math.round(m.F[i].en*100)+'%']].map(([n,g])=>`<div><b>${g(s[0],0)}</b><span>${n}</span><b>${g(s[1],1)}</b></div>`).join('')+'<p class="sm mut">Riding time is tracked here but earns no point in high school folkstyle.</p>';
  $('#flow').innerHTML=flowSvg(m,end); if(m.need==null) $('#ask').innerHTML=''; poseMat(l);
  if(end){ $('#ask').innerHTML=`<b>${esc(m.log[m.log.length-1].txt)}</b>`; const b=$('#lend'); b.textContent='Continue'; b.dataset.a='lvDone'; b.classList.add('p'); } }
function flowSvg(m,end){ const f=m.flow,T=Math.max(m.len*3,m.el),mx=Math.max(8,...f.map(x=>Math.max(x[1],x[2]))),X=t=>34+t/T*548,Y=v=>116-v/mx*96,ln=(i)=>{let d=`M${X(0)} ${Y(0)}`,p=0;for(const x of f.slice(1)){d+=`H${X(x[0]).toFixed(1)}V${Y(x[i]).toFixed(1)}`;}return d+`H${X(m.el).toFixed(1)}`;};
  return `<svg viewBox="0 0 600 140" role="img" aria-label="Score over time">${[0,1,2,3].map(q=>q*m.len).map((t,i)=>`<path d="M${X(t)} 16V116" stroke="#34414f"/>${i<3?`<text x="${X(t)+5}" y="132" fill="#c1cbd6" font-size="12">Period ${i+1}</text>`:''}`).join('')}<path d="M34 116H582" stroke="#475565"/><text x="26" y="${Y(mx)+4}" fill="#c1cbd6" font-size="12" text-anchor="end">${mx}</text><text x="26" y="120" fill="#c1cbd6" font-size="12" text-anchor="end">0</text><path d="${ln(1)}" fill="none" stroke="#3fc47c" stroke-width="3"/><path d="${ln(2)}" fill="none" stroke="#ff7b72" stroke-width="3"/></svg>`; }
/* top-down mat. Each wrestler has three poses: standing, on the mat, on his back */
function body(c,d){ const skin=SKIN[Math.abs(d)%SKIN.length], S=`stroke="${skin}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" fill="none"`, B='stroke="#1a1d22" stroke-width="10" stroke-linecap="round"';
  return `<g class="st"><path d="M-14 -13L-24 -15M-14 13L-22 17" ${B}/><path d="M-4 -11L-14 -13M-4 11L-14 13" ${S}/><path d="M4 -17L20 -20L31 -11M4 17L20 20L31 11" ${S}/><ellipse rx="13" ry="20" fill="${c}"/><path d="M-9 -9L9 -14M-9 9L9 14" stroke="#ffffff55" stroke-width="2.5"/><circle cx="13" r="9.5" fill="${skin}"/><path d="M6 -7A9.5 9.5 0 0 0 6 7L15 8.5A10 10 0 0 0 15 -8.5Z" fill="#2a2320"/></g>
  <g class="gr"><path d="M-22 -11L-42 -14M-22 11L-42 14" ${S}/><path d="M-42 -14L-50 -14M-42 14L-50 14" ${B}/><path d="M18 -14L31 -23M18 14L31 23" ${S}/><rect x="-28" y="-15" width="50" height="30" rx="13" fill="${c}"/><path d="M12 -13L-24 -8M12 13L-24 8" stroke="#ffffff55" stroke-width="2.5"/><circle cx="31" r="9.5" fill="${skin}"/><path d="M25 -7A9.5 9.5 0 0 0 25 7L33 8.5A10 10 0 0 0 33 -8.5Z" fill="#2a2320"/></g>
  <g class="bk"><path d="M-24 -9L-46 -19L-60 -12M-24 9L-48 14L-62 22" ${S}/><path d="M16 -13L20 -34L6 -44M16 13L24 33L38 40" ${S}/><rect x="-28" y="-15" width="48" height="30" rx="12" fill="${c}"/><path d="M14 -9L-4 -4M14 9L-4 4" stroke="#ffffff66" stroke-width="3"/><circle cx="31" r="9.5" fill="${skin}"/><path d="M36 -8A9.5 9.5 0 0 1 36 8Z" fill="#2a2320"/></g>`; }
function matSvg(){ const c1=COLORS[G.coach.col][1],c2=COLORS[G.coach.col][2]; return `<svg viewBox="0 0 600 340" role="img" aria-label="Mat view"><rect width="600" height="340" fill="${c1}"/><rect width="600" height="340" fill="#0003"/><circle cx="300" cy="170" r="158" fill="${c1}" stroke="${c2}" stroke-width="5"/><circle cx="300" cy="170" r="54" fill="none" stroke="${c2}" stroke-width="3"/><path d="M288 158V182M312 158V182M288 170H312" stroke="${c2}" stroke-width="3"/>
  <g class="mv" id="f0">${body('#1d8a4e',LV.a.x||1)}</g><g class="mv" id="f1">${body('#c62f2f',LV.b.x||2)}</g></svg>`; }
function poseMat(l){ const g=[$('#f0'),$('#f1')],set=(i,x,y,r,p)=>{g[i].style.transform=`translate(${x}px,${y}px) rotate(${r}deg)`;[...g[i].children].forEach(c=>c.style.display=c.classList.contains(p)?'':'none');};
  const k=l.k, j=()=>gauss(0,13), cx=clamp(300+gauss(0,34),215,385), cy=clamp(170+gauss(0,20),120,220);
  if(k==='start'||k==='period'){ set(0,268,170,0,'st'); set(1,332,170,180,'st'); return; }
  if(k==='end'){ if(LV.m.res.type==='Fall'){ const w=LV.m.res.w; g[w].parentNode.append(g[w]); set(1-w,300,170,LV.tw,'bk'); set(w,304,172,LV.tw+82,'gr'); return; } set(0,262,170,0,'st'); set(1,338,170,180,'st'); return; }
  if(k==='choice'){ if(l.pos<0){ set(0,268,170,0,'st'); set(1,332,170,180,'st'); } else { const t=l.pos; g[t].parentNode.append(g[t]); set(1-t,304,170,0,'gr'); set(t,280,186,-24,'gr'); } return; }
  if(k==='nf'){ const w=l.by; LV.tw=gauss(0,40); g[w].parentNode.append(g[w]); set(1-w,cx,cy,LV.tw,'bk'); set(w,cx+4,cy+2,LV.tw+78,'gr'); return; }
  if(l.pos<0){ const a=k==='shot'?gauss(0,.5):R()*6.28, d=k==='shot'?25:k==='esc'?48:33, x=Math.cos(a)*d,y=Math.sin(a)*d,r=a*57.3; set(0,cx-x,cy-y,r,k==='shot'&&l.by===0?'gr':'st'); set(1,cx+x,cy+y,r+180,k==='shot'&&l.by===1?'gr':'st'); return; }
  const t=l.pos,r=R()*360,q=r/57.3; g[t].parentNode.append(g[t]); set(1-t,cx,cy,r,'gr'); set(t,cx-Math.cos(q)*24-Math.sin(q)*9,cy-Math.sin(q)*24+Math.cos(q)*9,r-16,'gr'); }
