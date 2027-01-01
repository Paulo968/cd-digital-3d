import test from 'node:test';
import assert from 'node:assert/strict';
import {riverDistance,roadDistance} from '../src/horizonte/geography.js';
import {legendPoint,createLegend,advanceLegend,playLegend,spiritPoses,legendDuration} from '../src/horizonte/river-legend.js';
test('Legend lies on a mapped river crossing',()=>{assert.ok(riverDistance(legendPoint.x,legendPoint.y)<1);assert.ok(roadDistance(legendPoint.x,legendPoint.y)<0)});
test('Trigger enters once, ignores regional zoom, and permits replay',()=>{const s=createLegend(),loc={...legendPoint,scale:2};assert.equal(advanceLegend(s,.1,{...loc,scale:.1}),false);assert.equal(advanceLegend(s,.1,loc),true);assert.equal(advanceLegend(s,.1,loc),false);advanceLegend(s,20,loc);assert.equal(s.age,legendDuration);assert.equal(advanceLegend(s,.1,loc),false);advanceLegend(s,.1,{x:loc.x+120,y:loc.y,scale:2});assert.equal(advanceLegend(s,.1,loc),true);playLegend(s);assert.equal(s.age,0)});
test('Spirits rise from within river, fade and disappear',()=>{const a=spiritPoses(3),b=spiritPoses(5);assert.ok(a.length>2);assert.ok(b[0].z>a[0].z);assert.ok(a.every(p=>p.alpha>0&&p.alpha<=1&&riverDistance(p.x,p.y)<25));assert.deepEqual(spiritPoses(legendDuration),[])});
