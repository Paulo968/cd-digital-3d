import test from 'node:test';
import assert from 'node:assert/strict';
import {createReceiving,advanceReceiving,receivingObjects} from '../src/horizonte/receiving.js';
import {createWave,advanceWave,waveSnapshot} from '../src/horizonte/order-engine.js';
import {createPutaway,advancePutaway,putawaySnapshot,putawayObjects,putawayCommand,integratedSlots} from '../src/horizonte/putaway-integrated.js';
import {createDistribution,advanceDistribution,distributionSnapshot,requestTrainingWave} from '../src/horizonte/distribution.js';
import {obstacles} from '../src/horizonte/cd-layout.js';
const check=(w,p)=>{const st=waveSnapshot(w).stock;assert.equal(st.total,144+p.jobs.reduce((n,j)=>n+j.transferred,0));assert.equal(Object.entries(st).filter(([k])=>k!=='total').reduce((n,[,v])=>n+v,0),st.total);assert.ok(Object.values(st).every(n=>n>=0));};
test('Integrated receipts preserve finite balances, real aerial slots, unique visual cargo and quarantine',()=>{
 const w=createWave(),r=createReceiving(),p=createPutaway();advanceWave(w,5000);advanceReceiving(r,200);
 advancePutaway(p,r,w,20,false);assert.equal(p.jobs.length,0);putawayCommand(p);advancePutaway(p,r,w,20);assert.equal(p.jobs.length,0);putawayCommand(p);
 let seen=new Set(),stored=new Set();
 for(let i=0;i<30000&&!p.done;i++){
  advancePutaway(p,r,w,.1);
  if(i%10===0){check(w,p);const objs=[...receivingObjects(r),...putawayObjects(p,r)];assert.equal(new Set(objs.map(a=>a.id)).size,objs.length);
   const a=objs.find(a=>a.id==='putaway-reach');if(a)assert.ok(obstacles.every(b=>!(a.x>b.x-b.w/2&&a.x<b.x+b.w/2&&a.y>b.y-b.d/2&&a.y<b.y+b.d/2)));
   for(const v of p.inventory){assert.ok(integratedSlots.some(s=>s.id===v.address));stored.add(v.lot)}
   for(const j of p.jobs){seen.add(j.receipt);assert.ok(j.transferred<=12);}
  }
 }
 assert.ok(p.done);assert.equal(seen.size,4);assert.equal(stored.size,4);const s=putawaySnapshot(p,r,w);assert.equal(s.transferred,48);assert.equal(s.quarantine,24);assert.equal(s.wmsTotal,192);assert.equal(s.inventory.length,0);
 assert.equal(w.cells.flatMap(c=>c.lots).filter(l=>l.sourceReceipt).length,4);assert.equal(r.appointments.filter(o=>!o.approved&&o.support==='posição de entrada').length,2);check(w,p);
 const d=createDistribution();advanceDistribution(d,w,15000);assert.equal(distributionSnapshot(d).delivered,90);
 let count=0;for(let i=0;i<4;i++){const n=requestTrainingWave(d,w);if(!n)break;count+=n;advanceWave(w,5000);advanceDistribution(d,w,15000);check(w,p);}
 assert.equal(count,28);assert.equal(distributionSnapshot(d).delivered,174);assert.equal(w.orders.filter(o=>o.lot?.startsWith('IN-')&&o.status==='entregue').reduce((n,o)=>n+o.qty,0),48);assert.equal(waveSnapshot(w).stock.quarantine,18);assert.equal(requestTrainingWave(d,w),0);
});
