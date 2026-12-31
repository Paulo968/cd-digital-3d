import test from 'node:test';
import assert from 'node:assert/strict';
import {createWave,advanceWave,waveSnapshot,availableLot,smartWorkforce,orderTemplates,MAX_STAGE} from '../src/horizonte/order-engine.js';
import {obstacles,staging,inside} from '../src/horizonte/cd-layout.js';
import {createOperation,advance,operationDuration,operationSnapshot} from '../src/horizonte/cd-operation.js';
import {distanceToSegment} from '../src/horizonte/geography.js';
const radius=a=>a.kind==='reach'?1.11:a.kind==='cart'?.78:a.kind==='trans'?.99:.31;
test('FEFO takes earliest available lot and rejects expired or quarantined stock',()=>{
 const c=createWave().cells[0],a=c.lots[0],b=c.lots[1],q=c.lots[2];
 b.pick=3;q.pick=9;assert.equal(availableLot(c,'pick').id,a.id);a.expiry='2026-01-01';
 assert.equal(availableLot(c,'pick').id,b.id);b.pick=0;assert.equal(availableLot(c,'pick'),null);
});
test('Parallel orders conserve every carton and every lot, with independent checks before release',()=>{
 const s=createWave();let parallel=false;
 for(let i=0;i<9000&&!s.finished;i++){advanceWave(s,.1);const v=waveSnapshot(s);if(v.active>=4)parallel=true;
  assert.equal(Object.entries(v.stock).filter(([k])=>k!=='total').reduce((n,[,q])=>n+q,0),v.stock.total);
  for(const c of s.cells)for(const l of c.lots){const amounts=['pick','reserve','reserved','picking','staged','replenishing'].map(k=>l[k]);assert.ok(amounts.every(x=>x>=0));assert.equal(amounts.reduce((a,b)=>a+b,0),l.initial)}
  assert.ok(s.orders.every(o=>o.status!=='liberado'||o.stagedAt!==null&&o.checkedAt!==null&&o.checkedQty===o.qty));assert.ok(s.cells.every(c=>c.completed.length<=MAX_STAGE));
 }
 const v=waveSnapshot(s);assert.ok(parallel);assert.ok(v.finished);assert.equal(v.checked,30);assert.equal(v.stock.staged,90);assert.equal(v.stock.total,144);assert.equal(v.stock.quarantine,18);assert.equal(v.replenishments,30);assert.equal(v.queued,0);
 for(const c of s.cells){const allocation=s.orders.filter(o=>o.cell===c.id).sort((a,b)=>a.assignedAt-b.assignedAt);const ids=allocation.map(o=>o.lot.at(-1));assert.deepEqual(ids,['A','A','A','A','B']);assert.ok(allocation.some((o,i)=>i>0&&o.priority==='urgente'))}
});
test('An urgent released order wins over an older normal queued order',()=>{
 const s=createWave();const c=s.cells[0],o=s.orders.filter(o=>o.sku===c.sku);o[0].arrival=0;o[0].priority='normal';o[1].arrival=0;o[1].priority='urgente';advanceWave(s,.1);assert.equal(c.active.order,o[1].id);
});
test('Wave rendering shows unique order load identities and four additional case checkers without body overlap',()=>{
 const s=createWave();for(let t=0;t<700;t+=.5){advanceWave(s,.5);const v=smartWorkforce(s,t);assert.equal(v.workers,20);assert.equal(new Set(v.objects.map(o=>o.id)).size,v.objects.length);
  const a=v.objects.filter(o=>o.layer==='actor');for(let i=0;i<a.length;i++){for(const b of a.slice(i+1))assert.ok(Math.hypot(a[i].x-b.x,a[i].y-b.y)>=radius(a[i])+radius(b),a[i].id+'/'+b.id);for(const o of [...obstacles,...staging])assert.ok(!inside(o,a[i].x,a[i].y,radius(a[i])),a[i].id+'/'+o.id)}
 }
 assert.equal(s.orders.filter(o=>o.status==='liberado').length,30);
});
test('New checker envelopes clear the original pilot independently of timing; HZ-001 still delivers',()=>{
 const op=createOperation();for(let t=0;t<operationDuration;t+=.1){advance(op,.1);for(const p of orderTemplates.filter(t=>t.checker).map(t=>t.checker))for(const a of Object.values(op.actors))if(!a.hidden&&a.kind!=='truck'&&a.id!=='driver')assert.ok(distanceToSegment(a.x,a.y,[p.x-.5,p.y],[p.x,p.y])>=radius(a)+.31+.05)}
 assert.equal(operationSnapshot(op).stock.market,12);
});
