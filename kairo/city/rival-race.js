'use strict';
// Race-only state. No RNG shared with the renderer or solo time trial.
const KairoRivals=(()=>{
 const {sin,abs,min,max,sign,floor}=Math;
 const SPECS=[
  {name:'CYAN',lane:-3.30,start:18,pace:57.8,launch:10.9,phase:.10,color:'#46dcff',filter:'hue-rotate(169deg) saturate(.86) brightness(1.25)'},
  {name:'GOLD',lane:3.30,start:21,pace:58.0,launch:10.8,phase:.38,color:'#ffd072',filter:'hue-rotate(44deg) saturate(.94) brightness(1.15)'},
  {name:'VIOLET',lane:-2.93,start:40,pace:64.2,launch:11.5,phase:1.56,color:'#c3a0ff',filter:'hue-rotate(270deg) saturate(.78) brightness(1.32)'},
  {name:'MINT',lane:2.74,start:53,pace:66.9,launch:11.8,phase:3.28,color:'#6effbe',filter:'hue-rotate(125deg) saturate(.72) brightness(1.25)'},
  {name:'CRIMSON',lane:-3.60,start:58,pace:67.6,launch:11.85,phase:2.08,color:'#fa78ad',filter:'hue-rotate(327deg) saturate(1.05) brightness(1.23)'},
  {name:'COBALT',lane:3.38,start:68,pace:68.75,launch:12.0,phase:4.84,color:'#9fb9ff',filter:'hue-rotate(217deg) saturate(.92) brightness(1.37)'},
  {name:'SHIRO',leader:true,lane:0,start:76,pace:70.15,launch:12.3,phase:5.60,color:'#eaf9ff',filter:'saturate(.08) brightness(1.76) contrast(1.03)'}
 ];
 const EVENTS=Object.freeze([
  Object.freeze({id:'classic',name:'Bay Showdown',desc:'Classic staggered grid · chase Shiro'}),
  Object.freeze({id:'gates',name:'Twin Gates',desc:'Three paired packs · find the gap'}),
  Object.freeze({id:'weave',name:'Neon Weave',desc:'Staggered traffic · read lane-change signals'})
 ]);
 const eventById=id=>EVENTS.find(e=>e.id===id)||EVENTS[0];
 const laneCycle=[-3.08,0,3.08,0];
 function pack(spec,i,event){
  if(spec.leader||event==='classic')return spec;
  if(event==='gates'){
   const pair=floor(i/2),side=i%2?1:-1;
   return {...spec,lane:side*(3.20-pair*.13),start:[18,20.0,39,41.0,60,62.0][i],
    pace:[57.8,64.0,67.2][pair],launch:[10.9,11.5,11.9][pair],phase:[.22,1.7,3.4][pair],
    lateralPhase:i*.8,pattern:'gate',pair,side};
  }
  const offset=[0,1,2,3,0,2][i];
  return {...spec,lane:laneCycle[offset],start:[11,23,35,47,60,70][i],
   pace:[57.0,59.4,62.6,65.1,66.8,68.5][i],pattern:'weave',offset,gate:120+i*22};
 }
 function presetLine(b,z){
  if(b.pattern==='gate'){
   const opening=.18*sin(z*.018+b.pair*1.4);
   return {x:b.lane+b.side*opening,signal:0};
  }
  if(b.pattern!=='weave')return {x:b.lane+.34*sin(z*.010+b.phase)+.22*sin(z*.023+b.phase),signal:0};
  const travel=z-b.gate;
  if(travel<-28)return {x:b.lane,signal:0};
  if(travel<0)return {x:b.lane,signal:sign(laneCycle[(b.offset+1)%4]-b.lane)};
  const interval=210,idx=floor(travel/interval),progress=travel-idx*interval;
  const a=laneCycle[(b.offset+idx)%4],b1=laneCycle[(b.offset+idx+1)%4];
  const x=a+(b1-a)*smooth(progress/76);
  const next=laneCycle[(b.offset+idx+2)%4];
  return {x,signal:progress<76?sign(b1-a):progress>interval-28?sign(next-b1):0};
 }
 const TIERS=Object.freeze([
  Object.freeze({name:'STREET',label:'Street · Easy',pace:67.8}),
  Object.freeze({name:'CLUB',label:'Club · Normal',pace:70.15}),
  Object.freeze({name:'PRO',label:'Pro · Hard',pace:71.95}),
  Object.freeze({name:'LEGEND',label:'Legend · Adaptive',pace:72.58})
 ]);
 const CONTACT=1.78,CLEAR=1.91,CLOSE=4.05,THREAD_WINDOW=.30;
 const clamp=(n,lo,hi)=>max(lo,min(n,hi));
 const validTier=n=>Number.isInteger(n)&&n>=0&&n<TIERS.length;
 const adaptiveTier=3,maxLevel=5;
 function profile(saved){
  return {version:2,level:saved?.version===2&&Number.isInteger(saved.level)?clamp(saved.level,0,maxLevel):0};
 }
 function pace(tier,level=0){return TIERS[tier].pace+(tier===adaptiveTier?clamp(level,0,maxLevel)*.17:0)}
 const smooth=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
 function targetSpeed(b,s,v,courseBend){
  const base=b.pace+.8*sin(s*.017+b.phase)+.6*sin(s*.008+b.phase*1.3);
  if(!b.leader||!courseBend)return base;
  // Shiro attacks the straights and lifts ahead of bends. Course position only.
  const ahead=14+v*.49;
  const tight=max(abs(courseBend(s+ahead*.52)),abs(courseBend(s+ahead)));
  const corner=smooth((tight-.0031)/.0042),launched=smooth((s-150)/175);
  return min(78.4,base+launched*(2.95-8.8*corner+1.8*(b.draft||0)*(1-corner)))
 }
 const flatBenchmarks=new Map(),courseBenchmarks=new WeakMap();
 function benchmark(length,tier,courseBend=null){
  const key=length+':'+tier;
  let cache=flatBenchmarks;
  if(courseBend){
   if(!courseBenchmarks.has(courseBend))courseBenchmarks.set(courseBend,new Map());
   cache=courseBenchmarks.get(courseBend);
  }
  if(cache.has(key))return cache.get(key);
  const b={...SPECS.find(x=>x.leader),pace:TIERS[tier].pace};
  let s=b.start,v=0,time=0;const dt=.008;
  while(s<length){
   v+=clamp(targetSpeed(b,s,v,courseBend)-v,-7*dt,b.launch*dt);
   const distance=v*dt;
   time+=min(dt,(length-s)/max(.0001,v));s+=distance
  }
  cache.set(key,time);return time
 }
 function adjust(r,previous){
  const next=profile(previous);if(r.tier!==adaptiveTier||r.playerFinishAt===null)return next;
  const shiro=r.bots.find(b=>b.leader);
  // Learn only from a completed head-to-head win in Legend. Never lower or alter a fixed tier.
  if(shiro&&(shiro.finishAt===null||r.playerFinishAt<shiro.finishAt-.02))next.level=min(maxLevel,next.level+1);
  return next
 }
 function create(length=3600,tier=1,courseBend=null,level=0,eventId='classic'){
  if(!validTier(tier))tier=1;
  const difficulty=pace(tier,level),adaptive=tier===adaptiveTier,packCap=tier===0?difficulty-2.5:Infinity,event=eventById(eventId);
  return {length,tier,level:adaptive?clamp(level,0,maxLevel):0,adaptive,event,courseBend,elapsed:0,clean:0,threads:0,taps:0,pending:null,finishRank:null,playerFinishAt:null,
   bots:SPECS.map((spec,id)=>{const sp=pack(spec,id,event.id);return {...sp,pace:sp.leader?difficulty:Math.min(sp.pace,packCap),id,s:sp.start,x:sp.lane,v:0,finishAt:null,touched:false,credited:false,contact:false,braking:false,draft:0,defend:0,lineLocked:false,signal:0}})}
 }
 function rank(r,s){
  if(r.finishRank!==null)return r.finishRank;
  return 1+r.bots.filter(b=>b.finishAt!==null||b.s>s).length
 }
 function tick(r,dt,p){
  if(!r.elapsed&&p.s<=0)return null;
  const time0=r.elapsed;r.elapsed+=dt;
  let penalty=false,award=null;
  // Process chronological pass crossings when both rivals pass in one substep.
  const passes=[];
  for(const b of r.bots){
   if(b.finishAt!==null){b.s+=b.v*dt;continue}
   const prev=b.s,prevX=b.x;
   if(b.leader&&r.adaptive){
    const follow=p.previousS-prev,lateral=abs(b.x-p.previousX);
    const aero=follow>4&&follow<35&&lateral<2.15?smooth((35-follow)/12)*smooth((2.15-lateral)/.8):0;
    b.draft+=(aero-b.draft)*(1-Math.exp(-2.7*dt));
   }
   const target=targetSpeed(b,prev,b.v,r.courseBend);
   b.braking=target<b.v-.75;
   b.v+=clamp(target-b.v,-7*dt,b.launch*dt);
   const next=prev+b.v*dt;b.s=min(r.length,next);
   // At most one readable inside-line move per approach, no reaction once alongside.
   // The maneuver changes lateral position only; it never touches v or pace.
   if(b.leader&&r.adaptive){
    const ahead=prev-p.previousS;
    if(ahead>60||ahead< -8){b.defend=0;b.lineLocked=false}
    if(ahead>=22&&ahead<=42&&!b.lineLocked&&abs(p.curve||0)>.0028){
     const proposed=.78*sign(p.curve);
     const clear=!r.bots.some(other=>other!==b&&abs(other.s-next)<11&&abs(other.x-(b.lane+proposed))<2.4);
     if(clear){b.defend=proposed;b.lineLocked=true}
    }
   }
   const plan=presetLine(b,next);
   b.signal=plan.signal;
   const line=plan.x+b.defend;
   b.x+=(line-b.x)*(1-Math.exp(-2.9*dt));
   if(next>=r.length)b.finishAt=time0+dt*(r.length-prev)/max(.0001,next-prev);
   const before=prev-p.previousS,after=b.s-p.s;
   if(abs(after)<2.85&&abs(b.x-p.x)<CONTACT){
    if(!b.contact){b.contact=true;b.touched=true;r.taps++;penalty=true}
   }else if(abs(after)>6.5||abs(b.x-p.x)>2.7)b.contact=false;
   // A second attempt is allowed if the car opens a gap again; never farm a credited pass.
   if(after>10&&!b.contact)b.touched=false;
   if(before>0&&after<=0&&!b.credited&&b.finishAt===null){
    const f=before/(before-after),gap=prevX+(b.x-prevX)*f-(p.previousX+(p.x-p.previousX)*f);
    if(!b.touched&&p.v>=24&&abs(gap)>=CLEAR&&abs(gap)<=CLOSE){
     b.credited=true;passes.push({at:time0+f*dt,side:sign(gap),s:p.previousS+(p.s-p.previousS)*f});
    }
   }
  }
  passes.sort((a,b)=>a.at-b.at);
  if(penalty)r.pending=null;
  for(const pass of passes){
   r.clean++;
   const prior=r.pending;
   if(!penalty&&prior&&pass.at-prior.at<=THREAD_WINDOW&&pass.s-prior.s<=18&&pass.side!==prior.side){
    r.threads++;r.pending=null;award='thread';
   }else{
    r.pending=penalty?null:pass;if(award!=='thread')award='close';
   }
  }
  if(p.s>=r.length&&r.finishRank===null){
   const playerFinish=time0+dt*clamp((r.length-p.previousS)/max(.0001,p.s-p.previousS),0,1);
   r.playerFinishAt=playerFinish;
   r.finishRank=1+r.bots.filter(b=>b.finishAt!==null&&b.finishAt<=playerFinish).length;
  }
  return award||penalty?{award,penalty}:null
 }
 return {create,tick,rank,profile,adjust,benchmark,targetSpeed,presetLine,pace,TIERS,EVENTS,eventById,adaptiveTier,maxLevel}
})();
