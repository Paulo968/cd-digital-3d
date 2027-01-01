import test from 'node:test';
import assert from 'node:assert/strict';
import {fishingPose,fishingEvents,fishingDuration,fishingCues} from '../src/horizonte/fishing.js';
test('Fishing has distinct catch, fall, swim and climb poses with no reset teleport',()=>{
 const a=fishingPose(12),b=fishingPose(16.15),c=fishingPose(18),d=fishingPose(22),e=fishingPose(29.99);
 assert.ok(a.fish);assert.ok(b.splash>=0);assert.equal(c.swim,1);assert.ok(d.hip>c.hip);assert.equal(e.y,0);assert.equal(fishingPose(30).y,0);
 for(let i=0;i<3000;i++){const a=fishingPose(i/100),b=fishingPose((i+1)/100);assert.ok(Math.abs(a.y-b.y)<.1);assert.ok(Math.abs(a.hip-b.hip)<.22);assert.ok(Number.isFinite(a.roll))}
});
test('Each cue fires exactly once as its timeline crosses, including repeat boundaries',()=>{
 const events=[];for(let i=0;i<600;i++)events.push(...fishingEvents(i/10,(i+1)/10));
 assert.equal(events.length,2*fishingCues.length);assert.equal(events.filter(e=>e.id==='splash').length,2);assert.equal(fishingDuration,30);
 assert.deepEqual(fishingEvents(11,11),[]);
});
