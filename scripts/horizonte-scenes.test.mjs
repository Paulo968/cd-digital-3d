import test from 'node:test';
import assert from 'node:assert/strict';
import {rememberSceneReturn,outsideSceneTap,regionalDetail} from '../src/horizonte/scene-navigation.js';
import {regionalTrees,treeCandidates} from '../src/horizonte/terrain.js';
test('visiting a scene remembers exact camera and retains it between scenes',()=>{const cam={u:12,v:34,scale:.075};const saved=rememberSceneReturn(null,'region','mystery-station',cam,{roofOpen:false});cam.u=99;assert.deepEqual(saved.cam,{u:12,v:34,scale:.075});assert.equal(rememberSceneReturn(saved,'mystery-station','river',cam),saved);assert.equal(rememberSceneReturn(saved,'river','cd',cam),null)});
test('outside margin exits only local scenes on both desktop and mobile',()=>{for(const [w,h] of [[390,844],[1360,900]]){assert.equal(outsideSceneTap('mystery-station',w*.07,h*.5,w,h),true);assert.equal(outsideSceneTap('river',w*.5,h*.92,w,h),true);assert.equal(outsideSceneTap('mystery-station',w*.5,h*.5,w,h),false);assert.equal(outsideSceneTap('region',w*.07,h*.5,w,h),false)}});
test('regional vegetation is deterministic and capped by coarse grid',()=>{const a=regionalTrees(2,2);assert.deepEqual(a,regionalTrees(2,2));assert.ok(a.length<=49);assert.equal(regionalDetail(.075),'regional');assert.equal(regionalDetail(2),'local');assert.ok(treeCandidates(2,2).length>=0)});
