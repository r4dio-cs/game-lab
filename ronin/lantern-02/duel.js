'use strict';
const $=id=>document.getElementById(id),scene=$('screen'),c=scene.getContext('2d',{alpha:false}),W=384,H=216,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),mix=(a,b,k)=>a+(b-a)*k;
const art=new Image();art.src='courtyard.webp';
const people=new Image();people.src='fighters.png';
const frames=Object.create(null);
// Presentation-only motion state sampled from actual fixed-step movement.
const newMotion=()=>({hero:{travel:0,settle:0,moving:false,back:false,idleClock:0},rival:{travel:0,settle:0,moving:false,back:false,idleClock:0}});
let motionArt=newMotion();
const walkSequence=[4,5,6,5];
function trackMotion(m,dx,dt,enabled,face){
 const moving=enabled&&Math.abs(dx)>.01;
 if(moving){m.idleClock=0;if(!m.moving)m.travel=0;m.travel+=Math.abs(dx);m.back=dx*face<0;m.settle=.085}
 else {m.settle=Math.max(0,m.settle-dt);m.idleClock+=dt}
 m.moving=moving;
}
function walkPose(m){if(!m.moving)return m.settle>0?5:0;
 const i=Math.floor(m.travel/7)%4;return walkSequence[m.back?(4-i)%4:i];
}
function heroPose(s,m){if(s.slash>0)return s.slash>.045?2:7;
 if(s.parry>0)return 1;
 if(s.stagger>0)return s.stagger>.065?3:7;
 return walkPose(m);
}
function rivalPose(s,e,m){
 if(e.phase==='wind')return e.ttl>.465?7:1;
 if(e.stun>0)return e.stun>.055?3:7;
 if(e.phase==='open')return e.ttl>.15?3:7;
 if(s.strike>0)return s.strike>.055?2:7;
 if(e.phase==='recover')return 7;
 return walkPose(m);
}
let finishAt=0,finishResult=null;let phase='loading',s,fx=[],heldKeys=new Set(),pointers=new Map(),tap=new Set(),last=0,acc=0,visual=0;
const held=k=>heldKeys.has(k)||[...pointers.values()].includes(k),press=k=>tap.delete(k);
function release(){heldKeys.clear();pointers.clear();tap.clear();document.querySelectorAll('[data-key]').forEach(b=>b.removeAttribute('data-held'))}
function key(code){return ({ArrowLeft:'l',KeyA:'l',ArrowRight:'r',KeyD:'r',Space:'a',KeyX:'b'})[code]}
addEventListener('keydown',e=>{const k=key(e.code);if(e.code==='Escape'&&phase==='playing'){pause();return}if(!k||phase!=='playing')return;e.preventDefault();heldKeys.add(k);if(!e.repeat)tap.add(k)});
addEventListener('keyup',e=>heldKeys.delete(key(e.code)));
for(const b of document.querySelectorAll('[data-key]')){
 b.addEventListener('pointerdown',e=>{if(phase!=='playing'||e.button!==0)return;e.preventDefault();b.setPointerCapture(e.pointerId);pointers.set(e.pointerId,b.dataset.key);tap.add(b.dataset.key);b.dataset.held=''});
 const off=e=>{pointers.delete(e.pointerId);if(![...pointers.values()].includes(b.dataset.key))b.removeAttribute('data-held')};for(const event of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(event,off);
 b.onclick=e=>{if(e.detail===0&&phase==='playing')tap.add(b.dataset.key)}
}
function announce(title,desc,button,action){$('overlay').hidden=false;$('ov-title').textContent=title;$('ov-desc').textContent=desc;$('start').textContent=button;$('start').disabled=false;$('start').onclick=action;$('pause').disabled=true}
function best(){try{return Number(localStorage.getItem('roninLanternBest')||0)}catch{return 0}}
function reset(){motionArt=newMotion();s={t:0,x:118,y:168,face:1,hp:3,score:0,k:0,cd:0,cdB:0,inv:0,parry:0,slash:0,flash:0,foes:[roninFoe(267,1)],message:'',mt:0,stagger:0,strike:0,freeze:0};fx=[];release();$('best').textContent='BEST '+String(best()).padStart(5,'0')}
function start(){reset();resume()}
function resume(){phase='playing';release();last=0;acc=0;$('overlay').hidden=true;$('pause').disabled=false;$('start').blur()}
function pause(){if(phase!=='playing')return;phase='paused';release();announce('Paused','The duel is held.','Resume',resume)}
$('pause').onclick=pause;addEventListener('blur',pause);document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
function end(win,reason){if(phase!=='playing')return;phase='ending';finishResult={win,reason};finishAt=visual+.67;release();$('pause').disabled=true;if(win){s.foes[0].stun=.6;s.slash=.16;}motionArt=newMotion();
}
function showEnd(){const {win,reason}=finishResult;phase='over';try{if(s.score>best())localStorage.setItem('roninLanternBest',String(s.score))}catch{}$('best').textContent='BEST '+String(best()).padStart(5,'0');announce(win?'Duel won':'Duel lost',reason+' · '+s.score+' points','Rematch',start)}
function tell(message){s.message=message;s.mt=.66}
function burst(x,y,color,n=7){for(let i=0;i<n;i++)fx.push({x,y,c:color,dx:(Math.random()-.5)*130,dy:(Math.random()-.57)*120,t:.22+Math.random()*.18})}
function damage(x,y){if(s.inv>0)return;s.hp--;s.inv=.72;s.stagger=.22;burst(x,y,'#ff947e',12);tell('HIT');if(s.hp<=0)end(false,'No lives left')}
function roninFoe(x,k){return {x,hp:Math.min(4,2+Math.floor(k/3)),phase:'seek',ttl:0,stun:0,face:-1}}
function motion(dt,vx,vy,minY,maxY){const dx=+held('r')-+held('l');s.x=clamp(s.x+dx*dt*vx,12,W-12)}
// Original mockup's timing/ranges and scoring; only the six-foe loop is reduced to a single duel.
function ronin(dt){
 motion(dt,113,0,168,168);
 const e=s.foes[0];
 if(press('b')&&s.cdB<=0){s.cdB=.37;s.parry=.21}
 s.parry=Math.max(0,(s.parry||0)-dt);s.slash=Math.max(0,(s.slash||0)-dt);
 if(!e)return;
 let dx=e.x-s.x,near=Math.abs(dx),fd=Math.sign(dx)||1;s.face=fd;e.face=-fd;
 if(press('a')&&s.cd<=0){s.cd=.27;s.slash=.16;
 if(near<47&&e.phase!=='wind'){e.hp--;s.score+=e.phase==='open'?140:45;burst(e.x,151,e.phase==='open'?'#ffd8a2':'#ff979b');e.x=clamp(e.x+fd*10,12,372);s.flash=.055;s.stagger=.02;e.stun=.18;
 if(e.hp<=0){s.score+=240;s.k++;tell('DUEL WON');end(true,'Rival defeated');return}}else if(e.phase==='wind')tell('PARRY FIRST')}
 e.ttl-=dt;
 if(e.phase==='seek'){if(near>34)e.x+=dt*fd*(-48-s.k*4);else if(e.ttl<=0){e.phase='wind';e.ttl=Math.max(.28,.60-s.k*.035)}}
 else if(e.phase==='wind'&&e.ttl<=0){if(near<58&&s.parry>0){e.phase='open';e.ttl=.86;s.score+=100;s.flash=.10;burst(mix(s.x,e.x,.5),153,'#ffe1a5',15);tell('PERFECT PARRY')}
 else{if(near<49)damage(s.x,153);e.phase='recover';e.ttl=.33;s.strike=.15}}
 else if(e.phase!=='wind'&&e.ttl<=0){e.phase='seek';e.ttl=.33}
 if(s.t>=48&&phase==='playing')end(false,'Time expired');
}
function sim(dt){const x0=s.x,e0=s.foes[0]?.x,wasSeek=s.foes[0]?.phase==='seek';s.t+=dt;for(const prop of ['cd','cdB','inv','flash','mt','stagger','strike'])s[prop]=Math.max(0,(s[prop]||0)-dt);if(s.foes[0])s.foes[0].stun=Math.max(0,s.foes[0].stun-dt);ronin(dt);
 const e=s.foes[0];
 trackMotion(motionArt.hero,s.x-x0,dt,(held('l')||held('r'))&&s.slash<=0&&s.parry<=0&&s.stagger<=0,s.face);
 if(e)trackMotion(motionArt.rival,e.x-e0,dt,wasSeek&&e.phase==='seek'&&e.stun<=0,e.face);
 tap.clear();for(const q of fx){q.x+=q.dx*dt;q.y+=q.dy*dt;q.dy+=60*dt;q.t-=dt}fx=fx.filter(q=>q.t>0)}
const snow=Array.from({length:32},(_,i)=>[Math.sin(i*127.4)*.5+.5,Math.cos(i*83.2)*.5+.5,1+i%3]);
function draw(){const w=scene.width,h=scene.height;c.setTransform(w/W,0,0,h/H,0,0);c.imageSmoothingEnabled=false;c.fillStyle='#102338';c.fillRect(0,0,W,H);if(art.complete&&art.naturalWidth)c.drawImage(art,0,0,W,H);
 const e=s?.foes[0];if(s){
  const baseY=189,mid=clamp((s.x+(e?.x??s.x))/2,139,245),sx=x=>192+(x-mid)*1.60;
  const shadow=(x,size)=>{c.fillStyle='#030c1690';c.fillRect(x-size/2,baseY,size,2)};
  shadow(sx(s.x),36);if(e)shadow(sx(e.x),39);
  if(e)fighter('rival',rivalPose(s,e,motionArt.rival),sx(e.x),baseY,e.face);
  fighter('hero',heroPose(s,motionArt.hero),sx(s.x),baseY,s.face);
  if(e&&e.phase==='wind'){const tt=clamp(e.ttl/.60,0,1);c.fillStyle='#162336';c.fillRect(sx(e.x)-12,baseY-91,24,3);c.fillStyle=tt<.31?'#fff1bf':'#c48a4e';c.fillRect(sx(e.x)-12,baseY-91,24*tt,3)}
  if(s.flash>0&&phase!=='over'){const gx=sx(e?mix(e.x,s.x,.5):s.x),gy=s.message==='PERFECT PARRY'?122:146;c.fillStyle='#fff2ce';c.fillRect(gx-1,gy-12,2,24);c.fillRect(gx-10,gy-1,20,2)}
  for(const q of fx){c.globalAlpha=Math.min(1,q.t*5);c.fillStyle=q.c;c.fillRect(sx(q.x)|0,(q.y-(s.message==='PERFECT PARRY'?27:7))|0,2,1)}c.globalAlpha=1;
 }
 for(const [x,y,z] of snow){c.fillStyle=z===3?'#d2edfd77':'#b8d8e34a';c.fillRect(((x*W+visual*z*4)%W)|0,((y*H+visual*z*5)%H)|0,z===3?2:1,1)}
}
function fighter(kind,n,x,y,face){if(!people.complete||!people.naturalWidth)return;const f=frames[kind]?.[n];if(!f)return;c.save();c.translate(Math.round(x),y);if(face!==(kind==='hero'?1:-1))c.scale(-1,1);const breath=n===0&&Math.sin(motionArt[kind].idleClock*3.0)>.74?1:0;c.drawImage(people,f.x,f.y,f.w,f.h,-f.ax,-f.ay+breath,f.w,f.h-breath);c.restore()}
function hud(){if(!s)return;$('time').textContent=Math.max(0,Math.ceil(48-s.t));$('score').textContent=String(s.score).padStart(5,'0');$('call').textContent=s.mt>0?s.message:'';for(const [id,hp] of [['player-hp',s.hp],['rival-hp',s.foes[0]?.hp||0]])[...$(id).children].forEach((el,i)=>el.classList.toggle('on',i<hp))}
function loop(now){const dt=last?Math.min(.067,(now-last)/1000):0;last=now;visual+=dt;if(phase==='playing'){acc+=dt;while(acc>=1/120&&phase==='playing'){sim(1/120);acc-=1/120}hud()}else if(phase==='ending'){s.slash=Math.max(0,s.slash-dt);s.flash=Math.max(0,s.flash-dt);for(const q of fx){q.x+=q.dx*dt;q.y+=q.dy*dt;q.dy+=60*dt;q.t-=dt}fx=fx.filter(q=>q.t>0);if(visual>=finishAt){hud();showEnd()}}draw();requestAnimationFrame(loop)}
Promise.all([art.decode(),people.decode(),fetch('frames.json').then(r=>r.json())]).then(([, , data])=>{Object.assign(frames,data);reset();hud();phase='ready';announce('Lantern Duel','Wait for the overhead tell. Parry, then counter.','Begin duel',start);requestAnimationFrame(loop)}).catch(()=>{$('ov-desc').textContent='Art could not load. Refresh to try again.'});
