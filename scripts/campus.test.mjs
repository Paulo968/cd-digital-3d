import test from 'node:test';import assert from 'node:assert/strict';
import {CAMPUS as C,CAMPUS_DOCKS as docks,CAMPUS_RACKS as racks,CAMPUS_SECTORS as sectors} from '../src/campus-layout.js';
test('40,000 m² conceptual layout, original active docks and core preserved',()=>{
 assert.equal(C.width*C.depth,40000);assert.equal(C.maxX-C.minX,C.width);assert.equal(C.maxZ-C.minZ,C.depth);
 assert.equal(docks.length,34);assert.equal(new Set(docks).size,34);assert(docks.every(x=>Math.abs(x)>34&&Math.abs(x)<C.maxX-3));
 assert(racks.length>600);assert.equal(new Set(racks.map(r=>r.x+','+r.z)).size,racks.length);
 for(const {x,z} of racks){assert(Math.abs(x)<C.maxX-3);assert(z>C.minZ+2&&z<C.maxZ-2);assert(Math.abs(x)>34||z>24.5);assert([27,77,119].every(a=>Math.abs(z-a)>=4.8))}
 for(const [x,,z] of Object.values(sectors)){assert(x>=C.minX&&x<=C.maxX);assert(z>=-45&&z<=C.maxZ)}
});

test('actual campus build contains finite instanced geometry and toggleable envelope',async()=>{
 const T=await import('three'),{buildCampus}=await import('../src/campus.js');
 // Lightweight CanvasTexture-compatible stand-in; model geometry needs no browser/GPU.
 globalThis.document={createElement:()=>({width:0,height:0,getContext:()=>({fillRect(){},fillText(){}})})};
 try{
  const scene=new T.Scene(),campus=buildCampus(scene,{});
  assert.equal(campus.stats.area,40000);assert.equal(campus.stats.docks,42);assert(campus.stats.scenicPalletPositions>12000);
  assert(campus.stats.scenicPallets>0&&campus.stats.scenicPallets<campus.stats.scenicPalletPositions);
  let total=0;campus.root.traverse(m=>{if(m.isInstancedMesh){total+=m.count;assert(m.boundingSphere&&Number.isFinite(m.boundingSphere.radius));assert(m.instanceColor);}});
  assert.equal(total,campus.stats.instances);assert(campus.stats.meshBatches<250);
  assert(campus.inside.visible&&!campus.shell.visible);campus.setExterior(true);assert(!campus.inside.visible&&campus.shell.visible&&campus.outside.visible);
  campus.setExterior(false);assert(campus.inside.visible&&!campus.shell.visible);campus.setDetail(500);assert(!campus.detail.visible);campus.setDetail(30);assert(campus.detail.visible);
  console.log('Campus stats',JSON.stringify(campus.stats));
 }finally{delete globalThis.document}
});
