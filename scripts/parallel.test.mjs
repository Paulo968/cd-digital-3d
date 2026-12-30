import test from 'node:test';import assert from 'node:assert/strict';
import {createState,step,snapshot,markDivergence,recheck} from '../src/parallel.js';
test('parallel pipeline processes both DTs without duplicate inventory or buffer overwrite',()=>{
 const s=createState();for(let i=0;i<14000&&s.phase!=='done';i++){step(s,.05);const a=snapshot(s);assert(a.balanced);assert(a.loaded<=a.checked&&a.checked<=a.picked);assert(a.buffers.separation<=1&&a.buffers.conveyor<=1);assert(Object.values(s.pick).every(n=>n>=0));assert(!(s.lanes.feed&&s.lanes.pick));assert(!(s.lanes.receive&&s.lanes.conference));}
 const a=snapshot(s);assert.equal(a.shipped,2);assert.equal(a.loaded,12);assert(a.peakParallel>=3);assert(s.t<589);console.log('tempo paralelo',s.t,'pico',a.peakParallel);
});
test('divergence retains one volume, upstream can finish and explicit recheck resumes',()=>{
 const s=createState();markDivergence(s);step(s,180);assert(s.blocked);assert.equal(snapshot(s).loaded,0);assert(snapshot(s).picked>=2);assert(recheck(s));step(s,800);assert.equal(s.phase,'done');assert(snapshot(s).balanced);
});
test('coincident completions stay deterministic',()=>{const a=createState(),b=createState();step(a,170);for(let i=0;i<1700;i++)step(b,.1);assert.deepEqual(a.reserve,b.reserve);assert.deepEqual(a.pick,b.pick);assert.equal(snapshot(a).checked,snapshot(b).checked);assert.equal(snapshot(a).picked,snapshot(b).picked);});
