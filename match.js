// Folkstyle match engine. Every bout in the game, yours or not, goes through this file.
const R=Math.random, ri=(a,b)=>a+Math.floor(R()*(b-a+1)), pick=a=>a[Math.floor(R()*a.length)], clamp=(x,a,b)=>x<a?a:x>b?b:x;
const gauss=(m=0,s=1)=>m+s*Math.sqrt(-2*Math.log(1-R()))*Math.cos(6.2832*R());
const sig=x=>1/(1+Math.exp(-x));
const mmss=s=>Math.floor(Math.max(0,s)/60)+':'+String(Math.floor(Math.max(0,s)%60)).padStart(2,'0');

// A fighter for one bout: attributes plus how he feels today.
// d: {a:attributes, n:name, fat:0-100, conf:0-100, cut:0-1 weight-cut penalty, tac:-1|0|1, form:extra}
function fighter(d){
  const f=gauss(0,4.6)+((d.conf??55)-55)*.06-(d.fat||0)*.07-(d.cut||0)*7+(d.form||0);
  return {n:d.n||'',a:d.a,f,en:1,tac:d.tac||0,st:0,s:{td:0,sh:0,esc:0,rev:0,nf:0,pen:0,ride:0}};
}

class Match{
  constructor(A,B,o={}){
    this.F=[A,B]; this.o=o; this.ru=o.rules; this.log=o.quiet?null:[]; this.sc=[0,0];
    this.len=o.len||120; this.per=1; this.clk=this.len; this.pos=-1; this.done=false; this.phase='reg'; this.toss=R()<.5?0:1; this.mom=0; this.flow=[[0,0,0]]; this.el=0; this.need=null;
    this.say('start',-1,'Wrestlers shake hands. Period 1 starts in neutral.');
  }
  v(i,k){const f=this.F[i]; return f.a[k]+f.f-(1-f.en)*26;}
  say(k,by,txt){ if(this.log) this.log.push({p:this.per,ph:this.phase,t:mmss(this.clk),k,by,txt,s:[...this.sc],pos:this.pos}); }
  add(i,p){ this.sc[i]+=p; this.mom=clamp(this.mom+(i?-1:1)*p*.4,-2,2); if(this.log) this.flow.push([this.el,this.sc[0],this.sc[1]]); }
  end(w,type,txt){ this.done=true; const el=this.el; this.res={w,type,sc:[...this.sc],t:mmss(el)}; if(this.log) this.say('end',w,txt); }
  tech(){ const d=this.sc[0]-this.sc[1]; if(Math.abs(d)>=this.ru.tech){const w=d>0?0:1; this.end(w,'TF',`${this.F[w].n} wins by technical fall, ${Math.max(...this.sc)}-${Math.min(...this.sc)}.`); return true;} return false; }
  // which position a wrestler wants: 'bottom','top','neutral'
  want(i){ const a=this.F[i].a,b=this.F[1-i].a,down=this.sc[1-i]-this.sc[i];
    if((a.top+a.pin)/2-(b.bot+b.esc)/2>12) return 'top';
    if(b.top-(a.esc+a.bot)/2>10&&a.td>=b.def-6) return 'neutral';
    if(down>=4&&a.pin>70) return 'top';
    return 'bottom'; }
  choose(i,c){ this.pos=c==='neutral'?-1:c==='top'?i:1-i; const w={bottom:'takes bottom',top:'takes top',neutral:'chooses neutral'}[c]; this.say('choice',i,`${this.F[i].n} ${w}.`); this.need=null; }
  ask(i){ if(this.o.ask===i){this.need=i;} else this.choose(i,this.want(i)); }
  nextPeriod(){
    const lead=this.sc[0]-this.sc[1];
    this.F.forEach(f=>f.en=Math.min(1,f.en+.05+f.a.con*.0004));
    if(this.phase==='reg'){
      if(this.per<3){ this.per++; this.clk=this.len; this.say('period',-1,`Period ${this.per}.`); this.ask(this.per===2?this.toss:1-this.toss); return; }
      if(lead){ this.dec(); return; }
      this.phase='sv'; this.per=4; this.clk=60; this.pos=-1; this.say('period',-1,'Tied after three. Sudden victory, one minute, first score wins.'); return;
    }
    if(this.phase==='sv'){ this.phase='tb1'; this.per=5; this.clk=30; this.tb=[...this.sc]; this.say('period',-1,'No score. First 30-second tiebreaker.'); this.choose(this.toss,'bottom'); return; }
    if(this.phase==='tb1'){ this.phase='tb2'; this.per=6; this.clk=30; this.say('period',-1,'Second 30-second tiebreaker.'); this.choose(1-this.toss,'bottom'); return; }
    if(this.phase==='tb2'){ if(lead){this.dec();return;} this.phase='utb'; this.per=7; this.clk=30; this.say('period',-1,'Still tied. Ultimate tiebreaker: 30 seconds, and a rideout wins it.'); const i=R()<.5?0:1; this.choose(i,this.want(i)==='top'?'top':'bottom'); return; }
    if(this.phase==='utb'){ const w=this.pos; this.sc[w]++; this.end(w,'UTB',`${this.F[w].n} rides out the ultimate tiebreaker and wins.`); }
  }
  dec(){ const d=this.sc[0]-this.sc[1],w=d>0?0:1,m=Math.abs(d),s=`${Math.max(...this.sc)}-${Math.min(...this.sc)}`;
    const ot=this.phase!=='reg';
    this.end(w,ot?(this.phase==='sv'?'SV':'TB'):m>=8?'MD':'Dec',`${this.F[w].n} wins ${ot?(this.phase==='sv'?'in sudden victory':'in the tiebreaker'):m>=8?'by major decision':'by decision'}, ${s}.`); }
  sudden(i){ if(this.phase==='sv'||this.phase==='utb'){ if(this.phase==='sv') this.dec(); else this.end(i,'UTB',`${this.F[i].n} scores and wins in the ultimate tiebreaker.`); return true;} return false; }
  drain(dt){ for(const f of this.F){ f.en=Math.max(.25,f.en-dt*.00125*(1.5-f.a.con/100)*(1+f.tac*.18)); } }
  step(){
    if(this.done||this.need!=null) return;
    const dt=Math.min(this.clk,5+R()*9); this.clk-=dt; this.el+=dt; this.drain(dt);
    if(this.clk<=.5){ this.clk=0; if(R()<.35) this.say('info',-1,'Time runs out in the period.'); this.nextPeriod(); return; }
    // rare events
    const r=R();
    if(r<.0045){ const i=R()<.5?0:1; this.F[i].s.pen++; this.add(1-i,1); this.say('pen',1-i,`${pick(['Locked hands','Illegal hold','Grabbing the headgear'])} on ${this.F[i].n}. One point for ${this.F[1-i].n}.`); if(!this.tech()) this.sudden(1-i); return; }
    if(r<.0046){ const i=R()<.5?0:1; this.end(1-i,'Inj',`${this.F[i].n} can't continue. ${this.F[1-i].n} wins by injury default.`); this.res.hurt=i; return; }
    if(this.pos<0) this.neutral(); else this.mat(dt);
  }
  neutral(){
    const g=[0,1].map(i=>{const lead=this.sc[i]-this.sc[1-i]; return Math.exp((this.v(i,'td')+this.v(i,'spd')*.4)/20)*(1+this.F[i].tac*.35)*(lead<0&&this.per>=3?1.35:lead>2&&this.per>=3?.7:1);});
    const i=R()<g[0]/(g[0]+g[1])?0:1, j=1-i, A=this.F[i], B=this.F[j];
    if(R()>.44+A.tac*.08){
      if(R()<.045+(1-A.en)*.05-A.tac*.02&&this.phase==='reg'){ this.stall(R()<.5?i:j); return; }
      if(this.log&&R()<.4) this.say('info',i,pick([`${A.n} works for an underhook.`,`Both wrestlers hand fighting in the center.`,`${A.n} snaps the head and circles.`,`${B.n} gives ground, back to the center.`,`${A.n} fakes and resets.`]));
      return;
    }
    A.s.sh++;
    const x=[['sl','a single leg'],['dl','a double leg'],['td',pick(['a high crotch','an ankle pick','a duck under','a snap down','a fireman\'s carry'])]];
    const w=x.map(q=>Math.exp(this.v(i,q[0])/9)); let u=R()*(w[0]+w[1]+w[2]),k=0; while((u-=w[k])>0&&k<2)k++;
    const [key,nm]=x[k], cool=pick(['attacks','shoots','goes after','sets up']);
    const off=this.v(i,key)*.38+this.v(i,'td')*.22+this.v(i,'fin')*.22+this.v(i,'spd')*.1+this.v(i,'tec')*.08, df=this.v(j,'def')*.6+this.v(j,'str')*.14+this.v(j,'spd')*.12+this.v(j,'iq')*.14;
    const p=sig((off-df)/9-.95+(i?-1:1)*this.mom*.08);
    if(R()<p){ A.s.td++; this.pos=i; this.add(i,this.ru.td); this.say('td',i,`${A.n} ${cool} ${nm} and finishes the takedown.`); if(this.tech()||this.sudden(i)) return; if(R()<.07+Math.max(0,this.v(i,'pin')-this.v(j,'bot'))*.005) this.turn(i,'straight to the back'); return; }
    const c=sig((this.v(j,'td')*.5+this.v(j,'iq')*.5-this.v(i,'def'))/11-2.3);
    if(R()<c){ B.s.td++; this.pos=j; this.add(j,this.ru.td); this.say('td',j,`${A.n} ${cool} ${nm}, ${B.n} ${pick(['sprawls and spins behind','hits the go-behind','catches the re-attack'])} for the takedown.`); if(!this.tech()) this.sudden(j); return; }
    if(this.log) this.say('shot',i,`${A.n} ${cool} ${nm}. ${pick([`${B.n} sprawls it off.`,`${B.n} fights the hands and gets free.`,'They end up out of bounds.',`${B.n} squares up. No score.`])}`);
  }
  mat(dt){
    const t=this.pos,b=1-t,T=this.F[t],B=this.F[b]; T.s.ride+=dt;
    const lead=this.sc[t]-this.sc[b];
    // release to chase the technical fall
    if(this.phase==='reg'&&lead>=7&&this.v(t,'td')>this.v(b,'def')+8&&this.v(t,'td')>this.v(t,'pin')&&R()<.3){ this.pos=-1; B.s.esc++; this.add(b,1); this.say('esc',b,`${T.n} cuts ${B.n} loose to go hunt another takedown.`); return; }
    const e=sig((this.v(b,'esc')*.5+this.v(b,'bot')*.3+this.v(b,'spd')*.2-this.v(t,'top')*.6-this.v(t,'con')*.2-this.v(t,'str')*.2)/10-1.3+B.tac*.1);
    const rv=sig((this.v(b,'rev')*.6+this.v(b,'iq')*.4-this.v(t,'top')*.6-this.v(t,'iq')*.4)/11-3.5);
    const tn=sig((this.v(t,'pin')*.4+this.v(t,'top')*.4+this.v(t,'str')*.2-this.v(b,'bot')*.5-this.v(b,'str')*.25-this.v(b,'def')*.25)/12-3.0+T.tac*.12);
    const r=R();
    if(r<e){ B.s.esc++; this.pos=-1; this.add(b,this.ru.esc); this.say('esc',b,`${B.n} ${pick(['stands up and breaks free','hits the switch step and gets away','cuts the corner on a stand-up','clears the hands and faces up'])}. Escape.`); if(this.phase==='utb') this.sudden(b); return; }
    if(r<e+rv){ B.s.rev++; this.pos=b; this.add(b,this.ru.rev); this.say('rev',b,`${B.n} ${pick(['hits a switch','rolls through','catches the peterson'])} for the reversal.`); if(!this.tech()&&this.phase==='utb') this.sudden(b); return; }
    if(r<e+rv+tn){ this.turn(t,pick(['with a half nelson','with a tight waist tilt','with a cradle','with a crossface turk','with an arm bar'])); return; }
    if(R()<.035&&this.phase==='reg'){ this.stall(R()<.6?t:b); return; }
    if(this.log&&R()<.34) this.say('info',t,pick([`${T.n} breaks him down flat.`,`${T.n} rides the ankle.`,`${B.n} builds his base.`,`${T.n} hunts for a half.`,`${B.n} works to his feet, returned to the mat.`,'Out of bounds. Restart in the referee\'s position.']));
  }
  turn(i,how){
    const j=1-i,A=this.F[i],B=this.F[j];
    const p=sig((this.v(i,'pin')*.7+this.v(i,'str')*.3-this.v(j,'bot')*.45-this.v(j,'men')*.25-this.v(j,'str')*.3)/13-1.35);
    const hold=Math.min(this.clk,3+R()*7); this.clk-=hold; this.el+=hold;
    if(R()<p){ this.say('nf',i,`${A.n} turns ${B.n} ${how}. The official is down looking for it.`); this.end(i,'Fall',`Fall! ${A.n} pins ${B.n} at ${mmss(this.el)}.`); return; }
    const n=R(), c=n<.3?0:n<.6?1:2, pts=this.ru.nf[c]; A.s.nf+=pts; this.add(i,pts); this.say('nf',i,`${A.n} turns ${B.n} ${how}. ${pts} near-fall points.`);
    if(!this.tech()) this.sudden(i);
  }
  stall(i){ const f=this.F[i]; f.st++; if(f.st===1){this.say('stall',i,`Stalling warning on ${f.n}.`);return;} const p=f.st>=4?2:1; f.s.pen++; this.add(1-i,p); this.say('stall',1-i,`Stalling on ${f.n}. ${p===1?'One point':'Two points'} for ${this.F[1-i].n}.`); this.tech(); }
  run(){ let n=0; while(!this.done&&n++<400){ if(this.need!=null) this.choose(this.need,this.want(this.need)); this.step(); } if(!this.done) this.end(this.sc[1]>this.sc[0]?1:0,'Dec',''); return this.res; }
}
const TYPE={Dec:'Dec',MD:'MD',TF:'TF',Fall:'Fall',Inj:'Inj',FF:'Forfeit',SV:'SV',TB:'TB',UTB:'UTB',Bye:'Bye'};
const teamPts=t=>({MD:4,TF:5,Fall:6,Inj:6,FF:6}[t]||3);
const resTxt=(r,i)=>{ const s=[...r.sc]; const a=Math.max(...s),b=Math.min(...s); return r.type==='Fall'?`Fall ${r.t}`:r.type==='FF'?'Forfeit':r.type==='Inj'?'Injury':r.type==='Bye'?'Bye':`${r.type} ${a}-${b}`; };
