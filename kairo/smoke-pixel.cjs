const {chromium}=require('playwright'),assert=require('node:assert/strict');
const base=process.env.KAIRO_ROOT||'http://127.0.0.1:8780';
(async()=>{
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox']});
try{
 for(const spec of [
  ...(process.env.KAIRO_BASELINE ? [{route:'recap',name:'desktop-before',width:1158,height:848,touch:false,dpr:1}] : []),
  {route:'pixel',name:'desktop-pixel',width:1158,height:848,touch:false,dpr:1},
  {route:'pixel',name:'phone-pixel',width:390,height:844,touch:true,dpr:3}
 ]){
  const page=await browser.newPage({viewport:{width:spec.width,height:spec.height},hasTouch:spec.touch,isMobile:spec.touch,deviceScaleFactor:spec.dpr});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(base+'/'+spec.route+'/');await page.waitForFunction(()=>car.complete&&car.naturalWidth>0);
  const result=await page.evaluate(()=>{
   screen('run');s=530;v=67.22;t=12.269;x=0;gearIndex=6;
   scene();drawCar();hud();
   const street=document.querySelector('#street'),fx=document.querySelector('#fx');
   const info={world:[street.width,street.height],hud:[fx.width,fx.height],painted:[...ui.getImageData(50,50,1,1).data],streetRendering:getComputedStyle(street).imageRendering,scale,viewport:[innerWidth,innerHeight]};
   state='frozen';return info
  });
  if(spec.route==='pixel'){
   assert.equal(result.streetRendering,'pixelated');
   assert.deepEqual(result.world,[Math.round(result.world[1]*spec.width/spec.height),Math.round(spec.height*.64)]);
   assert.deepEqual(result.hud,[spec.width*Math.min(2,spec.dpr),spec.height*Math.min(2,spec.dpr)]);
   assert.ok(result.painted[3]>0)
  }
  await page.screenshot({path:spec.name+'.png',scale:'css'});
  assert.deepEqual(errors,[]);console.log(spec.name,result);
  await page.close()
 }
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
