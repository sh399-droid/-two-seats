/* Two Seats: touch games. Both of you play with your fingers on the same screen at the same time.
   One small engine (invite, countdown, positions, scores, replay) and eight games on top of it.
   Everything is drawn on one canvas in a 360 x 560 field, so both phones see the same thing whatever their size.
   "host" is one of the two phones; where both could disagree, the host decides. */
{
const X = window.TS, {$,el,send,beep,hooks,store} = X, {offer,B,P,S,buzz,need,close,popup} = X.fun;
const room=$('room'), W=360, H=560, TAU=Math.PI*2, ROSE='#ff6f91', GOLD='#ffc46b';
document.head.append(el('style',{textContent:`
#touch.tg{background:#1c070ef8;z-index:68;overflow:hidden}#touch.tg canvas{position:absolute;inset:0;width:100%;height:100%}
.tgTop{position:absolute;left:0;right:0;top:calc(8px + env(safe-area-inset-top));display:grid;grid-template-columns:auto 1fr auto;gap:10px;align-items:center;padding:0 14px;color:#fff;text-align:center;pointer-events:none}
.tgTop video{width:58px;height:58px;border-radius:50%;object-fit:cover;background:#4a1626;border:3px solid ${GOLD}}.tgTop video.mine{border-color:${ROSE};transform:scaleX(-1)}
.tgTop b{display:block;font:600 21px/1.15 var(--serif)}.tgTop span{font-size:14px;line-height:1.3;color:#ffdcd3}
.tgBtm{position:absolute;left:0;right:0;bottom:calc(12px + env(safe-area-inset-bottom));display:flex;justify-content:center;gap:8px}
#touch.tg button{position:static;translate:none;background:#ffffff1f;color:#fff;box-shadow:inset 0 0 0 1px #ffffff3d;padding:0 16px}#touch.tg button.main{background:linear-gradient(135deg,#e0557a,#8f1836);box-shadow:none}
.tgMid{position:absolute;left:50%;top:50%;translate:-50% -50%;width:min(88vw,340px);display:grid;gap:10px;justify-items:center;text-align:center;color:#fff}.tgMid h2{font-size:32px}.tgMid p{position:static!important;translate:none!important;background:none!important;color:#ffe3db!important;padding:0!important;max-width:none!important;font-weight:500!important}.tgMid button{min-width:200px}.tgMid[hidden]{display:none}
.tgMid .n{font:600 110px/1 var(--serif);animation:tgn .7s ease-out}@keyframes tgn{from{transform:scale(1.7);opacity:0}}
.tgList{display:grid;grid-template-columns:1fr 1fr;gap:8px}.tgList button{min-height:104px!important;text-align:center}.tgList small{font:500 12.500px/1.25 Figtree,sans-serif;display:block;margin-top:3px;text-shadow:0 1px 4px #0009}
@media(max-height:499px){.tgTop{right:auto;width:28vw;grid-template-columns:auto auto;justify-content:start}.tgTop div{grid-column:1/-1;grid-row:2;text-align:left}.tgBtm{left:auto;right:10px;flex-direction:column}}`}));

const hold=(n,a,b)=>Math.min(b,Math.max(a,n)), dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]), num=(n,a,b)=>hold(+n||0,a,b);
const rng = s => () => { s=s+0x6D2B79F5|0; let t=Math.imul(s^s>>>15,1|s); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; };
const ding=(f=660)=>beep(f,.16), cheer=()=>{ ding(660); setTimeout(()=>ding(880),90); setTimeout(()=>ding(1100),180); buzz([40,40,90]); };

/* ---- drawing helpers ---- */
let g; // canvas context, already scaled to the field
const heart=(x,y,r)=>{ g.beginPath(); g.moveTo(x,y+r*.9); g.bezierCurveTo(x-r*1.5,y-r*.1,x-r*.75,y-r*1.15,x,y-r*.35); g.bezierCurveTo(x+r*.75,y-r*1.15,x+r*1.5,y-r*.1,x,y+r*.9); g.closePath(); };
const dot=(p,c,r=22)=>{ if (!p) return; const q=g.createRadialGradient(p[0],p[1],2,p[0],p[1],r*1.9); q.addColorStop(0,c); q.addColorStop(.45,c+'99'); q.addColorStop(1,c+'00'); g.fillStyle=q; g.beginPath(); g.arc(p[0],p[1],r*1.9,0,TAU); g.fill(); };
const ring=(x,y,r,c,w=3)=>{ g.strokeStyle=c; g.lineWidth=w; g.beginPath(); g.arc(x,y,r,0,TAU); g.stroke(); };
const emoji=(t,x,y,s=30)=>{ g.font=s+'px sans-serif'; g.textAlign='center'; g.textBaseline='middle'; g.fillStyle='#fff'; g.fillText(t,x,y); };
const word=(t,x,y,s=16,c='#fff')=>{ g.font=`600 ${s}px Figtree,sans-serif`; g.textAlign='center'; g.textBaseline='middle'; g.fillStyle=c; g.fillText(t,x,y); };
const box=()=>{ g.strokeStyle='#ffffff2e'; g.lineWidth=2; g.beginPath(); g.roundRect?g.roundRect(1,1,W-2,H-2,26):g.rect(1,1,W-2,H-2); g.stroke(); };

/* ---- the round being played ---- */
let R=null, G=null, sparks=[]; // R: the open screen. G: the game in progress
const host = () => X.trial || X.role==='a';
const tx = (t,o={}) => send({k:'tg',t,...o});
const burst=(x,y,c=GOLD,n=12)=>{ for (let i=0;i<n&&sparks.length<120;i++) { const a=Math.random()*TAU, v=60+Math.random()*150; sparks.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:.7,c}); } };

/* Each game: name, icon, what (one line), how (shown before it starts), start(), tick(dt), draw(), and optionally tap(p), msg(m), bot(dt), flip */
const GAMES = {
carry:{name:'Carry the heart',icon:'💞',what:'Move one heart together',how:'The heart hangs between your two fingers. Carry it to 10 stars, and stay off the clouds.',
  start(){ const s=G.rand; G.stars=Array.from({length:10},(_,i)=>[50+s()*260,(i%2?70:300)+s()*190]); G.n=0; G.pen=0; G.h=[180,280]; G.zap=0; },
  clouds:t=>[[180+Math.sin(t*.7)*130,190],[180+Math.sin(t*.55+2)*130,390]],
  tick(dt){ const a=G.me,b=G.them; if (a&&b) { const k=1-Math.exp(-dt*7); G.h[0]+=((a[0]+b[0])/2-G.h[0])*k; G.h[1]+=((a[1]+b[1])/2-G.h[1])*k; } G.zap=Math.max(0,G.zap-dt);
    G.say(`${G.n} of 10`,a&&b?`${(G.t+G.pen).toFixed(0)} seconds`:a?`Waiting for ${X.them}'s finger`:'Put a finger down');
    if (!host()||!a||!b) return; if (dist(G.h,G.stars[G.n])<36) { tx('e',{n:G.n+1,p:G.pen}); this.got(G.n+1); } else if (!G.zap&&this.clouds(G.t).some(c=>dist(G.h,c)<38)) { G.pen+=2; tx('e',{z:1,p:G.pen}); this.ouch(); } },
  got(n){ burst(...G.stars[Math.max(0,n-1)]); G.n=n; ding(500+n*60); buzz(25); if (n===10&&host()) finish({s:Math.round(G.t+G.pen)}); }, ouch(){ G.zap=1.2; beep(150,.25); buzz(120); },
  msg(m){ G.pen=num(m.p,0,999); if (m.z) this.ouch(); else if ((m.n|0)>G.n&&m.n<=10) this.got(m.n|0); },
  draw(){ for (const c of this.clouds(G.t)) emoji('⛈️',c[0],c[1],52); const s=G.stars[G.n]; if (s) { ring(s[0],s[1],28+Math.sin(G.t*5)*4,GOLD); emoji('⭐',s[0],s[1],34); } const a=G.me,b=G.them; if (a&&b) { g.strokeStyle='#ffffff66'; g.lineWidth=3; g.beginPath(); g.moveTo(...a); g.quadraticCurveTo(G.h[0],G.h[1]+14,...b); g.stroke(); } g.fillStyle=G.zap?'#8d8d9b':ROSE; heart(...G.h,24); g.fill(); dot(a,ROSE); dot(b,GOLD); },
  end:m=>best('carry',m.s,'low',s=>`All 10 stars in ${s} seconds`),
  bot(){ const s=G.stars[G.n]; if (!s) return; const a=G.me||[180,280]; G.botTo([hold(s[0]*2-a[0],10,350),hold(s[1]*2-a[1],10,550)],260); }},

draw:{name:'Draw together',icon:'✍️',what:'Each draws half',how:'You draw one half, they draw the other, at the same time. Start at the top and stay in step.',
  shapes:{heart:u=>{ const a=Math.PI*u; return [16*Math.sin(a)**3*8.5,-(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))*9.500]; },star:u=>{ const n=u*5,i=Math.min(4,n|0),f=n-i,v=k=>{ const r=k%2?62:150,a=k*Math.PI/5; return [r*Math.sin(a),-r*Math.cos(a)]; },p=v(i),q=v(i+1); return [p[0]+(q[0]-p[0])*f,p[1]+(q[1]-p[1])*f]; },butterfly:u=>{ const a=Math.PI*u, r=62*(1+1.1*Math.abs(Math.sin(2*a))); return [r*Math.sin(a)*1.15,-r*Math.cos(a)*1.15]; }},
  start(){ G.r=0; G.sync=[]; this.next(); }, next(){ G.shape=this.shapes[['heart','star','butterfly'][G.r]]; G.p=0; G.q=0; G.rest=0; G.sent=0; },
  at(u,side){ const p=G.shape(u); return [180+p[0]*side,285+p[1]]; },
  tick(dt){ const mine=host()?1:-1; if (G.rest) { G.rest-=dt; if (G.rest<=0) { G.r++; if (G.r<3) this.next(); else { G.rest=9; if (host()) finish({s:Math.round(G.sync.reduce((a,b)=>a+b,0)/Math.max(1,G.sync.length))}); } } return; }
    if (G.me) for (let i=0;i<4&&G.p<1&&dist(G.me,this.at(G.p,mine))<34;i++) G.p=Math.min(1,G.p+.012);
    const late=performance.now()-G.sent; if (G.p!==G.lastP&&late>60) { G.lastP=G.p; G.sent=performance.now(); tx('e',{r:G.r,p:+G.p.toFixed(3)}); }
    if (G.p>0||G.q>0) G.sync.push(100-Math.min(100,Math.abs(G.p-G.q)*160));
    G.say(['A heart','A star','A butterfly'][G.r],G.p>=1?`Waiting for ${X.them}`:G.p-G.q>.15?`Slow down for ${X.them}`:G.q-G.p>.15?`${X.them} is ahead, catch up`:G.p?'In step':'Start at the glowing dot');
    if (G.p>=1&&G.q>=1) { G.rest=1.3; cheer(); burst(180,285,ROSE,30); } },
  msg(m){ if (m.r===G.r) G.q=Math.max(G.q,num(m.p,0,1)); },
  draw(){ const mine=host()?1:-1, line=(side,to,c,w)=>{ g.strokeStyle=c; g.lineWidth=w; g.lineCap=g.lineJoin='round'; g.beginPath(); for (let i=0;i<=60;i++) { const p=this.at(to*i/60,side); i?g.lineTo(...p):g.moveTo(...p); } g.stroke(); };
    if (G.rest) { g.save(); g.fillStyle='#ff6f9155'; g.beginPath(); for (let s of [1,-1]) for (let i=0;i<=60;i++) g.lineTo(...this.at(s>0?i/60:1-i/60,s)); g.fill(); g.restore(); }
    line(1,1,'#ffffff30',10); line(-1,1,'#ffffff30',10); if (G.p) line(mine,G.p,ROSE,10); if (G.q) line(-mine,G.q,GOLD,10); if (!G.rest&&G.p<1) { const p=this.at(G.p,mine); ring(...p,18+Math.sin(G.t*6)*4,'#fff'); dot(p,ROSE,15); } if (!G.rest&&G.q<1) dot(this.at(G.q,-mine),GOLD,12); },
  end:m=>best('draw',m.s,'high',s=>`${s}% in step`), bot(dt){ if (!G.rest) G.q=Math.min(1,G.q+dt*(G.q<=G.p+.06?.22:.02)); }},

beat:{name:'One heartbeat',icon:'💓',what:'Fingers on one heart',how:'Both keep a finger on the heart while it wanders. It fills only while you are touching it together.',
  start(){ G.fill=0; G.f1=G.rand()*6; G.f2=G.rand()*6; G.b=0; }, pos(){ const v=.55+G.fill*.75; G.ph=(G.ph||0); return [180+Math.sin(G.t*v*.9+G.f1*0)*105*Math.min(1,G.t/3),280+Math.sin(G.t*v*.63)*170*Math.min(1,G.t/3)]; },
  tick(dt){ if (host()) { G.h=this.pos(); G.hx=(G.hx||0)+dt; if (G.hx>.05) { G.hx=0; tx('e',{x:G.h[0]|0,y:G.h[1]|0,f:+G.fill.toFixed(3)}); } } else { G.h=G.h||[180,280]; if (G.to) { const k=1-Math.exp(-dt*16); G.h=[G.h[0]+(G.to[0]-G.h[0])*k,G.h[1]+(G.to[1]-G.h[1])*k]; } }
    const on=p=>p&&dist(p,G.h)<64; G.a=on(G.me); G.c=on(G.them); G.both=G.a&&G.c; if (host()) { G.fill=hold(G.fill+(G.both?dt/20:-dt/45),0,1); if (G.fill>=1) finish({s:Math.round(G.t)}); else if (G.t>90) finish({s:0}); }
    G.b-=dt; if (G.both&&G.b<=0) { G.b=1.05-G.fill*.45; beep(70,.09); setTimeout(()=>beep(58,.1),150); buzz([22,110,16]); }
    G.say(`${Math.round(G.fill*100)}%`,G.both?'Together. Keep holding':G.a?`Waiting for ${X.them}`:G.c?`${X.them} is there, find the heart`:'Put your finger on the heart'); },
  msg(m){ G.to=[num(m.x,0,W),num(m.y,0,H)]; G.fill=num(m.f,0,1); },
  draw(){ const [x,y]=G.h||[180,280], k=G.both?1+.1*Math.max(0,G.b)*Math.sin(G.t*9):1, r=52*k; ring(x,y+2,74,'#ffffff26',7); g.strokeStyle=GOLD; g.lineWidth=7; g.lineCap='round'; g.beginPath(); g.arc(x,y+2,74,-Math.PI/2,-Math.PI/2+TAU*G.fill); g.stroke(); g.fillStyle=G.both?ROSE:'#8c3a50'; heart(x,y,r); g.fill(); dot(G.me,ROSE,18); dot(G.them,GOLD,18); },
  end:m=>m.s?best('beat',m.s,'low',s=>`One heart in ${s} seconds`):{big:'So close',small:'The heart got away this time'}, bot(){ G.botTo([(G.h||[180,280])[0]+Math.sin(G.t)*20,(G.h||[180,280])[1]+14],320); }},

tag:{name:'Catch me',icon:'🏃',what:'Chase their finger',how:'One runs, one chases, then you swap. Keep your finger down. Lifting it lets your dot stand still.',
  start(){ G.r=0; G.time=[0,0]; this.next(); }, next(){ G.rt=0; G.rest=0; const hostRuns=G.r===0; G.run=hostRuns===host(); G.av=G.run?[180,90]:[180,470]; G.ot=G.run?[180,470]:[180,90]; G.them=null; G.tq=null; G.sn=0; },
  tick(dt){ if (G.rest) { G.rest-=dt; if (G.rest<=0) { if (G.r===0) { G.r=1; this.next(); } else { G.rest=9; if (host()) finish({a:+G.time[0].toFixed(1),b:+G.time[1].toFixed(1)}); } } return; }
    G.rt+=dt; const v=(G.run?300:275+G.rt*6)*dt; if (G.me) { const d=dist(G.me,G.av); if (d>1) { const k=Math.min(1,v/d); G.av[0]+=(G.me[0]-G.av[0])*k; G.av[1]+=(G.me[1]-G.av[1])*k; } } G.av=[hold(G.av[0],20,340),hold(G.av[1],20,540)];
    G.sn+=dt; if (G.sn>.045) { G.sn=0; tx('e',{r:G.r,x:G.av[0]|0,y:G.av[1]|0}); } if (G.tq) { const k=1-Math.exp(-dt*18); G.ot[0]+=(G.tq[0]-G.ot[0])*k; G.ot[1]+=(G.tq[1]-G.ot[1])*k; }
    G.say(G.run?'Run!':'Catch them!',`${Math.max(0,20-G.rt).toFixed(0)} seconds`); if (host()&&G.rt>.6&&(dist(G.av,G.ot)<38||G.rt>=20)) { const s=Math.min(20,G.rt); tx('e',{r:G.r,c:+s.toFixed(1)}); this.caught(s); } },
  caught(s){ G.time[G.r]=s; G.rest=1.8; burst(...G.ot,GOLD,24); G.say(s>=20?(G.run?'You got away!':'They got away!'):(G.run?'Caught!':'Got them!'),`${s.toFixed(1)} seconds`); beep(s>=20?880:220,.3); buzz(90); },
  msg(m){ if (m.r!==G.r) return; if (m.c!=null) { if (!G.rest) this.caught(num(m.c,0,20)); } else G.tq=[num(m.x,0,W),num(m.y,0,H)]; },
  draw(){ const A=(p,c,e,l)=>{ dot(p,c,24); emoji(e,p[0],p[1],30); word(l,p[0],p[1]+34,13); }; A(G.ot,GOLD,G.run?'😈':'🏃',X.them); A(G.av,ROSE,G.run?'🏃':'😈','You'); if (G.me&&dist(G.me,G.av)>40) ring(...G.me,16,'#ffffff55',2); },
  end(m){ const mine=host()?m.a:m.b, th=host()?m.b:m.a; return {big:mine>th?'You win':th>mine?`${X.them} wins`:'A tie',small:`You ran for ${mine} s, ${X.them} for ${th} s`,win:mine>=th}; },
  bot(dt){ if (G.rest) return; const run=!G.run, a=G.av, o=G.ot; let t=run?[o[0]+(o[0]-a[0])+(180-o[0])*.7,o[1]+(o[1]-a[1])+(280-o[1])*.7]:a; const d=dist(t,o)||1, v=(run?210:215)*dt, k=Math.min(1,v/d); G.tq=[hold(o[0]+(t[0]-o[0])*k*2,20,340),hold(o[1]+(t[1]-o[1])*k*2,20,540)]; }},

hockey:{name:'Air hockey',icon:'🏒',what:'First to 5 goals',how:'Your goal is at the bottom. Hit the puck with your finger into theirs. First to 5, or most in two minutes.',flip:true,
  start(){ G.sc=[0,0]; G.pd=[180,470]; G.op=[180,90]; G.pv=[0,0]; G.sn=0; this.serve(true); }, // everything here is in "my side is the bottom" view
  serve(mine){ G.puck={x:180,y:mine?340:220,vx:0,vy:0}; G.own=mine; G.still=0; }, 
  tick(dt){ if (G.gap>0) { G.gap-=dt; } const old=[...G.pd]; if (G.me) { const t=[hold(G.me[0],26,334),hold(G.me[1],328,534)], d=dist(t,G.pd), k=Math.min(1,1500*dt/(d||1)); G.pd=[G.pd[0]+(t[0]-G.pd[0])*k,G.pd[1]+(t[1]-G.pd[1])*k]; } G.pv=[(G.pd[0]-old[0])/dt,(G.pd[1]-old[1])/dt];
    if (G.tq) { const k=1-Math.exp(-dt*20); G.op=[G.op[0]+(G.tq[0]-G.op[0])*k,G.op[1]+(G.tq[1]-G.op[1])*k]; }
    const p=G.puck, sub=3; for (let i=0;i<sub;i++) { const h=dt/sub; p.x+=p.vx*h; p.y+=p.vy*h; const f=Math.pow(.62,h); p.vx*=f; p.vy*=f; if (p.x<18) { p.x=18; p.vx=Math.abs(p.vx); } if (p.x>342) { p.x=342; p.vx=-Math.abs(p.vx); }
      const goal=p.x>112&&p.x<248; if (p.y<18&&!(goal)) { p.y=18; p.vy=Math.abs(p.vy); } if (p.y>542&&!goal) { p.y=542; p.vy=-Math.abs(p.vy); }
      if (G.own||X.trial) this.hit(p,G.pd,G.pv); if (X.trial) this.hit(p,G.op,[0,0]); if (!G.own&&!X.trial) { if (p.y<18) p.y=18; if (p.y>300&&p.vy>0) p.y=Math.min(p.y,330); } }
    if (G.own||X.trial) { if (p.y>572) return this.goal(true); if (X.trial&&p.y<-12) return this.goal(false); if (!X.trial&&p.y<278) { G.own=false; this.push(1); } if (!G.was||dist([p.x,p.y],G.was)>14) { G.was=[p.x,p.y]; G.still=0; } else G.still+=dt; if (G.still>5) { G.still=0; p.x=180; p.y=300; p.vx=Math.random()*200-100; p.vy=X.trial&&Math.random()<.5?-160:160; } }
    G.sn+=dt; if (G.sn>.04) { G.sn=0; this.push(); } G.say(`${G.sc[0]} : ${G.sc[1]}`,G.t>90?`${Math.max(0,120-G.t).toFixed(0)} seconds left`:'First to 5'); if (host()&&G.t>120) finish({a:G.sc[0],b:G.sc[1]}); },
  push(pass){ const p=G.puck, o={x:W-G.pd[0]|0,y:H-G.pd[1]|0}; if (G.own||pass) o.p=[W-p.x,H-p.y,-p.vx,-p.vy].map(Math.round); if (pass) o.o=1; tx('e',o); },
  hit(p,d,v){ const dx=p.x-d[0], dy=p.y-d[1], l=Math.hypot(dx,dy)||1; if (l>=44) return; const nx=dx/l, ny=dy/l, rv=(p.vx-v[0])*nx+(p.vy-v[1])*ny; p.x=hold(d[0]+nx*44,18,342); p.y=d[1]+ny*44; if (rv<0) { p.vx-=1.75*rv*nx; p.vy-=1.75*rv*ny; const s=Math.hypot(p.vx,p.vy), c=Math.min(1,680/(s||1)); p.vx*=c; p.vy*=c; if (s>60&&performance.now()-(G.kt||0)>90) { G.kt=performance.now(); beep(320,.05); buzz(12); } } },
  goal(onMe){ G.sc[onMe?1:0]++; if (!X.trial) tx('e',{g:1,s:[G.sc[1],G.sc[0]]}); this.scored(onMe); },
  scored(onMe){ burst(180,onMe?540:20,onMe?GOLD:ROSE,30); onMe?beep(180,.35):cheer(); this.serve(onMe); if (Math.max(...G.sc)>=5&&host()) finish({a:G.sc[0],b:G.sc[1]}); },
  msg(m){ if (m.g) { G.sc=[num(m.s?.[0],0,9),num(m.s?.[1],0,9)]; return this.scored(false); } G.tq=[num(m.x,0,W),num(m.y,0,H)]; if (Array.isArray(m.p)&&(!G.own||m.o)) { const q=G.puck, n=m.p.map(Number); if (n.some(v=>!isFinite(v))) return; const lag=Math.min(.15,(X.rtt||0)/2000); Object.assign(q,{x:hold(n[0]+n[2]*lag,18,342),y:n[1]+n[3]*lag,vx:n[2],vy:n[3]}); if (m.o) G.own=true; } },
  draw(){ g.strokeStyle='#ffffff30'; g.lineWidth=2; g.beginPath(); g.moveTo(0,280); g.lineTo(W,280); g.stroke(); ring(180,280,46,'#ffffff30',2); g.lineWidth=8; g.lineCap='round'; g.strokeStyle=ROSE; g.beginPath(); g.moveTo(116,557); g.lineTo(244,557); g.stroke(); g.strokeStyle=GOLD; g.beginPath(); g.moveTo(116,3); g.lineTo(244,3); g.stroke();
    const pad=(p,c)=>{ g.fillStyle=c; g.beginPath(); g.arc(p[0],p[1],26,0,TAU); g.fill(); g.fillStyle='#0003'; g.beginPath(); g.arc(p[0],p[1],13,0,TAU); g.fill(); }; pad(G.op,GOLD); pad(G.pd,ROSE); g.fillStyle='#fff'; g.beginPath(); g.arc(G.puck.x,G.puck.y,18,0,TAU); g.fill(); g.fillStyle='#d23c63'; heart(G.puck.x,G.puck.y+1,9); g.fill(); },
  end(m){ const a=host()?m.a:m.b, b=host()?m.b:m.a; return {big:a>b?'You win':a<b?`${X.them} wins`:'A tie',small:`${a} : ${b}`,win:a>=b}; },
  bot(dt){ const p=G.puck, t=p.y<285?[p.x+(180-p.x)*.1,Math.max(26,p.y-(Math.abs(p.x-G.op[0])<16?-6:34))]:[180+(p.x-180)*.55,70], d=dist(t,G.op)||1, k=Math.min(1,235*dt/d); G.op=[hold(G.op[0]+(t[0]-G.op[0])*k,26,334),hold(G.op[1]+(t[1]-G.op[1])*k,26,232)]; G.tq=null; if (p.y<285&&Math.hypot(p.vx,p.vy)<30&&dist([p.x,p.y],G.op)<60) { p.vy=300; p.vx=Math.random()*240-120; } }},

tug:{name:'Tug of love',icon:'🪢',what:'Tap faster than them',how:'Tap anywhere as fast as you can. Use all your fingers. Pull the heart to your side.',
  start(){ G.a=0; G.b=0; G.x=0; G.sn=0; }, tap(p){ G.a++; burst(...p,ROSE,3); if (G.a%4===0) buzz(8); },
  tick(dt){ G.sn+=dt; if (G.sn>.08&&G.sa!==G.a) { G.sn=0; G.sa=G.a; tx('e',{n:G.a}); } const d=G.a-G.b; G.x+=(d-G.x)*(1-Math.exp(-dt*9)); G.say(d>3?'You are winning':d<-3?'Pull harder!':'Neck and neck',`${Math.max(0,20-G.t).toFixed(0)} seconds`); if (host()&&(Math.abs(d)>=30||G.t>=20)) finish({a:G.a,b:G.b}); },
  msg(m){ G.b=Math.max(G.b,num(m.n,0,2000)); },
  draw(){ const y=280+hold(G.x/30,-1,1)*190; g.fillStyle='#ff6f9122'; g.fillRect(4,470,W-8,86); g.fillStyle='#ffc46b22'; g.fillRect(4,4,W-8,86); word(X.them,180,46,20,GOLD); word('You',180,514,20,ROSE); g.strokeStyle='#e9c9a0'; g.lineWidth=9; g.setLineDash([16,7]); g.lineDashOffset=-y; g.beginPath(); g.moveTo(180,92); g.lineTo(180,468); g.stroke(); g.setLineDash([]); g.fillStyle='#ff4d7a'; heart(180,y,38+Math.sin(G.t*14)*2); g.fill(); },
  end(m){ const a=host()?m.a:m.b, b=host()?m.b:m.a; return {big:a>b?'You win':a<b?`${X.them} wins`:'A tie',small:`${a} taps against ${b}`,win:a>=b}; }, bot(dt){ G.bt=(G.bt||0)+dt*(4.2+Math.sin(G.t)*1.200); if (G.bt>1) { G.bt=0; G.b++; } }},

fall:{name:'Falling hearts',icon:'💘',what:'Grab them first',how:'Tap the hearts before they do. Gold is worth 3. Broken hearts cost you 2.',
  start(){ const s=G.rand; let t=.5; G.d=[]; for (let i=0;t<30;i++) { const q=s(); G.d.push({i,t,x:34+s()*292,v:110+s()*70+t*4,k:q<.16?2:q<.36?0:1}); t+=.62-t*.009; } G.c={}; },
  y:d=>(G.t-d.t)*d.v-24, pts:[-2,1,3], sum(w){ let n=0; for (const i in G.c) if (G.c[i].w===w) n+=this.pts[G.d[i].k]; return n; },
  tap(p){ let hit=null, near=52; for (const d of G.d) { const y=this.y(d); if (G.c[d.i]||y<-20||y>H+20) continue; const l=dist(p,[d.x,y]); if (l<near) { near=l; hit=d; } } if (!hit) return; this.take(hit,'me',G.t); tx('e',{i:hit.i,at:+G.t.toFixed(2)}); },
  take(d,w,at){ const c=G.c[d.i]; if (c) { if (c.w===w||!(at<c.at||(at===c.at&&(w==='me')===host()))) return; } else burst(d.x,this.y(d),w==='me'?ROSE:GOLD,10); G.c[d.i]={w,at}; if (w==='me') { d.k?ding(d.k>1?990:640):beep(140,.2); buzz(d.k?15:90); } },
  msg(m){ const d=G.d[m.i|0]; if (d) this.take(d,'them',num(m.at,0,99)); },
  tick(){ G.say(`${this.sum('me')} : ${this.sum('them')}`,`${Math.max(0,32-G.t).toFixed(0)} seconds`); if (host()&&G.t>33) finish({a:this.sum('me'),b:this.sum('them')}); },
  draw(){ for (const d of G.d) { const y=this.y(d); if (G.c[d.i]||y<-30||y>H+30) continue; if (d.k) { g.fillStyle=d.k>1?'#ffd35c':'#ff5f85'; heart(d.x,y,d.k>1?24:21); g.fill(); if (d.k>1) word('3',d.x,y,16,'#6b3a00'); } else emoji('💔',d.x,y,38); } },
  end(m){ const a=host()?m.a:m.b, b=host()?m.b:m.a; return {big:a>b?'You win':a<b?`${X.them} wins`:'A tie',small:`${a} : ${b}`,win:a>=b}; },
  bot(dt){ G.bt=(G.bt||0)+dt; if (G.bt<.95) return; G.bt=Math.random()*.3; const o=G.d.filter(d=>d.k&&!G.c[d.i]&&this.y(d)>200&&this.y(d)<500); if (o.length) this.take(o[0],'them',G.t); }},

mind:{name:'Read my mind',icon:'🔮',what:'Tap the same picture',how:'Both tap one picture without saying anything. If you pick the same one, you score. Seven rounds.',
  pics:['🌙','🍕','🐶','🌹','🎬','🍫','🚗','🏖️','🎸','☕','🦋','🍦','🎂','⭐','🐱','🌧️','✈️','🍓','👑','🎈','🔥','🌈','🥭','🏏','🛺','🍜','🪔','🐼'],
  start(){ G.r=0; G.pt=0; G.pk={}; G.all=Array.from({length:7},()=>{ const a=[...this.pics]; return Array.from({length:6},()=>a.splice(G.rand()*a.length|0,1)[0]); }); this.next(); }, next(){ G.mine=null; G.rt=0; G.rest=0; },
  at:i=>[i%2?265:95,110+(i>>1)*165], tap(p){ if (G.rest||G.mine!=null) return; for (let i=0;i<6;i++) if (dist(p,this.at(i))<74) { G.mine=i; ding(520); buzz(15); tx('e',{r:G.r,i}); return; } },
  msg(m){ const r=m.r|0; if (r>=0&&r<7) G.pk[r]=num(m.i,-1,5)|0; },
  tick(dt){ if (G.rest) { G.rest-=dt; if (G.rest<=0) { if (++G.r<7) this.next(); else { G.r=6; G.rest=9; if (host()) finish({s:G.pt}); } } return; }
    G.rt+=dt; if (G.rt>12&&G.mine==null) { G.mine=-1; tx('e',{r:G.r,i:-1}); } const o=G.pk[G.r]; G.say(`Round ${G.r+1} of 7`,G.mine==null?`What will ${X.them} pick?`:`Waiting for ${X.them}`);
    if (G.mine!=null&&o!=null) { G.o=o; G.same=o===G.mine&&o>=0; G.rest=2.200; if (G.same) { G.pt++; cheer(); burst(...this.at(o),ROSE,26); } else beep(200,.2); G.say(G.same?'Same!':'Not this time',`${G.pt} so far`); } },
  draw(){ G.all[G.r].forEach((e,i)=>{ const p=this.at(i), a=G.mine===i, b=G.rest&&G.o===i; g.fillStyle=a||b?'#ffffff2b':'#ffffff12'; g.beginPath(); g.arc(...p,66,0,TAU); g.fill(); if (a) ring(...p,66,ROSE,5); if (b) ring(...p,a?74:66,GOLD,5); emoji(e,...p,54); if (G.rest&&(a||b)) word(a&&b?'Both':a?'You':X.them,p[0],p[1]+48,15); }); },
  end:m=>({big:`${m.s} of 7`,small:m.s>=5?'You share one brain':m.s>=3?'You know each other well':'More movie nights needed',win:m.s>=3}), bot(){ if (G.pk[G.r]==null&&G.rt>1.300) G.pk[G.r]=G.mine!=null&&G.mine>=0&&Math.random()<.45?G.mine:Math.random()*6|0; }},
};
const best=(k,s,way,say)=>{ s=num(s,0,9999); let o={}; try { o=JSON.parse(store.get('ts-best'))||{}; } catch {} const old=o[k], up=old==null||(way==='low'?s<old:s>old); if (up&&!X.trial) { o[k]=s; store.set('ts-best',JSON.stringify(o)); } return {big:say(s),small:old==null?'Your first record':up?`New record! It was ${old}`:`Your record is ${old}`,win:true}; };

/* ---- the screen: header with both faces, field, buttons ---- */
function open(id,answer){
  if (!GAMES[id]) return; close(); X.closeSheet(); if (R) shut(true); $('touch')?.querySelector('button')?.click(); if (!X.live) return need();
  const t=el('div',{id:'touch',className:'tg'}), c=el('canvas'), ttl=el('b'), sub=el('span'), mid=el('div',{className:'tgMid'});
  const vid=(src,cls)=>{ const v=el('video',{muted:true,autoplay:true,playsInline:true,className:cls}); v.setAttribute('playsinline',''); try { v.srcObject=$(src).srcObject; v.play?.()?.catch?.(()=>{}); } catch {} return v; };
  const vids=[vid('me','mine'),vid('them','')];
  t.append(c,el('div',{className:'tgTop'},vids[0],el('div',{},ttl,sub),vids[1]),mid,el('div',{className:'tgBtm'},B('Done',()=>shut()),B('Mummy!',()=>{ shut(true); X.press('mummy1'); })));
  room.append(t); R={id,t,c,ttl,sub,mid,vids,ready:{me:true,them:!!answer},last:0,ptr:null}; g=c.getContext('2d'); size(); G=null; sparks=[];
  t.addEventListener('pointerdown',e=>{ if (e.target.closest('button')) return; e.preventDefault(); const p=point(e); if (R.ptr==null) { R.ptr=e.pointerId; try { t.setPointerCapture(e.pointerId); } catch {} move(p); } if (G&&!G.over) GAMES[R.id].tap?.(p); });
  t.addEventListener('pointermove',e=>{ if (R&&e.pointerId===R.ptr) move(point(e)); }); const up=e=>{ if (R&&e.pointerId===R.ptr) { R.ptr=null; move(null); } }; t.addEventListener('pointerup',up); t.addEventListener('pointercancel',up); t.addEventListener('contextmenu',e=>e.preventDefault()); t.addEventListener('touchmove',e=>e.preventDefault(),{passive:false});
  wait(); tx('open',{g:id}); if (X.trial) setTimeout(()=>R&&R.t===t&&hear({t:'open',g:id}),700); begin(); requestAnimationFrame(loop);
}
function wait(){ const q=GAMES[R.id]; R.ttl.textContent=q.name; R.sub.textContent=''; R.mid.hidden=false; R.mid.replaceChildren(el('span',{textContent:q.icon,style:'font-size:64px;line-height:1'}),el('h2',{textContent:q.name}),P(q.how),P(R.ready.them?'Starting':`Waiting for ${X.them} to join`)); }
function size(){ const d=Math.min(2,devicePixelRatio||1), w=R.t.clientWidth, h=R.t.clientHeight, wide=h<500, top=wide?8:78, bot=wide?8:74; R.c.width=w*d; R.c.height=h*d; R.k=Math.min((w-(wide?0:12))/W,(h-top-bot)/H); R.ox=(w-W*R.k)/2; R.oy=top+(h-top-bot-H*R.k)/2; R.d=d; R.w=w; R.h=h; }
const point = e => { const q=R.t.getBoundingClientRect(); return [hold((e.clientX-q.left-R.ox)/R.k,0,W),hold((e.clientY-q.top-R.oy)/R.k,0,H)]; };
let mvT=0, mvTail; const SELF=['tag','hockey','tug','fall','mind','draw']; // these send their own, smaller, messages
function move(p){ R.finger=p; if (!G||G.over) return; G.me=p; if (SELF.includes(R.id)) return; clearTimeout(mvTail); const go=()=>{ if (!R) return; mvT=performance.now(); tx('p',R.finger?{x:Math.round(R.finger[0]),y:Math.round(R.finger[1])}:{}); }; if (!p||performance.now()-mvT>40) go(); else mvTail=setTimeout(go,40); }
function begin(){ if (host()&&R.ready.me&&R.ready.them) { const seed=Math.random()*1e9|0; tx('go',{g:R.id,s:seed}); const w=Math.min(300,(X.rtt||0)/2); setTimeout(()=>R&&play(seed),w); } }
function play(seed){ R.ready={me:false,them:false}; G=null; sparks=[]; const run=R.run=(R.run||0)+1, me=R; R.ttl.textContent=GAMES[R.id].name; R.sub.textContent=''; R.mid.hidden=false; let n=3; const step=()=>{ if (R!==me||R.run!==run) return; if (!n) { R.mid.hidden=true; const id=R.id; G={t:0,rand:rng(seed),me:R.finger||null,them:null,say:(a,b)=>{ if (R.ttl.textContent!==a) R.ttl.textContent=a; if (R.sub.textContent!==b) R.sub.textContent=b; },botTo(p,v){ const c=G.them||[180,280], d=dist(p,c)||1, k=Math.min(1,v*G.dt/d); G.tt=G.them=[c[0]+(p[0]-c[0])*k,c[1]+(p[1]-c[1])*k]; }}; GAMES[id].start(); if (R.finger) move(R.finger); beep(880,.25); return; } R.mid.replaceChildren(el('div',{className:'n',textContent:n}),P(GAMES[R.id].how)); beep(520,.08); buzz(15); n--; setTimeout(step,850); }; step(); }
function finish(m){ if (!G||G.over) return; tx('fin',{m}); done(m); }
function done(m){ if (!G||G.over) return; G.over=true; const e=GAMES[R.id].end(m); if (e.win) cheer(); else beep(240,.3); R.last=0; setTimeout(()=>{ if (!R||!G?.over) return; R.ttl.textContent=GAMES[R.id].name; R.sub.textContent=''; const again=B('Play again',()=>{ again.disabled=true; again.textContent=`Waiting for ${X.them}`; R.ready.me=true; tx('open',{g:R.id}); if (X.trial) R.ready.them=true; begin(); },'main'); R.mid.hidden=false; R.mid.replaceChildren(el('h2',{textContent:e.big}),P(e.small),again,B('Another game',()=>{ shut(); menu(); })); R.again=again; if (R.ready.them) again.textContent=`${X.them} wants a rematch`; },700); }
function shut(quiet){ if (!R) return; const r=R; R=null; G=null; clearTimeout(mvTail); r.vids.forEach(v=>v.srcObject=null); r.t.remove(); if (!quiet) tx('bye'); X.wake(); }
let was=0; function loop(now){
  if (!R) return; if (!R.t.isConnected) { R.vids.forEach(v=>v.srcObject=null); R=G=null; return; }
  const dt=Math.min(.05,(now-was)/1000||.016); was=now; if (R.t.clientWidth!==R.w||R.t.clientHeight!==R.h) size();
  if (!X.live&&!R.lost) { R.lost=true; R.ttl.textContent='Reconnecting'; R.sub.textContent='The game is paused'; } else if (X.live&&R.lost) R.lost=false;
  const q=GAMES[R.id]; g.setTransform(1,0,0,1,0,0); g.clearRect(0,0,R.c.width,R.c.height); g.setTransform(R.d*R.k,0,0,R.d*R.k,R.d*R.ox,R.d*R.oy);
  if (G) { box(); if (!G.over&&!R.lost) { G.dt=dt; G.t+=dt; if (X.trial) q.bot?.(dt); else if (G.tt) { if (!G.them) G.them=[...G.tt]; const k=1-Math.exp(-dt*22); G.them[0]+=(G.tt[0]-G.them[0])*k; G.them[1]+=(G.tt[1]-G.them[1])*k; } q.tick(dt); }
    if (G) { g.globalAlpha=G.over?.25:1; q.draw(); g.globalAlpha=1; for (const s of sparks) { s.l-=dt; s.x+=s.vx*dt; s.y+=s.vy*dt; g.globalAlpha=hold(s.l*1.6,0,1); g.fillStyle=s.c; g.beginPath(); g.arc(s.x,s.y,3.500,0,TAU); g.fill(); } g.globalAlpha=1; sparks=sparks.filter(s=>s.l>0); } }
  requestAnimationFrame(loop);
}
function hear(m){
  if (m.t==='open') { const id=S(m.g,12); if (!Object.hasOwn(GAMES,id)) return; if (R&&R.id===id) { R.ready.them=true; if (R.again&&!R.ready.me) R.again.textContent=`${X.them} wants a rematch`; if (G?.over||!G) begin(); if (!G&&!R.run) wait(); return; } offer(`${X.them} wants to play ${GAMES[id].name}`,'Play',()=>open(id,true)); return; }
  if (!R) return;
  if (m.t==='go') { if (S(m.g,12)===R.id) play(m.s|0); }
  else if (m.t==='bye') { const n=R.id; shut(true); X.toast(`${X.them} left the game`); }
  else if (!G||G.over) return;
  else if (m.t==='p') { G.tt=m.x>=0&&m.x<=W&&m.y>=0&&m.y<=H?[+m.x,+m.y]:null; if (!G.tt) G.them=null; }
  else if (m.t==='e') GAMES[R.id].msg?.(m);
  else if (m.t==='fin'&&m.m&&typeof m.m==='object'&&!host()) done(Object.fromEntries(['s','a','b'].filter(k=>k in m.m).map(k=>[k,num(m.m[k],-999,9999)])));
}
hooks.msg.tg = hear;
function menu(){ popup('Touch games',[P('Both of you play with your fingers, at the same time.'),el('div',{className:'tgList mesh'},...Object.entries(GAMES).map(([id,q])=>{ const b=B('',()=>open(id)); b.append(el('b',{textContent:q.icon,style:'font-size:30px;line-height:1.2'}),q.name,el('small',{textContent:q.what})); b.dataset.tg=id; return b; }))]); }
hooks.tgMenu=menu; hooks.tg=id=>need()&&open(id); hooks.tgState=()=>({R,G,GAMES});
}
