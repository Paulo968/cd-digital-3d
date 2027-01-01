import test from 'node:test';
import assert from 'node:assert/strict';
import {compareFlow,simulateFlow,labParameters,liveProcessMetrics} from '../src/horizonte/process-lab.js';
import {createWave,advanceWave,waveSnapshot} from '../src/horizonte/order-engine.js';
import {command} from '../src/horizonte/supervisor.js';

test('Paired flow study preserves demand, scans, independent count and re-count schedule',()=>{
 const {traditional:a,intermediate:b}=compareFlow();
 assert.equal(a.done,30);assert.equal(b.done,30);assert.equal(a.units,720);assert.equal(a.scans,180);assert.equal(a.units,b.units);assert.equal(a.scans,b.scans);assert.equal(a.recounts,b.recounts);assert.equal(a.recounts,3);
 assert.deepEqual(a.orders.map(o=>[o.id,o.arrival,o.recount]),b.orders.map(o=>[o.id,o.arrival,o.recount]));
 assert.ok(b.makespan<a.makespan);assert.ok(b.workSeconds<a.workSeconds);
 assert.equal(b.totes.returned,30);assert.equal(b.totes.free,8);assert.ok(b.totes.peak<=8);
 for(const s of [a,b]){for(const o of s.orders){assert.equal(o.steps.length,3);assert.ok(o.steps[0].start>=o.arrival);assert.ok(o.steps[1].start>=o.steps[0].end);assert.ok(o.steps[2].start>=o.steps[1].end);assert.equal(o.completed,o.steps[2].end);assert.ok(o.steps[1].end-o.steps[1].start>=s.parameters.lines*s.parameters.scanSeconds+s.parameters.lines*s.parameters.units*s.parameters.countSeconds-1e-6)}
  for(const [i,stage] of s.stages.entries()){assert.ok(stage.utilization<=1+1e-8);const events=s.orders.flatMap(o=>[[o.steps[i].start,+1],[o.steps[i].end,-1]]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]);let occupied=0;for(const [_,delta] of events){occupied+=delta;assert.ok(occupied>=0&&occupied<=stage.capacity)}assert.equal(occupied,0);}
 }
});
test('Tote scarcity can make the proposed method worse; reusable boxes never multiply',()=>{
 const p={orders:20,pickers:3,checkers:3,packers:2,arrivalGap:0,totes:1,returnSeconds:180};
 const {traditional:a,intermediate:b,percent}=compareFlow(p);
 assert.ok(b.makespan>a.makespan);assert.ok(percent<0);assert.ok(b.totes.blockedWorkerSeconds>0);assert.equal(b.totes.peak,1);assert.equal(b.totes.returned,20);assert.equal(b.totes.free,1);
 const c=simulateFlow({...p,totes:8},'intermediate');assert.ok(c.makespan<b.makespan);assert.ok(c.totes.peak<=8);
});
test('Input boundaries, deterministic schedule, zero arrival interval and zero recounted orders',()=>{
 assert.equal(labParameters({orders:Infinity}).orders,30);assert.equal(labParameters({totes:-1}).totes,1);
 const p={orders:40,arrivalGap:0,totes:2,recountEvery:0,returnSeconds:0},a=compareFlow(p);assert.deepEqual(a,compareFlow(p));assert.equal(a.intermediate.recounts,0);assert.equal(a.intermediate.done,40);assert.equal(a.intermediate.totes.returned,40);
});
test('Live WMS bottleneck diagnostics are read-only and recognize a paused cell and blocked count',()=>{
 const w=createWave();command(w,'cell',w.cells[0].id);advanceWave(w,10);const before=structuredClone(w);let s=liveProcessMetrics(w);assert.equal(s.top.id,w.cells[0].id);assert.equal(s.top.reason,'Célula suspensa');assert.deepEqual(w,before);
 command(w,'inject',w.orders[0].id);command(w,'cell',w.cells[0].id);advanceWave(w,5000);s=liveProcessMetrics(w);assert.equal(s.holds,1);assert.equal(s.top.reason,'Divergência');assert.equal(waveSnapshot(w).stock.total,144);
 command(w,'recount',w.orders[0].id);assert.equal(liveProcessMetrics(w).holds,0);
});
