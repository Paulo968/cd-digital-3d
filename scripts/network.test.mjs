import test from 'node:test';import assert from 'node:assert/strict';
import {createState,step,snapshot} from '../src/network.js';
import {ROUTES,routePose} from '../src/city.js';
test('CD ships two unique manifest-linked trips, receives three stock lots and concludes after delivery',()=>{
 const s=createState();let transit=false,stored=false;
 for(let i=0;i<7000&&s.phase!=='done';i++){step(s,.1);const a=snapshot(s);assert(a.networkBalanced);assert(a.delivered<=a.shipped);assert(a.trips.length<=2);if(a.inTransit)transit=true;if(a.receivedCount&&a.picked>0)stored=true;}
 const a=snapshot(s);assert.equal(a.shipped,2);assert.equal(a.delivered,2);assert.equal(a.receivedN,72);assert.equal(a.loaded,12);assert(transit&&stored);assert.equal(s.phase,'done');assert.equal(new Set(s.trips.map(x=>x.id)).size,2);
});
test('route starts at gate and ends at destination with tangent vehicle heading',()=>{for(const r of Object.values(ROUTES)){const a=routePose(r.points,0),b=routePose(r.points,1);assert.deepEqual([a.x,a.z],r.points[0]);assert.deepEqual([b.x,b.z],r.points.at(-1));for(let i=1;i<100;i++){const q=routePose(r.points,i/100),p=routePose(r.points,(i-1)/100);assert((q.x-p.x)*-Math.sin(q.yaw)+(q.z-p.z)*-Math.cos(q.yaw)>0);}}});
test('reset clears exterior deliveries and receiving balances; different time steps preserve final ledger',()=>{
 const a=createState(),b=createState();step(a,1000);for(let i=0;i<2000&&b.phase!=='done';i++)step(b,.37);
 assert.deepEqual(snapshot(a).receivedReserve,snapshot(b).receivedReserve);assert.equal(snapshot(a).delivered,snapshot(b).delivered);
 const fresh=snapshot(createState());assert.equal(fresh.receivedN,0);assert.equal(fresh.trips.length,0);
});
