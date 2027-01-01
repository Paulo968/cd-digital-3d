import test from 'node:test';
import assert from 'node:assert/strict';
import {createCityLife,advanceCityWeather,population} from '../src/horizonte/city-life.js';
import {createWave,advanceWave} from '../src/horizonte/order-engine.js';
import {createDistribution,advanceDistribution} from '../src/horizonte/distribution.js';
import {createRoutine,advanceRoutine,driverAvailable,commuteObjects,commutes,airport,airportContains,boatPose,flightPose,flightLegs,economyLedger} from '../src/horizonte/living-world.js';
import {roadDistance,riverDistance,halfRiver,inLot} from '../src/horizonte/geography.js';
import {city} from '../src/horizonte/city-art.js';
const clear={rain:0,storm:0},rain={rain:.8,storm:.5};
test('Rain redirects pedestrians along their route, shelter is reached before hiding them',()=>{
 const l=createCityLife(),w=createWave(),d=createDistribution();
 for(let i=0;i<170;i++)advanceCityWeather(l,1,d,w,clear);
 assert.ok(l.people.some(p=>p.pos));const before=l.people.filter(p=>p.pos).length;
 advanceCityWeather(l,1,d,w,rain);assert.ok(l.people.filter(p=>p.pos).length>=before-2);
 for(let i=0;i<420;i++)advanceCityWeather(l,1,d,w,rain);
 assert.equal(l.people.filter(p=>p.pos).length,0);assert.ok(l.people.every(p=>p.status.includes('abrigado')));
 for(let i=0;i<700;i++)advanceCityWeather(l,1,d,w,clear);
 assert.ok(l.visits>0);assert.ok(l.visits<=population.length);
});
test('Driver and manager commute on connected paths and driver finishes current shift before departure',()=>{
 const s=createRoutine(),d=createDistribution();
 advanceRoutine(s,1,7,d,clear);assert.equal(commuteObjects(s).length,2);
 advanceRoutine(s,100,8,d,clear);assert.ok(driverAvailable(s));
 d.phase='viagem';advanceRoutine(s,100,19,d,clear);assert.ok(driverAvailable(s));assert.equal(s.people[0].status,'Em casa');
 d.phase='aguardando';advanceRoutine(s,1,19,d,clear);assert.equal(s.people[1].status,'Voltando para casa');
 assert.ok(!driverAvailable(s));advanceRoutine(s,100,20,d,clear);assert.equal(s.people[1].status,'Em casa');
 assert.ok(commutes.every(c=>c.len>100&&c.path.length>4));
});
test('New shipments wait off-shift without changing released inventory',()=>{
 const w=createWave(),d=createDistribution();advanceWave(w,5000);
 advanceDistribution(d,w,60,true,false);assert.equal(d.phase,'aguardando');assert.equal(d.ships.length,0);
 advanceDistribution(d,w,60,true,true);assert.notEqual(d.phase,'aguardando');
});
test('Fictitious aerodrome is separate from mapped roads, lots and CD; boat stays in river',()=>{
 assert.ok(!inLot(airport.x,airport.y));assert.equal(city.query({x0:airport.x-200,y0:airport.y-90,x1:airport.x+200,y1:airport.y+90}).length,0);
 for(let x=-200;x<=200;x+=20)for(let y=-90;y<=90;y+=15){assert.ok(airportContains(airport.x+x,airport.y+y));assert.ok(roadDistance(airport.x+x,airport.y+y)>0);assert.ok(riverDistance(airport.x+x,airport.y+y)>halfRiver)}
 const s=createRoutine();for(let t=0;t<190;t++){s.flightTime=t;s.boatTime=t;const b=boatPose(s);assert.ok(riverDistance(b.x,b.y)<1);const p=flightPose(s);assert.ok(p.z>=0)}
});
test('Financial estimates use actual completed receipts and sales, not invented stock',()=>{
 const d=createDistribution(),w=createWave();let k=economyLedger(d,w);assert.equal(k.revenue,0);assert.equal(k.net,0);assert.equal(k.fillRate,0);
 d.stores[0].sold=2;d.stores[0].received=3;d.stores[0].demand.X=1;k=economyLedger(d,w);
 assert.equal(k.revenue,70);assert.ok(Math.abs(k.handling-3.6)<1e-9);assert.equal(k.fillRate,2/3);
});

test('Aircraft returns to the same parking spot with continuous flight and ground phases',()=>{
 const s=createRoutine();const first=flightPose(s);
 for(let t=0;t<380;t+=.25){s.flightTime=t;const a=flightPose(s);s.flightTime=t+.25;const b=flightPose(s);assert.ok(Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z)<15);assert.ok(a.z>=0);if(a.z===0){assert.ok(Math.abs(a.x-airport.x)<=180);assert.ok(Math.abs(a.y-airport.y)<=90)}}
 s.flightTime=380;assert.deepEqual(flightPose(s),first);
 assert.ok(flightLegs.some(k=>k[5]==='Pousando'));assert.ok(flightLegs.some(k=>k[5]==='Decolando'));
});
