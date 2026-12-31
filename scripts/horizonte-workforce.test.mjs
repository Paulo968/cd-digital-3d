import test from 'node:test';
import assert from 'node:assert/strict';
import {workCells,workforceAt,emptyRacks,emptyFlows,emptyBenches} from '../src/horizonte/workforce.js';
import {obstacles,staging,inside,segmentBlocked,slots} from '../src/horizonte/cd-layout.js';
import {createOperation,advance,operationDuration,operationSnapshot} from '../src/horizonte/cd-operation.js';
import {distanceToSegment} from '../src/horizonte/geography.js';
import {createWeather,updateWeather,targets,treeSway} from '../src/horizonte/weather.js';
const radius=a=>({reach:1.11,trans:.99,cart:.78,human:.31})[a.kind];
test('16 named additional workers, deterministic work cells with separate physical loads',()=>{
 const a=workforceAt(42);assert.equal(a.workers,16);assert.equal(a.tasks.length,14);
 assert.deepEqual(a,workforceAt(42));assert.equal(new Set(a.objects.map(o=>o.id)).size,a.objects.length);
 assert.equal(emptyRacks.size,7);assert.equal(emptyFlows.size,2);assert.equal(emptyBenches.size,2);
 for(const c of workCells){const res=c.steps.filter(s=>s.action==='transfer');if(c.cargo)assert.ok(res.length>=4);for(const s of res)if(s.to.type==='fixed'&&s.to.p.z>2)assert.ok(slots.some(p=>Math.hypot(p.x-s.to.p.x,p.y-s.to.p.y)<.01&&p.z===s.to.p.z));}
});
test('Every staff path clears fixtures and staging, sampled actors avoid each other',()=>{
 for(const c of workCells)for(const s of c.steps)if(s.action==='move')for(const o of [...obstacles,...staging])assert.ok(!segmentBlocked([s.from.x,s.from.y],[s.to.x,s.to.y],o,radius(c.initial[s.id])),c.id+'/'+o.id);
 for(let t=0;t<500;t+=.25){const a=workforceAt(t).objects.filter(o=>o.layer==='actor');for(let i=0;i<a.length;i++){for(const b of a.slice(i+1))assert.ok(Math.hypot(a[i].x-b.x,a[i].y-b.y)>=radius(a[i])+radius(b),a[i].id+'/'+b.id);for(const o of [...obstacles,...staging])assert.ok(!inside(o,a[i].x,a[i].y,radius(a[i])),a[i].id+'/'+o.id)}}
});
test('Every new staff route stays clear of sampled pilot poses independently of timing',()=>{
 const paths=workCells.flatMap(c=>c.steps.filter(s=>s.action==='move').map(s=>({id:s.id,r:radius(c.initial[s.id]),a:[s.from.x,s.from.y],b:[s.to.x,s.to.y]})));
 const op=createOperation();for(let t=0;t<operationDuration;t+=.1){advance(op,.1);for(const p of paths)for(const a of Object.values(op.actors))if(!a.hidden&&a.kind!=='truck'&&a.id!=='driver')assert.ok(distanceToSegment(a.x,a.y,p.a,p.b)>=radius(a)+p.r+.05,p.id+'/'+a.id)}
 assert.equal(operationSnapshot(op).stock.market,12);
});
test('Weather ramps gradually, limits flashes and settles after clearance',()=>{
 const s=createWeather();let max=0,strikes=0;for(let t=0;t<180;t+=.1){const rain=s.rain,bolt=s.bolt;updateWeather(s,.1);assert.ok(Math.abs(s.rain-rain)<.04);assert.ok(s.rain>=0&&s.rain<=1);max=Math.max(max,s.rain);if(s.bolt!==bolt)strikes++}
 assert.ok(max>.8);assert.ok(strikes>=1&&strikes<=6);assert.ok(s.rain<.1);
 s.mode='storm';for(let i=0;i<200;i++)updateWeather(s,.1);assert.ok(s.rain>.9);s.mode='clear';for(let i=0;i<200;i++)updateWeather(s,.1);assert.ok(s.rain<.01);
 assert.ok(Math.abs(treeSway({x:1,y:1},1,.85))<.15);assert.equal(targets(0,'clear').rain,0);
});
