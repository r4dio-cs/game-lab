const assert=require('node:assert/strict'),C=require('./courses.js');
const {abs,min,max,sin,floor}=Math,clamp=(v,a,b)=>max(a,min(v,b));
const bay=C.get('bay');
assert.equal(bay.length,3600);
assert.equal(C.get('invalid'),bay);
let nPoly=0,nDraw=0,nFill=0;
const ctx={createLinearGradient:()=>({addColorStop(){}}),fillRect:()=>nFill++,beginPath(){},arc(){},lineTo(){},moveTo(){},closePath(){},stroke(){},fill:()=>nDraw++};
const poly=(...p)=>{assert(p.slice(1).every(Number.isFinite));nPoly++};
const box=(c,col,...a)=>assert(a.every(Number.isFinite));
const label=(c,text,x,y,h)=>assert([x,y,h].every(Number.isFinite));
const glow=(c,x,y,w,h)=>assert([x,y,w,h].every(Number.isFinite));
for(const r of C.routes){
 assert.equal(r.length,r.splitCount*300);
 let maxBend=0,avgBend=0;
 for(let z=-100;z<=r.length+100;z+=1){
  const h=.1;
  const dy=(r.center(z+h)-r.center(z-h))/(2*h),ddy=(r.slope(z+h)-r.slope(z-h))/(2*h);
  assert(abs(dy-r.slope(z))<.00001);
  assert(abs(ddy-r.bend(z))<.000001);
  maxBend=max(maxBend,abs(r.bend(z)));avgBend+=abs(r.bend(z));
 }
 // Same fixed step and road force as game, simple speed-aware steering (analog
 // for a stable geometry reference; this is not a human playability claim).
 let s=0,x=0,v=0,steer=0,slip=0,t=0,shake=0,hits=0;
 const dt=.008;
 while(s<r.length&&t<300){
  let force=r.bend(s)*v*v,dir=clamp((force*.81-x*4-slip*2)/20,-1,1);
  steer+=(dir-steer)*(1-Math.exp(-dt*10));
  // Modest coast/braking before tight curves; keep road handling and acceleration.
  const b=abs(r.bend(s+v*.5)),target=clamp(Math.sqrt(20/(max(.001,b)*.81)),47,79);
  const input=v>target+1?-29:v>target-.5?-4:14-v*.158;
  v=clamp(v+dt*(input-abs(steer)*1.35-shake*8),0,79);
  slip+=dt*(steer*min(v*.91,20)-force*.81-slip*3.8);
  x+=slip*dt;
  if(abs(x)>5.55){x=Math.sign(x)*5.54;if(shake<.12){hits++;v*=.7}else v*=.97;slip*=-.32;shake=1}
  shake=max(0,shake-dt*2.6);t+=dt;s+=v*dt;
 }
 assert(s>=r.length);assert(hits<10);
 // Actual drawing branch smoke across many positions and viewport geometries.
 for(const [W,H] of [[736,540],[250,540],[1200,540]])for(const s of [0,13,365,1200,r.length-20]){
  const F=min(H*.93,W*.85),Y=floor(H*.405),heading=r.slope(s);
  const road=(d,l=0)=>W/2+F*((r.center(s+d)-r.center(s)+l)/d-heading);
  let pavement=0;
  const result=C.scene(r,{ctx,W,H,Y,F,s,heading,road,poly,box,label,glow,pavement:h=>{assert.equal(h,2.18);pavement++}});
  assert.equal(result,r.id!=='bay');assert.equal(pavement,r.id==='bay'?0:1);
 }
 console.log(r.id,r.length+'m',r.splitCount+' sectors','max curvature',maxBend.toFixed(4),'mean',(avgBend/(r.length+201)).toFixed(4),'geometry controller',t.toFixed(2)+'s',hits+' hard hits');
}
console.log('finite scene draws',nPoly,nDraw,nFill,'PASS');
