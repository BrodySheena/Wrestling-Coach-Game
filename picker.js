// The game's own drop-downs. No system menus anywhere.
const DD=new Map(); let PK=null; // PK: the open picker
const isMan=c=>/^(wa|wb|dlu|vs|js)(:|$)/.test(c);
// c: what it controls, l: options, v: current value
const sel=(c,l,v,x='',cls='')=>{ const o=l.map(q=>Array.isArray(q)?q:[q,q]).map(q=>[String(q[0]),q[1]]),cur=o.find(q=>q[0]===String(v))||o[0]||['','']; DD.set(c,{o,v:cur[0]});
  return `<button type="button" class="dd ${cls}" data-dd="${esc(c)}" aria-haspopup="listbox" aria-expanded="false" ${x}><span>${esc(cur[1])}</span><svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2.500 4.500L6 8l3.500-3.500" fill="none" stroke="currentColor" stroke-width="1.700" stroke-linecap="round" stroke-linejoin="round"/></svg></button>`; };
function manRow(c,id,t){ const w=W.get(+id); if(!w) return `<span class="none">${esc(t)}</span>`; const wi=c.startsWith('dlu')?+c.split(':')[1]:V.wi,rec=c.startsWith('dlu')&&V.ev&&V.ev.D&&V.ev.D.sg&&V.ev.D.sg[wi]===w.id;
  return `${portrait(w)}<span class="nm"><b>${esc(w.n)}</b><small>${GR[w.g]}, ${wts()[w.wt]} lb. Varsity ${lvRec(w)}, JV ${lvRec(w,'J')}</small></span>${rec?'<span class="tag g1">Recommended</span>':w.fat>60?'<span class="tag y1">Worn down</span>':''}${rt(w.o)}`; }
function openDD(b){ const c=b.dataset.dd,d=DD.get(c); closeDD(); if(!d) return; const man=isMan(c),mx=Math.max(...d.o.map(q=>q[1].length)),wide=innerWidth>560,cols=man?1:d.o.length>24?(wide?3:2):mx<=8&&d.o.length>6?4:1;
  const p=document.createElement('div'); p.className='pk'+(man?' men':cols>1?' grid':''); p.setAttribute('role','listbox'); p.style.setProperty('--n',cols);
  p.innerHTML=d.o.map(([k,t],i)=>`<button type="button" role="option" tabindex="-1" data-i="${i}" aria-selected="${k===d.v}">${man?manRow(c,k,t):esc(t)}</button>`).join(''); document.body.append(p);
  const r=b.getBoundingClientRect(),w=Math.min(innerWidth-16,Math.max(r.width,man?350:d.o.length>24?(wide?500:320):cols>1?272:150)); p.style.width=(cols>1||man?w+'px':'max-content'); p.style.minWidth=Math.min(r.width,innerWidth-16)+'px';
  const below=innerHeight-r.bottom-12,above=r.top-12,h=p.scrollHeight+2,up=below<Math.min(h,220)&&above>below; p.style.maxHeight=Math.min(420,up?above:below)+'px'; const pw=p.offsetWidth; p.style.left=clamp(r.left,8,Math.max(8,innerWidth-pw-8))+'px'; if(up) p.style.bottom=(innerHeight-r.top+4)+'px'; else p.style.top=(r.bottom+4)+'px';
  b.setAttribute('aria-expanded','true'); PK={p,b,c,d,cols,q:'',qt:0}; focusDD(Math.max(0,d.o.findIndex(q=>q[0]===d.v)),1); }
function focusDD(i,mid){ const l=PK.p.children; i=clamp(i,0,l.length-1); l[i].focus({preventScroll:true}); const e=l[i],p=PK.p; if(mid) p.scrollTop=e.offsetTop-p.clientHeight/2+e.offsetHeight/2; else if(e.offsetTop<p.scrollTop) p.scrollTop=e.offsetTop-6; else if(e.offsetTop+e.offsetHeight>p.scrollTop+p.clientHeight) p.scrollTop=e.offsetTop+e.offsetHeight-p.clientHeight+6; }
function closeDD(back){ if(!PK) return; const {p,b}=PK; PK=null; p.remove(); b.setAttribute('aria-expanded','false'); if(back&&b.isConnected) b.focus({preventScroll:true}); }
function pickDD(i){ const {c,d,b}=PK,[k,t]=d.o[i],same=k===d.v; closeDD(1); if(same) return; d.v=k; b.querySelector('span').textContent=t; onPick(c,k); const n=document.querySelector(`[data-dd="${CSS.escape(c)}"]`); if(n) n.focus({preventScroll:true}); }
document.addEventListener('click',e=>{ const o=e.target.closest('.pk [data-i]'); if(o){ e.stopPropagation(); pickDD(+o.dataset.i); return; } const b=e.target.closest('[data-dd]'); if(b){ e.preventDefault(); e.stopPropagation(); if(PK&&PK.b===b) closeDD(1); else openDD(b); return; } if(PK&&!e.target.closest('.pk')){ closeDD(); } },true);
document.addEventListener('keydown',e=>{ if(!PK){ const b=e.target.closest&&e.target.closest('[data-dd]'); if(b&&(e.key==='ArrowDown'||e.key==='ArrowUp')){ e.preventDefault(); openDD(b); } return; }
  const i=+(document.activeElement.dataset.i??0),n=PK.cols,k=e.key,go={ArrowDown:i+n,ArrowUp:i-n,ArrowRight:i+1,ArrowLeft:i-1,Home:0,End:1e4}[k]; e.stopPropagation();
  if(k==='Escape'){ e.preventDefault(); closeDD(1); } else if(k==='Tab') closeDD(1); else if(go!=null){ e.preventDefault(); focusDD(go); }
  else if(k.length===1&&k!==' '){ PK.q=Date.now()-PK.qt>900?k:PK.q+k; PK.qt=Date.now(); const f=PK.d.o.findIndex(q=>q[1].toLowerCase().startsWith(PK.q.toLowerCase())); if(f>=0) focusDD(f); } },true);
addEventListener('scroll',e=>{ if(PK&&!(e.target.closest&&e.target.closest('.pk'))) closeDD(); },true); addEventListener('resize',()=>closeDD());
