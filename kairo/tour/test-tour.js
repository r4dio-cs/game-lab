'use strict';
// QA page only. Exercises real step() and course rendering, with isolated browser storage.
const qa=document.createElement('button');qa.textContent='Run Tour checks';qa.style='position:fixed;top:0;left:0;z-index:1000';document.body.append(qa);
const output=document.createElement('pre');output.id='tour-qa';output.style='position:fixed;top:60px;left:0;z-index:1000;background:#06111c;color:white;padding:8px;white-space:pre-wrap;max-width:95vw';document.body.append(output);
const check=(b,m)=>{if(!b)throw Error(m)};
qa.onclick=()=>{
 const allKeys=['kairoRun',KairoGhost.key,'kairoTourLegendV2','kairoTourDifficulty',...['dock','mountain'].flatMap(id=>['kairoRunTourV1:'+id,KairoGhost.key+':'+id])];
 const saved=allKeys.map(k=>[k,localStorage.getItem(k)]);
 try{
 const results=[],profileBefore=shiroProfile.level;
 for(const id of ['bay','dock','mountain']){
  chooseCourse(id);localStorage.removeItem(pbKey());localStorage.removeItem(ghostKey());loadCourseRecords();pbReplay=replayFromDisk();
  start('solo');
  while(state==='run'&&t<150){
   keys.w=true;const req=bend(s)*v*v*.81-6*x;keys.d=req>4;keys.a=req<-4;step(.008)
  }
  check(state==='finish','solo not complete '+id);
  check(trace.length===course.length/300,'split length '+id);
  const pb=JSON.parse(localStorage.getItem(pbKey()));check(Math.abs(pb[0]-t)<.001,'PB not saved '+id);
  check(!!KairoGhost.read(localStorage.getItem(ghostKey()),t,lengthM),'ghost not saved '+id);
  results.push([id,t.toFixed(3),trace.length]);
 }
 check(results[0][1]==='53.944','Bay baseline changed');
 check(JSON.parse(localStorage.kairoRun)[0].toFixed(3)===results[0][1],'Bay overwritten');
 const simulate=(tier,level,playerMode)=>{
  const r=KairoRivals.create(3600,tier,KairoCourses.get('bay').bend,level);
  for(let i=0;i<900;i++){const leader=r.bots.find(b=>b.leader),p=playerMode?{previousS:leader.s+12,previousX:leader.x,s:leader.s+12.4,x:leader.x,v:60,curve:.004}:{previousS:0,previousX:5,s:.1,x:5,v:30,curve:-.004};
    KairoRivals.tick(r,.008,p)
  }
  const sh=r.bots.find(b=>b.leader);
  return {s:sh.s,x:sh.x,v:sh.v}
 };
 for(let i=0;i<3;i++){
   const a=simulate(i,0,false),b=simulate(i,5,true);
   check(JSON.stringify(a)===JSON.stringify(b),'fixed tier changed with player '+i);
   let r=KairoRivals.create(3600,i,course.bend,0);r.playerFinishAt=48;
   check(KairoRivals.adjust(r,{version:2,level:2}).level===2,'fixed tier changed progression')
 }
 const fastest=simulate(3,5,false),startLegend=simulate(3,0,false);check(fastest.s>startLegend.s,'legend pace did not rise');
 const r=KairoRivals.create(3600,3,course.bend,0);r.playerFinishAt=48;
 check(KairoRivals.adjust(r,{version:2,level:0}).level===1,'legend win did not raise level');
 r.bots.find(b=>b.leader).finishAt=47;check(KairoRivals.adjust(r,{version:2,level:1}).level===1,'legend loss lowered progress');
 check(KairoRivals.adjust(r,{version:2,level:5}).level===5,'legend cap');
 check(!document.querySelector('#nitro-button')&&typeof window.KairoNitro==='undefined','nitro remains');
 for(const id of ['bay','dock','mountain']){
  chooseCourse(id);selectedTier=1;start('rival');
  const leader=race.bots.find(b=>b.leader);
  while(state==='run'&&t<150){
   const gap=leader.s-s, target=gap<32&&gap>-10?-2.2:0;
   const req=bend(s+v*.17)*v*v*.81*.65+6*(target-x)-.75*slip;
   keys.w=true;keys.d=req>7;keys.a=req<-7;step(.008)
  }
  check(state==='finishshot'&&race.finishRank>=1&&race.finishRank<=8,'rivals failed '+id);
  renderFinishShot(finishShot.at+700);check(finishShot.heroReady,'hero shot did not render '+id);
  endFinishShot();check(state==='finish','result failed '+id);
 }
 check(shiroProfile.level===profileBefore,'fixed race changed Legend level');
 chooseCourse('mountain');start('rival');s=500;t=7;v=65;scene();drawCar();drawRivals();hud();
 state='qa';output.textContent='PASS\n'+results.map(x=>x.join('  /  ')).join('\n')+'\nSolo and Rivals finished all routes, finish cameras rendered. Fixed AI identical; Legend wins raise level. Nitro removed.';
 }catch(e){output.textContent='FAIL '+e.stack}
 finally{for(const [k,v] of saved){if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v)}}
}
