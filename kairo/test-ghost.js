// Inject only in the local Sites preview; no tests or fixtures are published.
'use strict';
const qa=document.createElement('button');qa.textContent='Run ghost checks';
const result=document.createElement('pre');result.id='ghost-qa';
qa.style='position:fixed;top:8px;left:8px;z-index:1000';
result.style='position:fixed;top:65px;left:8px;z-index:1000;background:#061322;color:white;padding:8px;max-width:90vw;white-space:pre-wrap';
document.body.append(qa,result);
const check=(condition,message)=>{if(!condition)throw new Error(message)};
qa.onclick=()=>{
 const snapshots=['kairoRun',KairoGhost.key].map(k=>[k,localStorage.getItem(k)]);
 try{
  const run=(mistake=false)=>{
   start('solo'); const wasReplay=!!replayRun;
   let bumped=false;
   while(state==='run'&&t<100){
    if(mistake&&s>700&&!bumped){x=5.62;shake=0;bumped=true}
    keys.w=true;const req=bend(s)*v*v*.81-6*x;keys.d=req>4;keys.a=req< -4;step(.008)
   }
   check(state==='finish','solo did not reach finish');
   return {t,splits:[...trace],s,wasReplay}
  };
  check(!$('ghost-opt').checked,'enabled by default');
  best=0;ghost=[];pbReplay=null;localStorage.removeItem(KairoGhost.key);
  const first=run();
  const raw=localStorage.getItem(KairoGhost.key),saved=KairoGhost.read(raw,best,lengthM);
  check(saved&&first.splits.length===12&&Math.abs(first.t-53.944)<1e-6,'PB or physics changed');
  check(KairoGhost.at(saved,0).s===0&&KairoGhost.at(saved,saved.t).s===3600,'replay endpoints');
  const pose=KairoGhost.at(saved,15.015);
  check(pose.s>400&&pose.s<1200&&Number.isFinite(pose.x),'interpolated pose');
  check(!KairoGhost.read(raw,best-.001,lengthM)&&!KairoGhost.read('{',best,lengthM),'accepted stale or corrupt replay');
  const malformed=JSON.parse(raw);malformed.points[4]=999;
  check(!KairoGhost.read(JSON.stringify(malformed),best,lengthM),'accepted invalid lateral coordinate');
  check(KairoGhost.sample(KairoGhost.create(),{t:240},{t:240.02})===null,'unbounded sample');
  $('ghost-opt').click();
  check($('ghost-opt').checked,'toggle not clickable');
  pbReplay=replayFromDisk();check(pbReplay?.t===best,'failed to reload prior PB');
  const tied=run();check(tied.wasReplay&&JSON.stringify(tied.splits)===JSON.stringify(first.splits),'ghost changed physics or splits');
  const slower=run(true);check(slower.t>first.t&&raw===localStorage.getItem(KairoGhost.key),'slower run overwrote ghost');
  start('rival');check(!replayRun&&!replayCapture,'ghost entered Rivals');
  start('solo');t=15.015;s=pose.s-12;x=0;scene();drawGhost();drawCar();
  check(!!replayTile,'ghost render branch did not draw');
  // Freeze on the opt-in replay, slightly ahead, for visual inspection in the actual canvas.
  state='qa';
  result.textContent='PASS • '+saved.points.length/3+' samples • '+raw.length+' bytes • '+first.t.toFixed(3)+' s / 12 splits\nOpt-in only; Rivals isolated; slower run retained PB. Ghost rendered in canvas.';
 }catch(e){result.textContent='FAIL • '+e.stack}
 finally{for(const [k,val] of snapshots){if(val===null)localStorage.removeItem(k);else localStorage.setItem(k,val)}}
};
