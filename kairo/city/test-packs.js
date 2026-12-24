'use strict';
// Browser-only QA. No production files or PB data touched.
const qa=document.createElement('button');qa.textContent='Check City Series';qa.style='position:fixed;top:0;left:0;z-index:1000';document.body.append(qa);
const output=document.createElement('pre');output.id='packs-qa';output.style='position:fixed;top:62px;left:0;z-index:1000;background:#06111c;color:white;padding:8px;white-space:pre-wrap;max-width:95vw';document.body.append(output);
const ok=(b,m)=>{if(!b)throw Error(m)};
qa.onclick=()=>{try{
 chooseCourse('bay');selectedTier=1;
 const results=[],shiro=[];
 for(const event of KairoRivals.EVENTS){
  chooseEvent(event.id);start('rival');ok(race.event.id===event.id,'incorrect event');
  const lead=race.bots.find(b=>b.leader);let signals=0,overlaps=0,threadTimer=0;
  const bots=race.bots;
  while(state==='run'&&t<130){
   const gap=lead.s-s, target=gap<32&&gap>-10?-2.2:0;
   const req=bend(s+v*.17)*v*v*.81*.65+6*(target-x)-.75*slip;
   keys.w=true;keys.d=req>7;keys.a=req<-7;step(.008);
   if(bots.some(b=>b.signal))signals++;
   if(bots.some((b,i)=>bots.slice(i+1).some(o=>b.finishAt===null&&o.finishAt===null&&Math.abs(b.s-o.s)<2.8&&Math.abs(b.x-o.x)<1.8)))overlaps++;
  }
  ok(state==='finishshot'&&race.finishRank>=1,'race failed '+event.id);
  ok(overlaps===0,'AI overlap '+event.id);
  renderFinishShot(finishShot.at+700);ok(finishShot.heroReady,'finish shot');
  results.push(event.id+' '+t.toFixed(3)+' s / '+race.finishRank+' place / '+race.threads+' threads / '+race.taps+' taps / '+signals+' signal ticks');
  if(event.id==='gates')ok(race.threads>=1,'gates did not reward threading');
  if(event.id==='weave')ok(signals>100,'no lane signals');
  if(event.id!=='weave')ok(signals===0,'unexpected lane signal');
  // Fixed-tier Shiro is not changed by event formation.
  const fixed=KairoRivals.create(3600,1,course.bend,0,event.id);
  for(let i=0;i<900;i++)KairoRivals.tick(fixed,.008,{previousS:0,previousX:5,s:.1,x:5,v:0,curve:0});
  const l=fixed.bots.find(b=>b.leader);shiro.push([l.s,l.x,l.v]);
 }
 ok(shiro.every(x=>JSON.stringify(x)===JSON.stringify(shiro[0])),'Shiro profile differed across patterns');
 chooseEvent('gates');start('rival');s=50;t=3;v=39;for(const b of race.bots)b.s+=55;scene();drawRivals();drawCar();hud();state='qa';
 output.textContent='PASS\n'+results.join('\n')+'\nNo AI overlap; fixed Shiro trajectory identical.';
}catch(e){output.textContent='FAIL '+e.stack}};
