import test from 'node:test';import assert from 'node:assert/strict';
import {districtTraffic,districtBodies,CAR_COUNT,PEDESTRIAN_COUNT} from '../src/district-motion.js';
import {contacts,spatialIndex} from '../src/physics.js';
test('neighborhood traffic and pedestrians maintain separation during repeated circuits',()=>{
 const index=spatialIndex([]);for(let i=0;i<24000;i++){const actors=districtTraffic(i*.025),bodies=districtBodies(actors);assert.equal(actors.cars.length,CAR_COUNT);assert.equal(actors.people.length,PEDESTRIAN_COUNT);assert.equal(contacts(bodies,index).length,0);}
});
test('traffic is continuous in the shared clock and cars face their travel heading',()=>{
 for(let i=0;i<4000;i++){const a=districtTraffic(i*.075),b=districtTraffic(i*.075+.025);for(let j=0;j<a.cars.length;j++){const p=a.cars[j],q=b.cars[j],dx=q.x-p.x,dz=q.z-p.z;assert(Math.hypot(dx,dz)<.106);assert(dx*Math.sin(q.yaw)+dz*Math.cos(q.yaw)>0);}}
 assert.deepEqual(districtTraffic(0),districtTraffic(0));
});
