import test from 'node:test';
import assert from 'node:assert/strict';
import {createReceiving,advanceReceiving,receivingSnapshot,receivingObjects,receivingCommand,receivingLanes,receivingPrograms} from '../src/horizonte/receiving.js';
import {createWave,waveSnapshot} from '../src/horizonte/order-engine.js';
import {createOperation,advance,operationSnapshot} from '../src/horizonte/cd-operation.js';
import {parkedTrucks} from '../src/horizonte/cd-art.js';
import {offset} from '../src/horizonte/motion-plan.js';
const near=(p,q,eps=.03)=>Math.hypot(p.x-q.x,p.y-q.y,p.z-q.z)<eps;
test('Six manifests, three simultaneous dock assignments, waits and exact finite balance',()=>{
 const r=createReceiving(),w=createWave(),before=waveSnapshot(w).stock.total;
 advanceReceiving(r,35);let s=receivingSnapshot(r);assert.equal(s.active,3);assert.equal(s.queued,3);assert.equal(s.free+s.quarantine,0);
 advanceReceiving(r,180);s=receivingSnapshot(r);assert.equal(s.departed,6);assert.equal(s.received,6);assert.equal(s.free,48);assert.equal(s.quarantine,24);assert.equal(s.checked,6);
 assert.equal(new Set(s.appointments.map(o=>o.lot)).size,6);assert.equal(new Set(s.appointments.map(o=>o.address)).size,6);assert.ok(s.appointments.filter(o=>o.round===1).every(o=>o.wait>50));
 assert.ok(s.appointments.every(o=>o.receivedAt>=o.start&&o.departedAt>o.receivedAt&&o.checked));
 assert.equal(waveSnapshot(w).stock.total,before);
});
test('Manager suspends new trucks without interrupting dock work and cannot release quarantine',()=>{
 const r=createReceiving();advanceReceiving(r,20);const first=r.active[0];assert.ok(receivingCommand(r,'pause','R01'));assert.equal(r.active[0],first);
 advanceReceiving(r,100);let s=receivingSnapshot(r);assert.equal(s.docks[0].queue,1);assert.equal(s.docks[0].active,null);assert.ok(s.appointments.find(o=>o.id===first).departedAt);
 assert.equal(receivingCommand(r,'release-quarantine','R03'),false);assert.ok(receivingCommand(r,'pause','R01'));advanceReceiving(r,100);s=receivingSnapshot(r);assert.equal(s.departed,6);assert.equal(s.quarantine,24);assert.equal(s.audit.length,2);
});
test('All new pallets stay on their trucks, forks or assigned floor position throughout the physical sequence',()=>{
 const r=createReceiving(),seen=new Map(),op=createOperation();
 for(let t=0;t<185;t+=.05){
  advanceReceiving(r,.05);advance(op,.05);assert.equal(operationSnapshot(op).blocked,null);
  const objs=receivingObjects(r),pallets=objs.filter(o=>o.kind==='pallet'),trans=objs.filter(o=>o.kind==='trans'),workers=objs.filter(o=>o.kind==='human'),trucks=objs.filter(o=>o.kind==='truck');
  assert.equal(new Set(objs.map(o=>o.id)).size,objs.length);
  for(const p of pallets){const o=r.appointments.find(o=>o.pallet===p.id),q=seen.get(p.id);if(q)assert.ok(Math.hypot(p.x-q.x,p.y-q.y,p.z-q.z)<.45,'No discontinuity '+p.id);seen.set(p.id,p);
   if(o.support==='garfos'){const a=trans[o.lane];assert.ok(near(p,offset(a,1.5,0,a.lift)));}
   if(o.support==='caminhão'){const a=trucks.find(a=>a.id==='receiving-truck-'+o.id);assert.ok(near(p,offset(a,-3.25,0,1.12)));}
   if(o.support==='posição de entrada'){const a=receivingPrograms[o.lane][o.round].target;assert.ok(near(p,{x:a.x,y:a.y,z:0}));}
   assert.ok(p.z>=0);assert.equal(objs.filter(x=>x.id===p.id+'-stack').length,1);
  }
  for(let i=0;i<3;i++){const a=trans[i],w=workers[i],lane=receivingLanes[i];assert.ok(Math.abs(a.x-lane.x)<=.51);assert.ok(a.y>=-80.56&&a.y<=-64.59);assert.ok(Math.hypot(a.x-w.x,a.y-w.y)>1.3);if(a.y<-79.3)assert.ok(Math.abs(a.x-lane.x)<.01);}
  for(const truck of trucks){assert.ok(truck.y>=-108.01&&truck.y<=-85.29);for(const parked of parkedTrucks)assert.ok(Math.abs(truck.x-parked.x)>2.8||Math.abs(truck.y-parked.y)>13);for(const other of trucks.filter(v=>v!==truck))assert.ok(Math.abs(truck.x-other.x)>2.8);}
  // The pilot remains in its original circulation; lanes stay physically separate.
  for(const a of trans)for(const b of Object.values(op.actors).filter(b=>['trans','reach','human','cart'].includes(b.kind)&&!b.hidden))assert.ok(Math.hypot(a.x-b.x,a.y-b.y)>1.8);
 }
 assert.equal(seen.size,6);
});
