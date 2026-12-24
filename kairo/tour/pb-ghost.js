'use strict';
// Visual-only replay, sampled at 15 Hz. The final point uses exact race-clock time.
const KairoGhost=(()=>{
 const interval=1/15,maxTime=240,stride=3,maxValues=10806;
 const key='kairoBayGhostV1',finite=Number.isFinite;
 const create=()=>({points:[0,0,0]});
 function append(out,s,x,steer){
  out.push(Math.round(s*100),Math.round(x*100),Math.round(steer*1000))
 }
 function sample(rec,from,to){
  if(!rec||to.t>maxTime)return null;
  if(to.t<=from.t)return rec;
  const a=rec.points;
  for(let next=a.length/stride*interval;next<=to.t;next=a.length/stride*interval){
   const f=(next-from.t)/(to.t-from.t);
   append(a,from.s+(to.s-from.s)*f,from.x+(to.x-from.x)*f,from.steer+(to.steer-from.steer)*f)
  }
  return rec
 }
 function finalize(rec,t,s,x,steer){
  if(!rec||!finite(t)||t<=interval||t>maxTime)return null;
  const points=rec.points.slice();
  if((points.length/stride-1)*interval>=t-1e-8)points.length-=stride;
  append(points,s,x,steer);return {version:1,t,points}
 }
 function read(raw,best,end){
  try{
   if(typeof raw!=='string'||raw.length>80000||!finite(best)||best<=0)return null;
   const p=JSON.parse(raw),a=p?.points;
   if(p?.version!==1||p.t!==best||p.t<=interval||p.t>maxTime||!Array.isArray(a)||
    a.length>maxValues||a.length%stride||a.length!==stride*(Math.ceil(p.t/interval-1e-7)+1)||
    a[0]!==0||a[1]!==0||a[2]!==0||a[a.length-stride]!==end*100)return null;
   for(let i=0;i<a.length;i+=stride){
    const [s,x,y]=[a[i],a[i+1],a[i+2]];
    if(!Number.isInteger(s)||!Number.isInteger(x)||!Number.isInteger(y)||
     s<0||s>end*100||abs(x)>555||abs(y)>1000||i&&s<a[i-stride])return null
   }
   return p
  }catch{return null}
 }
 const abs=Math.abs;
 function at(p,t){ 
  if(!p||!finite(t)||t<0||t>p.t)return null;
  const a=p.points,final=a.length/stride-1,i=Math.min(final-1,Math.floor(t/interval));
  const end=i+1===final?p.t:(i+1)*interval;
  const f=Math.max(0,Math.min(1,(t-i*interval)/(end-i*interval))),j=i*stride;
  const lerp=k=>a[j+k]+(a[j+k+stride]-a[j+k])*f;
  return {s:lerp(0)/100,x:lerp(1)/100,steer:lerp(2)/1000}
 }
 return Object.freeze({key,create,sample,finalize,read,at})
})();
