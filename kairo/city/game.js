'use strict';
const $=id=>document.getElementById(id),ctx=$('street').getContext('2d',{alpha:false}),ui=$('fx').getContext('2d'),car=new Image;
car.src='../hero/car.webp';
const heroArt=new Image;heroArt.decoding='async';heroArt.src='../hero/hero-front.png';
const touchMedia=matchMedia('(any-pointer: coarse)');
// A consistent intentionally low-resolution world; keep UI backing pixels separate.
const WORLD_SCALES=[.64,.56,.49], HUD_MAX_DPR=2, HUD_MAX_PIXELS=6500000;
let W,H,F,Y,worldTier=0,scale=WORLD_SCALES[0];
let hudLayout={}; 
function layoutHud(){
 const touch=$('touch').getBoundingClientRect(),tools=$('tools').getBoundingClientRect();
 hudLayout={touchTop:touch.height?touch.top:innerHeight, toolsBottom:tools.bottom};
}
function resize(){
 const vw=Math.max(1,innerWidth),vh=Math.max(1,innerHeight);
 H=Math.max(1,Math.round(Math.min(vh,900,1650*vh/vw)*scale));
 W=Math.max(1,Math.round(H*vw/vh));
 const street=$('street'),fx=$('fx');
 if(street.width!==W)street.width=W;
 if(street.height!==H)street.height=H;
 const dpr=Math.min(devicePixelRatio||1,HUD_MAX_DPR,Math.sqrt(HUD_MAX_PIXELS/(vw*vh)));
 const hudWidth=Math.max(1,Math.round(vw*dpr)),hudHeight=Math.max(1,Math.round(vh*dpr));
 if(fx.width!==hudWidth)fx.width=hudWidth;
 if(fx.height!==hudHeight)fx.height=hudHeight;
 ui.setTransform(hudWidth/W,0,0,hudHeight/H,0,0);
 F=Math.min(H*.93,W*.85);Y=Math.floor(H*.405);layoutHud()
}
addEventListener('resize',resize);touchMedia.addEventListener('change',layoutHud);resize();
const {sin,cos,abs,min,max,floor,PI}=Math,clamp=(x,a,b)=>max(a,min(b,x));
function surface(w,h){let a=document.createElement('canvas');a.width=w;a.height=h;return a.getContext('2d')}
function box(c,color,x,y,w,h){c.fillStyle=color;c.fillRect(x,y,w,h)}
function label(c,str,x,y,size,color='#fff',align='left',style='bold'){c.fillStyle=color;c.textAlign=align;c.font=style+' '+size+'px Arial,sans-serif';c.fillText(str,x,y)}
function glow(c,x,y,w,h,color,a=1){c.save();c.globalAlpha*=a;c.translate(x,y);c.scale(w,h);if(!blurCache[color]){let z=surface(128,128);let g=z.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,color);g.addColorStop(.32,color+'62');g.addColorStop(1,color+'00');box(z,g,0,0,128,128);blurCache[color]=z.canvas}c.drawImage(blurCache[color],-1,-1,2,2);c.restore()}
let blurCache={};let seed=753;
function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
let colors=['#ff2922','#10c7ff','#ff394e','#00efd8','#ff843e','#ca6aff','#ff3526','#6caaff'],names=['新宿駅','東京電機','カラオケ','居酒屋','ラーメン','ゲーム','赤坂商店','ホテル','焼肉','寿司','夜行','音楽堂'];
let walls=[],signs=[];
for(let n=0;n<16;n++){
 let c=surface(512,1024),col=colors[n%8];
 box(c,'#091222',0,0,512,1024);
 for(let j=0;j<18;j++){
 box(c,'#172232',0,56*j,512,2);
 for(let i=0;i<10;i++){
 let x=51*i,y=j*56+6;
 let lit=rand()>.57;
 box(c,lit?(rand()>.8?'#e9b98b':'#85c8ea'):'#13283f',x,y,46,36);
 box(c,'rgba(1,9,20,'+(rand()*.7+.18)+')',x,y,46,36);
 box(c,'#080f1c',x+22,y,2,36);
 if(rand()<.6)for(let k=0;k<30;k+=4)box(c,'#07142377',x,y+k,46,1)
 }}
 box(c,'#020610',0,835,512,189);box(c,col,0,848,512,48);
 label(c,['KAIRO   /   東京','中央ストア','夜  市  場','MIDNIGHT','珈琲専門店'][n%5],256,884,36,'white','center');
 for(let i=0;i<9;i++){
 let x=i*57;box(c,'#7eacbc',x,909,52,100);
 for(let j=0;j<38;j++)box(c,rand()<.5?'#08172785':'#ffdea245',x+rand()*37,920+rand()*75,15,13);
 box(c,'#fffada',x,911,52,4);box(c,'#0a132aa8',x,962,52,47)
 }
 glow(c,250,888,480,205,col,.38);
 walls.push(c.canvas);
 c=surface(128,512);box(c,col,0,0,128,512);box(c,'#060716',5,5,118,502);if(n%3)box(c,col,10,10,108,492);
 let name=names[n%12];c.shadowBlur=12;c.shadowColor='white';
 [...name].forEach((ch,i)=>label(c,ch,64,280+(i-(name.length-1)/2)*98,83,'white','center'));
 signs.push(c.canvas)
}
let noise=surface(512,512),pixels=noise.createImageData(512,512);
for(let i=0;i<pixels.data.length;i+=4){let v=rand()*255;pixels.data.set([v,v,v,255],i)}noise.putImageData(pixels,0,0);
let asphalt=ctx.createPattern(noise.canvas,'repeat');
let drops=Array.from({length:430},()=>[rand(),rand(),rand()]);
let state='menu',s=0,x=0,v=0,steer=0,slip=0,t=0,shake=0,drift=0,keys={},best=0,trace=[],ghost=[],split='',flash=0,peak=0;
let course=KairoCourses.get('bay'),lengthM=course.length;
const pbKey=()=>course.id==='bay'?'kairoRun':'kairoRunTourV1:'+course.id;
const ghostKey=()=>course.id==='bay'?KairoGhost.key:KairoGhost.key+':'+course.id;
function loadCourseRecords(){
 best=0;ghost=[];
 try{
  const q=JSON.parse(localStorage.getItem(pbKey())||'[0,[]]');
  if(Array.isArray(q)&&Number.isFinite(q[0])&&q[0]>=0&&Array.isArray(q[1]))[best,ghost]=q;
 }catch{}
}
loadCourseRecords();
let pbReplay=null,replayRun=null,replayCapture=null,replayTile=null;
$('ghost-opt').checked=false;
function replayFromDisk(){
 try{return KairoGhost.read(localStorage.getItem(ghostKey()),best,lengthM)}catch{return null}
}
function replayMenu(){
 $('ghost-status').textContent=pbReplay?'Saved run: '+time(pbReplay.t):best?'A new personal best records your ghost.':'Finish a Solo run to record your ghost.'
}
pbReplay=replayFromDisk();replayMenu();
function drawGhost(){
 if(!replayRun||!car.complete||!car.naturalWidth)return;
 const p=KairoGhost.at(replayRun,t);if(!p)return;
 const d=5.1+p.s-s;
 if(d<4||d>124)return;
 const separation=Math.hypot(p.s-s,(p.x-x)*2.4);
 if(separation<3)return;
 const width=F*2.23/d,foot=Y+F*2.18/d,cx=road(d,p.x);
 if(cx+width<0||cx-width>W)return;
 if(!replayTile){
  const art=surface(96,54);art.drawImage(car,0,0,96,54);
  art.globalCompositeOperation='source-atop';art.fillStyle='#87edffaa';art.fillRect(0,0,96,54);
  replayTile=art.canvas
 }
 const c=ctx,fade=clamp((separation-3)/5,0,.68)*clamp((124-d)/23,0,1);
 c.save();c.translate(cx,foot);c.rotate(p.steer*.02);c.imageSmoothingEnabled=false;c.globalAlpha=fade;
 c.drawImage(replayTile,-width*.5,-width*.56,width,width*.56);
 if(d>8&&d<75){
  c.globalAlpha=fade*.93;
  const size=clamp(width*.17,7,13);
  label(c,'PB GHOST',0,-width*.68,size,'#cbf9ff','center','italic bold')
 }
 c.restore()
}
let raceMode='rival',race=null,passUntil=0,finishShot=null;
const shiroKey='kairoTourLegendV2';
const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)');
const ordinal=n=>['','1ST','2ND','3RD','4TH','5TH','6TH','7TH','8TH'][n]||String(n);
function beginFinishShot(){
 const photo=KairoFinish.snapshot(race,x,s,v);finishShot={photo,at:performance.now(),duration:reduceMotion.matches?1450:3350,visible:0,heroReady:false};
 screen('finishshot');
 $('shot-place').textContent=ordinal(photo.rank)+' / '+photo.total;
 $('shot-note').textContent=photo.cars.length?photo.cars.length+' CARS BEHIND':course.name.toUpperCase()+' COMPLETE';
 $('shot-kicker').textContent=course.name.toUpperCase()+' / FINISH';
 $('finish-shot').hidden=false;
 $('skip-shot').focus({preventScroll:true});
}
function endFinishShot(){
 if(state!=='finishshot')return;
 const skip=$('skip-shot');
 if(document.activeElement===skip)skip.blur();
 finishShot=null;showRivalFinish();
 $('again').focus({preventScroll:true});
}
$('skip-shot').onclick=endFinishShot;
function renderFinishShot(now){
 const shot=finishShot;if(!shot)return;
 const phase=clamp((now-shot.at)/shot.duration,0,1);
 const time=reduceMotion.matches?0:phase*3.35;
 ui.clearRect(0,0,W,H);
 Object.assign(shot,KairoFinish.draw(ctx,W,H,shot.photo,time,KairoCourses.finishArt(course,{center,slope,walls,signs,colors,glow,hero:heroArt,asphalt}),reduceMotion.matches));
 if(phase>=1)endFinishShot()
}
let storedShiro;
try{storedShiro=JSON.parse(localStorage.getItem(shiroKey)||'null')}catch{}
let shiroProfile=KairoRivals.profile(storedShiro),selectedTier=1;
const difficulty=$('difficulty-select'),courseSelect=$('course-select'),eventSelect=$('event-select');
let selectedEvent='gates';
for(const e of KairoRivals.EVENTS){const o=document.createElement('option');o.value=e.id;o.textContent=e.name;eventSelect.append(o)}
function chooseEvent(id){selectedEvent=KairoRivals.eventById(id).id;eventSelect.value=selectedEvent;$('event-description').textContent=KairoRivals.eventById(selectedEvent).desc}
eventSelect.onchange=()=>chooseEvent(eventSelect.value);chooseEvent(selectedEvent);
for(const [i,v] of KairoRivals.TIERS.entries()){let o=document.createElement('option');o.value=i;o.textContent=v.label;difficulty.append(o)}
for(const id of ['bay','dock','mountain']){const c=KairoCourses.get(id),o=document.createElement('option');o.value=c.id;o.textContent=c.name+' · '+(c.length/1000).toFixed(1)+' km';courseSelect.append(o)}
try{const saved=Number(localStorage.getItem('kairoTourDifficulty'));if(localStorage.getItem('kairoTourDifficulty')!==null&&KairoRivals.TIERS[saved])selectedTier=saved}catch{}
difficulty.value=String(selectedTier);
function shiroTier(tier=selectedTier,level=shiroProfile.level){return KairoRivals.TIERS[tier].name+(tier===KairoRivals.adaptiveTier?' '+(level+1):'')}
function showTier(){ $('shiro-level').textContent=selectedTier===KairoRivals.adaptiveTier?'LEGEND  /  LEVEL '+(shiroProfile.level+1)+' OF '+(KairoRivals.maxLevel+1)+' · RISES ON WINS':'FIXED PACE · NO ADAPTATION' }
difficulty.onchange=()=>{selectedTier=Number(difficulty.value);try{localStorage.setItem('kairoTourDifficulty',String(selectedTier))}catch{}showTier()};
function chooseCourse(id){
 const next=KairoCourses.get(id);if(!next)return;
 course=next;lengthM=course.length;courseSelect.value=id;
 loadCourseRecords();pbReplay=replayFromDisk();replayMenu();record();
 $('route-description').textContent=course.description;
 $('menu').dataset.course=course.id;
}
courseSelect.onchange=()=>chooseCourse(courseSelect.value);
showTier();chooseCourse('bay');
const rivalSprites=new Map();
function drawRivals(){
 if(!race||!car.complete||!car.naturalWidth)return;
 const c=ctx;
 for(const b of [...race.bots].sort((a,b)=>b.s-a.s)){
  const d=5.1+b.s-s;if(d<3.5||d>174)continue;
  let tile=rivalSprites.get(b.id);
  if(!tile){
   const art=surface(96,54);
   art.filter=b.filter;art.drawImage(car,0,0,96,54);
   tile=art.canvas;rivalSprites.set(b.id,tile);
  }
  const width=F*2.23/d,foot=Y+F*2.18/d,xp=road(d,b.x);
  if(xp+width<0||xp-width>W)continue;
  c.save();c.globalAlpha=clamp((d-3.5)/1.6,0,1)*clamp((175-d)/24,0,1);
  glow(c,xp,foot-1,width*.62,width*.14,'#000000',.95);
  for(const side of [-1,1])glow(c,xp+side*width*.24,foot+width*.13,width*.20,width*.30,'#ff240d',b.braking?.83:.47);
  c.imageSmoothingEnabled=false;
  c.drawImage(tile,xp-width*.5,foot-width*.56,width,width*.56);
  if(b.signal&&Math.floor(t*5)%2===0){
   const px=xp+b.signal*width*.39,py=foot-width*.23;
   box(c,'#ffb448',px-width*.056,py,width*.112,max(1,width*.035));
   if(d<45)glow(c,px,py,width*.15,width*.08,'#ff9220',.60)
  }
  if(b.braking){
   for(const side of [-1,1])glow(c,xp+side*width*.245,foot-width*.28,width*.19,width*.067,'#ff3424',.82);
  }
  if(b.leader&&d>9&&d<114){
   const badgeSize=clamp(width*.18,7,17),yy=foot-width*.67;
   box(c,'#071520d9',xp-badgeSize*2,yy-badgeSize,badgeSize*4,badgeSize+3);
   label(c,'SHIRO',xp,yy,badgeSize,'#e8fbff','center','italic bold');
  }
  c.restore()
 }
}
function passPing(thread){
 if(!ac||muted||ac.state!=='running')return;
 const now=ac.currentTime, notes=thread?[622,830,1109]:[494,622];
 notes.forEach((f,i)=>{
  const a=now+i*.046,o=ac.createOscillator(),g=ac.createGain();
  o.type='triangle';o.frequency.value=f;g.gain.setValueAtTime(.001,a);
  g.gain.exponentialRampToValueAtTime(thread?.10:.055,a+.014);
  g.gain.exponentialRampToValueAtTime(.001,a+.12);
  o.connect(g);g.connect(master);o.start(a);o.stop(a+.13)
 })
}
function raceFeedback(event){
 if(!event)return;
 if(event.penalty){v*=.84;shake=max(shake,.46)}
 if(!event.award)return;
 const banner=$('pass-callout'),thread=event.award==='thread';
 if(!thread&&banner.dataset.pass==='thread'&&t+.18<passUntil)return;
 banner.textContent=thread?'THREAD THE NEEDLE':'CLOSE PASS';
 banner.dataset.pass=event.award;banner.hidden=false;
 passUntil=t+(thread?1.7:.66);passPing(thread)
}
function raceGap(){
 const lead=race.bots.find(b=>b.leader),gap=Math.round(lead.s-s);
 if(gap< -4&&lead.draft>.52)return 'SHIRO IN YOUR SLIPSTREAM';
 return abs(gap)<2?'SHIRO EVEN':gap>0?'SHIRO '+gap+' M AHEAD':'SHIRO '+abs(gap)+' M BACK'
}
function racePosition(){
 const p=KairoRivals.rank(race,s);
 return p+' / '+(race.bots.length+1)
}
function time(a){return floor(a/60)+':'+(a%60).toFixed(3).padStart(6,'0')}
function record(){$('record').textContent=best?'PB   '+time(best):''}record();
function bend(z){return course.bend(z)}
function center(z){return course.center(z)}
function slope(z){return course.slope(z)}
let origin,heading,cam;
function road(d,l=0){return W/2+F*((center(s+d)-origin+l-cam)/d-heading)}
function poly(col,...p){ctx.beginPath();ctx.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)ctx.lineTo(p[i],p[i+1]);ctx.fillStyle=col;ctx.fill()}
function scene(){
 let c=ctx;origin=center(s);heading=slope(s)+steer*.033;cam=x*.87;
 F=min(H*.93,W*.85)*(1-v*.00145);
 if(KairoCourses.scene(course,{ctx,W,H,Y,F,s,heading,road,poly,box,label,glow,pavement}))return;
 let sky=c.createLinearGradient(0,0,0,Y);sky.addColorStop(0,'#060d1e');sky.addColorStop(1,'#427598');box(c,sky,0,0,W,H);
 for(let i=-24;i<25;i++){
 let a=W/2+i*58-((heading*F)%58);
 c.drawImage(walls[abs(i)%16],a,Y-70-abs(sin(i*37))*Y*.78,60,Y+70)
 }
 glow(c,W*.5,Y-20,W*.42,H*.5,"#276496",.53);let h=2.18,first=floor(s/12);
 for(let j=first+16;j>=first;j--){
 let d=j*12-s,e=d+12;if(e<.8)continue;
 let b=max(.8,d),p=F/b,q=F/e;
 for(let side of [-1,1]){
 let n=(j*13+(side+1)*3+64)%16,col=colors[n%8],base=9+(n%4)*.65;
 let near=road(b,side*base),far=road(e,side*base),height=23+n%5*6;
 let bottom=Y+h*q;
 if(side*(far-W/2)>W/2+q*6)continue;
 c.globalAlpha=clamp(1-e/203,.13,1);
 if(d>0)c.drawImage(walls[n],near-(side<0?15*p:0),Y+(h-height)*p,15*p,height*p);
 let count=clamp(Math.ceil(abs(near-far)/6),2,95);
 for(let i=0;i<count;i++){
 let u=i/count,r=q+(p-q)*u,X=far+(near-far)*u,sw=(near-far)/count;
 if(X<-abs(sw)||X>W+abs(sw))continue;
 let tx=(e-F/r)/12*510,tw=(F/r-F/(r+(p-q)/count))/12*510;
 c.drawImage(walls[n],side>0?tx:512-tx-tw,0,max(.1,tw),1024,min(X,X+sw),Y+(h-height)*r,abs(sw)+1,height*r)
 }
 let X=road(e,side*8.45),yt=Y-7*q;
 c.drawImage(signs[n],X-q*.73,yt,1.46*q,5.84*q);
 c.globalCompositeOperation='lighter';glow(c,X,yt+3*q,3.7*q,6*q,col,.29);c.globalCompositeOperation='source-over';
 let edge=road(e,side*6.7),end=road(b,side*6.7);
 poly('#1c2939',edge,bottom,end,Y+h*p,end+side*5*p,Y+h*p,edge+side*5*q,bottom);
 if(j%2===0){
 let lamp=road(e,side*5.15);
 box(c,'#101723',edge,Y-4*q,.12*q,6.18*q);box(c,'#354857',min(edge,lamp),Y-4*q,1.6*q,.1*q);
 box(c,'#efffff',lamp-.36*q,Y-4*q,.72*q,.12*q);glow(c,lamp,Y-4*q,2.2*q,2.2*q,'#95eaff',.6);glow(c,lamp,Y-4*q,3*q,.13*q,'#edffff',.9)
 }
 poly('#364051',edge,Y+1.42*q,end,Y+1.42*p,end,Y+h*p,edge,bottom);
 poly('#a1b8c7',edge,Y+1.42*q,end,Y+1.42*p,end,Y+1.5*p,edge,Y+1.5*q);
 box(c,j%2?'#ff4f28':'#fff9db',edge-.18*q,Y+1.56*q,.36*q,.23*q);
 if(abs(bend(s+e))>.004&&side*bend(s+e)<0){
 box(c,'#0a0e19',edge-q,Y-.3*q,2*q,1.65*q);label(c,side<0?'❯❯':'❮❮',edge,Y+q,q,'#ff642f','center')
 }
 c.globalAlpha=1;
 }
 if(j%25===0&&d>1&&j<=300){
 let X=road(d),yy=Y-3.9*p;
 box(c,'#0c1624',X-7*p,yy,14*p,1.85*p);
 for(let side of [-1,1])box(c,'#30394a',X+side*6.55*p,yy,.18*p,5.4*p);
 box(c,'#ff3925',X-7*p,yy+1.76*p,14*p,.09*p);
 label(c,j===300?'FINISH':j===0?'START':'↑   湾岸線    /    BAY ROUTE    '+(j/25),X,yy+1.25*p,.83*p,'white','center','italic bold')
 }
 }
 pavement(h);
}
let mirror=surface(1,1);
function pavement(h){
 let c=ctx;
 if(mirror.canvas.width!==W||mirror.canvas.height!==Y){mirror.canvas.width=W;mirror.canvas.height=Y}
 mirror.drawImage(c.canvas,0,0,W,Y,0,0,W,Y);
 c.save();c.beginPath();
 for(let d=190;d>1;d*=.94)c.lineTo(road(d,-6.7),Y+h*F/d);
 for(let d=1;d<191;d/=.94)c.lineTo(road(d,6.7),Y+h*F/d);
 c.closePath();c.clip();
 box(c,'#101828',0,Y,W,H-Y);
 c.globalAlpha=.54;
 for(let a=1;a<H-Y;a+=3){
 let z=F*h/a,k=sin(z*50+s*48)*sin(z*37+s*37),dy=abs(a*.62+k*a*.08);
 c.drawImage(mirror.canvas,0,max(0,Y-dy-2),W,3,k*a*.041,Y+a,W,3)
 }
 c.globalAlpha=1;
 let g=c.createLinearGradient(0,Y,0,H);g.addColorStop(0,'#172435');g.addColorStop(.08,'#10162655');g.addColorStop(1,'#03061392');box(c,g,0,Y,W,H-Y);
 c.restore();
 for(let d=210;d>2;){
 let b=max(1.5,d*.92),p=F/b,q=F/d,a=Y+h*q,y=Y+h*p;
 for(let side of [-1,1]){
 let X=road(d,6.7*side),E=road(b,6.7*side);

 poly('#30394a',X,a,E,y,E,y-.76*p,X,a-.76*q);
 poly('#98a4aa',X,a-.76*q,E,y-.76*p,E,y-.69*p,X,a-.69*q);
 if(floor((s+d)/4)%2===0)poly('#ff5137',X,a-.56*q,E,y-.56*p,E,y-.48*p,X,a-.48*q);
 X=road(d,6.18*side);E=road(b,6.18*side);
 poly('#eeeae7bc',X,a,E,y,E+.14*p,y,X+.14*q,a);
 }
 d=b
 }
 for(let j=floor(s/9)+22;j>=floor(s/9);j--){
 let d=max(1,j*9-s),b=j*9-s+4;if(b<=1)continue;
 for(let l of [-2.08,2.08]){
 let a=Y+h*F/d,y=Y+h*F/b;
 poly('#d9e6f0ad',road(d,l),a,road(b,l),y,road(b,l+.13),y,road(d,l+.13),a)
 }}
 c.globalCompositeOperation='lighter';glow(c,W/2,Y+H*.136,W*.32,H*.129,'#a9deff',.25);
 c.save();c.globalCompositeOperation='overlay';c.translate(0,floor(s*53)%512);c.globalAlpha=.23;box(c,asphalt,0,Y-floor(s*53)%512,W,H);c.restore();c.globalCompositeOperation='source-over'
}
function drawCar(){
 let w=min(F*.483,W*.49),height=w*.554,cx=road(5.1,x)-steer*w*.025,by=Y+F*2.18/5.1+sin(s*1.3)*v*.009;
 let c=ctx;
 c.save();c.translate(cx,by);c.rotate(steer*.016+shake*.03*sin(t*100));c.scale(w,w);
 glow(c,0,-.016,.73,.115,'#000000');glow(c,0,-.013,.54,.063,'#000000');
 for(let i of [-1,1]){
 glow(c,.275*i,.15,.27,.43,'#ff1204',keys.s?.84:.54);
 glow(c,.29*i,.17,.08,.33,'#ff3520',.52);
 for(let a=0;a<45;a++)box(c,'#ff592e53',i*(.18+rand()*.19),rand()*.41,rand()*.07,.003)
 }
 c.drawImage(car,-.5,-.554,1,.554);
 c.globalCompositeOperation='lighter';
 for(let i of [-1,1]){
 glow(c,.275*i,-.281,.265,.087,'#ff1005',keys.s?1:.42);
 glow(c,.293*i,-.281,.34,.01,'#ff2912',keys.s?1:.55);
 if(v>9)for(let a=0;a<7;a++)glow(c,i*(.45+rand()*.22),rand()*.12-.04,.13,.07,'#accdf0',(v/80+drift)*.053)
 }
 c.restore();
 c.strokeStyle='#cfeeff44';c.lineWidth=.87;c.beginPath();
 for(let [dx,dy,r] of drops){
 let a=(dx-.5)*W,b=((dy+t*(.7+r)+s*.003)%1)*H;
 c.moveTo(W/2+a,b);c.lineTo(W/2+a*(1+v*r*.0006)-3,b+5+r*12+(b-Y)*v*r*.00051)
 }c.stroke()
}
const music=new Audio('../hero/Afterimage.mp3');
music.loop=true;music.preload='auto';music.volume=.37;
let tunes=true;
try{tunes=localStorage.kairoMusic!=='off'}catch{}
function alignMusic(){
 const active=state==='run'&&tunes&&!muted;
 if(!active)music.pause();
 else if(music.paused)music.play().catch(()=>{});
 $('music').setAttribute('aria-pressed',String(tunes));
 $('music').style.opacity=tunes?'1':'.52';
 $('music').title=tunes?'Music on • Afterimage (M)':'Music off (M)'
}
$('music').onclick=()=>{tunes=!tunes;try{localStorage.kairoMusic=tunes?'on':'off'}catch{}alignMusic()};
alignMusic();
// Six firing pulses per two crank turns, split between two exhaust paths.
function drivetrain(sr){
 const {min,max,abs,sin,cos,exp,tanh,PI}=Math,dt=1/sr,tau=PI*2;
 let seed=7113;
 function noise(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/2147483648-1}
 function resonator(f,q){
  let x=0,y=0,b=0,c=0,a=0;
  function tune(hz){let w=tau*min(sr*.43,hz)/sr,alpha=sin(w)/(2*q);a=alpha/(1+alpha);b=2*cos(w)/(1+alpha);c=(alpha-1)/(1+alpha)}
  tune(f);
  function filter(input){let h=input+b*x+c*y,out=a*(h-y);y=x;x=h;return out}
  filter.tune=tune;return filter
 }
 let gravel=resonator(125,1.4),grit=resonator(478,1.22),intake=resonator(1200,1.8);let low=resonator(102,1.12),pipe=resonator(228,2.3),port=resonator(515,2.9),bite=resonator(1070,2),induct=resonator(1870,1.8),clack=resonator(684,3),thump=resonator(83,1.45);
 let tire1=resonator(920,43),tire2=resonator(1380,48),tire3=resonator(2340,13),water=resonator(3200,.7),air=resonator(350,.6),rasp=resonator(1170,1.5);
 let clutch=1,rpm=920,phase=0,cyl=0,gear=1,shift=1,up=true,load=0,slide=0,flutter=0,whine=0,blast=0,hit=0,clock=0,boost=0,rumble=0,dc=0,imp=0,throat=0,pan=0;
 let squeak=0,warble=0;let delays=new Float32Array(Math.ceil(.09*sr)),idx=0;
 let firing=[1,.38,.87,.53,1.1,.48],spacing=[1.11,.89,1.09,.91,1.115,.885];
 return function render(p,L,R){
 let {speed,gas,skid,dir,g,r,impact}=p;
 if(g!==gear){up=g>gear;gear=g;shift=0;blast=up?.9:.28;hit=.44;boost=up?.84:.13}
 if(!gas&&load>.8&&rpm>4000&&shift>.28)boost=max(boost,.54);
 if(impact>0)hit=max(hit,impact);
 let want=r+gas*skid*max(0,8150-r)*.27;
 let squeal=680+420*slide+speed*2.5+sin(clock*19)*29+flutter*110;
 tire1.tune(squeal);tire2.tune(squeal*1.47+sin(clock*36)*44);tire3.tune(squeal*2.15);
 for(let i=0;i<L.length;i++){
  let n=noise(),m=noise();clock+=dt;shift+=dt;
  if(shift-dt<.108&&shift>=.108){hit=.85;if(up)blast=.56}
  let cut=shift<(up?.144:.085);
  let power=cut?(up?.014:1):gas;
  load+=(power-load)*dt*(cut?184:30);slide+=(skid-slide)*dt*(skid>slide?23:9);
  pan+=(dir-pan)*dt*12;flutter+=(m-flutter)*dt*84;
  let target=want+(up?0:max(0,1-abs(shift-.088)/.095)*700);
  rpm+=(min(8420,target)-rpm)*dt*(shift<.17?32:gas?19:11);
  let rev=rpm/8200;
  phase+=rpm*.05*dt*(1+flutter*.078+.003*sin(clock*64)+.012*(1-rev)*sin(clock*24));
  if(phase>=spacing[cyl]){
   phase-=spacing[cyl];cyl=(cyl+1)%6;
   imp+=firing[cyl]*(1+.265*m);
   if(!gas&&rev>.45&&noise()>.993)blast=max(blast,.25)
  }
  imp-=imp*dt*2600;throat+=(imp-throat)*dt*490;
  let pulse=(imp-throat)*(.9+n*.39)+.046*m;
  let growl=low(pulse)*3.9+pipe(pulse)*1.04;
  let bark=port(pulse)*.74+bite(pulse)*(.15+load*.53)+induct(pulse)*.26*load;
  clutch+=((up&&cut?.33:1.)-clutch)*dt*250;let engine=tanh((growl+bark)*(1.26+load*.85))*(.15+.25*load+.043*rev)*clutch;
  whine+=dt*(24+speed*16);whine-=Math.floor(whine);
  let spool=sin(tau*whine)*(.009+.009*load)*rev;
  blast-=blast*dt*27;hit-=hit*dt*28;boost-=boost*dt*10;
  let bang=thump((blast+hit)*n)*6+clack(hit*m)*1.1+rasp(n)*(.15*blast+.16*boost);
  let rush=gravel(m)*.66+grit(n)*.25+intake(m)*.139;
  let out=engine+spool+bang+rush*(load*.63+.25)*(.5+imp*1.7);dc+=(out-dc)*dt*167;out-=dc;
  let wet=water(m),wind=air(n);
  rumble+=dt*(22+speed*6);
  let scrub=(tire1(n)*1.6+tire2(m)*1.2+tire3(n)*.5)*(.94+.18*sin(clock*41)+flutter);
  warble+=(n-warble)*dt*1050;
  squeak+=dt*squeal*(1+.12*warble+.028*sin(clock*61));squeak-=Math.floor(squeak);
  let stick=sin(squeak*tau)*(.095+.063*sin(clock*27)+warble*.2);
  let driftSound=tanh((scrub+stick+wet*.117)*2.2)*slide*.57;
  let road=(wet*.059+wind*.18)*(speed/79)+wet*.007;
  let echo=delays[(idx+Math.floor(.046*sr))%delays.length];
  delays[idx]=out+.21*echo;idx=(idx+1)%delays.length;
  L[i]=tanh(out+echo*.24+road+driftSound*(1+.34*pan));
  R[i]=tanh(out+delays[(idx+Math.floor(.031*sr))%delays.length]*.22+road+driftSound*(1-.34*pan))
 }
 }
}
const limits=[0,19,32,44,56,68,82];
let gearIndex=1,gearClock=0;
function gear(){return gearIndex}
function transmission(dt){
 gearClock+=dt;
 if(gearClock<.23)return;
 if(v>=limits[gearIndex]&&gearIndex<6){gearIndex++;gearClock=0}
 else if(gearIndex>1&&v<limits[gearIndex-1]*.75){gearIndex--;gearClock=0}
}
function revs(){return max(920,keys.w&&!keys.s?min(3260,980+v*535):920,v/limits[gearIndex]*8090)}
function inputs(){
 let sk=min(1,drift*.97+max(0,abs(slip)-3)*.059+abs(steer)*max(0,v-43)*.006+(keys.s?.09:0))*min(1,v/15);
 return {g:gearIndex,r:revs(),speed:v,gas:keys.w&&!keys.s?1:0,skid:sk,dir:steer,impact:shake>.88?.85:0}
}
let ac,master,muted=false,engineNode,runId=0;
try{muted=localStorage.kairoSound==='off'}catch{}
async function connectEngine(){
 if(ac.audioWorklet&&window.AudioWorkletNode){
  const code=drivetrain.toString()+`
  class Power extends AudioWorkletProcessor{
   constructor(){super();this.port.onmessage=e=>{this.p=e.data}}
   process(inputs,outputs){
    let p=this.p;
    if(p&&p.active){
     if(this.run!==p.run){this.run=p.run;this.dsp=drivetrain(sampleRate)}
     this.dsp(p,outputs[0][0],outputs[0][1])
    }
    return true
   }
  }
  registerProcessor('power',Power)`;
  let url=URL.createObjectURL(new Blob([code],{type:'text/javascript'}));
  try{
   await ac.audioWorklet.addModule(url);
   engineNode=new AudioWorkletNode(ac,'power',{numberOfInputs:0,numberOfOutputs:1,outputChannelCount:[2]});
  }catch(error){console.warn('Using buffered sound',error)}
  finally{URL.revokeObjectURL(url)}
 }
 if(!engineNode){
  let dsp,id;
  engineNode=ac.createScriptProcessor(1024,0,2);
  engineNode.onaudioprocess=e=>{
   if(state!=='run')return;
   if(id!==runId){id=runId;dsp=drivetrain(ac.sampleRate)}
   dsp(inputs(),e.outputBuffer.getChannelData(0),e.outputBuffer.getChannelData(1))
  }
 }
 engineNode.connect(master);updateAudio()
}
function audio(){
 if(ac){ac.resume().catch(()=>{});return}
 if(!window.AudioContext)return;
 ac=new AudioContext({latencyHint:'interactive'});master=ac.createGain();master.gain.value=0;master.connect(ac.destination);
 ac.resume().catch(()=>{});connectEngine().catch(()=>{})
}
function updateAudio(){
 if(!ac)return;
 let active=state==='run';
 master.gain.setTargetAtTime(active&&!muted?(tunes?.77:.95):0,ac.currentTime,.024);
 if(engineNode?.port)engineNode.port.postMessage({...inputs(),active,run:runId})
}
function screen(mode){
 $('recap').hidden=true;$('diagnostics').hidden=true;$('diagnostics').open=false;$('copy-status').textContent='';
 $('pass-callout').hidden=mode!=='run'||!race||t>=passUntil;
 $('finish-shot').hidden=mode!=='finishshot';
 state=mode;if(mode==='run'&&document.activeElement instanceof HTMLButtonElement)document.activeElement.blur();$('menu').hidden=mode!=='menu';$('result').hidden=mode==='run'||mode==='menu'||mode==='finishshot';
 $('pause').hidden=$('touch').hidden=mode!=='run';clearInput();layoutHud();alignMusic();updateAudio()
}
function start(mode=raceMode){
 finishShot=null;raceMode=mode;race=mode==='rival'?KairoRivals.create(lengthM,selectedTier,course.bend,shiroProfile.level,selectedEvent):null;passUntil=0;
 $('pass-callout').hidden=true;$('pass-callout').dataset.pass='';
 replayRun=!race&&$('ghost-opt').checked?pbReplay:null;
 replayCapture=race?null:KairoGhost.create();
 last=0;resetReport();runId++;gearIndex=1;gearClock=0;audio();music.currentTime=0;s=x=v=steer=slip=t=shake=drift=flash=peak=0;trace=[];screen('run')
}
function pause(){
 if(state==='paused'){last=0;framesReport.skip=true;audio();screen('run');return}
 if(state!=='run')return;
 framesReport.pauses++;screen('paused');$('heading').textContent='PAUSED';$('caption').textContent='KAIRO   /   MIDNIGHT RUN';$('detail').textContent=time(t)+'   •   '+floor(s)+' M';$('again').textContent='RESUME  ❯'
}
function splitLosses(current,previous){
 const valid=a=>Array.isArray(a)&&a.length===lengthM/300&&a.every((x,i)=>Number.isFinite(x)&&x>(i?a[i-1]:0));
 if(!valid(current)||!valid(previous))return null;
 return current.map((end,i)=>({
  sector:i+1, loss:end-(i?current[i-1]:0)-(previous[i]-(i?previous[i-1]:0))
 })).filter(row=>row.loss>=.005).sort((a,b)=>b.loss-a.loss||a.sector-b.sector).slice(0,2)
}
function showRecap(current,previous,hadBest){
 const losses=splitLosses(current,previous),list=$('sectors'),note=$('recap-note');
 $('recap-unit').textContent='300 M SECTORS';$('recap').hidden=false;list.replaceChildren();note.hidden=!!losses?.length;
 $('recap-title').textContent=losses?.length?'TIME LEFT ON THE ROAD':losses?'CLEAN ACROSS THE ROUTE':hadBest?'SECTORS':'BASELINE SET';
 note.textContent=losses?'No sector was meaningfully slower than your previous best.':hadBest?'No full split record is available for the previous best.':'Your next finish can compare against this run.';
 for(const {sector,loss} of (losses??[])){
  const row=document.createElement('li'),name=document.createElement('span'),value=document.createElement('b');
  const km=m=>(m/1000).toFixed(1);
  name.textContent=String(sector).padStart(2,'0')+'  ·  '+km((sector-1)*300)+'–'+km(sector*300)+' km';
  value.textContent='+'+loss.toFixed(2)+' s';
  row.append(name,value);list.append(row)
 }
}
let framesReport;
function resetReport(){
 framesReport={bins:new Uint32Array(301),count:0,slow:0,pauses:0,stalls:0,skip:true,orientations:new Set(),scales:new Set()};
}
resetReport();
function trackFrame(ms){
 const r=framesReport;
 if(r.skip){r.skip=false;return}
 r.bins[min(300,Math.round(ms))]++;r.count++;if(ms>25)r.slow++;
 r.orientations.add(innerWidth>innerHeight?'landscape':'portrait');r.scales.add(scale.toFixed(2))
}
function buildReport(){
 const r=framesReport,find=f=>{
  let n=0;const target=Math.ceil(r.count*f);
  for(let i=0;i<r.bins.length;i++){n+=r.bins[i];if(n>=target)return i===300?'300+':i}
 };
 return ['KAIRO / City Series 13 / '+course.name+' / local frame report',
  'Mode: '+raceMode+(race?' / '+race.event.name+' / Shiro '+shiroTier(race.tier,race.level):''),
  'Viewport: '+innerWidth+' × '+innerHeight+' CSS px • '+([...r.orientations].join(', ')||'not sampled'),
  'Active callbacks: '+r.count+(r.count?' • p50 '+find(.5)+' ms • p95 '+find(.95)+' ms':''),
  'Over 25 ms: '+(r.count?(100*r.slow/r.count).toFixed(1)+'%':'not sampled'),
  'Render scales: '+([...r.scales].join(' → ')||'not sampled'),
  'Pauses: '+r.pauses+' • long stalls (>600 ms): '+r.stalls,
  'Browser callback timing, not input latency or presented FPS. Nothing was sent.'].join('\n')
}
$('copy-report').onclick=async()=>{
 const field=$('report'),status=$('copy-status');
 try{await navigator.clipboard.writeText(field.value);status.textContent='Copied.'}
 catch{field.focus();field.select();status.textContent='Select and copy the report.'}
};
function showRivalFinish(){
  const rank=KairoRivals.rank(race,s);
  screen('finish');$('heading').textContent=ordinal(rank);$('caption').textContent=race.event.name.toUpperCase()+'  /  '+course.name.toUpperCase()+'  /  '+(race.bots.length+1)+' RACERS';
  const shiro=race.bots.find(b=>b.leader);
  const gap=shiro.finishAt===null?'BEAT SHIRO':Math.abs(race.playerFinishAt-shiro.finishAt)<.0005?'MATCHED SHIRO':
   (race.playerFinishAt>shiro.finishAt?'+':'−')+abs(race.playerFinishAt-shiro.finishAt).toFixed(3)+' S VS SHIRO';
  $('detail').textContent=time(t)+'   •   '+gap;
  const updated=KairoRivals.adjust(race,shiroProfile),previousLevel=shiroProfile.level;
  shiroProfile=updated;if(race.adaptive)try{localStorage.setItem(shiroKey,JSON.stringify(updated))}catch{}
  showTier();
  $('recap').hidden=false;$('recap-unit').textContent=Math.round(peak*3.6)+' KM/H TOP';$('recap-title').textContent='PASSING REPORT';$('sectors').replaceChildren();
  const note=$('recap-note');note.hidden=false;const count=(n,unit,plural)=>n+' '+(n===1?unit:plural);
  note.textContent=[count(race.clean,'close pass','close passes'),count(race.threads,'threaded gap','threaded gaps'),count(race.taps,'tap','taps')].join('  ·  ');
  const change=race.adaptive?(updated.level>previousLevel?'LEGEND LEVEL UP':'LEGEND HOLDS PACE'):'FIXED DIFFICULTY';
  $('recap-title').textContent=change;$('recap-unit').textContent='NEXT  /  '+shiroTier(race.tier);
  $('again').textContent='RACE AGAIN  ❯';$('report').value=buildReport();$('diagnostics').hidden=false;
}

function finish(){
 if(race){beginFinishShot();return}
 const previous=best,previousSplits=ghost,pb=!previous||t<previous;
 screen('finish');
 $('heading').textContent=time(t);$('caption').textContent=pb?'NEW PERSONAL BEST':'RUN COMPLETE';
 const gap=t-previous,delta=!previous?(lengthM/1000).toFixed(2)+' KM':Math.abs(gap)<.0005?'MATCHED PB':(gap<0?'−':'+')+abs(gap).toFixed(3)+' S VS PREVIOUS PB';
 $('detail').textContent='TOP SPEED   '+Math.round(peak*3.6)+' KM/H   •   '+delta;
 $('again').textContent='RACE AGAIN  ❯';
 showRecap(trace,previousSplits,!!previous);
 $('report').value=buildReport();$('diagnostics').hidden=false;
 if(pb){
  const saved=KairoGhost.finalize(replayCapture,t,s,x,steer);
  best=t;ghost=trace;
  try{localStorage.setItem(pbKey(),JSON.stringify([best,trace]))}catch{}
  pbReplay=saved;
  if(saved)try{localStorage.setItem(ghostKey(),JSON.stringify(saved))}catch{}
  record();replayMenu()
 }
 replayCapture=null;replayRun=null
}
$('start').onclick=()=>start('solo');$('rival-start').onclick=()=>start('rival');$('again').onclick=()=>state==='paused'?pause():start();$('home').onclick=()=>screen('menu');$('pause').onclick=pause;
$('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.().catch(()=>{});
function showSound(){
 $('sound').setAttribute('aria-pressed',String(!muted));
 $('wave').setAttribute('d',muted?'M16 9l6 6m0-6-6 6':'M16 8q4 4 0 8m3-11q7 7 0 14');
}
$('sound').onclick=()=>{muted=!muted;try{localStorage.kairoSound=muted?'off':'on'}catch{}showSound();alignMusic();updateAudio()};
showSound();
const driveKeys=new Set(['a','d','w','s',' ']);
const aliases={ArrowLeft:'a',ArrowRight:'d',ArrowUp:'w',ArrowDown:'s'};
const pressed=new Map(), fingers=new Map();
function syncDrive(){
 for(const k of driveKeys)keys[k]=[...pressed.values(),...[...fingers.values()].map(f=>f.k)].includes(k);
}
function clearInput(){
 pressed.clear();
 const held=[...fingers.entries()];fingers.clear();keys={};
 for(const [id,{button}] of held)if(button.hasPointerCapture(id))button.releasePointerCapture(id);
 for(const b of document.querySelectorAll('[data-k]'))b.removeAttribute('data-held');
}
function key(e,down){
 const k=aliases[e.key]||e.key.toLowerCase();
 if(state==='finishshot'){
  if(down&&!e.repeat&&['escape','enter',' '].includes(k)){e.preventDefault();endFinishShot()}
  return
 }
 if(e.ctrlKey||e.metaKey||e.altKey)return;
 if(state!=='run'&&['SELECT','INPUT'].includes(e.target?.tagName))return;
 if(e.target instanceof HTMLButtonElement&&(k==='enter'||k===' '))return;
 if(driveKeys.has(k)||['escape','r','enter','m'].includes(k))e.preventDefault();
 if(driveKeys.has(k)){
  if(state!=='run')return;
  if(down)pressed.set(e.code||e.key,k);else pressed.delete(e.code||e.key);
  syncDrive();return
 }
 if(!down||e.repeat)return;
 if(k==='m')$('music').click();
 if(k==='escape'||k==='enter'&&state==='paused')pause();
 else if(k==='r'||k==='enter'&&state!=='run')start();
}
onkeydown=e=>key(e,true);onkeyup=e=>key(e,false);
function interrupt(){if(state==='run')pause();else clearInput()}
addEventListener('blur',interrupt);
document.addEventListener('visibilitychange',()=>{if(document.hidden)interrupt()});
addEventListener('pagehide',interrupt);
for(const b of document.querySelectorAll('[data-k]')){
 const release=e=>{
  if(fingers.get(e.pointerId)?.button!==b)return;
  fingers.delete(e.pointerId);
  if(![...fingers.values()].some(f=>f.button===b))b.removeAttribute('data-held');
  syncDrive()
 };
 b.addEventListener('pointerdown',e=>{
  if(state!=='run'||e.button!==0)return;
  e.preventDefault();b.setPointerCapture(e.pointerId);
  fingers.set(e.pointerId,{k:b.dataset.k,button:b});
  b.setAttribute('data-held','');syncDrive()
 });
 for(const event of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(event,release)
}
function step(dt){
 const previousS=s,previousX=x,previousT=t,previousSteer=steer;
 let dir=(keys.d?1:0)-(keys.a?1:0);
 steer+=(dir-steer)*(1-Math.exp(-dt*10));
 drift+=((keys[' ']&&v>14?abs(steer):0)-drift)*(1-Math.exp(-dt*6));
 let force=bend(s)*v*v;
 v=clamp(v+dt*((keys.s?-29:keys.w?14-v*.158:-4)-drift*4-abs(steer)*1.35-shake*8),0,79);
 transmission(dt);
 slip+=dt*(steer*min(v*.91,20+drift*17)-force*.81-slip*(3.8-drift*1.7));
 x+=slip*dt;
 if(abs(x)>5.55){x=Math.sign(x)*5.54;if(shake<.12)v*=.7;else v*=.97;slip*=-.32;shake=1}
 peak=max(peak,v);
 shake=max(0,shake-dt*2.6);flash=max(0,flash-dt);
 if(v>0||s>0)t+=dt;
 s+=(v)*dt;
 if(race){
  raceFeedback(KairoRivals.tick(race,dt,{previousS,previousX,s,x,v:v,curve:bend(s+v*.55+12)}));
  if(passUntil&&t>=passUntil){$('pass-callout').hidden=true;passUntil=0}
 }
 if(s>=(trace.length+1)*300){
 let old=race?null:ghost[trace.length];trace.push(t);flash=2;split=old?((t<old?'−':'+')+abs(t-old).toFixed(2)+' S'):'SPLIT  '+time(t)
 }
 if(replayCapture){
  replayCapture=best&&t>=best?null:KairoGhost.sample(replayCapture,
   {t:previousT,s:previousS,x:previousX,steer:previousSteer},{t,s:min(s,lengthM),x,steer});
 }
 if(s>=lengthM){s=lengthM;finish()}
}
function portraitHud(){
 const c=ui,unit=W/innerWidth,w=innerWidth,h=innerHeight;
 const red='#ff4632',left=16,right=w-16,top=hudLayout.toolsBottom+14;
 const speedY=min(h-44,hudLayout.touchTop-27);
 c.clearRect(0,0,W,H);c.save();c.scale(unit,H/h);
 const fade=c.createLinearGradient(0,0,0,top+125);
 fade.addColorStop(0,'#030716d9');fade.addColorStop(1,'#03071600');
 box(c,fade,0,0,w,top+125);
 label(c,race?'POSITION':'TIME TRIAL',left,top+2,10,red);
 if(race){
  const place=KairoRivals.rank(race,s);
  label(c,ordinal(place),left,top+33,35,place===1?'#ffcc77':'white','left','italic bold');
  label(c,'/ 8',left+78,top+30,13,'#b5d0e0');
  label(c,time(t),right,top+30,22,'white','right','italic bold')
 }else{
  label(c,time(t),left,top+29,29,'white','left','italic bold');
  label(c,best?'PB  '+time(best):(lengthM/1000).toFixed(2)+' KM  /  '+course.name.toUpperCase(),right,top+27,12,'#cad6e4','right');
 }
 box(c,'#ffffff50',left,top+41,w-32,3);
 box(c,red,left,top+41,(w-32)*s/lengthM,3);
 for(let i=0;i<=lengthM/300;i++)box(c,'#ffffffbb',left+(w-32)*i/(lengthM/300),top+40,1,5);
 label(c,((lengthM-s)/1000).toFixed(2)+' KM LEFT',right,top+61,11,'#fff','right');
 const turn=bend(s+v*1.16+14);
 if(v>10&&abs(turn)>.004)label(c,turn>0?'RIGHT  ❯❯':'❮❮  LEFT',w/2,top+86,18,'#ffcc77','center','italic bold');
 if(!s)label(c,touchMedia.matches?'HOLD GAS TO LAUNCH':'HOLD W OR ↑ TO LAUNCH',w/2,h*.57,15,'white','center','italic bold');
 else if(flash||drift>.3)label(c,flash?split:'DRIFT',left,top+61,12,'white');
 else if(race)label(c,raceGap(),left,top+61,11,'#b5e9ff');
 label(c,'G '+gear(),left,speedY,18,red);
 label(c,Math.round((v)*3.6),right-41,speedY,43,'white','right','italic bold');
 label(c,'KM/H',right,speedY,10,'white','right');
 for(let i=0;i<20;i++)box(c,i<revs()/8090*20?red:'#ffffff40',right-139+i*7,speedY+8,5,3);
 if(shake)box(c,'rgba(255,42,0,'+shake*.15+')',0,0,w,h);
 c.restore()
}
function hud(){
 if(innerWidth<520&&innerWidth<innerHeight){portraitHud();return}

 let c=ui,u=min(W/1160,H/650),red='#ff4632';
 c.clearRect(0,0,W,H);c.save();c.scale(u,u);let w=W/u,h=H/u;let fade=c.createLinearGradient(0,0,0,180);fade.addColorStop(0,'#030716cd');fade.addColorStop(1,'#03071600');box(c,fade,0,0,w,180);
 if(race){
  const place=KairoRivals.rank(race,s);
  label(c,'POSITION',42,45,14,red);label(c,ordinal(place),37,107,64,place===1?'#ffcc77':'white','left','italic bold');
  label(c,'/ 8',175,100,24,'#b5d0e0');label(c,time(t),42,136,22,'white','left','italic bold');
 }else{
  label(c,'TIME TRIAL',42,49,14,red);label(c,time(t),38,92,42,'white','left','italic bold');label(c,'BEST   '+(best?time(best):'–:––.–––'),42,118,14,'#cad6e4');
 }
 box(c,'#ffffff55',w*.32,46,w*.36,3);box(c,red,w*.32,46,w*.36*s/lengthM,3);
 for(let i=0;i<=lengthM/300;i++)box(c,'white',w*(.32+.36*i/(lengthM/300)),44,2,7);
 label(c,((lengthM-s)/1000).toFixed(2)+' KM LEFT',w/2,76,14,'white','center');
 if(race)label(c,raceGap(),42,160,13,'#b5e9ff');
 let z=h-(touchMedia.matches?max(144,(innerHeight-hudLayout.touchTop)*H/innerHeight/u+25):46);
 label(c,Math.round((v)*3.6),w-106,z,76,'white','right','bold italic');label(c,'KM/H',w-87,z,16);label(c,'G '+gear(),w-87,z-30,21,red);
 for(let i=0;i<24;i++)box(c,i<revs()/8090*24?red:'#ffffff40',w-262+i*9,z+13,7,6);
 let turn=bend(s+v*1.16+14);
 if(v>10&&abs(turn)>.004)label(c,turn>0?'RIGHT   ❯❯':'❮❮   LEFT',w/2,120,24,'#ffcc77','center','bold italic');
 if(!s)label(c,touchMedia.matches?'HOLD GAS TO LAUNCH':'HOLD W OR ↑ TO LAUNCH',w/2,h*.56,20,'white','center','bold italic');
 else if(flash||drift>.3)label(c,flash?split:'DRIFT',w/2,162,21,'white','center','bold italic');
 if(shake)box(c,'rgba(255,42,0,'+shake*.15+')',0,0,w,h);
 c.restore()
}
let last=0,avg=16,frames=0;
function loop(now){
 let elapsed=last?now-last:16;last=now;
 if(state==='run'&&elapsed>600){
  if(s>0||t>0){framesReport.stalls++;pause()}
  elapsed=16
 }
 if(state==='run'){
 trackFrame(elapsed);
 let dt=min(.5,elapsed/1000);while(dt>0&&state==='run'){let sub=min(.008,dt);step(sub);dt-=sub}
 scene();drawRivals();drawGhost();drawCar();hud();updateAudio();
 avg=avg*.95+elapsed*.05;
 if(++frames%90===0&&avg>24&&worldTier<WORLD_SCALES.length-1){
  scale=WORLD_SCALES[++worldTier];resize()
 }
 }else if(state==='finishshot')renderFinishShot(now);
 requestAnimationFrame(loop)
}
requestAnimationFrame(loop)
