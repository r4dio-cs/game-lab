const { chromium }=require('playwright'),assert=require('node:assert/strict');
const base=process.env.KAIRO_URL||'http://127.0.0.1:8784/showdown/';
(async()=>{
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox']});
try{
 const page=await browser.newPage({viewport:{width:1158,height:848}});
 const errors=[];page.on('pageerror',e=>{errors.push(e.message);console.log(e.stack)});
 await page.goto(base);await page.waitForFunction(()=>car.complete&&car.naturalWidth>0);
 await page.click('#rival-start');
 assert.deepEqual(await page.evaluate(()=>[raceMode,race.bots.length,KairoRivals.rank(race,0)]),['rival',7,8]);
 await page.keyboard.down('w');await page.waitForFunction(()=>v>15,{},{timeout:7000}).catch(async e=>{console.log(await page.evaluate(()=>({v,t,s,state,keys,elapsed:race?.elapsed})));throw e});await page.keyboard.up('w');
 await page.keyboard.press('Escape');assert.equal(await page.evaluate(()=>state),'paused');
 const stopped=await page.evaluate(()=>race.elapsed);await page.waitForTimeout(140);assert.equal(await page.evaluate(()=>race.elapsed),stopped);
 await page.locator('#again').click();assert.equal(await page.evaluate(()=>state),'run');
 const fixture=await page.evaluate(()=>{
  const snap=()=>JSON.stringify(localStorage.kairoRun||null);
  let previous=snap(),record=null;
  start('rival');
  while(state==='run'&&t<160){
   keys.w=true;
   const request=bend(s)*v*v*.81-8*x;
   keys.d=request>5;keys.a=request< -5;step(.008);
   if(race.threads&&!record)record={s,t,x};
  }
  const outcome={state,s,t,rank:race.finishRank,threads:race.threads,clean:race.clean,taps:race.taps,pbUnchanged:snap()===previous,record,recap:document.querySelector('#recap-note').textContent};
  const clean=KairoRivals.create();clean.bots.length=2;
  clean.bots.forEach((b,i)=>Object.assign(b,{s:100,x:i===0?-3.3:3.3,v:0}));
  const gap=KairoRivals.tick(clean,.008,{previousS:99.75,s:100.25,previousX:0,x:0,v:62});
  const bump=KairoRivals.create();bump.bots.length=1;Object.assign(bump.bots[0],{s:100,x:0,v:0});
  const hit=KairoRivals.tick(bump,.008,{previousS:99.75,s:100.25,previousX:0,x:0,v:62});
  const held=KairoRivals.tick(bump,.008,{previousS:100.25,s:100.5,previousX:0,x:0,v:62});
  const wide=KairoRivals.create();wide.bots.length=1;Object.assign(wide.bots[0],{s:100,x:5.1,v:0});
  const noAward=KairoRivals.tick(wide,.008,{previousS:99.75,s:100.25,previousX:0,x:0,v:62});
  return {outcome,gap,hit,held,noAward}
 });
 console.log(JSON.stringify(fixture,null,2));
 assert.equal(fixture.outcome.state,'finish');assert.equal(fixture.outcome.s,3600);assert.ok(fixture.outcome.rank>1&&fixture.outcome.rank<=8);
 assert.equal(fixture.outcome.pbUnchanged,true);assert.match(fixture.outcome.recap,/threaded gap/);assert.match(await page.locator('#detail').textContent(),/VS SHIRO/);
 assert.deepEqual(fixture.gap,{award:'thread',penalty:false});assert.deepEqual(fixture.hit,{award:null,penalty:true});assert.equal(fixture.held,null);assert.equal(fixture.noAward,null);
 assert.ok(fixture.outcome.threads>=1,'A centered steering controller can naturally thread the lead pair');
 await page.locator('#again').click();assert.deepEqual(await page.evaluate(()=>[state,raceMode,race.clean]),['run','rival',0]);
 const win=await page.evaluate(()=>{
  while(state==='run'&&t<100){
   keys.w=true;const shiro=race.bots.find(b=>b.leader),gap=shiro.s-s,target=gap<30&&gap>-12?2.15:0;
   const req=bend(s+v*.17)*v*v*.81*.65+6*(target-x)-.75*slip;
   keys.d=req>7;keys.a=req< -7;step(.008)
  }
  return {rank:race.finishRank,t,taps:race.taps,summary:document.querySelector('#detail').textContent}
 });
 assert.equal(win.rank,1);assert.equal(win.taps,0);assert.match(win.summary,/BEAT SHIRO/);
 console.log('clean winning run',win);
 await page.locator('#again').click();

 await page.evaluate(()=>{
   s=530;v=67;t=12.3;x=0;gearIndex=6;
   race.bots.forEach((b,i)=>{b.s=546+Math.floor(i/2)*24+(i%2)*2});
   scene();drawRivals();drawCar();hud();state='frozen';
  });
 assert.equal(await page.evaluate(()=>rivalSprites.size),7);
 await page.screenshot({path:'showdown-desktop.png'});
 await page.evaluate(()=>screen('menu'));await page.click('#start');assert.deepEqual(await page.evaluate(()=>[raceMode,race]),['solo',null]);
 assert.deepEqual(errors,[]);
 const mobile=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,deviceScaleFactor:2});
 await mobile.goto(base);await mobile.tap('#rival-start');assert.equal(await mobile.locator('#touch').isVisible(),true);
 await mobile.evaluate(()=>{s=530;t=12.269;x=0;v=67.22;gearIndex=6;
 race.bots.forEach((b,i)=>{b.s=545+Math.floor(i/2)*25+(i%2)*3});
 raceFeedback({award:'thread',penalty:false});scene();drawRivals();drawCar();hud();state='frozen'});
 assert.match(await mobile.locator('#pass-callout').textContent(),/THREAD THE NEEDLE/);
 await mobile.screenshot({path:'showdown-phone.png',scale:'css'});
 await mobile.close();
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
