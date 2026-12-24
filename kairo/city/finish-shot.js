'use strict';
// Art-only hero tracking camera. This never advances the actual race.
const KairoFinish=(()=>{
 const {clamp,min,max,floor,abs,PI}=Object.assign({clamp:(n,a,b)=>Math.max(a,Math.min(b,n))},{min:Math.min,max:Math.max,floor:Math.floor,abs:Math.abs,PI:Math.PI});
 const frontTiles=new Map();
 function polygon(c,fill,pts){c.beginPath();c.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);c.closePath();c.fillStyle=fill;c.fill()}
 function tile(color){
  if(frontTiles.has(color))return frontTiles.get(color);
  const a=document.createElement('canvas');a.width=56;a.height=28;const c=a.getContext('2d');
  const p=(color,...pts)=>polygon(c,color,pts), f=(q,x,y,w,h)=>{c.fillStyle=q;c.fillRect(x,y,w,h)};
  f('#06090d',4,18,8,9);f('#06090d',44,18,8,9);
  p('#101923',9,12,16,5,20,3,36,3,40,6,47,12,53,17,53,24,3,24,3,17);
  p(color,4,15,11,12,16,12,20,7,36,7,42,12,47,12,52,15,53,21,48,24,8,24,3,21);
  p('#202e3f',17,11,21,5,35,5,39,11);p('#5b7488',19,10,22,6,25,6,23,10);
  f('#051220',6,19,44,5);f('#1b2b39',14,20,28,1);
  f('#bfeaff',5,15,11,3);f('#f1fdff',7,15,8,1);f('#bfeaff',40,15,11,3);f('#f1fdff',41,15,8,1);
  f('#f3e9c4',24,20,8,2);f('#202838',25,20,6,1);
  frontTiles.set(color,a);return a
 }
 function snapshot(race,playerX,s,playerSpeed=62){
  if(!race)return {cars:[],rank:null,total:null,x:playerX,s,speed:playerSpeed};
  const cars=race.bots.filter(b=>b.finishAt===null||b.finishAt>race.playerFinishAt).map(b=>({
   id:b.id,s:min(s,b.s),x:b.x,v:b.v,name:b.name,color:b.color
  })).sort((a,b)=>b.s-a.s);
  return {cars,rank:race.finishRank,total:race.bots.length+1,x:playerX,s,speed:playerSpeed}
 }
 function draw(c,W,H,shot,phase,art,still=false){
  const {center,slope,walls,signs,colors,glow,hero,asphalt}=art;
  const F=min(W*.84,H*.82),Y=H*.365;
  // Position advances in the same direction as the race; the camera is ahead looking back.
  const sec=still?0:phase,move=min(3.4,sec),ease=1-Math.exp(-move*.95);
  const artWidth=min(W*(.61+ease*.069),H*(.95+ease*.13));
  const heroD=F*2.44/artWidth,heroS=shot.s+max(30,shot.speed*.88)*move-2.0*move*move;
  const heroX=shot.x*Math.exp(-move*1.08),camS=heroS+heroD,origin=center(camS);
  const heading=(origin-center(heroS)-heroX)/heroD;
  const foot=H*(.741+ease*.027),eye=(foot-Y)*heroD/F;
  const anchor=W*(W>H?.53:.5)+Math.sin(move*.88)*W*.012;
  const roadY=d=>Y+F*eye/d;
  const sx=(d,l)=>anchor+F*((origin-center(camS-d)-l)/d-heading);
  const g=c.createLinearGradient(0,0,0,Y);g.addColorStop(0,'#080e20');g.addColorStop(1,'#284266');
  c.fillStyle=g;c.fillRect(0,0,W,H);c.save();
  for(let i=-18;i<=18;i++){
   const px=W*.5+32*i-(heading*F)%32;
   c.drawImage(walls[abs(i*7)%walls.length],px,Y-35-abs(Math.sin(i*1.9))*Y*.72,34,Y+35);
  }
  glow(c,W*.5,Y,F*.75,H*.30,'#33699d',.43);
  for(let d=185;d>=.8;d=d===5?2.5:d===2.5?.85:d-5){
   const far=d<1?2.5:d===2.5?5:d+5,y0=roadY(far),y1=roadY(d),l0=sx(far,6.6),r0=sx(far,-6.6),l1=sx(d,6.6),r1=sx(d,-6.6);
   polygon(c,d%10?'#1b2635':'#1d2a39',[l0,y0,r0,y0,r1,y1,l1,y1]);
   for(const side of [1,-1]){
    const w=.14,x0=sx(far,side*6.18),x1=sx(d,side*6.18);
    polygon(c,d%10?'#778390':'#ba605a',[x0,y0,sx(far,side*(6.18+w)),y0,sx(d,side*(6.18+w)),y1,x1,y1]);
    const t=F/d,n=(floor((camS-d)/10)+side*7+3000)%walls.length;
    const bX=sx(d,side*9.5),bw=6.0*t;
    if(d%10===0){
     c.globalAlpha=clamp(1-d/215,.25,1);
     const top=y1-(12+n%5*2.5)*t;
     c.drawImage(walls[n],bX-(side>0?bw:0),top,bw,y1-top);
     const signX=sx(d,side*8.25),signTop=y1-7*t,neon=colors[n%colors.length];
     c.drawImage(signs[n],signX-.40*t,signTop,.80*t,3.2*t);
     glow(c,signX,signTop+1.5*t,1.6*t,3.3*t,neon,.37);
     glow(c,sx(d,side*5.15),y1+.40*t,.83*t,2.4*t,neon,.34);
     c.globalAlpha=1;
    }
   }
   if(d%15===0){
    for(const lane of [-2.12,2.12]){
     const farDash=d+2.6;
     polygon(c,'#adb6c190',[sx(farDash,lane-.06),roadY(farDash),sx(farDash,lane+.06),roadY(farDash),sx(d,lane+.06),y1,sx(d,lane-.06),y1]);
    }
   }
  }
  if(asphalt){
   c.save();c.globalAlpha=.28;c.globalCompositeOperation='soft-light';
   polygon(c,asphalt,[sx(15,6.5),roadY(15),sx(15,-6.5),roadY(15),sx(.85,-6.5),roadY(.85),sx(.85,6.5),roadY(.85)]);
   c.restore();
  }
  // Broad wet reflections sit on top of the road, under the cars.
  for(let j=0;j<24;j++){
   const d=4.5+j*5.2,far=d+2.6+2.2*Math.sin(j*1.7);
   for(const side of [-1,1]){
    const l=side*(2.75+.92*Math.sin(j*3.1)),width=.20+.31*(1+Math.sin(j*2.3));
    c.globalAlpha=.12+Math.max(0,Math.sin(j*3.9))*.18;
    polygon(c,colors[(j+(side>0?5:0))%colors.length],[sx(far,l-width),roadY(far),sx(far,l+width),roadY(far),sx(d,l+width*1.5),roadY(d),sx(d,l-width*1.5),roadY(d)]);
   }
  }
  c.globalAlpha=1;
  const field=shot.cars.map(b=>({...b,d:max(8,camS-min(heroS-5,b.s+b.v*move*.64))})).sort((a,b)=>b.d-a.d);
  let visible=0;
  for(const b of field){
   if(b.d>191)continue;
   const w=F*2.43/b.d,px=sx(b.d,b.x),py=roadY(b.d);
   if(px+w<0||px-w>W)continue;
   visible++;
   for(const side of [-1,1]){
    glow(c,px+w*.31*side,py-w*.13,w*.31,w*.18,'#c5eeff',.78);
    glow(c,px+w*.31*side,py+w*.25,w*.22,w*.44,'#95bdff',.51);
   }
   c.imageSmoothingEnabled=false;c.drawImage(tile(b.color),px-w*.5,py-w*.50,w,w*.50);c.imageSmoothingEnabled=true;
   if(w>23&&b.d<60){c.fillStyle='#07121dd9';c.fillRect(px-w*.42,py-w*.70,w*.84,w*.16);
    c.fillStyle='#e7f7ff';c.textAlign='center';c.font='bold '+clamp(w*.13,7,16)+'px Arial';c.fillText(b.name,px,py-w*.57)}
  }
  const carX=sx(heroD,heroX),wheelY=roadY(heroD),drawW=artWidth;
  const sprite=hero?.complete&&hero.naturalWidth>0?hero:tile('#b92a3a');
  const ratio=sprite.naturalWidth?sprite.naturalHeight/sprite.naturalWidth:sprite.height/sprite.width;
  const drawH=drawW*ratio,carTop=wheelY-drawH;
  c.save();
  // Segmented reflection and headlight spill under the hero bind the car to the wet pavement.
  glow(c,carX,wheelY+drawW*.010,drawW*.60,drawW*.089,'#01040a',.94);
  c.globalCompositeOperation='screen';
  for(const side of [-1,1]){
   const lightX=carX+side*drawW*.31;
   glow(c,lightX,wheelY+drawW*.133,drawW*.19,drawW*.28,'#8eb7ff',.39);
   glow(c,lightX,wheelY+drawW*.073,drawW*.11,drawW*.18,'#d8f5ff',.48);
  }
  c.globalCompositeOperation='source-over';
  if(sprite.naturalWidth){
   for(let k=0;k<14;k++){
    const dy=k*drawH*.025,srcY=sprite.naturalHeight-(k+1)*sprite.naturalHeight*.043;
    const slice=sprite.naturalHeight*.043,sway=Math.sin(k*2.1+move*9)*drawW*.012;
    c.globalAlpha=.23*(1-k/14);
    c.save();c.translate(carX+sway,wheelY+dy+drawH*.026);c.scale(1,-1);
    c.drawImage(sprite,0,srcY,sprite.naturalWidth,slice,-drawW*.50, -drawH*.025,drawW,drawH*.025);
    c.restore()
   }
  }
  c.globalAlpha=1;
  for(const side of [-1,1]){
   glow(c,carX+side*drawW*.45,wheelY-drawW*.009,drawW*.30,drawW*.070,'#6496b9',.22);
   const beamY=carTop+drawH*.55;
   glow(c,carX+side*drawW*.33,beamY,drawW*.21,drawW*.075,'#a8d8ff',.47);
  }
  c.drawImage(sprite,carX-drawW*.5,carTop,drawW,drawH);
  c.globalCompositeOperation='screen';
  for(const side of [-1,1])glow(c,carX+side*drawW*.32,carTop+drawH*.55,drawW*.15,drawW*.032,'#d8f3ff',.22);
  c.restore();
  c.strokeStyle='#c6e8ff51';c.lineWidth=.8;c.beginPath();
  for(let i=0;i<120;i++){
   const x=((i*137)%509)/509*W, y=(((i*83)%503)/503*H+phase*57)%H;
   c.moveTo(x,y);c.lineTo(x+3,y+7+(i%9))
  }
  c.stroke();
  const vignette=c.createLinearGradient(0,H*.72,0,H);vignette.addColorStop(0,'#03081200');vignette.addColorStop(1,'#030812c8');
  c.fillStyle=vignette;c.fillRect(0,H*.72,W,H*.28);
  c.restore();return {visible,heroReady:!!sprite.naturalWidth,heroS,heroWidth:drawW/W,camS}
 }
 return {snapshot,draw}
})();
