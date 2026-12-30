import test from 'node:test';
import assert from 'node:assert/strict';
import {inboundAt,MANIFEST} from '../src/inbound.js';
import {createState,step,snapshot} from '../src/parallel.js';
test('receiving follows a distinct manifest, never allocates outbound stock',()=>{
 const s=createState(),start=snapshot(s).stock;
 assert.equal(inboundAt(0).phase,'waiting');assert.equal(inboundAt(4).phase,'inspect');
 assert.equal(inboundAt(13).phase,'transfer');assert.equal(inboundAt(26).phase,'store');assert.equal(inboundAt(32).phase,'putaway');assert.equal(inboundAt(49).phase,'return');
 assert.equal(inboundAt(61).completed,1);assert.equal(inboundAt(175).completed,MANIFEST.length);
 assert.equal(snapshot(s).stock,start);step(s,115);assert(snapshot(s).balanced);
});
