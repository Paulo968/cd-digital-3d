import test from 'node:test';
import assert from 'node:assert/strict';
import {createOperation,advance,operationDuration,operationSnapshot,palletPose,bundlePose,pilot,stages,validatePose} from '../src/horizonte/cd-operation.js';
import {cdPath,marketDelivery} from '../src/horizonte/cd-route.js';
import {obstacles,staging,inside,world,building} from '../src/horizonte/cd-layout.js';
import {roads,access,distanceToSegment,roadDistance} from '../src/horizonte/geography.js';
import {parkedTrucks} from '../src/horizonte/cd-art.js';
import {city} from '../src/horizonte/city-art.js';
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
test('Pilot has unique cartons and an exact aerial address; all eight stages conserve stock',()=>{
 const s=createOperation(),ids=new Set(s.bundles.map(b=>b.id));assert.equal(ids.size,4);
 const seen=new Set();let putaway=false,previous=0;
 while(!s.done){advance(s,.25);seen.add(s.stage);const p=palletPose(s),l=operationSnapshot(s);assert.equal(Object.values(l.stock).reduce((a,b)=>a+b,0),12);assert.ok(s.checked>=previous);previous=s.checked;
  if(!s.pallet.carrier&&Math.hypot(p.x-pilot.slot.x,p.y-pilot.slot.y,p.z-pilot.slot.z)<1e-5)putaway=true;
  if(s.dispatched)assert.ok(s.released&&s.checked===12);
  for(const b of s.bundles){const p=bundlePose(s,b);assert.ok([p.x,p.y,p.z].every(Number.isFinite));assert.ok(p.z>=0)}
 }
 assert.ok(putaway);assert.equal(seen.size,stages.length);assert.equal(operationSnapshot(s).stock.market,12);assert.ok(s.delivered&&s.done);
});
test('Cartons cannot dispatch before all physical independent conference counts',()=>{
 const s=createOperation();advance(s,operationDuration+1);assert.equal(s.checked,12);assert.ok(s.bundles.every(b=>b.checked&&b.support==='market'));const messages=s.log.map(x=>x.msg);
 assert.ok(messages.indexOf('12 caixas conferidas · pedido liberado')<messages.indexOf('Pedido HZ-001 despachado'));assert.ok(messages.indexOf('Pedido HZ-001 despachado')<messages.indexOf('12 caixas recebidas no mercado'));
});
test('Equipment body envelopes avoid physical structures, staging and each other at 50ms samples',()=>{
 const s=createOperation(),radius={trans:.99,reach:1.11,human:.31,cart:.78},all=[...obstacles,...staging];
 for(let k=0;k<Math.ceil(operationDuration/.05);k++){advance(s,.05);
 const a=Object.values(s.actors).filter(a=>!a.hidden&&a.kind!=='truck'&&a.id!=='driver');
 for(const b of a){for(const o of all){if(inside(o,b.x,b.y,radius[b.kind]))assert.fail(b.id+' intersects '+o.id+' at '+s.time)}}
 for(let i=0;i<a.length;i++)for(let j=i+1;j<a.length;j++){const b=a[i],c=a[j];assert.ok(dist(b,c)+1e-7>=radius[b.kind]+radius[c.kind],b.id+' '+c.id+' at '+s.time)}
 const p=palletPose(s);for(const o of all){if(o.id===pilot.slot.rackId)continue;if(inside(o,p.x,p.y,.6))assert.fail('Pallet hit '+o.id+' at '+s.time)}
 if(s.pallet.carrier){const t=s.actors[s.pallet.carrier];assert.ok(Math.abs(dist(t,p)-(1.5+t.reach))<1e-7);assert.equal(p.z,t.lift)}
 }
});
test('Destination is a real mapped access of an illustrative market, route uses shared road segments',()=>{
 const m=marketDelivery;assert.equal(m.market.kind,'mercado');assert.deepEqual(m.route[0],access[1]);assert.ok(m.distance>1000&&m.distance<5000);
 const segments=roads.filter(r=>r.kind>=1).flatMap(r=>r.points.slice(1).map((b,i)=>[r.points[i],b]));
 for(let i=2;i<m.route.length;i++){const a=m.route[i-1],b=m.route[i];assert.ok(segments.some(e=>distanceToSegment(...a,...e)<1e-4&&distanceToSegment(...b,...e)<1e-4),'segment not on mapped road')}
 assert.ok(Math.hypot(m.destination[0]-m.market.roadX,m.destination[1]-m.market.roadY)<.2);
});
test('Deterministic simulation reaches equivalent results under large and small time steps',()=>{
 const a=createOperation(),b=createOperation();advance(a,operationDuration+1);while(!b.done)advance(b,.17);
 const x=operationSnapshot(a),y=operationSnapshot(b);assert.deepEqual(x.stock,y.stock);assert.equal(x.checked,y.checked);assert.equal(x.delivered,y.delivered);assert.ok(Math.abs(x.time-y.time)<1e-5);
});

test('Runtime interlock detects an invalid equipment placement',()=>{
 const s=createOperation(),o=obstacles[0];s.actors.trans.x=o.x;s.actors.trans.y=o.y;assert.ok(validatePose(s).includes(o.id));advance(s,.1);assert.ok(s.blocked);assert.ok(!s.dispatched);
});
test('Driver unloads outside the actual market building and other house footprints',()=>{
 const s=createOperation();while(!s.done){advance(s,.1);const a=s.actors.driver;if(a.hidden)continue;const [x,y]=world(a.x,a.y);for(const l of city.query({x0:x-15,y0:y-15,x1:x+15,y1:y+15})){const dx=x-l.hx,dy=y-l.hy,u=dx*l.c+dy*l.s,v=-dx*l.s+dy*l.c;assert.ok(Math.abs(u)>=l.houseW/2+.31||Math.abs(v)>=l.houseD/2+.31)}}
 assert.equal(operationSnapshot(s).stock.market,12);
});
