import test from 'node:test';import assert from 'node:assert/strict';
import {createPixelState,advancePixel,pixelAt,CREW} from '../src/pixel-model.js';
import {project} from '../src/pixel-art.js';
import {putawayAt} from '../src/putaway.js';
test('pixel pilot renders the V12 pallet positions and original warehouse ledger at the shared clock',()=>{
 const s=createPixelState();assert.equal(pixelAt(s).actors.length,5);
 for(let k=0;k<450;k++){advancePixel(s,1);const f=pixelAt(s);assert.deepEqual(f.inbound,putawayAt(s.t));assert.equal(f.actors.length,5);assert.equal(new Set(f.actors.map(a=>a.id)).size,5);
  for(const a of f.actors)assert([a.x,a.z,a.yaw].every(Number.isFinite));
 }
 while(s.phase!=='done')advancePixel(s,1);
 const f=pixelAt(s);assert.equal(f.inbound.stored,3);assert.equal(f.n.loaded,f.n.total);assert.equal(f.n.checked,f.n.total);assert(f.n.networkBalanced);assert.equal(f.done,true);
 assert.equal(pixelAt(createPixelState()).inbound.stored,0);
});
test('pixel projection is orthographic, consistent and gives upward displacement to elevated loads',()=>{
 const a=project(-47.5,33.2,0),b=project(-47.5,33.2,4);assert.equal(a[0],b[0]);assert(b[1]<a[1]);assert.equal(CREW.length,5);
});
