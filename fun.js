/* Two Seats: the Fun tab. Loads after you enter the room. Every tool is one line in TOOLS at the bottom.
   Nothing runs unless it is in use: one half-second tick while a video plays, and that is all. */
{
const X = window.TS, {$,el,show,popup,toast,tell,send,beep,put,list,mix,float,change,watch,queue,pos,fmt,store,hooks,RECS,nice,openers,likes,uid,isEmoji} = X;
const room = $('room'), root = document.documentElement;
const B = (t,f,c='') => el('button',{type:'button',textContent:t,onclick:f,className:c});
const P = (t,c='') => el('p',{textContent:t,className:c});
const S = (v,n=120) => String(v??'').slice(0,n);
const row = (...k) => el('div',{className:'row'},...k);
const input = (ph,v='',type='text') => { const i=el('input',{placeholder:ph,value:v,type,maxLength:type==='text'?200:524288,autocomplete:'off'}); i.setAttribute('aria-label',ph); return i; };
const need = () => X.live || (toast('This works once they have joined'),false);
const rand = a => a[Math.random()*a.length|0], uidy = () => Math.random().toString(36).slice(2,10);
const buzz = p => { try { navigator.vibrate?.(p); } catch {} };
const day = t => new Date(t).toLocaleDateString(undefined,{day:'numeric',month:'short',year:'numeric'});
const vidOn = () => X.want.mode==='yt' && X.want.vid && X.yt;
const title = () => X.yt?.getVideoData?.().title || 'This video';
const close = () => $('dlg').open && $('dlg').close();
const saved = (k,d) => { try { return JSON.parse(store.get('ts-f-'+k)) ?? d; } catch { return d; } }, keep = (k,v) => { if (!X.trial) store.set('ts-f-'+k,JSON.stringify(v)); };
const items = of => list('x').filter(([,x])=>x.of===of);

document.head.append(el('style',{textContent:`
#fx{position:fixed;inset:0;pointer-events:none;overflow:hidden;z-index:66;contain:strict}
#fx>*{position:absolute;will-change:transform,opacity}
.boom{left:50%;top:45%;font-size:130px;line-height:1;translate:-50% -50%;animation:boom 2.4s ease-out forwards;text-align:center;width:92vw}
.shout{font:800 clamp(34px,11vw,84px)/1.05 Figtree,sans-serif;color:#fff;text-shadow:0 4px 0 #7a0a20,0 10px 40px #000;overflow-wrap:anywhere}
@keyframes boom{0%{transform:scale(.2);opacity:0}18%{transform:scale(1.12);opacity:1}30%,75%{transform:scale(1);opacity:1}100%{transform:scale(1.25);opacity:0}}
.fall{top:-60px;animation:fall linear forwards}@keyframes fall{to{transform:translate3d(var(--x,0),calc(100vh + 120px),0) rotate(var(--r,200deg))}}
.sheet{pointer-events:none;inset:0;display:grid;place-content:center;text-align:center;gap:10px;background:#0b1030;color:#ffeec9;font:34px "Playfair Display",Georgia,serif;padding:20px;animation:fadein .8s}
@keyframes fadein{from{opacity:0}}
.ghost{background:#fff6f0e6;color:#4a0a18;border-radius:14px;padding:7px 12px;font-size:15px;max-width:70vw;animation:ghost 4.5s ease-in-out forwards}.ghost small{display:block;font-size:12px;opacity:.75}
@keyframes ghost{0%{opacity:0;transform:translateY(20px)}15%,75%{opacity:1;transform:none}100%{opacity:0;transform:translateY(-24px)}}
#touch{position:fixed;inset:0;z-index:64;touch-action:none;background:radial-gradient(circle at 50% 50%,#0000,#0006);-webkit-user-select:none;user-select:none}
#touch p{position:absolute;left:50%;top:calc(16px + env(safe-area-inset-top));translate:-50% 0;background:#fff6f0;color:#4a0a18;border-radius:12px;padding:8px 14px;font-weight:600;width:max-content;max-width:80vw;text-align:center;pointer-events:none}
#touch button{position:absolute;left:50%;translate:-50% 0;bottom:calc(22px + env(safe-area-inset-bottom))}
.tip{position:absolute;left:0;top:0;width:120px;height:120px;margin:-60px 0 0 -60px;border-radius:50%;pointer-events:none;opacity:0;transition:opacity .25s;will-change:transform}
.tip.me{background:radial-gradient(circle,#ffe28acc,#ffc04a55 45%,#0000 70%)}.tip.them{background:radial-gradient(circle,#ff9db4dd,#ff4d7a66 45%,#0000 70%);transition:opacity .25s,transform .09s linear}
.tip.on{opacity:1}.burst{position:absolute;width:260px;height:260px;margin:-130px 0 0 -130px;border-radius:50%;background:radial-gradient(circle,#fff,#ffd66b 30%,#ff5f8580 55%,#0000 70%);pointer-events:none;animation:burst .9s ease-out forwards}
@keyframes burst{from{transform:scale(.2);opacity:1}to{transform:scale(1.7);opacity:0}}
.tiles h3{grid-column:1/-1;margin:6px 0 0!important}.tiles button{border-radius:20px}.groups{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px}.groups button{padding:0 4px;font-size:14px}.groups [aria-pressed=true]{background:var(--sel);color:var(--onsel)}.tiles{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px}.tiles button{flex-direction:column;gap:3px;min-height:74px;padding:7px 4px;font-size:13px;line-height:1.15;text-align:center}.tiles b{font-size:24px;line-height:1.1;font-weight:400}
.hero{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}.hero button{flex-direction:column;gap:4px;min-height:92px;border-radius:24px;font-size:16px;line-height:1.15;padding:8px 4px}.hero b{font-size:30px;line-height:1.05;font-weight:400}
#dlgB{display:grid;gap:9px}#dlgB p,#dlgB button,#dlgB input{margin:0!important}#dlgB .row button{width:auto;flex:1 1 40%}#dlgB .on{background:var(--main);color:var(--onmain)}#dlgB .line{display:grid;grid-template-columns:1fr auto;gap:6px;align-items:center}#dlgB .line button{width:auto}#dlgB textarea{font:inherit;width:100%;min-height:70px;border-radius:12px;border:1px solid var(--line);background:var(--deep);color:var(--ink);padding:10px}
.g3{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}.g3 button,.g4 button{min-height:74px!important;font-size:30px;padding:0!important}.g3.words button{font-size:13px;line-height:1.2;padding:4px!important}.g4{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}.g4 button{min-height:60px!important}
.abc{display:grid;grid-template-columns:repeat(7,1fr);gap:4px}.abc button{padding:0!important;min-height:42px!important}
.wheel{width:230px;aspect-ratio:1;border-radius:50%;margin:auto;position:relative;transition:transform 4s cubic-bezier(.15,.8,.2,1)}.wheel span{position:absolute;left:50%;top:50%;width:100px;margin-top:-9px;transform-origin:0 50%;font-size:12px;font-weight:600;color:#3b0818;padding-left:26px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.peaks{display:flex;align-items:end;height:90px;gap:2px}.peaks button{flex:1;min-height:0!important;padding:0!important;border-radius:4px 4px 0 0;background:var(--main)}
.cal{display:grid;grid-template-columns:repeat(7,1fr);gap:3px;text-align:center;font-size:13px}.cal span{padding:6px 0;border-radius:8px}.cal .hit{background:var(--main);color:var(--onmain);font-weight:800}
#log img{max-width:220px;width:100%;border-radius:12px;display:block;margin-top:4px}#log .acts{display:flex;gap:4px;margin-top:4px}#log .acts button{min-height:38px;padding:0 10px;font-size:15px}#log .re{display:block;font-size:13px;opacity:.8;border-left:3px solid var(--soft);padding-left:7px}#log .got{margin-left:6px}#log .sec{filter:blur(6px);cursor:pointer}
#typing{font-size:13px;color:var(--dim);min-height:18px}
#scene{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:57;contain:strict}.big #scene{display:none}#scene i{position:absolute;display:block;will-change:transform}
.s-rain i{width:1.5px;height:46px;top:-60px;background:linear-gradient(#0000,#cfe4ffb0);animation:drop linear infinite}.s-snow i{width:7px;height:7px;top:-12px;border-radius:50%;background:#fffd;animation:drift linear infinite}
.s-stars i{width:3px;height:3px;border-radius:50%;background:#fff;animation:tw 3s ease-in-out infinite alternate}.s-fire i{width:5px;height:5px;bottom:-8px;border-radius:50%;background:#ffb14a;animation:rise linear infinite}
.s-snow{background:linear-gradient(#5a6f9a66,#a8b8d844)}.s-fire{background:linear-gradient(#0000 60%,#ff7a1a40)}.s-beach{background:linear-gradient(#ff9a5a55,#ff5f8f33 40%,#2a4b9c40)}.s-stars{background:#0a0f3c59}.s-rain{background:#1a2a4a40}
@keyframes drop{to{transform:translate3d(-30px,110vh,0)}}@keyframes drift{to{transform:translate3d(40px,110vh,0)}}@keyframes tw{from{opacity:.15}}@keyframes rise{to{transform:translate3d(24px,-60vh,0);opacity:0}}
.curtain{top:0;bottom:0;width:52%;background:repeating-linear-gradient(90deg,#8a0c24 0 26px,#b3122f 26px 52px)}.curtain.l{left:0;animation:cl 2.6s .5s ease-in forwards}.curtain.r{right:0;animation:cr 2.6s .5s ease-in forwards}@keyframes cl{to{transform:translateX(-102%)}}@keyframes cr{to{transform:translateX(102%)}}
.f-warm video{filter:sepia(.35) saturate(1.3)}.f-bw video{filter:grayscale(1) contrast(1.1)}.f-dream video{filter:brightness(1.12) saturate(1.35) blur(.4px)}.f-cool video{filter:hue-rotate(-12deg) saturate(1.1) brightness(1.05)}.f-bright video{filter:brightness(1.5) contrast(.95)}
.r-gold{outline:5px solid #ffd66b;outline-offset:-5px}.r-dots{outline:6px dotted #fff;outline-offset:-6px}.r-pink{outline:6px double #ff9db4;outline-offset:-6px}
.h-round{border-radius:50%!important;aspect-ratio:1!important}.h-heart{aspect-ratio:1!important;-webkit-mask:var(--heart) center/100% 100% no-repeat;mask:var(--heart) center/100% 100% no-repeat}
.stick{position:absolute;left:50%;top:-2%;translate:-50% 0;font-size:clamp(26px,9vw,54px);pointer-events:none;line-height:1}
.nomirror #me{transform:none!important}.swapped .cam:nth-child(1){order:2}.swapped .cam:nth-child(2){order:1}.swapped #size{order:3}
.herbig:has(#wait[hidden]) .cams{display:block!important;position:relative;width:auto!important}.herbig.big:has(#wait[hidden]) .cams{position:absolute;width:clamp(150px,26vw,330px)!important}.herbig:has(#wait[hidden]) .cam:nth-child(2){position:absolute;right:22px;top:8px;width:28%;z-index:62}.herbig #size{margin-top:8px;justify-content:center}
.hideme .cam:nth-child(2){display:none}.hideme:not(.big) .cams{grid-template-columns:1fr!important}#room.herbig:not(.big):has(#wait[hidden]) .cam:first-child{height:100%;min-height:130px;max-height:none;aspect-ratio:auto!important}#room.herbig:not(.big):has(#wait[hidden]) .cam:nth-child(2){height:auto;aspect-ratio:3/4}
.bigtext .side,.bigtext .watch{zoom:1.14}.bigtext .keys{zoom:.877}.bigtext .tabs button{font-size:14px}
#bucket{position:fixed;z-index:67;left:50%;bottom:calc(var(--dock) + 14px);margin-left:-46px;width:92px;height:92px;border-radius:50%;background:var(--main);font-size:50px;padding:0;touch-action:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}#bucket small{position:absolute;bottom:-2px;font-size:12px;font-weight:700;background:#3b0818;color:#fff;border-radius:8px;padding:1px 8px}
#bucketX{position:fixed;z-index:67;left:50%;margin-left:62px;bottom:calc(var(--dock) + 36px);min-height:44px}
.popping .cam:nth-child(1){cursor:crosshair}.popping:not(.big) #toast{bottom:calc(var(--dock) + 124px)}.shake{animation:shk .28s}@keyframes shk{25%{transform:translate(-5px,3px) rotate(-1.5deg)}60%{transform:translate(5px,-3px) rotate(1.5deg)}}
.pc{width:26px;height:26px;left:0;top:0}
#ptt{position:fixed;z-index:63;right:14px;bottom:calc(var(--chat) + var(--bar) + 24px);width:84px;height:84px;border-radius:50%;background:var(--main);color:var(--onmain);touch-action:none;-webkit-user-select:none;user-select:none;padding:0}
#offer{box-shadow:var(--shade);position:fixed;z-index:70;left:50%;translate:-50% 0;top:calc(66px + env(safe-area-inset-top));background:#3a0c18;color:#fff;border-radius:20px;padding:8px 8px 8px 16px;display:flex;gap:10px;align-items:center;font-weight:600;font-size:15px;width:max-content;max-width:94vw}#offer button{min-height:42px;background:linear-gradient(135deg,#c5365b,#861531);color:#fff}
.lamps #lamps,.lamps .glow{filter:var(--lamphue,none)}.lamps #lamps{opacity:var(--lamp,1)}
@media print{body>*:not(#story),body::after{display:none!important}#story{display:block!important;color:#000}}#story{display:none}
`}));
root.style.setProperty('--heart',`url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100' preserveAspectRatio='none'%3E%3Cpath d='M50 98C-18 52 0 3 27 3c13 0 20 9 23 17C53 12 60 3 73 3c27 0 45 49-23 95Z'/%3E%3C/svg%3E")`);
const fx = el('div',{id:'fx'}); room.append(fx);
const pop = (n,ms) => { if (fx.childElementCount>60) return; fx.append(n); setTimeout(()=>n.remove(),ms); return n; };
const boom = (t,c='') => pop(el('div',{className:'boom '+c,textContent:t}),2500);
function fall(list_,n=22,size=30){ for (let i=0;i<n;i++) { const d=2.2+Math.random()*1.8, e=el('span',{className:'fall',textContent:typeof list_==='string'?list_:rand(list_)}); e.style.cssText=`left:${Math.random()*96}%;font-size:${size*(.7+Math.random()*.7)}px;animation-duration:${d}s;animation-delay:${Math.random()*1.1}s;--x:${Math.random()*80-40}px;--r:${Math.random()*500-250}deg`; pop(e,5200); } }
let offT; function offer(t,btn,f){ $('offer')?.remove(); clearTimeout(offT); const o=el('div',{id:'offer'},t,B(btn,()=>{ o.remove(); f(); })); room.append(o); offT=setTimeout(()=>o.remove(),9000); }

/* ---- Sounds, made on the spot so there is nothing to download ---- */
let noiseBuf; const noise = () => { const a=X.audio; if (!noiseBuf) { noiseBuf=a.createBuffer(1,a.sampleRate*2,a.sampleRate); const d=noiseBuf.getChannelData(0); for (let i=0;i<d.length;i++) d[i]=Math.random()*2-1; } const n=a.createBufferSource(); n.buffer=noiseBuf; return n; };
function puff(at,len,freq,vol){ const a=X.audio,n=noise(),f=a.createBiquadFilter(),g=a.createGain(),t=a.currentTime+at; f.type='bandpass'; f.frequency.value=freq; g.gain.setValueAtTime(vol,t); g.gain.exponentialRampToValueAtTime(.001,t+len); n.connect(f).connect(g).connect(a.destination); n.start(t); n.stop(t+len); }
const SOUND = {'Clap':()=>{ for (let i=0;i<26;i++) puff(i*.055+Math.random()*.04,.07,1200+Math.random()*900,.35); },'Drum roll':()=>{ for (let i=0;i<34;i++) puff(i*.045,.05,240,.25+i*.012); puff(1.6,.5,900,.5); },'Ta-da':()=>{ beep(523,.15); setTimeout(()=>{ beep(659,.6); beep(784,.6); beep(1046,.6); },170); },'Sad':()=>[392,370,349,330].forEach((f,i)=>setTimeout(()=>beep(f,.35),i*320)),'Boo':()=>{ beep(140,.8); beep(148,.8); },'Kiss':()=>puff(0,.09,2600,.5)};

/* ---- Things that happen on both phones: name -> what to draw ---- */
const SCENES = {'No scene':'','Rain':'rain','Snow':'snow','Starry sky':'stars','Fireplace':'fire','Beach sunset':'beach'};
let amb; function scene(k){
  $('scene')?.remove(); amb?.forEach(x=>{ try{x.stop?.()}catch{} }); amb=null; if (!Object.values(SCENES).includes(k) || !k) return;
  const s=el('div',{id:'scene',className:'s-'+k}), n={rain:22,snow:20,stars:26,fire:16,beach:0}[k];
  for (let i=0;i<n;i++) { const e=el('i'), d={rain:.9,snow:9,stars:2,fire:4}[k]*(1+Math.random()*.7); e.style.cssText=`left:${Math.random()*100}%;animation-duration:${d}s;animation-delay:${-Math.random()*d}s;${k==='stars'?`top:${Math.random()*100}%`:''}`; s.append(e); }
  room.prepend(s);
  if (saved('scenesound',true) && {rain:1,fire:1,beach:1}[k]) { const a=X.audio,src=noise(),f=a.createBiquadFilter(),g=a.createGain(); src.loop=true; f.type='lowpass'; f.frequency.value={rain:1500,fire:380,beach:520}[k]; g.gain.value={rain:.03,fire:.08,beach:.05}[k]; src.connect(f).connect(g).connect(a.destination); src.start(); amb=[src]; if (k==='beach') { const l=a.createOscillator(),q=a.createGain(); l.frequency.value=.12; q.gain.value=.035; l.connect(q).connect(g.gain); l.start(); amb.push(l); } }
}
function curtains(){ pop(el('div',{className:'curtain l'}),3400); pop(el('div',{className:'curtain r'}),3400); }
let snackT; function snack(min){ clearInterval(snackT); const n=el('div',{className:'boom shout'}); n.style.animation='none'; n.style.fontSize='64px'; fx.append(n); const end=Date.now()+min*6e4, d=()=>{ const l=Math.ceil((end-Date.now())/1000); if (l<=0) { clearInterval(snackT); n.remove(); boom('🍿'); SOUND['Ta-da'](); return; } n.textContent='Snack break '+fmt(l); }; d(); snackT=setInterval(d,500); setTimeout(()=>n.style.fontSize='34px',2500); n.dataset.snack=1; }
const FX = {
  hug:(d,w)=>{ boom('🤗'); buzz([200,80,300,80,500]); fall(['💛','🧡'],10); },
  kiss:()=>{ boom('💋'); SOUND.Kiss(); buzz(80); fall(['💋','❤️'],12); },
  night:(d,w)=>{ X.lamps(true); const s=pop(el('div',{className:'sheet'},'Good night',el('span',{textContent:w==='me'?X.them:'from '+X.them}),'🌙'),6000); setTimeout(()=>{ if (s) s.style.cssText='transition:opacity 1.5s;opacity:0'; },4300); },
  rain:d=>isEmoji(d)&&fall(d), confetti:()=>fall(['🎊','🎉','✨','🟡','🔴','🔵','🟢'],30,22), popcorn:()=>fall('🍿',24,34),
  sound:d=>SOUND[d]?.(), shout:d=>boom(S(d,60),'shout'),
  compliment:(d,w)=>w==='them'?popup('For you',[P(S(d)),P('Love, '+X.them)]):toast('Sent with love'),
  scene:d=>scene(S(d,9)), curtain:curtains, snack:d=>snack(Math.min(30,Math.max(1,d|0))),
  hue:d=>lampLook(d), who:d=>popup('Who picks?',[P(`${d==='a'===(X.role==='a')?X.me:X.them} picks the next film.`),P('No arguing!')]),
  text:d=>popup(S(d?.[0],40),P(S(d?.[1],200))), spin:d=>wheel(d), tz:d=>{ theirTz=d|0; }
};
const both = (f,d) => { FX[f](d,'me'); send({k:'fx',f,d}); };
hooks.msg.fx = m => { if (Object.hasOwn(FX,m.f)) FX[m.f](m.d,'them'); };
let theirTz = null;

/* ---- Touch through the screen ---- */
let tail, touching=null, there=null, touchT=0, met=0;
function touchOpen(quiet){
  if ($('touch')) return; if (!need()) return;
  const t=el('div',{id:'touch'}), me=el('div',{className:'tip me'}), them=el('div',{className:'tip them'}), hint=P(`Put a finger down and find ${X.them}`);
  const at=(n,q)=>{ n.classList.toggle('on',!!q); if (q) n.style.transform=`translate3d(${q[0]*t.clientWidth}px,${q[1]*t.clientHeight}px,0)`; };
  const check=()=>{ if (!touching||!there) { met=0; return; } const dx=(touching[0]-there[0])*t.clientWidth, dy=(touching[1]-there[1])*t.clientHeight; if (Math.hypot(dx,dy)<52) { if (!met||performance.now()-met>1100) { met=performance.now(); const b=el('div',{className:'burst'}); b.style.left=touching[0]*t.clientWidth+'px'; b.style.top=touching[1]*t.clientHeight+'px'; t.append(b); setTimeout(()=>b.remove(),900); beep(660,.3); setTimeout(()=>beep(990,.4),90); buzz([60,40,120]); hint.textContent='There you are'; hooks.met?.(); } } else met=0; };
  const mv=e=>{ const q=t.getBoundingClientRect(); touching=[(e.clientX-q.left)/q.width,(e.clientY-q.top)/q.height]; at(me,touching); check(); clearTimeout(tail); const go=()=>{ if (!touching) return; touchT=performance.now(); send({k:'tc',x:+touching[0].toFixed(3),y:+touching[1].toFixed(3)}); }; if (performance.now()-touchT>45) go(); else tail=setTimeout(go,45); }; // always send where the finger ends up
  const up=()=>{ clearTimeout(tail); touching=null; at(me,null); send({k:'tc'}); };
  t.addEventListener('pointerdown',e=>{ if (e.target.closest('button')) return; t.setPointerCapture(e.pointerId); mv(e); }); t.addEventListener('pointermove',e=>{ if (touching) mv(e); }); t.addEventListener('pointerup',up); t.addEventListener('pointercancel',up);
  t.append(hint,them,me,B('Done',()=>{ up(); t.remove(); hooks.touch=null; send({k:'tc',end:1}); })); room.append(t);
  hooks.touch=q=>{ there=q; at(them,q); check(); }; if (there) hooks.touch(there); if (!quiet) send({k:'tc',open:1});
}
hooks.msg.tc = m => { if (m.open) { if (!$('touch')) offer(X.them+' is reaching out','Touch',()=>touchOpen(true)); return; } there = m.x>=0&&m.x<=1&&m.y>=0&&m.y<=1 ? [m.x,m.y] : null; hooks.touch?.(there); };
{ let h; const c=$('them').parentElement; c.style.webkitTouchCallout='none'; c.addEventListener('contextmenu',e=>e.preventDefault()); c.addEventListener('pointerdown',()=>{ h=setTimeout(()=>X.live&&touchOpen(),650); }); for (const t of ['pointerup','pointercancel','pointerleave']) c.addEventListener(t,()=>clearTimeout(h)); }

/* ---- Popcorn: flick the bucket at their face, or just tap their face. They see it land on them. ---- */
const KERNEL='<svg viewBox="0 0 26 26" width="26" height="26"><g fill="#fff3d0" stroke="#e2b65c" stroke-width="1"><circle cx="9" cy="10" r="6"/><circle cx="17" cy="9" r="6"/><circle cx="18" cy="17" r="6"/><circle cx="9" cy="18" r="6"/></g><circle cx="13" cy="14" r="3.500" fill="#f0b845"/></svg>';
let hits=0, gotHit=0;
const face = w => $(w==='me'?'me':'them').parentElement;
function kernel(from,to,hit){ // positions in screen pixels; one element, moved only by transform
  const k=el('i',{className:'pc',innerHTML:KERNEL}); if (!pop(k,hit?5200:900)) return;
  const mx=(from.x+to.x)/2+(Math.random()*60-30), my=Math.min(from.y,to.y)-70-Math.random()*60, at=(p,r,s)=>`translate3d(${p.x-13}px,${p.y-13}px,0) rotate(${r}deg) scale(${s})`;
  k.animate([{transform:at(from,0,1.5)},{transform:at({x:mx,y:my},300,1.25),easing:'ease-in'},{transform:at(to,640,1)}],{duration:430,fill:'forwards',easing:'ease-out'});
  if (!hit) return; setTimeout(()=>{ puff(0,.05,2300,.35); hit.classList.remove('shake'); void hit.offsetWidth; hit.classList.add('shake'); const dx=Math.random()*70-35; k.animate([{transform:at(to,640,1)},{transform:at({x:to.x+dx*.4,y:to.y-26},700,1)},{transform:at({x:to.x+dx,y:to.y+18},760,1),offset:.12},{transform:at({x:to.x+dx,y:to.y+34},790,1),opacity:1,offset:.8},{transform:at({x:to.x+dx,y:to.y+60},820,1),opacity:0}],{duration:4600,fill:'forwards'}); },430);
}
const spot = (cam,x,y) => { const q=cam.getBoundingClientRect(); return {x:q.left+q.width*x,y:q.top+q.height*y}; };
function toss(x,y,from){ hits++; kernel(from,spot(face('them'),x,y),face('them')); buzz(20); send({k:'pop',x:+x.toFixed(2),y:+y.toFixed(2)}); const c=$('bucket')?.querySelector('small'); if (c) c.textContent=hits; if (hits%15===0) both('popcorn'); }
hooks.msg.pop = m => { const x=Math.min(.95,Math.max(.05,+m.x||.5)), y=Math.min(.95,Math.max(.05,+m.y||.5)); gotHit++; kernel(spot(face('them'),.5,.6),spot(face('me'),x,y),face('me')); buzz(35); if (gotHit===1||gotHit%12===0) if (!$('bucket')) offer(X.them+' is throwing popcorn at you!','Fight back',popcorn); };
function popcorn(){
  if ($('bucket')) return; if (!need()) return; close(); hits=0; if (!X.inBig()) scrollTo({top:0,behavior:'smooth'}); room.classList.add('popping');
  const b=el('button',{type:'button',id:'bucket'},'🍿',el('small',{textContent:'0'})); b.setAttribute('aria-label','Throw popcorn'); const x=B('Done',()=>{ b.remove(); x.remove(); room.classList.remove('popping'); toast(`You landed ${hits} on ${X.them}`); }); x.id='bucketX'; room.append(b,x); toast('Flick the bucket at them, or tap their face');
  let q=null; const mid=()=>{ const r=b.getBoundingClientRect(); return {x:r.left+46,y:r.top+30}; };
  b.addEventListener('pointerdown',e=>{ q={x:e.clientX,y:e.clientY}; b.setPointerCapture(e.pointerId); e.preventDefault(); });
  b.addEventListener('pointerup',e=>{ if (!q) return; const dx=e.clientX-q.x, dy=e.clientY-q.y; q=null; const f=mid(), t=spot(face('them'),.5,.5); if (Math.hypot(dx,dy)<18) return toss(.25+Math.random()*.5,.2+Math.random()*.5,f);
    let off=Math.atan2(dy,dx)-Math.atan2(t.y-f.y,t.x-f.x); off=Math.atan2(Math.sin(off),Math.cos(off)); if (Math.abs(off)<.5) toss(Math.min(.9,Math.max(.1,.5+off*.8)),.2+Math.random()*.5,f); else { kernel(f,{x:f.x+dx*9,y:f.y+dy*9},null); toast('Missed!'); } });
  b.addEventListener('click',e=>{ if (e.detail===0) toss(.5,.4,mid()); });
}
{ const c=face('them'), on=f=>e=>{ if (!$('bucket')||e.target.closest('button')) return; e.stopImmediatePropagation(); f(e); }; c.addEventListener('pointerdown',on(e=>{ const r=c.getBoundingClientRect(), b=$('bucket').getBoundingClientRect(); toss((e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height,{x:b.left+46,y:b.top+30}); }),true); c.addEventListener('click',on(()=>{}),true); }
hooks.quiet = () => { scene(''); clearInterval(snackT); fx.replaceChildren(); $('touch')?.remove(); $('bucket')?.remove(); $('bucketX')?.remove(); $('ptt')?.remove(); savePast(); };

/* ---- Watch with past us: remember reactions, chats and laughs by the second, and float them up next time ---- */
const born = Date.now(); let past=null, pastVid='', dirty=false, lastTick=0, shownBanner='';
const pastKey = v => `ts-past-${X.room}-${v}`;
function openPast(v){ savePast(); pastVid=v; lastTick=0; try { past=JSON.parse(store.get(pastKey(v)))||[]; } catch { past=[]; } past=past.filter(e=>e&&e.t>=0&&e.d>0).sort((a,b)=>a.t-b.t); }
function savePast(){ if (dirty&&past&&pastVid&&!X.trial) store.set(pastKey(pastVid),JSON.stringify(past.slice(-400))); dirty=false; }
const tonight = {me:{},them:{}};
function remember(k,w,x){
  if (k==='r') tonight[w][x]=(tonight[w][x]||0)+1;
  if (!vidOn()||!X.want.playing) return; if (pastVid!==X.want.vid) openPast(X.want.vid);
  past.push({t:Math.round(pos()),k,w:w==='me'?X.me:X.them,m:w==='me'?1:0,x:S(x,80),d:Date.now()}); dirty=true;
}
hooks.event = (k,w,x) => remember(k,w,x);
const older = () => (past||[]).filter(e=>e.d<born-108e5);
function ghost(e){ if (e.k==='r'||e.k==='l') { const s=el('span',{textContent:e.k==='l'?'😂':S(e.x,14)}); s.style.cssText=`left:${10+Math.random()*75}%;bottom:12%;font-size:42px;animation:ghost 4s forwards;text-align:center`; s.append(el('small',{textContent:`${S(e.w,14)}, ${day(e.d)}`,style:'display:block;font-size:12px;color:#fff;text-shadow:0 1px 3px #000'})); pop(s,4100); } else { const g=el('div',{className:'ghost',textContent:S(e.x,80)},); g.append(el('small',{textContent:`${S(e.w,14)}, ${day(e.d)}`})); g.style.cssText=`left:${6+Math.random()*20}%;bottom:${18+Math.random()*22}%`; pop(g,4600); } }
const loud={me:0,them:0}, lastLaugh={me:0,them:0};
hooks.level = (a,b) => { for (const [w,v] of [['me',a],['them',b]]) { loud[w]=v>.82?loud[w]+1:Math.max(0,loud[w]-2); if (loud[w]>=6 && performance.now()-lastLaugh[w]>9000) { lastLaugh[w]=performance.now(); loud[w]=0; if (X.lit()) X.flare(w); remember('l',w,'laugh'); } } };
function pastCard(){
  const on=saved('past',true), o=older(), v=vidOn();
  popup('Watch with past us',[P('While you watch on YouTube, the app quietly remembers your emojis, chats and big laughs, second by second. Next time you play that film, they float up again with the date.'),
    P(!v?'Play a video to start remembering.':o.length?`You have ${o.length} memories in this one, from ${day(o[0].d)}.`:`${(past||[]).length} moments saved from tonight so far. They appear when you watch it again another day.`),
    B(on?'It is on. Turn off':'It is off. Turn on',()=>{ keep('past',!on); X.trial||pastCard(); },on?'':'on'), B('Show me what it looks like',()=>{ close(); [['r','😂'],['c','I knew it was him!'],['r','❤️'],['c','Pause, I need snacks']].forEach(([k,x],i)=>setTimeout(()=>ghost({k,x,w:i%2?X.me:X.them,d:Date.now()-31e9}),i*1100)); })]);
}
function peaks(){
  if (!vidOn()) return toast('Play a video first'); const len=X.yt.getDuration?.()||600, n=30, b=Array(n).fill(0); for (const e of past||[]) b[Math.min(n-1,e.t/len*n|0)]+=e.k==='c'?1:2; const top=Math.max(...b);
  popup('Where our hearts jumped',top?[P('Tall bars are where you both reacted most. Tap one to watch it again.'),el('div',{className:'peaks'},...b.map((v,i)=>{ const q=B('',()=>{ close(); change({t:i*len/n,playing:true}); }); q.style.height=8+v/top*92+'%'; q.setAttribute('aria-label',`Go to ${fmt(i*len/n)}`); return q; }))]:P('No reactions in this one yet. Send some emojis while it plays.'));
}

/* ---- Moments, love notes, bookmarks, loop, sleep: all share one quiet tick ---- */
let loop=null, sleepAt=0, lastSaved=0, seenLove=new Set(), curVid='';
function jumpTo(v,t){ close(); X.want.vid===v&&X.want.mode==='yt' ? change({t,playing:true}) : change({mode:'yt',vid:v,playing:true,t,base:0}); }
function moments(){
  const L=items('mom').reverse(), i=input('What happened? (optional)');
  popup('Moments',[...(vidOn()?[i,B('Save this moment, '+fmt(pos()),()=>{ put('x:mom:'+uidy(),{k:'x',of:'mom',vid:X.want.vid,at:Math.round(pos()),t:i.value||'A moment',j:JSON.stringify({f:title(),d:Date.now()}),who:X.me}); toast('Moment saved'); moments(); },'on')]:[P('Play a video, then save the scenes you love.')]),
    ...L.slice(0,40).map(([id,x])=>{ let f=''; try{ f=JSON.parse(x.j).f; }catch{} return el('div',{className:'line'},B(`${fmt(x.at)}  ${x.t}  (${S(f,28)})`,()=>jumpTo(x.vid,x.at)),B('✕',()=>{ put(id,{del:true}); setTimeout(moments,60); })); })]);
}
function loveNote(){
  if (!vidOn()) return toast('Play a video first'); const t=input('What should it say?'), m=input('Minute, like 12:30',fmt(pos()+60));
  popup('Hide a love note',[P(`It stays secret until the film reaches that minute. Then it appears for ${X.them}.`),t,m,B('Hide it',()=>{ const q=m.value.trim().split(':').map(Number); if (!t.value.trim()||q.some(isNaN)||q.length>3) return toast('Add a message and a time like 12:30'); const at=q.length===1?q[0]*60:q.reduce((a,b)=>a*60+b); put('x:love:'+uidy(),{k:'x',of:'love',vid:X.want.vid,at,t:S(t.value,100),by:uid,who:X.me}); close(); toast('Hidden at '+fmt(at)); },'on')]);
}
hooks.us = () => {};
setInterval(()=>{
  if (document.hidden) return;
  if (sleepAt && Date.now()>sleepAt) { sleepAt=0; if (X.want.playing) change({playing:false}); X.lamps(true); toast('Sleep timer: good night'); }
  const w=X.want; if (w.mode!=='yt'||!w.vid) return;
  if (curVid!==w.vid) { const v=curVid=w.vid; loop=null; openPast(v);
    const bm=X.us['x:bm:'+v]; if (bm&&!bm.del&&bm.at>40&&pos()<15) offer('You stopped at '+fmt(bm.at),'Carry on',()=>change({t:bm.at,playing:true}));
    if (saved('curtains',false)) curtains(); const o=older(); if (o.length&&saved('past',true)&&shownBanner!==v) { shownBanner=v; setTimeout(()=>toast(`Past you is here. You watched this on ${day(o[0].d)}`),3800); } }
  if (!w.playing) { if (dirty) savePast(); return; }
  const t=pos();
  if (loop && t>=loop.b && (X.role==='a'||!X.live)) change({t:loop.a});
  if (lastTick && t>lastTick && t-lastTick<3) {
    if (saved('past',true)) { let n=0; for (const e of past) { if (e.t>t) break; if (e.t>lastTick&&e.d<born-108e5&&n++<3) ghost(e); } }
    for (const [id,x] of items('love')) if (x.vid===w.vid&&x.by!==uid&&x.at>lastTick&&x.at<=t+.01&&!seenLove.has(id)) { seenLove.add(id); const n=el('div',{className:'ghost'},x.t,el('small',{textContent:'A hidden note from '+x.who})); n.style.cssText='left:50%;top:30%;translate:-50% 0;font-size:21px;padding:14px 20px;animation-duration:9s;text-align:center'; pop(n,9000); fall(['❤️','💌'],12); beep(784,.3); }
  }
  lastTick=t;
  if (X.live && Date.now()-lastSaved>60000 && X.role==='a' && t>40) { lastSaved=Date.now(); const L=X.yt?.getDuration?.()||0; put('x:bm:'+w.vid,{k:'x',of:'bm',vid:w.vid,at:L&&t>L*.93?0:Math.round(t)}); savePast(); store.set('ts-mins',String((+store.get('ts-mins')||0)+1)); }
},500);
addEventListener('pagehide',savePast);
hooks.msg.loop = m => { loop = m.a>=0&&m.b>m.a ? {a:+m.a,b:+m.b} : null; toast(loop?`${X.them} is looping ${fmt(loop.a)} to ${fmt(loop.b)}`:'Loop is off'); };
let loopA=null; function loopCard(){ if (!vidOn()) return toast('Play a video first'); const set=l=>{ loop=l; send({k:'loop',...(l||{})}); loopA=null; close(); toast(l?`Looping ${fmt(l.a)} to ${fmt(l.b)}`:'Loop is off'); };
  popup('Loop a scene',[B('Loop the last 15 seconds',()=>set({a:Math.max(0,pos()-15),b:pos()}),'on'),B(loopA===null?'Start here, '+fmt(pos()):'End here, '+fmt(pos()),()=>{ if (loopA===null) { loopA=pos(); close(); toast('Open this again at the end of the scene'); } else if (pos()-loopA>1) set({a:loopA,b:pos()}); else toast('Watch a little further first'); }),...(loop?[B('Stop looping',()=>set(null))]:[])]); }

/* ---- Movie ticket ---- */
function ticket(){
  const f=input('Film'), w=input('When','','datetime-local'); if (X.us.night&&!X.us.night.del) { const d=new Date(X.us.night.at-new Date().getTimezoneOffset()*6e4); w.value=d.toISOString().slice(0,16); }
  popup('Movie ticket',[f,w,B('Make the ticket',()=>{ if (!f.value.trim()||!w.value) return toast('Add a film and a time');
    const c=el('canvas',{width:1100,height:480}), g=c.getContext('2d'), at=new Date(w.value); g.fillStyle='#b3122f'; g.fillRect(0,0,1100,480); g.fillStyle='#fff6e6'; g.beginPath(); g.roundRect(30,30,1040,420,26); g.fill(); g.fillStyle='#b3122f'; for (const y of [30,450]) { g.beginPath(); g.arc(800,y,26,0,7); g.fill(); } g.strokeStyle='#d42643'; g.setLineDash([10,12]); g.lineWidth=4; g.beginPath(); g.moveTo(800,70); g.lineTo(800,410); g.stroke();
    g.fillStyle='#d42643'; g.font='30px Figtree,sans-serif'; g.fillText('Admit two',76,100); g.fillStyle='#4a0a18'; let z=72; do g.font=`${z-=3}px "Playfair Display",Georgia,serif`; while (g.measureText(f.value).width>680&&z>26); g.fillText(f.value,74,190,690); g.font='36px Figtree,sans-serif'; g.fillText(at.toLocaleString(undefined,{weekday:'long',day:'numeric',month:'long'}),76,270); g.fillText(at.toLocaleString(undefined,{hour:'numeric',minute:'2-digit'}),76,320); g.fillText(`${X.me} & ${X.them==='Your person'?'you':X.them}`,76,400,690); g.save(); g.translate(935,240); g.rotate(-Math.PI/2); g.textAlign='center'; g.font='46px "Playfair Display",Georgia,serif'; g.fillText('Two Seats',0,-20); g.font='30px Figtree,sans-serif'; g.fillText('Seats 1 and 2',0,40); g.restore();
    put('night',{k:'n',at:at.getTime(),who:X.me}); give(c,'movie-ticket.png','Your ticket'); },'on')]);
}
function give(c,name,head){ c.toBlob(b=>{ const file=new File([b],name,{type:'image/png'}), k=[el('img',{src:URL.createObjectURL(b),alt:head}),P('Hold the picture to save it.')]; if (navigator.canShare?.({files:[file]})) k.push(B('Send or save',()=>navigator.share({files:[file]}).catch(()=>{}),'on')); popup(head,k); }); }

/* ---- Faces: my look, shown on both phones ---- */
const LOOK={filter:['none','warm','bw','dream','cool','bright'],ring:['none','gold','dots','pink'],shape:['none','round','heart']}; let look={};
function dress(cam,l){ if (!cam||!l) return; for (const [k,c] of [['filter','f-'],['ring','r-'],['shape','h-']]) for (const v of LOOK[k]) cam.classList.toggle(c+v,v!=='none'&&l[k]===v); cam.querySelector('.stick')?.remove(); if (isEmoji(l.stick)) cam.append(el('span',{className:'stick',textContent:l.stick})); }
const sendLook = () => { dress($('me').parentElement,look); send({k:'look',l:look}); };
hooks.msg.look = m => dress($('them').parentElement,m.l&&typeof m.l==='object'?m.l:{});
const choose = (head,key,names) => () => popup(head,row(...LOOK[key].map((v,i)=>B(names[i],()=>{ look={...look,[key]:v}; sendLook(); choose(head,key,names)(); },(look[key]||'none')===v?'on':''))));
const flip = (c,on,off) => () => { const v=room.classList.toggle(c); const o=saved('cls',{}); o[c]=v; keep('cls',o); toast(v?on:off); window.dispatchEvent(new Event('resize')); };
const cls=saved('cls',{}); for (const c of ['nomirror','swapped','herbig','hideme','bigtext']) if (cls[c]) room.classList.add(c);
/* drag both faces in full screen */
{ const c=document.querySelector('.cams'); let q=null; c.addEventListener('pointerdown',e=>{ if (!X.inBig()||e.target.closest('button')||!e.isPrimary) return; const b=c.getBoundingClientRect(); q={x:e.clientX,y:e.clientY,l:b.left,t:b.top,on:false}; });
  addEventListener('pointermove',e=>{ if (!q||!e.isPrimary) return; const dx=e.clientX-q.x, dy=e.clientY-q.y; if (!q.on&&Math.hypot(dx,dy)<12) return; q.on=true; const b=c.getBoundingClientRect(); c.style.translate='none'; c.style.right='auto'; c.style.left=Math.min(innerWidth-b.width-4,Math.max(4,q.l+dx))+'px'; c.style.top=Math.min(innerHeight-b.height-4,Math.max(4,q.t+dy))+'px'; },{passive:true});
  for (const t of ['pointerup','pointercancel']) addEventListener(t,()=>q=null); new MutationObserver(()=>{ if (!X.inBig()) c.style.left=c.style.top=c.style.right=''; }).observe(room,{attributes:true,attributeFilter:['class']}); }
const shot = (g,id,x,y,w,h) => { const v=$(id), a=v.videoWidth, b=v.videoHeight; g.fillStyle='#8a0c24'; g.fillRect(x,y,w,h); if (!a) return; const k=Math.max(w/a,h/b); g.save(); g.beginPath(); g.rect(x,y,w,h); g.clip(); g.translate(x+w/2,y+h/2); if (id==='me'&&X.facingUser()) g.scale(-1,1); g.drawImage(v,-a*k/2,-b*k/2,a*k,b*k); g.restore(); };
function strip(){ if (!need()) return; close(); const c=el('canvas',{width:660,height:1130}), g=c.getContext('2d'); g.fillStyle='#fff6f0'; g.fillRect(0,0,660,1130); let i=0; const go=()=>{ let n=3; const t=setInterval(()=>{ if (n) { boom(String(n--),'shout'); beep(520,.08); return; } clearInterval(t); beep(880,.15); const y=20+i*265; shot(g,'them',20,y,305,250); shot(g,'me',335,y,305,250); if (++i<4) go(); else { g.fillStyle='#b3122f'; g.font='30px "Playfair Display",Georgia,serif'; g.textAlign='center'; g.fillText(`${X.them} & ${X.me}, ${day(Date.now())}`,330,1112,620); give(c,'photo-strip.png','Four of us'); } },800); }; go(); }

/* ---- Lamps, themes ---- */
function lampLook(d){ if (!d) return; const h=Math.max(-180,Math.min(180,d.h|0)), b=Math.max(.35,Math.min(1,+d.b||1)); root.style.setProperty('--lamphue',h?`hue-rotate(${h}deg)`:'none'); root.style.setProperty('--lamp',b); keep('lamp',{h,b}); }
if (saved('lamp')) lampLook(saved('lamp'));
const HUES={'Warm':0,'Rose':-55,'Gold':14,'Green':70,'Blue':170,'Violet':-120};
function lampCard(){ const c=saved('lamp',{h:0,b:1}); if (!X.lit()) { X.lamps(true); send({k:'lamps',on:true}); } popup('Lamps',[P('Colour'),row(...Object.entries(HUES).map(([n,h])=>B(n,()=>{ both('hue',{...saved('lamp',{b:1}),h}); lampCard(); },c.h===h?'on':''))),P('Brightness'),row(...[['Low',.45],['Medium',.7],['Full',1]].map(([n,b])=>B(n,()=>{ both('hue',{h:0,...saved('lamp',{}),b}); lampCard(); },c.b===b?'on':'')))]); }
const DARK='--bg:#ffffff17;--panel:#ffffff1c;--line:#ffffff33;--ink:#fff4ec;--dim:#f3d5cf;--soft:#ffd0b8;--sel:#fff1ea;--onsel:#4a0a18;--main:#ffd66b;--onmain:#3b0818;--shade:0 6px 28px #0005;color-scheme:dark;';
const THEMES={'Blush':'','Maroon':DARK+'--page:#7c1429;--mesh:radial-gradient(90% 45% at 100% 0,#97203a,#0000),radial-gradient(90% 45% at 0 100%,#470513,#0000);--velvet:#7c1429;--deep:#470513;--hero:linear-gradient(135deg,#97203a,#470513);','Classic red':DARK+'--page:#b5182e;--mesh:radial-gradient(90% 45% at 100% 0,#d42643,#0000),radial-gradient(90% 45% at 0 100%,#6d071b,#0000);--velvet:#b3122f;--deep:#6d071b;--hero:linear-gradient(135deg,#d42643,#6d071b);','Rose':DARK+'--page:#ab2459;--mesh:radial-gradient(90% 45% at 100% 0,#c92f70,#0000),radial-gradient(90% 45% at 0 100%,#5f0a31,#0000);--velvet:#a81e5b;--deep:#5f0a31;--hero:linear-gradient(135deg,#c92f70,#5f0a31);','Royal blue':DARK+'--page:#2042a6;--mesh:radial-gradient(90% 45% at 100% 0,#2f58d0,#0000),radial-gradient(90% 45% at 0 100%,#0d1f5c,#0000);--velvet:#1c3fa8;--deep:#0d1f5c;--hero:linear-gradient(135deg,#2f58d0,#0d1f5c);','Emerald':DARK+'--page:#0f6f4b;--mesh:radial-gradient(90% 45% at 100% 0,#118059,#0000),radial-gradient(90% 45% at 0 100%,#053527,#0000);--velvet:#0c6b4c;--deep:#053527;--hero:linear-gradient(135deg,#118059,#053527);','Sunset':DARK+'--page:#b5450f;--mesh:radial-gradient(90% 45% at 100% 0,#c24a14,#0000),radial-gradient(90% 45% at 0 100%,#652004,#0000);--velvet:#b3400e;--deep:#652004;--hero:linear-gradient(135deg,#c24a14,#652004);','Violet':DARK+'--page:#5e2f9d;--mesh:radial-gradient(90% 45% at 100% 0,#7440c0,#0000),radial-gradient(90% 45% at 0 100%,#30125b,#0000);--velvet:#5b2aa0;--deep:#30125b;--hero:linear-gradient(135deg,#7440c0,#30125b);'};
const themeTag=$('themeCss'); const theme = n => { if (!(n in THEMES)) return; themeTag.textContent=THEMES[n]?`:root:not(.lamps){${THEMES[n]}--panelbg:var(--page)}:root:not(.lamps) #lobby svg path[fill="#fff"]:not([stroke]){fill:var(--page)}:root:not(.lamps) #dock{background:var(--deep)}`:''; if (!X.trial) store.set('ts-theme-css',themeTag.textContent); keep('theme',n); if (!X.lit()) document.querySelector('meta[name=theme-color]').content=(THEMES[n].match(/--page:(#\w+)/)||[])[1]||'#fbe4e5'; }; theme(saved('theme','Blush'));
hooks.colours = () => popup('Colours',[P('This changes your phone only.'),el('div',{className:'tiles'},...Object.keys(THEMES).map(n=>{ const c=(THEMES[n].match(/--page:(#\w+)/)||[])[1]||'#f8c3d0', b=el('button',{type:'button',onclick(){ if (X.lit()) X.lamps(false); theme(n); hooks.colours(); }},el('b',{style:`width:34px;height:34px;border-radius:50%;background:${c};box-shadow:0 0 0 2px #fff,0 0 0 3px #0003`}),n); if (saved('theme','Blush')===n) b.className='on'; return b; }))]);

/* ---- Chat extras ---- */
let replyTo='', secret=false; const lines=new Map();
hooks.outgoing = () => { const o={}; if (replyTo) o.re=replyTo; if (secret) o.sec=1; replyTo=''; secret=false; $('chatIn').placeholder='Message'; return o; };
hooks.chat = (p,m,w) => {
  if (m.re) p.prepend(el('span',{className:'re',textContent:S(m.re,80)})); if (m.id) { lines.set(S(m.id,12),p); p.dataset.id=S(m.id,12); } p.dataset.t=S(m.t,80);
  if (m.sec&&w==='them') { const t=p.lastChild, s=el('span',{className:'sec',textContent:t.textContent}); t.replaceWith(s); s.onclick=e=>{ e.stopPropagation(); s.classList.remove('sec'); s.onclick=null; }; } else remember('c',w,m.t);
  $('typing').textContent='';
};
$('log').addEventListener('click',e=>{ const p=e.target.closest('#log>p[data-id]'); if (!p||e.target.closest('button')) return; const had=p.querySelector('.acts'); $('log').querySelectorAll('.acts').forEach(x=>x.remove()); if (had) return; const id=p.dataset.id, re=x=>B(x,()=>{ got(id,x); send({k:'cr',id,e:x}); p.querySelector('.acts')?.remove(); }); p.append(el('span',{className:'acts'},re('❤️'),re('😂'),re('👍'),re('😮'),B('Reply',()=>{ replyTo=p.dataset.t; $('chatIn').placeholder='Replying: '+S(replyTo,24); p.querySelector('.acts')?.remove(); $('chatIn').focus(); }))); });
const got = (id,x) => { const p=lines.get(id); if (!p||!isEmoji(x)) return; p.querySelector('.got')?.remove(); p.append(el('span',{className:'got',textContent:x})); }; hooks.msg.cr = m => got(S(m.id,12),m.e);
const typing=el('p',{id:'typing'}); $('log').after(typing); let tyT=0, tyOff; for (const i of ['chatIn','miniIn']) $(i).addEventListener('input',()=>{ if (X.live&&performance.now()-tyT>1800) { tyT=performance.now(); send({k:'ty'}); } }); hooks.msg.ty = () => { typing.textContent=X.them+' is typing'; clearTimeout(tyOff); tyOff=setTimeout(()=>typing.textContent='',3000); };
/* photos travel in small pieces so the call stays smooth */
const parts=new Map(); const addPic=(u,w)=>{ const p=el('p',{},el('b',{textContent:(w==='me'?'You':X.them)+' '}),el('img',{src:u,alt:'Photo'})); $('log').append(p); setTimeout(()=>$('log').scrollTop=1e6,60); };
hooks.msg.ph = m => { const n=m.n|0,i=m.i|0,id=S(m.id,12); if (n<1||n>200||i<0||i>=n) return; const a=parts.get(id)||[]; a[i]=S(m.d,8000); parts.set(id,a); if (Object.keys(a).length===n) { parts.delete(id); const u=a.join(''); if (/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(u)) { addPic(u,'them'); toast(X.them+' sent a photo'); X.badge('chat'); } } if (parts.size>3) parts.delete(parts.keys().next().value); };
function sendPic(){ if (!need()) return; const f=el('input',{type:'file',accept:'image/*'}); f.onchange=async()=>{ try { const b=await createImageBitmap(f.files[0]), k=Math.min(1,640/Math.max(b.width,b.height)), c=el('canvas',{width:b.width*k|0,height:b.height*k|0}); c.getContext('2d').drawImage(b,0,0,c.width,c.height); const u=c.toDataURL('image/jpeg',.7), z=7000, n=Math.ceil(u.length/z), id=uidy(); addPic(u,'me'); X.tabTo('chat'); for (let i=0;i<n;i++) { send({k:'ph',id,i,n,d:u.slice(i*z,i*z+z)}); await new Promise(r=>setTimeout(r,25)); } } catch { toast('That picture could not be opened'); } }; f.click(); }
const QUICK={English:['Miss you','Haha','Snack break?','Go back a bit','Louder please','One more?'],Hinglish:['Miss you yaar','Arre wah!','Thoda ruko','Peeche karo','Awaaz badhao','Ek aur?'],'हिंदी':['याद आ रही है','वाह!','थोड़ा रुको','पीछे करो','आवाज़ बढ़ाओ','एक और?']};
function drawQuick(){ const own=saved('quick',[]), set=QUICK[saved('qset','English')]||QUICK.English; $('quick').replaceChildren(...[...own,...set].map(t=>B(t,()=>{ $('chatIn').value=t; $('chatForm').requestSubmit(); }))); }
if (store.get('ts-f-quick')||store.get('ts-f-qset')) drawQuick();
function quickCard(){ const i=input('Your own quick reply'), own=saved('quick',[]); popup('Quick replies',[row(...Object.keys(QUICK).map(k=>B(k,()=>{ keep('qset',k); drawQuick(); quickCard(); },saved('qset','English')===k?'on':''))),el('div',{className:'line'},i,B('Add',()=>{ if (i.value.trim()) { keep('quick',[S(i.value,40),...own].slice(0,8)); drawQuick(); quickCard(); } })),...own.map((t,n)=>el('div',{className:'line'},P(t),B('✕',()=>{ keep('quick',own.filter((_,j)=>j!==n)); drawQuick(); quickCard(); })))]); }
function drawReact(){ const L=saved('emoji',null); if (L) document.querySelectorAll('#react button').forEach((b,i)=>{ if (isEmoji(L[i])) b.textContent=L[i]; }); } drawReact();
function emojiCard(){ const i=input('Paste up to 8 emojis',(saved('emoji',X.EMOJI)).join('')); popup('Your emoji bar',[i,B('Save',()=>{ const a=[...new Intl.Segmenter().segment(i.value)].map(x=>x.segment).filter(isEmoji).slice(0,8); if (a.length<8) return toast('Choose 8 emojis'); keep('emoji',a); drawReact(); close(); },'on')]); }

/* ---- Shared lists ---- */
const LISTS={bucket:'Our bucket list',promise:'Promise jar',snacks:'Snack list',todo:'To-do together'};
const listCard = n => () => { const i=input('Add something'), L=items('l-'+n); const add=()=>{ if (i.value.trim()) { put('x:l-'+n+':'+uidy(),{k:'x',of:'l-'+n,t:i.value.trim(),at:Date.now(),who:X.me,n:0}); listCard(n)(); } }; i.onkeydown=e=>{ if (e.key==='Enter') add(); }; popup(LISTS[n],[el('div',{className:'line'},i,B('Add',add,'on')),...L.map(([id,x])=>el('div',{className:'line'},B((x.n?'✓ ':'')+x.t,()=>{ put(id,{n:x.n?0:1}); listCard(n)(); },x.n?'on':''),B('✕',()=>{ put(id,{del:true}); listCard(n)(); })))]); };
const dateCard = (id,head,ask,text) => () => { const x=X.us['x:'+id], d=input(ask,x&&!x.del?new Date(x.at-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,10):'','date'); popup(head,[P(x&&!x.del?text(x.at):ask),d,B('Save',()=>{ const t=new Date(d.value+'T00:00').getTime(); if (!t) return toast('Pick a date'); put('x:'+id,{k:'x',of:id,at:t}); dateCard(id,head,ask,text)(); },'on')]); };
const days = t => Math.round((new Date().setHours(0,0,0,0)-t)/864e5);

/* ---- Games. "Lock" games: both answer, then both see ---- */
const DECK={
 rather:{name:'Would you rather',q:[['Live by the beach','Live in the hills'],['Only comedies forever','Only thrillers forever'],['Read my mind','See our future'],['Cook every day','Clean every day'],['Dance at every party','Sing at every party'],['Travel by train','Travel by road'],['Breakfast in bed','Midnight snacks'],['Relive our first date','Skip to our tenth anniversary'],['Lose your phone for a week','Lose TV for a month'],['A tiny home in a big city','A big home in a tiny town']]},
 emoji:{name:'Emoji film quiz',q:[['🚢🧊💔',['Titanic','Jaws','Life of Pi','Cast Away'],0],['🦁👑',['Madagascar','The Lion King','Jungle Book','Zootopia'],1],['🚂👰🌾🇮🇳',['Jab We Met','Chennai Express','Dilwale Dulhania Le Jayenge','Swades'],2],['👻🔫🏙️',['Ghostbusters','The Ring','Stree','Casper'],0],['🐀👨‍🍳🇫🇷',['Paddington','Ratatouille','Babe','Up'],1],['🎈🏠👴',['Up','It','Coco','Klaus'],0],['🏏🌧️🇬🇧',['83','Lagaan','Iqbal','M.S. Dhoni'],1],['🧊👸⛄',['Tangled','Brave','Frozen','Moana'],2],['🐯🚣🌊',['Life of Pi','Jaws','Moana','Titanic'],0],['🤼‍♀️👨‍👧‍👧🥇',['Sultan','Mary Kom','Dangal','Chak De! India'],2]]},
 rps:{name:'Rock, paper, scissors',q:[['',['✊ Rock','✋ Paper','✌️ Scissors']]]}
};
let G=null; const score={me:0,them:0};
function lockStart(g,i){ G={g,i,me:null,them:null}; lockDraw(); }
function lockNew(g){ if (!need()) return; const i=Math.random()*DECK[g].q.length|0; lockStart(g,i); send({k:'g',g:'lock',s:g,i}); }
function lockDraw(){ const {g,i}=G, D=DECK[g], q=D.q[i], opts=g==='rather'?q:q[1], done=G.me!==null&&G.them!==null, right=g==='emoji'?q[2]:-1; let end='';
  if (done&&!G.done) { G.done=true; if (right>=0) { if (G.me===right) score.me++; if (G.them===right) score.them++; } if (g==='rps') { const d=(G.me-G.them+3)%3; if (d===1) score.me++; if (d===2) score.them++; if (d) beep(d===1?880:300,.3); } if (g==='rather'&&G.me===G.them) fall('❤️',10); }
  if (done) end = right>=0?`${opts[right]}. You: ${score.me}, ${X.them}: ${score.them}`:g==='rps'?(G.me===G.them?'A draw!':(G.me-G.them+3)%3===1?'You win!':X.them+' wins!')+` You ${score.me}, ${X.them} ${score.them}`:G.me===G.them?'You think alike!':'Now convince each other!';
  popup(D.name,[...(g==='rather'||!q[0]?[]:[Object.assign(P(q[0]),{style:g==='emoji'?'font-size:44px;text-align:center':'font-weight:600'})]),...opts.map((o,n)=>B(o+(done?(G.me===n?'  You':'')+(G.them===n?'  '+X.them:''):''),()=>{ if (G.me===null) { G.me=n; send({k:'g',g:'pick',a:n}); lockDraw(); } },done?(right===n?'on':''):G.me===n?'on':'')),P(done?end:G.me!==null?`Locked in. Waiting for ${X.them}`:G.them!==null?`${X.them} has answered. Your turn!`:'Pick one. You both see it only when you have both answered.'),...(done?[B('Next',()=>lockNew(g),'on')]:[])]); }
/* tic-tac-toe */
let T=null; const WIN=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
function ttt(b,turn){ T={b,turn}; const mine=X.role, w=WIN.find(l=>b[l[0]]!=='.'&&l.every(i=>b[i]===b[l[0]])), full=!b.includes('.'), over=w||full; if (w&&b[w[0]]===mine) fall('🎉',14);
  popup('Tic-tac-toe',[P(w?(b[w[0]]===mine?'You win!':X.them+' wins! Loser picks the film.'):full?'A draw!':turn===mine?'Your turn':`${X.them}'s turn`),el('div',{className:'g3'},...[...b].map((c,i)=>{ const q=B(c==='.'?'':c==='a'?'❤️':'⭐',()=>{ if (over||c!=='.'||T.turn!==mine) return; const n=b.slice(0,i)+mine+b.slice(i+1), t=mine==='a'?'b':'a'; send({k:'g',g:'ttt',b:n,t}); ttt(n,t); },w?.includes(i)?'on':''); q.setAttribute('aria-label',`Square ${i+1}`); return q; })),...(over?[B('Play again',()=>{ const t=turn; send({k:'g',g:'ttt',b:'.........',t}); ttt('.........',t); },'on')]:[])]); }
/* memory */
let M=null; const FACES=['🍿','🎬','❤️','⭐','🌙','🎈'];
function memory(s,mine){ M=s; const me=X.role, over=s.found.length===12; popup('Memory cards',[P(over?`Done! You ${s.pts[me]}, ${X.them} ${s.pts[me==='a'?'b':'a']}`:s.turn===me?'Your turn: find two that match':`${X.them}'s turn`),el('div',{className:'g4'},...s.deck.map((f,i)=>{ const up=s.open.includes(i)||s.found.includes(i); const q=B(up?FACES[f]:'',()=>{ if (up||s.turn!==me||s.open.length>1) return; const n={...s,open:[...s.open,i]}; push(n); if (n.open.length===2) setTimeout(()=>{ const [a,b]=n.open, hit=n.deck[a]===n.deck[b]; push({...n,open:[],found:hit?[...n.found,a,b]:n.found,turn:hit?me:me==='a'?'b':'a',pts:{...n.pts,[me]:n.pts[me]+(hit?1:0)}}); },1000); },s.found.includes(i)?'on':''); q.setAttribute('aria-label',`Card ${i+1}`); return q; })),...(over?[B('Play again',memNew,'on')]:[])]); }
const push = s => { send({k:'g',g:'mem',s}); memory(s); }, memNew = () => push({deck:mix([0,1,2,3,4,5,0,1,2,3,4,5]),open:[],found:[],turn:X.role,pts:{a:0,b:0}});
/* guess the film, together */
const FILMS=['SHOLAY','INCEPTION','TITANIC','DANGAL','AVATAR','LAGAAN','FROZEN','ROCKSTAR','JOKER','QUEEN','BARFI','GLADIATOR','TAMASHA','INTERSTELLAR','SWADES','COCO'];
function hang(i,g){ const w=FILMS[i], bad=[...g].filter(c=>!w.includes(c)).length, won=[...w].every(c=>g.includes(c)), over=won||bad>6; popup('Guess the film',[Object.assign(P([...w].map(c=>g.includes(c)||over?c:'_').join(' ')),{style:'font-size:26px;letter-spacing:2px;text-align:center'}),P(won?'You got it together!':over?'Out of guesses!':`Work together. ${7-bad} wrong guesses left.`),over?B('Another one',()=>hangNew(),'on'):el('div',{className:'abc'},...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map(c=>{ const q=B(c,()=>{ send({k:'g',g:'hang',i,s:g+c}); hang(i,g+c); },g.includes(c)&&w.includes(c)?'on':''); q.disabled=g.includes(c); return q; }))]); if (won) fall('🎬',12); }
const hangNew = () => { const i=Math.random()*FILMS.length|0; send({k:'g',g:'hang',i,s:''}); hang(i,''); };
/* bingo, own card */
const BINGO=['Someone cries','A phone rings','Rain scene','A chase','Slow motion','Big secret','Someone eats','A song starts','Plot twist','A kiss','Door slams','Bad joke','A fight','Someone lies','Sunset','Old photo']; let bingo=null, bingoDone=false;
function bingoCard(n){ if (n||!bingo) { bingo=mix(BINGO).slice(0,9).map(t=>({t,on:false})); bingoDone=false; } popup('Movie bingo',[P('Tap when it happens. First full line wins!'),el('div',{className:'g3 words'},...bingo.map(c=>B(c.t,()=>{ c.on=!c.on; if (!bingoDone&&WIN.some(l=>l.every(i=>bingo[i].on))) { bingoDone=true; both('shout','Bingo! '+X.me); both('confetti'); } bingoCard(); },c.on?'on':''))),B('New card',()=>bingoCard(true))]); }
function wheel(d){ const o=(Array.isArray(d?.o)?d.o:[]).slice(0,8).map(x=>S(x,24)), w=d?.w|0; if (o.length<2||w<0||w>=o.length) return; const a=360/o.length, col=['#ffd66b','#ff9db4','#ffb27a','#c9f2c7','#b8dcff','#e3c8ff','#fff0a8','#ffc9c9'], q=el('div',{className:'wheel'},...o.map((t,i)=>{ const e=el('span',{textContent:t}); e.style.transform=`rotate(${i*a+a/2-90}deg)`; return e; })); q.style.background=`conic-gradient(${o.map((_,i)=>`${col[i]} ${i*a}deg ${(i+1)*a}deg`).join()})`; const r=P('▼'); r.style.textAlign='center'; popup('Spin the wheel',[r,q]); setTimeout(()=>q.style.transform=`rotate(${1800-(w*a+a/2)}deg)`,80); setTimeout(()=>{ r.textContent=o[w]+'!'; beep(880,.3); fall('🎉',10); },4200); }
function wheelCard(){ const lk=[...new Set(list('w').map(([,x])=>nice(x.t)))].slice(0,8), i=input('Choices, separated by commas',(lk.length>1?lk:mix(RECS).slice(0,6).map(x=>nice(x[0]))).join(', ')); popup('Spin the wheel',[i,B('Spin',()=>{ const o=i.value.split(',').map(x=>x.trim()).filter(Boolean).slice(0,8); if (o.length<2) return toast('Add at least two choices'); both('spin',{o,w:Math.random()*o.length|0}); },'on')]); }
/* Film quiz: over a thousand questions, rebuilt from Wikidata every week by quiz/build.py. The whole question
   travels to the other phone, so both always see the same one. */
let bank=null, Z=null; const asked=new Set(saved('asked',[]));
const loadBank = async () => { if (!bank) { const r=await fetch('quiz.json?d='+new Date().toISOString().slice(0,10)); if (!r.ok) throw 0; bank=await r.json(); } return bank; };
const code = t => { let h=0; for (const c of t) h=(h*31+c.charCodeAt(0))|0; return h; };
async function quizCard(){
  if (!need()) return; popup('Film quiz',P('Shuffling the questions'));
  try { await loadBank(); } catch { return popup('Film quiz',[P('The questions did not load. Check your internet.'),B('Try again',quizCard,'on')]); }
  const b=bank.q.filter(q=>q[5]==='b').length; if (!$('dlg').open) return;
  popup('Film quiz',[P(`${bank.q.length} questions, ${Math.round(b/bank.q.length*100)}% Bollywood. Fresh ones every Monday. You both answer, then see who was right.`),...[['Mostly Bollywood',''],['Only Bollywood','b'],['Only Hollywood','h']].map(([n,c],i)=>B(`${n}, 10 questions`,()=>{ Z={c,n:0,me:0,them:0,host:true}; nextQ(); },i?'':'on'))]);
}
function nextQ(){
  let L=bank.q.filter(q=>(!Z.c||q[5]===Z.c)&&!asked.has(code(q[0]))); if (!L.length) { asked.clear(); L=bank.q.filter(q=>!Z.c||q[5]===Z.c); }
  const q=rand(L); asked.add(code(q[0])); keep('asked',[...asked].slice(-2500)); const o=mix(q.slice(1,5).map(String)), a=o.indexOf(String(q[1])), n=Z.n+1; send({k:'g',g:'quiz',n,q:q[0],o,a,s:[Z.me,Z.them]}); takeQ(n,q[0],o,a); drawQ();
}
function takeQ(n,q,o,a){ Z={...(Z||{me:0,them:0}),n,q,o,a,mine:null,other:null,done:false}; asked.add(code(q)); }
function drawQ(){
  const both_=Z.mine!==null&&Z.other!==null, last=Z.n>=10;
  if (both_&&!Z.done) { Z.done=true; if (Z.mine===Z.a) { Z.me++; beep(880,.25); } else beep(240,.3); if (Z.other===Z.a) Z.them++; }
  const who=Z.me===Z.them?'It is a draw!':Z.me>Z.them?'You win!':X.them+' wins!'; if (both_&&last&&Z.me>Z.them&&!Z.party) { Z.party=true; fall('🏆',12); }
  popup(`Question ${Z.n} of 10`,[Object.assign(P(Z.q),{style:'font-weight:600;font-size:18px'}),...Z.o.map((t,i)=>B(t+(both_?(Z.mine===i?'  · You':'')+(Z.other===i?'  · '+X.them:''):''),()=>{ if (Z.mine===null) { Z.mine=i; send({k:'g',g:'ans',n:Z.n,a:i}); drawQ(); } },both_?(i===Z.a?'on':''):Z.mine===i?'on':'')),
    P(both_?(last?`${who} You ${Z.me}, ${X.them} ${Z.them}. ${Z.me===Z.them?'':'Winner picks the next film.'}`:`${Z.mine===Z.a?'Correct!':'It was '+Z.o[Z.a]+'.'} You ${Z.me}, ${X.them} ${Z.them}`):Z.mine!==null?`Locked in. Waiting for ${X.them}`:Z.other!==null?`${X.them} has answered. Your turn!`:'You both answer, then you both see.'),
    ...(both_?[last?B('Play again',quizCard,'on'):Z.host?B('Next question',nextQ,'on'):P(`${X.them} brings the next one`)]:[])]);
}
hooks.msg.g = m => {
  const ask=(n,f)=>$('dlg').open?f():offer(`${X.them} started ${n}`,'Play',f);
  if (m.g==='quiz'&&Array.isArray(m.o)&&m.o.length===4&&m.a>=0&&m.a<4) { const n=m.n|0; if (n===1||!Z||Z.host) Z={me:0,them:0}; takeQ(n,S(m.q,160),m.o.map(x=>S(x,70)),m.a|0); const z=Z; ask('a film quiz',()=>{ if (Z===z||Z.n>n) drawQ(); }); }
  if (m.g==='ans'&&Z&&(m.n|0)===Z.n) { Z.other=Math.max(0,Math.min(3,m.a|0)); if ($('dlg').open) drawQ(); }
  if (m.g==='lock'&&DECK[m.s]?.q[m.i|0]) { G={g:m.s,i:m.i|0,me:null,them:null}; const mine=G; ask(DECK[m.s].name,()=>{ if (G===mine) lockDraw(); }); }
  if (m.g==='pick'&&G) { G.them=m.a|0; if ($('dlg').open) lockDraw(); }
  if (m.g==='ttt'&&/^[ab.]{9}$/.test(m.b)) { const f=()=>ttt(m.b,m.t==='b'?'b':'a'); ask('Tic-tac-toe',f); }
  if (m.g==='mem'&&m.s?.deck?.length===12&&m.s.deck.every(n=>n>=0&&n<6)&&Array.isArray(m.s.open)&&Array.isArray(m.s.found)&&m.s.pts) ask('Memory cards',()=>memory(m.s));
  if (m.g==='hang'&&FILMS[m.i|0]&&/^[A-Z]{0,26}$/.test(m.s)) ask('Guess the film',()=>hang(m.i|0,m.s));
};
hooks.demo = (m,later) => { if (m.k==='g'&&m.g==='quiz') later({k:'g',g:'ans',n:m.n,a:Math.random()<.6?m.a:Math.random()*4|0},1500); if (m.k==='pop'&&Math.random()<.35) later({k:'pop',x:Math.random(),y:Math.random()},700); if (m.k==='g'&&m.g==='lock') later({k:'g',g:'pick',a:Math.random()*2|0},1500); if (m.k==='g'&&m.g==='ttt'&&m.t==='b') { const e=[...m.b].map((c,i)=>c==='.'?i:-1).filter(i=>i>=0), won=WIN.some(l=>m.b[l[0]]!=='.'&&l.every(i=>m.b[i]===m.b[l[0]])); if (e.length&&!won) { const i=rand(e); later({k:'g',g:'ttt',b:m.b.slice(0,i)+'b'+m.b.slice(i+1),t:'a'},900); } } if (m.k==='g'&&m.g==='mem'&&m.s.turn==='b') later({k:'g',g:'mem',s:{...m.s,turn:'a'}},1200); if (m.k==='tc'&&m.x>=0) { clearTimeout(hooks.dT); hooks.dT=setTimeout(()=>hooks.msg.tc(m),350); } };
const TRUTH=['What is the first thing you noticed about me?','What is a dream you have not told me?','When did you last miss me the most?','What is your most embarrassing moment?','What song makes you think of us?','What is one habit you want to change?'], DARE=['Do your best film villain laugh','Sing the first line of our song','Do 10 seconds of a dance step','Imitate me for 20 seconds','Send me the last photo in your gallery','Say something sweet in a robot voice'];
const NICE=['You make ordinary days feel like films.','Your laugh is my favourite sound.','I would pick you in every lifetime.','You are my favourite notification.','Being with you feels like home.','You are the best part of my day.','Even the credits are fun with you.','I am proud of you. Really.'];
const THEMEN=['Bollywood 90s: old songs, chai and a love story','Blanket fort: lights down and an animated film','Scary night: loser of tic-tac-toe watches alone for one minute','Cook along: same dish, then a comedy','Dress up: like you are at a premiere','No phones, just us: full screen and no chat','Childhood night: the film you loved at ten','Travel night: a film set where you want to go'];
function swipe(){ const L=RECS.filter(x=>!likes(x[0]).some(y=>y.by===uid)&&!swipe.no?.has(x[0])), x=L[0]; if (!x) return popup('Match',P('You have been through them all. See Both like in For you.')); popup('Do you want to watch this?',[el('b',{textContent:nice(x[0])}),P(`${x[1]}. ${x[3]}`),row(B('No',()=>{ (swipe.no??=new Set()).add(x[0]); swipe(); }),B('Yes',()=>{ const m=likes(x[0]).length>0; put('w:'+uid+':'+x[0],{k:'w',t:x[0],by:uid,who:X.me,at:Date.now(),del:false}); if (m) { both('confetti'); popup("It's a match!",[P('You both want '+nice(x[0])),row(...openers(x)),B('Keep going',swipe)]); } else swipe(); },'on'))]); }
function filterCard(){ const f=(n,t)=>B(n,()=>{ const L=RECS.filter(t); popup(n,L.map(x=>el('div',{className:'card'},el('b',{textContent:nice(x[0])}),P(x[3],'d'),row(...openers(x))))); }); const mins=x=>+(x[3].match(/(\d+) minutes/)||[])[1]||99, hi=['Meenakshi Sundareshwar','Garba Plan','Little Things','Love per Square Foot','Ludo','Monica, O My Darling','Raat Akeli Hai','Haseen Dillruba','Ahalya short film','Juice Neeraj Ghaywan short film']; popup('Find by time or language',[f('Under 5 minutes',x=>mins(x)<5),f('5 to 15 minutes',x=>mins(x)>=5&&mins(x)<=15),f('Full films and series',x=>mins(x)>90),f('Indian films',x=>hi.includes(x[0])),f('Few or no words',x=>['Big Buck Bunny','In a Heartbeat','Alike','The Present','Coffee Run','Spring','Wing It!'].includes(x[0]))]); }

/* ---- Our story ---- */
function story(){
  const H=list('h').map(([id,x])=>({...x,id})), R=list('r').map(([,x])=>x), y=new Date().getFullYear(), thisY=H.filter(x=>new Date(x.at).getFullYear()===y), rate=h=>R.filter(r=>r.of===h.id), avg=h=>{ const a=rate(h); return a.length?a.reduce((s,r)=>s+r.n,0)/a.length:0; }, fav=H.filter(h=>avg(h)>=4).sort((a,b)=>avg(b)-avg(a)), pairs=H.map(rate).filter(a=>a.length>1), same=pairs.length?Math.round(100-pairs.reduce((s,a)=>s+Math.abs(a[0].n-a[1].n),0)/pairs.length*25):0;
  const s=X.us['x:since'], mins=+store.get('ts-mins')||0, now=new Date(), first=new Date(now.getFullYear(),now.getMonth(),1), nD=new Date(now.getFullYear(),now.getMonth()+1,0).getDate(), hit=new Set(H.filter(h=>{ const d=new Date(h.at); return d.getMonth()===now.getMonth()&&d.getFullYear()===now.getFullYear(); }).map(h=>new Date(h.at).getDate())), otd=H.filter(h=>{ const d=new Date(h.at); return d.getDate()===now.getDate()&&d.getMonth()===now.getMonth()&&d.getFullYear()<now.getFullYear(); });
  const badges=[['First film',H.length>=1],['5 films',H.length>=5],['25 films',H.length>=25],['10 hours together',mins>=600],['First moment saved',items('mom').length>0],['Five hearts from both',H.some(h=>rate(h).length>1&&avg(h)===5)],['Night owls',H.some(h=>new Date(h.at).getHours()<4)]];
  const text=[P(`${H.length} films together, ${thisY.length} of them in ${y}.`),P(`${mins>=60?Math.floor(mins/60)+' hours '+mins%60+' minutes':mins+' minutes'} of YouTube side by side on this phone.`),...(s&&!s.del?[P(`${days(s.at)} days together.`)]:[]),...(pairs.length?[P(`Your ratings match ${same}%.`)]:[])];
  popup('Our story',[...text,...(otd.length?[el('b',{textContent:'On this day'}),...otd.map(h=>P(`${new Date(h.at).getFullYear()}: ${nice(h.t)}`))]:[]),el('b',{textContent:now.toLocaleDateString(undefined,{month:'long'})}),el('div',{className:'cal'},...Array(first.getDay()).fill(0).map(()=>el('span')),...Array(nD).fill(0).map((_,i)=>el('span',{textContent:i+1,className:hit.has(i+1)?'hit':''}))),el('b',{textContent:'Favourites'}),P(fav.length?fav.slice(0,8).map(h=>nice(h.t)).join(', '):'Rate a film 4 or 5 hearts and it lands here.'),el('b',{textContent:'Badges'}),P(badges.filter(b=>b[1]).map(b=>'🏅 '+b[0]).join('   ')||'Your first one comes with your first film.'),
    B('Film diary',diary),B('Print or save as PDF',()=>{ $('story')?.remove(); const d=el('div',{id:'story'},el('h1',{textContent:'Our story'}),...text.map(p=>p.cloneNode(true)),...H.reverse().map(h=>P(`${day(h.at)}: ${nice(h.t)}${avg(h)?', '+avg(h).toFixed(1)+' of 5':''}${X.us['x:dia:'+h.id]?.j?'. '+X.us['x:dia:'+h.id].j:''}`))); document.body.append(d); print(); })]); }
function diary(){ const H=list('h').reverse().slice(0,12); popup('Film diary',H.length?H.flatMap(([id,h])=>{ const a=el('textarea',{value:X.us['x:dia:'+id]?.j||'',placeholder:'What do you want to remember?',maxLength:600}); a.setAttribute('aria-label','Diary for '+h.t); a.onchange=()=>put('x:dia:'+id,{k:'x',of:'dia',j:a.value,t:h.t}); return [el('b',{textContent:`${nice(h.t)}, ${day(h.at)}`}),a]; }):P('Films you watch together show up here.')); }
function saveFile(name,text,type){ const f=new File([text],name,{type}); if (navigator.canShare?.({files:[f]})) navigator.share({files:[f]}).catch(()=>{}); else { const a=el('a',{href:URL.createObjectURL(f),download:name}); a.click(); } }
function backup(){ const data=()=>{ const o={}; for (let i=0;i<localStorage.length;i++) { const k=localStorage.key(i); if (k.includes('ts-past-'+X.room)) o[k.slice(k.indexOf('ts-past-'))]=localStorage.getItem(k); } return JSON.stringify({app:'two-seats',v:1,us:X.us,past:o,mins:store.get('ts-mins')}); };
  popup('Backup',[P('Your memories live on your two phones. Save a copy so clearing Safari cannot lose them.'),B('Save a backup',()=>saveFile('two-seats-backup.json',data(),'application/json'),'on'),B('Bring one back',()=>{ const f=el('input',{type:'file',accept:'.json,application/json'}); f.onchange=async()=>{ try { const d=JSON.parse(await f.files[0].text()); if (d.app!=='two-seats') throw 0; X.merge(d.us); for (const [k,v] of Object.entries(d.past||{})) if (/^ts-past-/.test(k)&&!store.get(k)) store.set(k,String(v)); if (!store.get('ts-mins')&&d.mins) store.set('ts-mins',String(+d.mins||0)); toast('Memories restored'); } catch { toast('That is not a Two Seats backup'); } }; f.click(); })]); }

/* ---- Checks and comfort ---- */
async function micTest(){ popup('Mic test',P('Say something for 3 seconds')); try { const r=new MediaRecorder(new MediaStream(X.stream.getAudioTracks())), c=[]; r.ondataavailable=e=>c.push(e.data); r.onstop=()=>{ const a=new Audio(URL.createObjectURL(new Blob(c,{type:r.mimeType}))); popup('Mic test',[P(X.mic?'This is what they hear:':'You are muted, so this will be silent.'),B('Play it',()=>a.play(),'on')]); a.play().catch(()=>{}); }; r.start(); setTimeout(()=>r.stop(),3000); } catch { popup('Mic test',P('This browser cannot record. Watch the strip on the Mute button move instead.')); } }
function camTest(){ const t=X.stream.getVideoTracks()[0], s=t?.getSettings?.()||{}, v=el('video',{srcObject:X.stream,muted:true,autoplay:true,playsInline:true}); v.style.cssText='border-radius:14px;aspect-ratio:4/3'; popup('Camera test',[v,P(t?.readyState==='live'?`Working, ${s.width||'?'} by ${s.height||'?'}`:'The camera is off or blocked.')]); }
async function speed(){ if (!need()) return; popup('Connection check',P('Measuring for 3 seconds')); const sum=async()=>{ let i=0,o=0; for (const c of X.net?.connections?.values?.()||[]) for (const q of [c.viewer?.pc,c.publisher?.pc]) if (q) (await q.getStats()).forEach(r=>{ if (r.type==='inbound-rtp') i+=r.bytesReceived||0; if (r.type==='outbound-rtp') o+=r.bytesSent||0; }); return [i,o]; }; const a=await sum(); await new Promise(r=>setTimeout(r,3000)); const b=await sum(), k=n=>Math.round((b[n]-a[n])*8/3000); popup('Connection check',[P(`Delay between you: ${Math.round(X.rtt/2)} ms`),P(`Their video coming in: ${k(0)} kbps`),P(`Yours going out: ${k(1)} kbps`),P(X.net?`The call runs ${await X.path()}.`:'This is the trial.'),P(X.rtt>450?'It is slow. Turn on Data saver.':'Looks fine.')]); }
let weak=0; setInterval(()=>{ if (!X.live||X.trial||X.saver||!saved('autosave',true)) return; weak=X.rtt>550?weak+1:0; if (weak>=4) { weak=0; X.setSaver(true); send({k:'saver',on:true}); toast('Slow connection. Data saver is on.'); } },4000);
function ptt(){ if ($('ptt')) { $('ptt').remove(); X.setMic(true); return toast('Mic is open again'); } const b=B('Hold to talk',()=>{}); b.id='ptt'; X.setMic(false); const on=v=>e=>{ e.preventDefault(); X.setMic(v); b.textContent=v?'Talking':'Hold to talk'; }; b.addEventListener('pointerdown',on(true)); for (const t of ['pointerup','pointercancel','pointerleave']) b.addEventListener(t,on(false)); room.append(b); toast('Your mic is off unless you hold the button'); }
const HI={Random:'कुछ भी',Queue:'कतार','Ready?':'तैयार?',Waiting:'रुको','Tap now':'अब दबाओ','Back 10':'पीछे 10','Skip 10':'आगे 10',Sync:'साथ',Mute:'म्यूट',Unmute:'बोलो',Camera:'कैमरा','Cam off':'कैमरा बंद',Away:'ब्रेक',"I'm back":'आ गए',Smaller:'छोटा',Bigger:'बड़ा',Play:'चलाओ',Pause:'रोको','Choose video':'वीडियो चुनो','Full screen':'पूरी स्क्रीन','Normal size':'सामान्य','Float video':'ऊपर रखो','Fix call':'कॉल ठीक करो',Guide:'मदद','Saver is on':'डेटा बचत',More:'और',Less:'कम',Chat:'चैट','For you':'आपके लिए','Up next':'अगला',Us:'हम',Fun:'मज़ा',Invite:'बुलाओ',Leave:'बाहर',YouTube:'यूट्यूब','Netflix and others':'नेटफ्लिक्स वगैरह',Send:'भेजो','Be right back':'अभी आया','Flip camera':'कैमरा घुमाओ','Float their video':'वीडियो ऊपर रखो','Take a photo':'फोटो लो','Data saver':'डेटा बचाओ','Fix connection':'कनेक्शन ठीक करो','How it works':'कैसे चलता है','Normal video size':'सामान्य आकार'};
function hindi(on){ window.TR=on?HI:null; const back=Object.fromEntries(Object.entries(HI).map(([a,b])=>[b,a])); document.querySelectorAll('.keys span,.nav button,.tabs button,#invite,#leave,#dock span,#quickbar span,#chatForm button').forEach(n=>{ const t=n.textContent, v=on?HI[t]:back[t]; if (v) n.textContent=v; }); keep('hi',on); } if (saved('hi',false)) hindi(true);
hooks.join = () => { if (Object.keys(look).length) sendLook(); send({k:'fx',f:'tz',d:new Date().getTimezoneOffset()}); }; if (X.live) hooks.join();

/* ---- The list. [name, emoji, group, words to find it by, what it does] ---- */
const fxNeed = (f,d) => () => { if (need()) { close(); both(f,d); } };
const pick = (head,opts,f) => () => popup(head,row(...opts.map(o=>B(o,()=>{ close(); f(o); }))));
const ask = (head,ph,btn,f) => () => { const i=input(ph); const go=()=>{ if (i.value.trim()) { close(); f(i.value.trim()); } }; i.onkeydown=e=>{ if (e.key==='Enter') go(); }; popup(head,[i,B(btn,go,'on')]); };
const TOOLS = [
 ['Touch','👆','Us two','finger hands feel',()=>touchOpen()],['Past us','🕰️','Us two','memory rewatch ghost',pastCard],['Popcorn fight','🍿','Us two','throw at face',popcorn],['Living lamps','🏮','Us two','light voice glow colour brightness',lampCard],
 ['Love note','💌','Us two','hidden secret message minute',loveNote],['Hug','🤗','Us two','vibrate',fxNeed('hug')],['Kiss','💋','Us two','',fxNeed('kiss')],['Compliment','🥰','Us two','sweet nice',()=>need()&&both('compliment',rand(NICE))],['Good night','🌙','Us two','sleep bye',fxNeed('night')],
 ['Days together','💞','Us two','anniversary counter',dateCard('since','Days together','When did it begin?',t=>`${days(t)} days together, since ${day(t)}.`)],['Until we meet','✈️','Us two','countdown trip',dateCard('meet','Until we meet','When do you meet next?',t=>-days(t)>0?`${-days(t)} days to go!`:'Today is the day!')],
 ['Our song','🎵','Us two','music play',()=>{ const x=X.us['x:song'], i=input('YouTube link of your song'); popup('Our song',[...(x&&!x.del?[B('Play our song',()=>{ close(); watch(x.vid); },'on')]:[]),i,B('Save',()=>{ const v=(i.value.match(/(?:v=|youtu\.be\/|shorts\/|embed\/)([\w-]{11})/)||[])[1]; if (!v) return toast('Paste a YouTube link'); put('x:song',{k:'x',of:'song',vid:v}); toast('Saved'); close(); })]); }],
 ['Bucket list','🪂','Us two','dreams',listCard('bucket')],['Promise jar','🫙','Us two','',listCard('promise')],
 ['Touch games','🫰','Touch','finger hands play together',()=>need()&&(hooks.tgMenu?hooks.tgMenu():toast('Still loading, try again'))],['Carry the heart','💞','Touch','finger star together touch',()=>need()&&(hooks.tg?hooks.tg('carry'):toast('Still loading, try again'))],['Draw together','✍️','Touch','finger trace touch',()=>need()&&(hooks.tg?hooks.tg('draw'):toast('Still loading, try again'))],['One heartbeat','💓','Touch','finger hold touch',()=>need()&&(hooks.tg?hooks.tg('beat'):toast('Still loading, try again'))],['Catch me','🏃','Touch','finger chase run touch',()=>need()&&(hooks.tg?hooks.tg('tag'):toast('Still loading, try again'))],['Air hockey','🏒','Touch','finger puck goal touch',()=>need()&&(hooks.tg?hooks.tg('hockey'):toast('Still loading, try again'))],['Tug of love','🪢','Touch','finger tap war rope touch',()=>need()&&(hooks.tg?hooks.tg('tug'):toast('Still loading, try again'))],['Falling hearts','💘','Touch','finger tap touch',()=>need()&&(hooks.tg?hooks.tg('fall'):toast('Still loading, try again'))],['Read my mind','🔮','Touch','finger guess same touch',()=>need()&&(hooks.tg?hooks.tg('mind'):toast('Still loading, try again'))],
 ['Tic-tac-toe','⭕','Games','xo noughts',()=>need()&&(send({k:'g',g:'ttt',b:'.........',t:X.role}),ttt('.........',X.role))],['Would you rather','🤔','Games','choose',()=>lockNew('rather')],['Film quiz','🎓','Games','trivia question bollywood',quizCard],['Emoji quiz','🧩','Games','guess film',()=>lockNew('emoji')],['Rock paper','✊','Games','scissors rps',()=>lockNew('rps')],['Memory','🃏','Games','cards match pairs',()=>need()&&memNew()],['Guess the film','🔤','Games','word hangman',()=>need()&&hangNew()],['Movie bingo','🎯','Games','',()=>bingoCard()],['Truth','🫣','Games','truth or dare',()=>need()&&both('text',['Truth',rand(TRUTH)])],['Dare','😈','Games','truth or dare',()=>need()&&both('text',['Dare',rand(DARE)])],['Who picks?','🎲','Games','loser next film random turn',()=>need()&&both('who',Math.random()<.5?'a':'b')],['Spin wheel','🎡','Games','choose random',()=>need()&&wheelCard()],
 ['Emoji rain','🌧️','React','',()=>popup('Emoji rain',row(...X.EMOJI.map(e=>B(e,()=>{ close(); both('rain',e); hooks.event('r','me',e); }))))],['Sounds','🔊','React','clap drum effect boo',pick('Sounds',Object.keys(SOUND),d=>both('sound',d))],['Confetti','🎉','React','party',fxNeed('confetti')],['Popcorn rain','🌽','React','',fxNeed('popcorn')],['Shout','📣','React','big text',ask('Shout','Big words','Shout',t=>both('shout',t))],
 ['Tonight','📊','React','laugh scare cry counter meter',()=>{ const n=(w,...e)=>e.reduce((s,x)=>s+(tonight[w][x]||0),0), l=(t,...e)=>P(`${t}: you ${n('me',...e)}, ${X.them} ${n('them',...e)}`); popup('Tonight so far',[l('😂 Laughs','😂'),l('😮 Shocks','😮'),l('😭 Tears','😭'),l('❤️ Hearts','❤️','😍','😘')]); }],['Heart peaks','📈','React','timeline where laughed',peaks],['My emojis','😎','React','custom bar',emojiCard],
 ['Filters','🎨','Faces','colour black white dark light',choose('Filters','filter',['None','Warm','Black and white','Dreamy','Cool','Brighten'])],['Frames','🖼️','Faces','border',choose('Frames','ring',['None','Gold','Dots','Pink'])],['Shapes','🫶','Faces','round heart',choose('Shapes','shape',['Normal','Round','Heart'])],['Stickers','👑','Faces','hat crown',()=>popup('Stickers',row(...['👑','🎩','🐰','😎','🌸','🎅','🦄'].map(e=>B(e,()=>{ look={...look,stick:e}; sendLook(); close(); })),B('None',()=>{ look={...look,stick:''}; sendLook(); close(); })))],['Photo strip','🎞️','Faces','four booth pictures',strip],['Make theirs big','🔍','Faces','bigger her face',flip('herbig','Their face is bigger','Both the same size')],['Swap places','🔄','Faces','position',flip('swapped','Swapped','Back to normal')],['Hide my face','🙈','Faces','self view',flip('hideme','You are hidden on your screen only','You are back')],['Mirror','🪞','Faces','flip',flip('nomirror','Mirror is off','Mirror is on')],['Move faces','✋','Faces','drag anywhere',()=>popup('Move faces',P('In full screen, drag your two faces anywhere. Hold their face for a moment to touch hands.'))],
 ['Scenes','🌌','Mood','rain snow stars fire beach sound',pick('Scenes',Object.keys(SCENES),n=>{ both('scene',SCENES[n]); })],['Scene sound','🔈','Mood','mute rain',()=>{ const v=!saved('scenesound',true); keep('scenesound',v); toast(v?'Scenes have sound':'Scenes are silent'); }],['Colours','🌈','Mood','theme red blue green bright maroon pink',()=>hooks.colours()],['Curtains','🎭','Mood','open cinema',()=>{ both('curtain'); }],['Always curtains','🎬','Mood','every film',()=>{ const v=!saved('curtains',false); keep('curtains',v); toast(v?'Curtains open for every film':'No more curtains'); }],
 ['Moments','📌','Film','save scene bookmark chapters',moments],['Loop a scene','🔁','Film','repeat',loopCard],['Skip intro','⏭️','Film','85 seconds',()=>vidOn()?change({t:pos()+85}):toast('Play a video first')],['I missed that','⏪','Film','rewind 15 seconds back',()=>{ if (!vidOn()) return toast('Play a video first'); change({t:Math.max(0,pos()-15)}); both('shout','Rewind!'); }],['Sleep timer','😴','Film','stop pause after',()=>popup('Sleep timer',row(...[15,30,60,90].map(m=>B(m+' min',()=>{ sleepAt=Date.now()+m*6e4; close(); toast(`The film stops in ${m} minutes`); })),B('Off',()=>{ sleepAt=0; close(); toast('Sleep timer is off'); })))],['Snack break','🥨','Film','timer pause',()=>popup('Snack break',row(...[3,5,10].map(m=>B(m+' min',()=>{ close(); if (X.want.playing) change({playing:false}); both('snack',m); }))))],['Mood playlist','📼','Film','queue several',pick('Queue a mood',[...new Set(RECS.filter(x=>x[4]).map(x=>x[1]))],m=>{ RECS.filter(x=>x[1]===m&&x[4]).forEach((x,i)=>setTimeout(()=>queue(x[4]),i*150)); })],['Time or language','⏱️','Film','filter short hindi length',filterCard],
 ['Our story','📖','Memories','recap badges calendar hours favourites ratings print',story],['Film diary','✍️','Memories','notes write',diary],['Backup','💾','Memories','save restore',backup],['Save the chat','🗒️','Memories','export',()=>saveFile('our-chat.txt',[...$('log').children].map(p=>p.innerText).join('\n'),'text/plain')],
 ['Movie ticket','🎟️','Plan','invite',ticket],['Film match','💘','Plan','swipe like tinder',swipe],['Whose turn','🙋','Plan','take turns choosing',()=>{ const x=X.us['x:turn'], me=!x||x.del?X.role==='a':x.by.startsWith('not:')?x.by!=='not:'+uid:x.by==='yes:'+uid; popup('Whose turn?',[P(me?`${X.me} picks tonight.`:`${X.them} picks tonight.`),B('Done, next turn',()=>{ put('x:turn',{k:'x',of:'turn',by:(me?'not:':'yes:')+uid}); close(); },'on')]); }],['Date themes','🕯️','Plan','idea night',()=>need()&&both('text',['Date night idea',rand(THEMEN)])],['Snack list','🥤','Plan','food',listCard('snacks')],['To-do','✅','Plan','tasks',listCard('todo')],['Add to calendar','📅','Plan','reminder google',()=>{ const n=X.us.night; if (!n||n.del||n.at<Date.now()) return toast('Set a movie night in Us first'); const f=t=>new Date(t).toISOString().replace(/[-:]|\.\d+/g,''); popup('Add to calendar',[el('a',{className:'btn on',target:'_blank',rel:'noopener',textContent:'Google Calendar',href:`https://calendar.google.com/calendar/render?action=TEMPLATE&text=Movie+night&dates=${f(n.at)}/${f(n.at+72e5)}`}),B('iPhone Calendar',()=>saveFile('movie-night.ics',`BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//Two Seats//EN\r\nBEGIN:VEVENT\r\nUID:${n.at}@twoseats\r\nDTSTAMP:${f(Date.now())}\r\nDTSTART:${f(n.at)}\r\nDTEND:${f(n.at+72e5)}\r\nSUMMARY:Movie night\r\nBEGIN:VALARM\r\nTRIGGER:-PT15M\r\nACTION:DISPLAY\r\nDESCRIPTION:Movie night\r\nEND:VALARM\r\nEND:VEVENT\r\nEND:VCALENDAR`,'text/calendar'))]); }],['Their time','🌍','Plan','timezone clock',()=>popup('Their time',P(theirTz===null?'They need to be here first.':`It is ${new Date(Date.now()+(new Date().getTimezoneOffset()-theirTz)*6e4).toLocaleTimeString(undefined,{hour:'numeric',minute:'2-digit'})} for ${X.them}.`))],
 ['Send a photo','📷','Chat','picture image',sendPic],['Secret message','🤫','Chat','hidden blur',()=>{ secret=true; X.tabTo('chat'); $('chatIn').placeholder='Your next message is secret'; $('chatIn').focus(); }],['Quick replies','⚡','Chat','hindi hinglish own',quickCard],['Bigger text','🔠','Chat','large size read',flip('bigtext','Bigger text','Normal text')],
 ['Mic test','🎙️','Tools','check sound',micTest],['Camera test','📹','Tools','check',camTest],['Connection','📶','Tools','speed internet delay',speed],['Hold to talk','🎤','Tools','push ptt walkie',ptt],['हिंदी','🇮🇳','Tools','hindi language',()=>{ hindi(!saved('hi',false)); }],['Auto data saver','📉','Tools','slow internet',()=>{ const v=!saved('autosave',true); keep('autosave',v); toast(v?'Turns on by itself when slow':'Auto data saver is off'); }]
];
hooks.tools = TOOLS.length;
const find=input('Search, like hug or rain'), hero=el('div',{className:'hero mesh'}), groups=el('div',{className:'groups'}), tiles=el('div',{className:'tiles'}); find.type='search'; let group='';
const FIRST=['Popcorn fight','Film quiz','Touch','Hug','Kiss','Emoji rain'], LUCKY=['Carry the heart','Air hockey','Falling hearts','Read my mind','Popcorn fight','Film quiz','Would you rather','Emoji quiz','Truth','Dare','Compliment','Confetti','Rock paper','Memory','Guess the film','Tic-tac-toe','Curtains'];
const GROUPS={Games:{Touch:'Touch games',Games:'More games'},Romantic:{'Us two':''},Silly:{React:'Reactions',Faces:'Faces',Mood:'Mood'},Useful:{Film:'While you watch',Memories:'Memories',Plan:'Plans',Chat:'Chat',Tools:'Checks and settings'}};
const go = t => { const u=saved('used',{}); u[t[0]]=(u[t[0]]||0)+1; keep('used',u); X.closeSheet(); t[4](); }; // get out of the way, so the film stays in view
const tile = t => { const b=el('button',{type:'button',onclick:()=>go(t)},el('b',{textContent:t[1]}),t[0]); b.dataset.fun=t[0]; return b; };
function draw(){
  const q=find.value.trim().toLowerCase(), by=n=>TOOLS.find(t=>t[0]===n), u=saved('used',{}), mine=Object.keys(u).filter(n=>u[n]>1&&by(n)).sort((a,b)=>u[b]-u[a]);
  hero.hidden=lucky.hidden=!!q; hero.replaceChildren(...[...new Set(['Touch games',...mine,...FIRST])].slice(0,6).map(n=>tile(by(n))));
  groups.replaceChildren(...Object.keys(GROUPS).map(g=>{ const b=B(g,()=>{ group=group===g?'':g; find.value=''; draw(); if (group) groups.scrollIntoView({block:'start',behavior:'smooth'}); }); b.setAttribute('aria-pressed',!q&&g===group); return b; }));
  const hits=q&&TOOLS.filter(t=>(t[0]+' '+t[2]+' '+t[3]).toLowerCase().includes(q));
  tiles.replaceChildren(...(q?(hits.length?hits.map(tile):[P('Nothing by that name','hint')]):group?Object.entries(GROUPS[group]).flatMap(([k,name])=>[...(name?[el('h3',{textContent:name})]:[]),...TOOLS.filter(t=>t[2]===k).map(tile)]):[]));
}
let last=''; const lucky=B('Surprise us',()=>{ const n=last=rand(LUCKY.filter(x=>x!==last)); toast(n); go(TOOLS.find(t=>t[0]===n)); },'main');
hooks.funOpen = () => { find.value=''; group=''; draw(); };
find.oninput=draw; draw(); X.fun={offer,B,P,S,buzz,need,close,popup}; // for touch.js
$('t-fun').replaceChildren(hero,lucky,find,groups,tiles);
}
