import test from 'node:test';import assert from 'node:assert/strict';
import * as T from 'three';
import {readFileSync} from 'node:fs';import {gunzipSync} from 'node:zlib';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {buildCampus} from '../src/campus.js';
import {buildPutaway} from '../src/putaway-scene.js';
import {putawayAt,putawayBodies,putawayAllowed,PUTAWAY_END} from '../src/putaway.js';
import {PUTAWAY_MANIFEST as M,LIVE_HANDOFF,isLiveRackSlot} from '../src/putaway-layout.js';
import {collider,contacts,spatialIndex} from '../src/physics.js';
const canvas=()=>({createElement:()=>({width:0,height:0,getContext:()=>({fillRect(){},fillText(){}})})});
test('three unique pallets follow checked receiving, handoff and exact distinct aerial positions',()=>{
 assert.equal(putawayAt(0).stored,0);assert.equal(putawayAt(0).checked,0);
 for(const p of M){
  const get=r=>putawayAt(p.start+r).pallets.find(q=>q.id===p.id);
  assert.equal(get(15).state,'Liberado');assert.equal(get(17).owner,'rider');assert.deepEqual(get(42).position,LIVE_HANDOFF);assert.equal(get(43).owner,null);
  assert.equal(get(57).owner,'reach');assert(get(81).position[1]>p.levelY);
  assert.deepEqual(get(92).position,[p.slotX,p.levelY,p.slotZ]);assert.equal(get(92).owner,null);assert(get(92).stored);
  assert(isLiveRackSlot(p.rackX,p.bayZ,p.level,-.71,.82));
  for(const r of [16,42,54,92]){const a=get(r-.00001),b=get(r);assert(Math.hypot(...a.position.map((x,i)=>x-b.position[i]))<.0001);}
 }
 const s=putawayAt(PUTAWAY_END);assert.equal(s.checked,3);assert.equal(s.stored,3);assert(s.complete);assert.equal(new Set(s.pallets.map(p=>p.address)).size,3);
 assert.deepEqual(putawayAt(120),putawayAt(120));assert.equal(putawayAt(0).stored,0);
 assert(putawayAt(M[1].start+5).reach.carrying); // Independent operations overlap.
});
test('original machine envelopes and physical pallet attachments clear the actual campus at every 25 ms sample',()=>{
 globalThis.document=canvas();try{
 const c=buildCampus(new T.Scene(),{}),index=spatialIndex(c.solids);
 for(let i=0;i<=PUTAWAY_END*40;i++){const t=i/40,s=putawayAt(t);assert.deepEqual(contacts(putawayBodies(s),index,putawayAllowed),[],'collision at '+t);}
 const s=putawayAt(35),body=putawayBodies(s).find(b=>b.id==='live-rider'),hazard=collider('unrelated barrier',body.x,body.y,body.z,.5,1,.5);
 assert(contacts(putawayBodies(s),spatialIndex([hazard]),putawayAllowed).length);
 }finally{delete globalThis.document}
});
test('three real GLB personnel and original equipment meshes build; forks telescope and pallet rests at assigned height',async()=>{
 globalThis.document=canvas();try{
 const b=gunzipSync(readFileSync(new URL('../public/assets/equipamentos.glb.gz',import.meta.url)));
 const gltf=await new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');
 const source=gltf.scene.children.find(o=>o.name.startsWith('Separador')),scene=new T.Scene(),live=buildPutaway(scene,source);
 assert(live.rider.rig&&live.reach.rig&&live.inspector);assert(live.rider.rig.person.parent===live.rider.root);assert(live.reach.rig.person.parent===live.reach.root);
 const p=M[2],t=p.start+90,s=putawayAt(t);live.update(s,t);scene.updateMatrixWorld(true);
 assert(live.reach.forks.position.y>7);assert(live.reach.forks.position.z>1);assert(live.reach.stages[2].position.y>4);
 assert.deepEqual(live.pallets[2].position.toArray(),s.pallets[2].position);
 const a=new T.Box3().setFromObject(live.reach.root);assert(Number.isFinite(a.max.y)&&a.max.y<10.5);
 for(const o of [live.rider.root,live.reach.root,...live.pallets])o.traverse(m=>{if(m.isMesh)assert(m.matrixWorld.elements.every(Number.isFinite));});
 live.update(putawayAt(PUTAWAY_END),PUTAWAY_END);assert.equal(live.reach.forks.position.y,0);assert.equal(live.pallets[2].position.y,p.levelY);
 }finally{delete globalThis.document}
});
