const assert=require('node:assert/strict'),{readFileSync}=require('node:fs'),{createContext,runInContext}=require('node:vm');
const fn=()=>{},ctx=new Proxy({createRadialGradient:()=>({addColorStop:fn}),createLinearGradient:()=>({addColorStop:fn}),createImageData:(w,h)=>({data:new Uint8Array(w*h*4)})},{get:(o,k)=>o[k]??fn});
class Button{
 constructor(){this.dataset={};this.events={};this.style={};this.hidden=true}
 addEventListener(n,f){this.events[n]=f}
 replaceChildren(){} append(){} removeAttribute(){} setAttribute(k,v){this[k]=v}
 getContext(){return ctx} getBoundingClientRect(){return {top:792,bottom:55,height:44}}
 focus(){} blur(){}
}
const byId={},storage={getItem(k){return this[k]},setItem(k,v){this[k]=v}};
const context=createContext({innerWidth:390,innerHeight:844,devicePixelRatio:2,matchMedia:()=>({matches:true,addEventListener:fn}),Image:Button,HTMLButtonElement:Button,Audio:class {pause(){}},document:{getElementById:id=>byId[id]??=new Button(),createElement:()=>new Button(),querySelectorAll:()=>[],addEventListener:fn},addEventListener:fn,requestAnimationFrame:fn,localStorage:storage,performance:{now:()=>0},onkeydown:null,onkeyup:null});
for(const file of ['nitro','rival-race','finish-shot','game'])runInContext(readFileSync('nitro/'+file+'.js','utf8'),context,{filename:file});
const js=s=>JSON.parse(runInContext('JSON.stringify('+s+')',context));
runInContext('audio=()=>{};alignMusic=()=>{};updateAudio=()=>{};',context);
const natural=js(`(()=>{
 const run=(mistakes)=>{
  start('rival');const lead=race.bots.find(b=>b.leader);
  let passed=false,retaken=false,hits=0,wallAt=-2;
  while(state==='run'&&t<100){
   const gap=lead.s-s,target=gap<32&&gap>-10?(lead.defend>=0?-2.2:2.2):0;
   if(gap< -5)passed=true;if(passed&&gap>4)retaken=true;
   if(passed&&hits<mistakes&&t-wallAt>.55&&s<3450&&(gap>-25||hits>0)){x=5.62;shake=0;hits++;wallAt=t}
   const req=bend(s+v*.17)*v*v*.81*.65+6*(target-x)-.75*slip;
   keys.w=true;keys.d=req>7;keys.a=req< -7;step(.008);
  }
  return {rank:race.finishRank,t,passed,retaken,hits,threads:race.threads,phase:nitro.phase}
 };
 return [run(0),run(2)]
})()`);
assert.equal(natural[0].rank,1);
assert(natural[1].passed&&natural[1].retaken&&natural[1].hits===2);

const trial=js(`(()=>{
 function seed(){start('rival'); s=200;v=58;race.elapsed=2;
   const [a,b,...rest]=race.bots;
   a.s=200.25;b.s=202.2;a.v=b.v=40;a.pace=b.pace=40;
   rest.forEach((q,i)=>{q.s=280+i*8});keys.w=true;
   const event={key:'Shift',target:null,preventDefault(){}};key(event,true);
   if(nitro.phase!=='empty')throw Error('unearned burst');
   while(s<212&&nitro.phase==='empty')step(.008);
   if(race.threads!==1||nitro.phase!=='ready')throw Error('thread did not grant charge');
 }
 const run=control=>{
  seed(); if(control==='keyboard')key({key:'Shift',target:null,preventDefault(){}},true);
  if(control==='touch')$('nitro-button').events.pointerdown({button:0,preventDefault(){}});
  const speed=[],s0=s;
  for(let i=0;i<150;i++){step(.008);speed.push(boostSpeed)}
  if(control){
   raceFeedback({award:'thread'});activateNitro();
   if(nitro.phase==='active')throw Error('refill or repeat');
  }
  return {gain:s-s0,extra:speed.reduce((a,b)=>a+b*.008,0),phase:nitro.phase}
 };
 const unboosted=run(),keyboard=run('keyboard'),touch=run('touch');
 seed();activateNitro();step(.08);keys.s=true;step(.008);
 const brake={phase:nitro.phase,boostSpeed};
 start('solo');key({key:'Shift',target:null,preventDefault(){}},true);
 while(state==='run'&&t<100){keys.w=true;const req=bend(s)*v*v*.81-6*x;keys.d=req>4;keys.a=req< -4;step(.008)}
 return {unboosted,keyboard,touch,brake,solo:{t,splits:trace.length,nitro,hidden:$('nitro-hud').hidden},shiroKey};
})()`);
assert.equal(trial.unboosted.phase,'ready');
for(const x of [trial.keyboard,trial.touch]){
 assert.equal(x.phase,'spent');assert.ok(x.extra>4.5&&x.extra<4.7);
 assert.ok(x.gain-trial.unboosted.gain>4&&x.gain-trial.unboosted.gain<5.1);
}
assert.deepEqual(trial.brake,{phase:'spent',boostSpeed:0});
assert.equal(trial.solo.splits,12);assert.equal(trial.solo.nitro,null);assert(trial.solo.hidden);
assert.ok(Math.abs(trial.solo.t-53.944)<1e-6);
const photo=js(`(()=>{
 function run(boost){
  start('rival');s=3492;t=race.elapsed=50;x=2.35;v=72.6;keys.w=true;
  const lead=race.bots.find(b=>b.leader);lead.s=3495.0;lead.v=72.5;lead.x=0;lead.pace=71.5;
  for(const b of race.bots)if(!b.leader)b.s=3300;
  if(boost){raceFeedback({award:'thread'});activateNitro()}
  while(state==='run'&&t<55){const req=bend(s)*v*v*.81-8*(x-2.35)-slip;
   keys.d=req>4;keys.a=req< -4;step(.008)}
  return {place:race.finishRank,time:race.playerFinishAt,shiro:lead.finishAt,x,taps:race.taps};
 }
 return [run(false),run(true)];
})()`);
console.log(JSON.stringify({natural,trial,photo},null,2));
assert.equal(photo[0].place,2);assert.equal(photo[1].place,1);
