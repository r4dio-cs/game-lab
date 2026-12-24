'use strict';
// KAIRO route geometry and scenery. Bay is untouched: original analytic centerline,
// slope and curvature, and the original painter remains responsible for its visuals.
const KairoCourses=(()=>{
 const {sin,cos,abs,min,max,floor,ceil,PI}=Math;
 const clamp=(v,a,b)=>max(a,min(v,b));
 function route(id,name,jp,length,description,waves,sign,accent){
  const bend=z=>waves.reduce((sum,[a,p,o])=>sum+a*sin((z-o)/p),0);
  const slope=z=>waves.reduce((sum,[a,p,o])=>sum-a*p*cos((z-o)/p),0);
  const center=z=>waves.reduce((sum,[a,p,o])=>sum-a*p*p*sin((z-o)/p),0);
  return Object.freeze({id,name,jp,length,description,sign,accent,bend,center,slope,splitCount:length/300})
 }
 const bay=Object.freeze({
  ...route('bay','Bay Route','湾岸線',3600,'Neon urban midnight • familiar bends',[[.0048,52,45],[.0032,28,0],[.0025,96,0]],'BAY ROUTE','#ff543e'),
  // Match historical expressions, including their literal constants.
  bend:z=>.0048*sin((z-45)/52)+.0032*sin(z/28)+.0025*sin(z/96),
  center:z=>-12.9792*sin((z-45)/52)-2.5088*sin(z/28)-23.04*sin(z/96),
  slope:z=>-.2496*cos((z-45)/52)-.0896*cos(z/28)-.24*cos(z/96)
 });
 const routes=Object.freeze([
  bay,
  route('dock','Harbor Run','埠頭線',3000,'Express lanes • cranes & container yards',[[.0036,82,150],[.0021,37,20],[.0011,151,220]],'HARBOR RUN','#ffb35d'),
  route('mountain','Moon Pass','月峠',4200,'Forest switchbacks • highland night',[[.0061,57,48],[.0032,24,18],[.0016,117,42]],'MOON PASS','#a3dfdf')
 ]);
 const get=id=>routes.find(r=>r.id===id)||bay;
 const props=typeof Image==='undefined'?null:new Image();if(props)props.src='route-props.png';
 const propTiles=[[62, 2, 68, 126], [221, 2, 133, 126], [28, 130, 136, 126], [216, 130, 144, 126]];
 function prop(c,i,x,y,w,h,flip=false){if(!props?.complete||!props.naturalWidth)return false;const t=propTiles[i];c.save();c.imageSmoothingEnabled=false;if(flip){c.translate(x+w,y);c.scale(-1,1);c.drawImage(props,...t,0,0,w,h)}else c.drawImage(props,...t,x,y,w,h);c.restore();return true}
 const palettes={
  dock:{sky:['#07101e','#4b5467'],haze:'#b27743',mist:'#253747',far:'#172636',edge:'#243143',rail:'#76808a',line:'#efb362',lamp:'#ffce8e',shine:'#ffd296',sign:'#277b92',face:'#eee0c6',colors:['#ea9650','#4098a3','#b3c7bd','#d16b51','#dda15d','#598d9a','#cfa96a','#7895a4']},
  mountain:{sky:['#060d20','#394e73'],haze:'#767bba',mist:'#28384f',far:'#14263e',edge:'#22323a',rail:'#7d9290',line:'#c3cfa7',lamp:'#bfeaf7',shine:'#bde6ff',sign:'#306c65',face:'#d8edcf',colors:['#8ddedc','#b5a6ee','#fdc17d','#6b9aaf','#d9e9df','#8fa4c9','#91bdb0','#f1d6a5']}
 };
 // Integer pseudo-random hash: scene geometry stable while moving, no shared RNG.
 const hash=(n,k=0)=>{let x=Math.imul((n|0)^Math.imul(k+17,0x9e3779b9),0x45d9f3b);x^=x>>>16;x=Math.imul(x,0x45d9f3b);return ((x^(x>>>16))>>>0)/4294967296};
 function line(c,fill,w,...pts){c.strokeStyle=fill;c.lineWidth=max(.3,w);c.beginPath();c.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);c.stroke()}
 function fill(c,col,...p){c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath();c.fillStyle=col;c.fill()}
 function rect(c,col,x,y,w,h){if(w<=0||h<=0)return;c.fillStyle=col;c.fillRect(x,y,w,h)}
 function crane(c,x,y,w,h,variant=0){
  const q=h/50,dir=variant%2?-1:1;
  rect(c,'#101d2a',x-3*q,y-h,6*q,h);rect(c,'#32404e',x-2*q,y-h+2*q,2*q,h-3*q);
  rect(c,'#122331',x-4*q,y-h,8*q,3*q);
  line(c,'#273c4b',2*q,x,y-h+2*q,x+dir*w*.47,y-h+2*q,x+dir*w*.47,y-h+5*q);
  line(c,'#253a49',q,x,y-h+19*q,x+dir*w*.39,y-h+2*q);
  for(let j=0;j<5;j++){let a=dir*w*j*.095,b=dir*w*(j+1)*.095;line(c,'#3d4b51',.8*q,x+a,y-h+q,x+b,y-h+4*q)}
  line(c,'#62605c',.65*q,x+dir*w*.38,y-h+4*q,x+dir*w*.38,y-h+21*q);
  rect(c,'#6e6253',x+dir*w*.38-2*q,y-h+21*q,4*q,3*q);
  rect(c,'#f9c07b',x-1.5*q,y-h+q,3*q,1.4*q);
  rect(c,'#b45a40',x+dir*w*.47-q,y-h+2*q,2*q,1.5*q);
 }
 function tree(c,x,y,w,h,col){
  if(h<1)return;
  const variant=col==='#1e393e'||col==='#18343a'||col==='#19323e'?1:0;
  if(h>26&&prop(c,variant,x-w*.55,y-h,w*1.10,h))return;
  rect(c,'#11252a',x-w*.026,y-h*.85,w*.052,h*.85);
  fill(c,col,x,y-h,x-w*.28,y-h*.64,x-w*.12,y-h*.66,x-w*.43,y-h*.35,x-w*.26,y-h*.37,x-w*.54,y-h*.13,x+w*.50,y-h*.13,x+w*.24,y-h*.37,x+w*.40,y-h*.35,x+w*.14,y-h*.66,x+w*.27,y-h*.64);
  line(c,'#36514d',max(.5,w*.017),x,y-h*.95,x-w*.20,y-h*.72,x-w*.23,y-h*.67);
 }
 function skyline(course,c,W,H,Y,F,heading,s,glow){
  const p=palettes[course.id],g=c.createLinearGradient(0,0,0,Y);g.addColorStop(0,p.sky[0]);g.addColorStop(1,p.sky[1]);rect(c,g,0,0,W,H);
  if(course.id==='mountain'){
   // Layered mist, jagged mountain ridges, a low moon and forest silhouettes.
   glow(c,W*.72,Y*.27,W*.25,H*.30,'#98b1d5',.18);
   c.fillStyle='#dbe6e5b8';c.beginPath();c.arc(W*.74,Y*.22,max(3,H*.032),0,PI*2);c.fill();
   for(let layer=0;layer<3;layer++){
    const pts=[-80,Y+12],base=Y*(.49+layer*.15),step=max(10,W/27);
    for(let i=-6;i<=35;i++){let x=i*step-((heading*F*(.15+layer*.14))%step);let ridge=sin(i*.83+layer*2.2)*Y*.15+sin(i*2.35+layer)*Y*.055+hash(i,layer)*Y*.052;pts.push(x,base+ridge)}
    pts.push(W+90,Y+18);fill(c,['#455775','#32445c','#1d3448'][layer],...pts);
   }
   for(let i=-16;i<35;i++){let a=Y*(.23+hash(i,6)*.19);tree(c,W*.46+i*W*.061-((heading*F*.2)%40),Y+3,a*.63,a,i%2?'#162c3b':'#19323e')}
   glow(c,W*.47,Y-8,W*.48,H*.28,p.haze,.23);
  }else{
   // Silhouetted cargo derricks, warehouse roofs and dock lamps against sodium haze.
   glow(c,W*.43,Y*.78,W*.75,H*.46,p.haze,.37);
   for(let i=-6;i<18;i++){
    const w=W*.102,x=i*w-((heading*F*.5)%w),h=Y*(.09+hash(i,2)*.17);
    fill(c,'#223242',x,Y,x,Y-h,x+w*.18,Y-h-5,x+w*.84,Y-h-5,x+w,Y-h,x+w,Y);
    for(let j=1;j<6;j++)if(hash(i,j)>.3)rect(c,j%2?'#aa865d':'#7b9aab',x+j*w/7,Y-h*.55,max(1,w*.055),max(1,h*.09));
   }
   for(let i=-5;i<13;i++){const x=W*.38+i*W*.14-((heading*F*.42)%63),h=Y*(.40+hash(i,4)*.39);crane(c,x,Y+4,h*.96,h,i)}
   for(let i=0;i<18;i++){const x=(i+.5)*W/18,y=Y-2;rect(c,'#e4a86b',x,y,2,2);glow(c,x,y,9,8,p.lamp,.16)}
  }
 }
 function scenery(course,z,d){
  const {ctx:c,Y,F,s,road,poly,box,label,glow}=z,p=palettes[course.id],e=d+12;if(e<.8)return;
  const b=max(.8,d),q=F/e,r=F/b;let j=floor((s+d)/12+.5),bottom=Y+2.18*q;
  for(const side of [-1,1]){
   const edge=road(e,side*6.7),end=road(b,side*6.7);
   // Lay down the verge behind all closer objects.
   poly(p.edge,edge,bottom,end,Y+2.18*r,end+side*31*r,Y+2.18*r,edge+side*31*q,bottom);
   const k=j*17+(side===1?7:0);
   if(d>0){
    const scale=r,xx=road(b,side*(9+hash(k,4)*2)),yy=Y+2.18*r;
    if(course.id==='dock'){
     if(j%3===0){ // perpendicular face of container stacks, corrugations, serial plates
      const w=7.5*scale,h=(2.6+floor(hash(k,2)*3)*2.35)*scale,dx=xx-(side<0?w:0);
      const col=['#526573','#6c493f','#465c65','#715b49'][floor(hash(k,6)*4)];
      if(!prop(c,2+(k%2?1:0),dx,yy-h,w,h,side<0)){
      rect(c,'#101d2a',dx,yy-h,w,h);rect(c,col,dx+scale*.10,yy-h+scale*.12,w-scale*.23,h-scale*.27);
      for(let f=1;f<12;f++)rect(c,'#2637449e',dx+w*f/12,yy-h,w/38,h);
      for(let f=0;f<3;f++){let ty=yy-f*2.45*scale;if(ty>yy-h+scale*.5){rect(c,'#a19d86',dx,ty-scale*.06,w,.10*scale);rect(c,'#c8bd9a',dx+w*.13,ty-scale*.65,.9*scale,.3*scale)}}
      rect(c,'#e1b982',dx+w*.74,yy-h+scale*.3,.62*scale,.17*scale);
      }
     }
     if(j%9===0){const h=13*scale;crane(c,road(b,side*(18+hash(k,2)*3)),yy,h*1.05,h,k)}
     if(j%4===1){ // floodlight towers
      const px=road(b,side*8.5),py=Y-6.7*scale;rect(c,'#1c2630',px-.10*scale,py,.20*scale,8.88*scale);
      line(c,'#4f575b',.10*scale,px-scale,py,px+scale,py);
      for(let i=-1;i<=1;i++){rect(c,'#ffdfac',px+i*.65*scale-.28*scale,py-.11*scale,.56*scale,.19*scale);glow(c,px+i*.65*scale,py,2.5*scale,1.6*scale,p.lamp,.30)}
     }
    }else{
     // Mixed-size pines form an unmistakable forest rather than highrise blocks.
     const h=(6.5+hash(k,7)*7)*scale;tree(c,xx,yy,h*.62,h,j%3?'#122d34':'#1e393e');const h2=(8+hash(k,8)*12)*scale;tree(c,road(b,side*(16+hash(k,3)*9)),yy,h2*.56,h2,'#163039');
     if(j%6===2){ // mountain light pool and little roadside guide post
      const px=road(b,side*8.1),py=Y-4.3*scale;rect(c,'#263739',px-.08*scale,py,.16*scale,6.48*scale);line(c,p.rail,.11*scale,px,py,px-side*1.1*scale,py);
      rect(c,'#e9f3df',px-side*1.1*scale-.31*scale,py-.08*scale,.62*scale,.16*scale);glow(c,px-side*1.1*scale,py,2.6*scale,1.8*scale,p.lamp,.38);
     }
    }
   }
   // Reflective shoulder rail, posts, and curve arrows.
   poly('#263743',edge,bottom,end,Y+2.18*r,end,Y+1.55*r,edge,Y+1.55*q);
   poly(p.rail,edge,Y+1.61*q,end,Y+1.61*r,end,Y+1.49*r,edge,Y+1.49*q);
   if(j%2===0){box(c,'#c6cbd1',edge-.12*q,Y+1.50*q,.24*q,.60*q);box(c,p.line,edge-.21*q,Y+1.20*q,.42*q,.20*q)}
   if(abs(course.bend(s+e))>.004&&side*course.bend(s+e)<0){
    box(c,'#101926',edge-.82*q,Y-.25*q,1.64*q,1.46*q);label(c,side<0?'❯❯':'❮❮',edge,Y+.91*q,.92*q,p.line,'center')
   }
  }
  // Finish gate/sector boards keep the exact 300m timing convention.
  if(j%25===0&&d>1&&j<=course.length/12){
   const X=road(d),p0=r,y=Y-4.15*p0;
   box(c,'#0c1823',X-7*p0,y,14*p0,2.05*p0);
   for(const side of [-1,1])box(c,'#37414c',X+side*6.65*p0,y,.18*p0,6.3*p0);
   box(c,p.sign,X-6.75*p0,y+.15*p0,13.5*p0,1.74*p0);box(c,p.line,X-6.75*p0,y+1.78*p0,13.5*p0,.09*p0);
   label(c,j===course.length/12?'FINISH':j===0?'START':'↑ '+course.jp+' / '+course.sign+' '+(j/25),X,y+1.26*p0,.78*p0,p.face,'center','italic bold');
  }
 }
 function scene(course,env){
  if(course.id==='bay')return false;
  const {ctx:c,W,H,Y,F,s,heading,glow,pavement}=env;
  skyline(course,c,W,H,Y,F,heading,s,glow);
  const first=floor(s/12);for(let j=first+16;j>=first;j--)scenery(course,env,j*12-s);
  pavement(2.18);return true;
 }
 // Optional cutscene art. Cached route-specific silhouette tiles also let the
 // existing KairoFinish camera remain unchanged with a matching location.
 const tileCache=new Map();
 function finishArt(course,base){
  if(course.id==='bay'||typeof document==='undefined')return base;
  if(!tileCache.has(course.id)){
   const p=palettes[course.id],walls=[],signs=[];
   function surface(w,h){const a=document.createElement('canvas');a.width=w;a.height=h;return a}
   for(let i=0;i<16;i++){
    const a=surface(128,256),c=a.getContext('2d');
    if(course.id==='mountain'){
     tree(c,64,249,102,232,i%2?'#152d31':'#223b46');tree(c,18,256,49,122,'#11272e');tree(c,108,256,50,143,'#18343a')
    }else{
     const col=['#4a5f6a','#745243','#476268','#77634d'][i%4];rect(c,'#172532',6,125,116,130);rect(c,col,8,129,112,121);for(let j=0;j<11;j++)rect(c,'#182d3699',12+j*10,129,3,121);rect(c,'#c6b98e',9,131,16,4);prop(c,2+i%2,2,120,124,136,!!(i%2));crane(c,58,145,88,127,i)
    }
    walls.push(a);const b=surface(48,128),cc=b.getContext('2d');rect(cc,'#081724',4,4,40,120);rect(cc,p.sign,6,7,36,109);rect(cc,p.line,7,9,34,2);
    cc.textAlign='center';cc.font='bold 28px Arial';cc.fillStyle=p.face;[...course.jp].forEach((ch,j)=>cc.fillText(ch,24,32+j*32));signs.push(b)
   }
   tileCache.set(course.id,{walls,signs,colors:p.colors})
  }
  return {...base,...tileCache.get(course.id)}
 }
 return Object.freeze({routes,get,scene,finishArt});
})();
if(typeof module!=='undefined'&&module.exports)module.exports=KairoCourses;
