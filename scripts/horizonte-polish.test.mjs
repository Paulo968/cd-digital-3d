import test from 'node:test';
import assert from 'node:assert/strict';
import {dispatchGeometry,createDistribution,advanceDistribution,distributionObjects} from '../src/horizonte/distribution.js';
import {createWave,advanceWave,smartWorkforce,waveSnapshot,orderTemplates,outputPose} from '../src/horizonte/order-engine.js';
import {sampleMotion,offset,deltaAngle,sampleHandling,handPose} from '../src/horizonte/motion-plan.js';
import {population,pedestrianReservations,advanceCity,createCityLife} from '../src/horizonte/city-life.js';
import {world} from '../src/horizonte/cd-layout.js';
import {city} from '../src/horizonte/city-art.js';
import {crosses} from '../src/horizonte/urban.js';
const gap=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,(a.z||0)-(b.z||0));
test('All six loaded reversing routes maintain body and fork clearance during explicit turns, 50 ms samples',()=>{
 for(let i=0;i<6;i++){const plan=dispatchGeometry.plans(i),rev=plan.reverse;assert.ok(rev.segments.some(x=>x.kind==='turn'));assert.ok(gap(plan.collect.end,rev.start)<1e-7);
  let last=rev.start;for(let t=0;t<=rev.duration;t+=.05){const a=sampleMotion(rev,t),p=offset(a,1.5,0);assert.ok(dispatchGeometry.clear([a.x,a.y],[a.x,a.y],1.1));assert.ok(dispatchGeometry.clear([p.x,p.y],[p.x,p.y],.65));assert.ok(Math.abs(deltaAngle(last.a,a.a))<.17);assert.ok(gap(last,a)<.101);last=a}
  assert.ok(gap(rev.end,plan.collect.start)<1e-6);assert.ok(Math.abs(deltaAngle(rev.end.a,plan.collect.start.a))<1e-6);
 }
});
test('Truck returns to the same dock orientation without a heading discontinuity between plans',()=>{
 for(let i=0;i<6;i++){const p=dispatchGeometry.plans(i);assert.ok(gap(p.drive.end,p.home.start)<1e-6);assert.ok(gap(p.home.end,p.park.start)<1e-6);assert.ok(gap(p.park.end,p.drive.start)<1e-6);for(const [a,b] of [[p.drive.end,p.home.start],[p.home.end,p.park.start],[p.park.end,p.drive.start]])assert.ok(Math.abs(deltaAngle(a.a,b.a))<1e-6)}
});
test('Handling in six markets uses reachable paths outside buildings and holds freight at the hand anchor',()=>{
 for(let i=0;i<6;i++)for(const unload of [false,true])for(const step of dispatchGeometry.handling(i,5,unload).steps){
  for(let t=0;t<step.deposit;t+=.05){const s=sampleHandling(step,t);if(s.support==='hand')assert.ok(gap(s.cargo,handPose(s.actor))<1e-8)}
  assert.ok(gap(sampleHandling(step,step.deposit).cargo,step.target)<1e-8);
  if(unload)for(const leg of step.walk.segments.filter(x=>x.kind==='move')){const a=world(leg.from.x,leg.from.y),b=world(leg.to.x,leg.to.y);
   for(const h of city.query({x0:Math.min(a[0],b[0])-15,y0:Math.min(a[1],b[1])-15,x1:Math.max(a[0],b[0])+15,y1:Math.max(a[1],b[1])+15}))assert.ok(!crosses({...h,x:h.hx,y:h.hy,w:h.houseW,d:h.houseD},a,b,.3),'loader inside '+h.id)}
 }
});
test('Pallet pickup matches original buffer positions, unduplicated cartons and ledger during the complete first wave',()=>{
 const w=createWave(),d=createDistribution();advanceWave(w,5000);let acquired=false,handled=false;let previous=null;
 for(let k=0;k<40000&&!d.finished;k++){advanceDistribution(d,w,.25);const x=distributionObjects(d,w);const stock=waveSnapshot(w).stock;assert.equal(Object.entries(stock).filter(([k])=>k!=='total').reduce((n,[,v])=>n+v,0),144);
  if(d.phase==='acoplar'&&d.elapsed===0){acquired=true;const t=orderTemplates[d.i],original=outputPose(t,0);assert.ok(gap(x.find(o=>o.id===d.loaded[0]),original)<1e-7);assert.ok(!smartWorkforce(w).objects.some(o=>o.id===w.cells[d.i].id+'-output-pallet'));}
  if(x.some(o=>o.support==='hand'))handled=true;
  assert.equal(new Set(x.map(o=>o.id)).size,x.length);
 }
 assert.ok(acquired&&handled&&d.finished);assert.equal(waveSnapshot(w).stock.market,90);
});
test('Pedestrian time reservations guarantee 85 cm between different residents on overlapping legs',()=>{
 const {legs,gap,minimumGap,delayed}=pedestrianReservations;assert.ok(delayed>0);let min=Infinity;
 for(let i=0;i<legs.length;i++)for(let j=i+1;j<legs.length;j++)if(legs[i].id!==legs[j].id)min=Math.min(min,gap(legs[i],legs[j]));
 assert.ok(min>=minimumGap-1e-9);assert.equal(population.length,36);
});
test('Large city time jumps preserve daily visit events across midnight',()=>{
 const l=createCityLife(),d=createDistribution(),w=createWave();advanceCity(l,120*48,d,w);assert.equal(l.visits,72);advanceCity(l,0,d,w);assert.equal(l.visits,72);assert.equal(l.shopping,0);
});
