const assert=require('node:assert/strict'),{chromium}=require('playwright');
const base=process.env.KAIRO_URL||'http://127.0.0.1:8840/hero/';
(async()=>{
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox']});
try{
 const p=await browser.newPage({viewport:{width:1158,height:848}});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.goto(base);await p.waitForFunction(()=>car.complete&&car.naturalWidth>0&&heroArt.complete&&heroArt.naturalWidth>0);
 const fixture=await p.evaluate(()=>{
  const driver=(mistakes)=>{
   start('rival');const leader=race.bots.find(b=>b.leader);
   let passed=false,retaken=false,wallHits=0,wallTime=-2,maxDraft=0,peakGap=0;
   while(state==='run'&&t<100){
    const gap=leader.s-s, target=gap<32&&gap>-10?(leader.defend>=0?-2.2:2.2):0;
    if(gap< -5)passed=true;if(passed&&gap>4)retaken=true;
    if(passed&&wallHits<mistakes&&t-wallTime>.55&&s<3450&&(gap> -25||wallHits>0)){
     x=5.62;shake=0;wallHits++;wallTime=t;
    }
    const req=bend(s+v*.17)*v*v*.81*.65+6*(target-x)-.75*slip;
    keys.w=true;keys.d=req>7;keys.a=req< -7;step(.008);
    maxDraft=Math.max(maxDraft,leader.draft);peakGap=Math.max(peakGap,leader.s-s)
   }
   return {rank:race.finishRank,passed,retaken,wallHits,maxDraft,peakGap,t,trail:finishShot.photo.cars.map(b=>b.name),state};
  };
  const clean=driver(0);
  // Retrying without looking at the finish cannot update the difficulty.
  const mistakes=driver(2);
  return {clean,mistakes}
 });
 console.log(JSON.stringify(fixture,null,2));
 assert.equal(fixture.clean.rank,1);assert.equal(fixture.clean.passed,true);
 assert.equal(fixture.mistakes.passed,true);assert.equal(fixture.mistakes.retaken,true);assert.equal(fixture.mistakes.wallHits,2);
 assert.equal(fixture.mistakes.state,'finishshot');assert.ok(fixture.mistakes.trail.length>0);
 await p.waitForFunction(()=>finishShot?.heroReady&&finishShot?.visible>0);
 const geometry=await p.evaluate(()=>{
  const shot=finishShot,a=shot.at;renderFinishShot(a+700);
  const first={s:shot.heroS,c:shot.camS,w:shot.heroWidth};
  renderFinishShot(a+1300);
  const second={s:shot.heroS,c:shot.camS,w:shot.heroWidth};
  return {first,second,clock:t,cars:shot.photo.cars.length};
 });
 assert.ok(geometry.first.c>geometry.first.s&&geometry.second.c>geometry.second.s);
 assert.ok(geometry.second.s>geometry.first.s+15&&geometry.second.w>.59&&geometry.second.w<.75);
 assert.ok(geometry.cars>0);
 const raced=geometry.clock;
 await p.screenshot({path:'finish-hero-desktop.png'});
 assert.equal(await p.evaluate(()=>t),raced);
 await p.keyboard.press('Escape');assert.equal(await p.evaluate(()=>state),'finish');
 assert.ok(await p.locator('#again').isVisible());
 const timed=await p.evaluate(()=>{
   start('rival');s=3600;t=50;race.finishRank=1;race.playerFinishAt=50;
   for(let i=0;i<race.bots.length;i++){race.bots[i].s=3565-i*11;race.bots[i].v=55;}
   beginFinishShot();finishShot.at=performance.now()-finishShot.duration-20;
   return finishShot.photo.cars.length;
 });
 assert.equal(timed,7);await p.waitForFunction(()=>state==='finish');
 assert.deepEqual(errors,[]);
 const m=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,deviceScaleFactor:2,reducedMotion:'reduce'});
 await m.goto(base);await m.waitForFunction(()=>heroArt.complete&&heroArt.naturalWidth>0);await m.tap('#rival-start');
 const reduced=await m.evaluate(()=>{
   const r=race;r.finishRank=2;r.playerFinishAt=52;s=3600;t=52;
   r.bots[0].finishAt=51;r.bots[0].s=3620;
   for(let i=1;i<r.bots.length;i++){r.bots[i].s=3575-i*12;r.bots[i].v=61;}
   beginFinishShot();const length=finishShot.duration;finishShot.duration=15000;
   return {motion:reduceMotion.matches,length,trailing:finishShot.photo.cars.length};
 });
 assert.deepEqual(reduced,{motion:true,length:1450,trailing:6});
 await m.waitForFunction(()=>finishShot?.heroReady&&finishShot?.visible>0);
 await m.screenshot({path:'finish-hero-phone.png',scale:'css'});await m.tap('#skip-shot');assert.equal(await m.evaluate(()=>state),'finish');
 await p.evaluate(()=>screen('menu'));await p.click('#start');
 const solo=await p.evaluate(()=>{start('solo');while(state==='run'&&t<100){keys.w=true;const req=bend(s)*v*v*.81-6*x;keys.d=req>4;keys.a=req< -4;step(.008)}
 return {mode:raceMode,state,time:t,splits:trace.length,shot:finishShot}});
 assert.deepEqual([solo.mode,solo.state,solo.splits,solo.shot],['solo','finish',12,null]);
 assert.ok(Math.abs(solo.time-53.944)<.00001);
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
