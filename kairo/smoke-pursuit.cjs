const assert=require('node:assert/strict'),{chromium}=require('playwright');
const base=process.env.KAIRO_URL||'http://127.0.0.1:8811/pursuit/';
(async()=>{
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox']});
try{
const p=await browser.newPage({viewport:{width:1158,height:848}});
const errors=[];p.on('pageerror',e=>errors.push(e.message));
await p.goto(base);await p.waitForFunction(()=>car.complete&&car.naturalWidth>0);
assert.match(await p.locator('#shiro-level').textContent(),/CLUB/);
await p.click('#rival-start');
const verify=await p.evaluate(()=>{
 const lead=r=>r.bots.find(b=>b.leader);
 const a=KairoRivals.create(3600,2,bend),b=KairoRivals.create(3600,2,bend),la=lead(a),lb=lead(b);
 let stable=true;const aLine0=la.x,bLine0=lb.x;
 for(let i=0;i<75;i++){
  const player=la.s-30,other=lb.s-30;
  KairoRivals.tick(a,.008,{previousS:player-.2,s:player,previousX:0,x:0,v:60,curve:.008});
  KairoRivals.tick(b,.008,{previousS:other-.2,s:other,previousX:0,x:0,v:60,curve:-.008});
  if(la.v!==lb.v||la.s!==lb.s)stable=false;
 }
 const locked=la.defend;
 KairoRivals.tick(a,.008,{previousS:la.s-5.2,s:la.s-5,previousX:0,x:0,v:60,curve:-.008});
 const stillLocked=la.defend;
 const resultR=KairoRivals.create(3600,1),leader=lead(resultR);
 resultR.playerFinishAt=50.4;
 const afterClean=KairoRivals.adjust(resultR,KairoRivals.profile(null,0));
 leader.finishAt=53.1;resultR.playerFinishAt=53.7;
 const narrow=KairoRivals.adjust(resultR,KairoRivals.profile(null,0));
 resultR.playerFinishAt=56;
 const one=KairoRivals.adjust(resultR,KairoRivals.profile(null,0));
 const two=KairoRivals.adjust(resultR,one);
 const soloSeed=KairoRivals.profile(null,50.702).tier;
 const straight=KairoRivals.targetSpeed(la,800,70,()=>0),tight=KairoRivals.targetSpeed(la,800,70,()=>.009);
 return {stable,straight,tight,xdiff:la.x-aLine0-(lb.x-bLine0),locked,stillLocked,afterClean:afterClean.tier,narrow:narrow.tier,one:one.tier,two:two.tier,soloSeed,times:KairoRivals.TIERS.map((_,i)=>KairoRivals.benchmark(3600,i,bend))};
});
assert.equal(verify.stable,true);assert.ok(verify.straight-verify.tight>8);assert.ok(verify.xdiff>1.1);assert.equal(verify.locked,verify.stillLocked);assert.deepEqual([verify.afterClean,verify.narrow,verify.one,verify.two,verify.soloSeed],[3,1,1,0,2]);
assert.ok(verify.times.every((v,i,a)=>i===0||v<a[i-1]));
console.log('adaptive and tactical contracts',verify);
const play=await p.evaluate(()=>{
 start('rival');const leader=race.bots.find(b=>b.leader);let firstPace=leader.pace,largest=76,brakeFrames=0,passDistance=null;
 while(state==='run'&&t<100){
  const b=race.bots.find(x=>x.leader),gap=b.s-s,dodge=b.defend>=0?-2.2:2.2,lane=gap<32&&gap>-10?dodge:0;
  const req=bend(s+v*.17)*v*v*.81*.65+6*(lane-x)-.75*slip;
  keys.w=true;keys.d=req>7;keys.a=req< -7;step(.008);
  largest=Math.max(largest,leader.s-s);if(leader.braking)brakeFrames++;
  if(leader.s<=s&&passDistance===null)passDistance=s;
 }
 return {s,t,state,largest,brakeFrames,passDistance,rank:race.finishRank,paceStayed:firstPace===race.bots.find(b=>b.leader).pace,tier:shiroProfile.tier,oldTier:race.tier,pb:localStorage.kairoRun||null,title:document.querySelector('#recap-title').textContent}
});
console.log('full adaptive race',play);
assert.equal(play.state,'finish');assert.equal(play.s,3600);assert.equal(play.paceStayed,true);
assert.equal(play.rank,1);assert.ok(play.largest>86&&play.brakeFrames>20&&play.passDistance>300);assert.ok(play.tier>play.oldTier);assert.equal(play.pb,null);assert.match(play.title,/LEVEL UP/);
await p.reload();assert.match(await p.locator('#shiro-level').textContent(),play.tier===3?/ACE/:/PRO/);
await p.click('#rival-start');assert.equal(await p.evaluate(()=>race.tier),play.tier);
await p.evaluate(()=>{
 screen('run');s=600;t=13;v=66;gearIndex=6;const lead=race.bots.find(b=>b.leader);lead.s=s+28;
 scene();drawRivals();drawCar();hud();state='frozen';
});
await p.screenshot({path:'pursuit-desktop.png'});
await p.evaluate(()=>screen('menu'));await p.click('#start');
const solo=await p.evaluate(()=>{
 start('solo');while(state==='run'&&t<100){keys.w=true;const req=bend(s)*v*v*.81-6*x;keys.d=req>4;keys.a=req< -4;step(.008)}
 return {mode:raceMode,race,time:t,stored:JSON.parse(localStorage.kairoRun)[0],splitCount:trace.length};
});
assert.equal(solo.mode,'solo');assert.equal(solo.race,null);assert.equal(solo.splitCount,12);assert.ok(Math.abs(solo.time-53.944)<.00001);assert.equal(solo.stored,solo.time);
assert.deepEqual(errors,[]);
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
