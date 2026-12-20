const {chromium}=require('playwright'),assert=require('node:assert/strict');
const cp=require('node:path');
const root=process.cwd();
const candidate=process.env.KAIRO_URL || 'http://localhost:8000/';
(async()=>{
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH || undefined,args:['--no-sandbox','--autoplay-policy=no-user-gesture-required']});
try{
 const desktop=await browser.newPage({viewport:{width:1280,height:720}});
 const errors=[];desktop.on('pageerror',e=>errors.push(e.message));
 await desktop.goto(candidate);await desktop.click('#start');
 await desktop.keyboard.down('w');await desktop.waitForFunction(()=>v>18);await desktop.keyboard.down('ArrowUp');await desktop.keyboard.up('w');
 assert.equal(await desktop.evaluate(()=>keys.w),true);
 await desktop.keyboard.up('ArrowUp');assert.equal(await desktop.evaluate(()=>keys.w),false);
 await desktop.keyboard.down('a');await desktop.keyboard.down('Space');await desktop.waitForFunction(()=>drift>.25);
 await desktop.keyboard.press('Escape');assert.equal(await desktop.evaluate(()=>state),'paused');
 assert.equal(await desktop.evaluate(()=>!!keys.a||!!keys[' ']),false);
 await desktop.keyboard.up('a');await desktop.keyboard.up('Space');await desktop.click('#again');assert.equal(await desktop.evaluate(()=>state),'run');
 await desktop.evaluate(()=>dispatchEvent(new PageTransitionEvent('pagehide')));assert.equal(await desktop.evaluate(()=>state),'paused');
 await desktop.click('#sound');assert.equal(await desktop.locator('#sound').getAttribute('aria-pressed'),'false');
 await desktop.reload();assert.equal(await desktop.locator('#sound').getAttribute('aria-pressed'),'false');
 await desktop.click('#sound');
 await desktop.click('#music');assert.equal(await desktop.locator('#music').getAttribute('aria-pressed'),'false');
 await desktop.click('#start');await desktop.waitForFunction(()=>!!engineNode);
 assert.equal(await desktop.evaluate(()=>music.paused),true);
 await desktop.click('#music');await desktop.waitForFunction(()=>!music.paused&&music.readyState>=2);
 // Run the real simulation at a fixed step without rendering to test finish and PB.
 const run=await desktop.evaluate(()=>{
  start(); let iterations=0;
  while(state==='run'&&iterations++<20000){
   keys.w=true;
   const request=bend(s)*v*v*.81-6*x;
   keys.d=request>4;keys.a=request< -4;keys[' ']=false;step(.008)
  }
  return {state,dist:s,time:t,splits:trace.length,pb:JSON.parse(localStorage.kairoRun)[0],caption:document.querySelector('#caption').textContent}
 });
 assert.equal(run.state,'finish');assert.equal(run.dist,3600);assert.equal(run.splits,12);assert.equal(run.pb,run.time);assert.match(run.caption,/PERSONAL BEST/);
 assert.equal(await desktop.locator('#recap-title').textContent(),'BASELINE SET');
 await desktop.locator('#diagnostics summary').click();
 assert.match(await desktop.locator('#report').inputValue(),/Nothing was sent/);
 const check=await desktop.evaluate(()=>{
  let result=splitLosses([11,20,31,40,50,60,72,80,90,100,110,120],[10,20,30,40,50,60,70,80,90,100,110,120]);
  let valid=splitLosses([1],[1]);let improved=splitLosses(Array.from({length:12},(_,i)=>(i+1)*9),Array.from({length:12},(_,i)=>(i+1)*10));
  best=120;ghost=Array.from({length:12},(_,i)=>(i+1)*10);
  const times=[11,20,31,40,50,60,72,80,90,100,110,119];
  t=119;trace=times;finish();
  return {result,valid,improved,previous:document.querySelector('#detail').textContent,top:document.querySelector('#sectors li').textContent,stored:JSON.parse(localStorage.kairoRun)[0]};
 });
 assert.deepEqual(check.result,[{sector:7,loss:2},{sector:1,loss:1}]);
 assert.equal(check.valid,null);assert.deepEqual(check.improved,[]);assert.equal(check.stored,119);
 assert.match(check.previous,/−1.000 S VS PREVIOUS PB/);assert.match(check.top,/07.*\+2.00/);
 await desktop.click('#again');assert.deepEqual(await desktop.evaluate(()=>[state,s,v,t,trace.length]),['run',0,0,0,0]);
 await desktop.close();
 const mobile=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,deviceScaleFactor:3});
 mobile.on('pageerror',e=>errors.push(e.message));
 await mobile.goto(candidate);await mobile.tap('#start');
 const session=await mobile.context().newCDPSession(mobile);
 const point=async (selector,id)=>{const box=await mobile.locator(selector).boundingBox();assert.ok(box);return {x:Math.round(box.x+box.width/2),y:Math.round(box.y+box.height/2),id}};
 const gas=await point('[data-k=w]',1),left=await point('[data-k=a]',2),slide=await point('[data-k=" "]',3);
 await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[gas]});
 await mobile.waitForFunction(()=>v>16);
 await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[gas,left,slide]});
 await mobile.waitForFunction(()=>keys.w&&keys.a&&keys[' ']&&drift>.25);
 // Release the actual Drift pointer via its handler while Gas and Steer captures remain.
 const release=await mobile.evaluate(()=>[...fingers].find(([,f])=>f.k===' ')[0]);
 await mobile.locator('[data-k=" "]').dispatchEvent('pointerup',{pointerId:release,pointerType:'touch'});
 assert.deepEqual(await mobile.evaluate(()=>[keys.w,keys.a,keys[' ']]),[true,true,false]);
 await mobile.screenshot({path:cp.join(root,'mobile.png')});
 await session.send('Input.dispatchTouchEvent',{type:'touchCancel',touchPoints:[]});
 await mobile.waitForFunction(()=>!keys.w&&!keys.a&&!keys[' ']);
 await mobile.setViewportSize({width:320,height:640});
 await mobile.waitForTimeout(120);
 if(await mobile.evaluate(()=>state)==="paused")await mobile.tap("#again");
 const bounds=await mobile.locator('#touch button').evaluateAll(els=>els.map(e=>[e.getBoundingClientRect().left,e.getBoundingClientRect().right,e.getBoundingClientRect().width]));
 assert.ok(bounds.every(([l,r,w])=>l>=0&&r<=320&&w>=44));
 assert.ok(bounds.slice(1).every((b,i)=>b[0]>bounds[i][1]));
 await mobile.setViewportSize({width:844,height:390});
 await mobile.waitForTimeout(120);
 if(await mobile.evaluate(()=>state)==="paused")await mobile.tap("#again");
 assert.ok(await mobile.locator('#touch').isVisible());
 assert.deepEqual(errors,[]);
 await mobile.evaluate(()=>{best=120;ghost=Array.from({length:12},(_,i)=>(i+1)*10);trace=[11,20,31,40,50,60,72,80,90,100,110,119];t=119;finish()});
 assert.equal(await mobile.locator('#recap').isVisible(),true);
 await mobile.locator('#diagnostics summary').tap();
 const overflow=await mobile.locator('#result').evaluate(e=>({overflow:getComputedStyle(e).overflowY,content:e.scrollHeight,height:e.clientHeight}));
 assert.equal(overflow.overflow,'auto');assert.ok(overflow.content>overflow.height);
 await mobile.screenshot({path:cp.join(root,'recap-landscape.png')});
 await mobile.locator('#again').tap();
 const pace=await mobile.evaluate(()=>new Promise(resolve=>{let prev=performance.now(),ds=[];const next=t=>{ds.push(t-prev);prev=t;if(ds.length<120)requestAnimationFrame(next);else{ds.sort((a,b)=>a-b);resolve({median:ds[60],p95:ds[113]})}};requestAnimationFrame(next)}));
 console.log(JSON.stringify({run,mobileControls:bounds,localChromiumEmulatedFrameMs:pace},null,2));
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
