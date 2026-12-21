'use strict';
// Race-only single burst. Metres of gain are bounded by this speed envelope.
const KairoNitro=(()=>{
 const duration=1.2,peak=6;
 const create=()=>({phase:'empty',elapsed:0});
 function earn(n){if(n?.phase==='empty')n.phase='ready'}
 function fire(n,v,brake){
  if(n?.phase!=='ready'||v<25||brake)return false;
  n.phase='active';return true
 }
 function stop(n){if(n?.phase==='active')n.phase='spent'}
 function advance(n,dt,brake){
  if(n?.phase!=='active')return 0;
  if(brake){stop(n);return 0}
  const x=(n.elapsed+dt*.5)/duration;
  n.elapsed+=dt;
  if(n.elapsed>=duration)stop(n);
  return x<1?peak*Math.sin(Math.PI*x):0
 }
 return Object.freeze({create,earn,fire,stop,advance})
})();
