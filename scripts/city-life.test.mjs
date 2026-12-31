import test from 'node:test';import assert from 'node:assert/strict';
import {CITIZENS,createLife,advanceLife,lifeSnapshot,pedestrianVehicleOverlap} from '../src/city-life.js';
import {createRegionalState,advanceRegional,regionalAt} from '../src/regional-sim.js';
import {MARKETS,nearbyBuildings,routePose} from '../src/regional-layout.js';
test('original living citizens have unique homes, reachable jobs, and clear walking paths',()=>{
 assert.equal(CITIZENS.length,60);assert.equal(new Set(CITIZENS.map(c=>c.id)).size,60);assert.equal(new Set(CITIZENS.map(c=>c.home)).size,60);
 assert.equal(CITIZENS.filter(c=>!c.market).length,6);
 for(const p of CITIZENS){
  assert(p.path.length>15);assert.deepEqual(p.path.points[0],p.homeDoor);assert.deepEqual(p.path.points.at(-1),p.workPoint);
  assert.deepEqual(p.back.points,[...p.path.points].reverse());
  assert(nearbyBuildings({x0:p.homePoint[0]-1,x1:p.homePoint[0]+1,z0:p.homePoint[1]-1,z1:p.homePoint[1]+1}).some(b=>b.x===p.homePoint[0]&&b.z===p.homePoint[1]));
  for(let d=0;d<p.path.length;d+=1){const {x,z}=routePose(p.path,d);assert(!nearbyBuildings({x0:x-20,x1:x+20,z0:z-20,z1:z+20}).some(b=>Math.abs(b.x-x)<b.w/2&&Math.abs(b.z-z)<b.d/2),p.id+' walked through house');}
 }
 for(const m of MARKETS)assert.equal(CITIZENS.filter(c=>c.market===m.id).length,9);
});
test('residents commute, perform work or shop, make a single purchase, and return home',()=>{
 const life=createLife();let purchases=0;
 for(let t=0;t<=31000;t++)purchases+=advanceLife(life,t,1).length;
 assert.equal(purchases,CITIZENS.filter(p=>p.customer).length);
 assert(life.every(c=>c.state==='home'&&c.journeys===2&&c.done===1));
 const snapshot=lifeSnapshot(life,[]);assert(snapshot.every(c=>c.task==='Em casa'&&!c.walking));
});
test('pedestrian stops for occupied vehicle envelope and resumes after clearing',()=>{
 const c=createLife()[0],t=c.depart;advanceLife([c],t,.2);
 const d=c.distance,next=routePose(c.path,d+.23);
 advanceLife([c],t+.2,.2,[{...next,type:'truck'}]);assert.equal(c.distance,d);assert(c.wait>0);
 advanceLife([c],t+.4,.2,[]);assert(c.distance>d);assert.equal(c.wait,0);
});
test('regional traffic keeps stock conserved with residents and completed journeys',()=>{
 const s=createRegionalState();for(let t=0;t<900;t+=2){advanceRegional(s,2);const r=regionalAt(s).region;assert(r.balanced);for(const p of r.pedestrians)for(const v of r.vehicles)assert(!pedestrianVehicleOverlap(p,v),p.id+' overlaps '+v.id);}
 const r=regionalAt(s).region;assert(r.citizens.some(c=>c.state==='work'));assert(r.citizens.filter(c=>c.market).every(c=>c.journeys>=1));assert(r.deliveries>0);assert.equal(regionalAt(createRegionalState()).region.citizens.filter(c=>c.state==='home').length,60);
});
