import test from 'node:test';import assert from 'node:assert/strict';
import * as T from 'three';
import {readFileSync} from 'node:fs';import {gunzipSync} from 'node:zlib';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {articulate,act,grip,handPosition} from '../src/actors.js';
import {walkTrack} from '../src/motion.js';
test('real GLB actors face positive heading even when imported Euler is flipped',async()=>{
 const b=gunzipSync(readFileSync(new URL('../public/assets/equipamentos.glb.gz',import.meta.url)));
 const g=await new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');
 const workers=g.scene.children.filter(p=>/Separad|Conferente|Líder/.test(p.name));assert.equal(workers.length,4);
 for(const person of workers){const r=articulate(person);
  for(const side of ['L','R']){const arm=r['arm'+side];assert(arm.children.some(o=>o.isGroup&&o.children.some(c=>c.isMesh))); }
  if(person.name.startsWith('Líder')){assert(r.clipboard);assert.equal(r.clipboard.parent,r.armL);assert(!r.body.children.some(o=>/Terminal • tela/.test(o.material?.name||'')));}
  for(const yaw of [0,Math.PI/2,Math.PI,-Math.PI/2]){
   act(r,[3,7],yaw,'carry',.2,0,{moving:true,distance:2});
   const dir=new T.Vector3(Math.sin(yaw),0,Math.cos(yaw)),forward=new T.Vector3(0,0,1).applyQuaternion(person.quaternion);
   assert(forward.dot(dir)>.999);assert(Math.abs(person.rotation.x)<1e-9);assert(Math.abs(person.rotation.z)<1e-9);
   const target=x=>person.localToWorld(new T.Vector3(x,1.12,.29));
   grip(r,target(-.22),target(.22));
   for(const [side,x] of [['L',-.22],['R',.22]]){const hand=handPosition(r,side);assert(hand.clone().sub(person.position).dot(dir)>.18);assert(hand.distanceTo(target(x))<.14)}
   assert(r.devices.every(x=>!x.visible));
  }
 }
});
test('walking route never translates backwards and stops to turn',()=>{
 const keys=[[0,[0,0,Math.PI]],[.5,[0,3,Math.PI/2]],[1,[4,3,-Math.PI/2]]];
 let before=walkTrack(keys,0);let turns=0;
 for(let i=1;i<=5000;i++){const q=walkTrack(keys,i/5000),dx=q.x-before.x,dz=q.z-before.z;
  if(q.moving&&before.moving&&Math.hypot(dx,dz)>1e-6){assert(dx*Math.sin(q.yaw)+dz*Math.cos(q.yaw)>0)}
  if(!q.moving)turns++;before=q;
 }
 assert(turns>100);assert(Math.abs(before.x-4)<1e-9);assert(Math.abs(before.z-3)<1e-9);
});
