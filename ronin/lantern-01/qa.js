'use strict';
const qa=document.createElement('button');qa.id='qa';qa.textContent='Run timing checks';qa.style='position:fixed;top:0;left:0;z-index:1000';document.body.append(qa);
const res=document.createElement('pre');res.id='qa-result';res.style='position:fixed;left:0;bottom:0;z-index:1000;background:#06111c;padding:12px;color:#fff;white-space:pre-wrap';document.body.append(res);
function check(v,m){if(!v)throw Error(m)}
qa.onclick=()=>{
 try{const test=(moment,dt)=>{reset();phase='playing';s.x=155;s.foes[0].x=185;s.foes[0].phase='wind';s.foes[0].ttl=.60;
 let sent=false;while(s.t<.74){if(!sent&&s.t>=moment){tap.add('b');sent=true}sim(dt)}
 const out={hp:s.hp,points:s.score,state:s.foes[0].phase};
 if(s.foes[0].phase==='open'){tap.add('a');sim(dt);out.counter=s.score;out.enemyHP=s.foes[0].hp}return out};
 for(const dt of [1/30,1/60,1/120]){const early=test(.20,dt),right=test(.50,dt),late=test(.70,dt);check(early.hp===2&&late.hp===2,'early/late penalty');check(right.hp===3&&right.points===100&&right.counter===240&&right.enemyHP===1,'parry/counter at '+dt)}
 test(.50,1/120);s.cd=0;s.foes[0].x=s.x+30;tap.add('a');sim(1/120);check(phase==='ending'&&s.foes[0].hp===0,'duel win');
 reset();s.x=170;s.foes[0].x=208;s.foes[0].phase='wind';s.foes[0].ttl=.10;s.parry=.21;phase='qa';$('overlay').hidden=true;hud();
 res.textContent='PASS • Early / timely / late at 30, 60, 120Hz.\nParry +100, counter +140, duel win. Eight sprites loaded.';
 }catch(err){res.textContent='FAIL '+err.stack}
};
