import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {articulate,act} from '../src/actors.js';
test('articulation retains original geometry and drives alternating joints',()=>{
 const p=new T.Group(),head=new T.Group(),body=new T.Group();head.name='Cabeça';p.add(head,body);
 for(const x of [-.12,.12]){const g=new T.BoxGeometry(.12,.6,.12);g.translate(x,.43,0);const mat=new T.MeshStandardMaterial();mat.name='Uniforme • Calça';body.add(new T.Mesh(g,mat));}
 const r=articulate(p);assert(r.legL.children.length);assert(r.legR.children.length);
 let count=0;p.traverse(o=>{if(o.isMesh)count+=o.geometry.index.count;});assert.equal(count,72);
 act(r,[1,2],0,'walk',.15);assert.equal(p.position.x,1);assert.equal(p.position.z,2);assert.notEqual(r.legL.rotation.x,0);assert.equal(r.legL.rotation.x,-r.legR.rotation.x);
 act(r,[0,0],0,'scan',.5);assert.equal(r.legL.rotation.x,0);assert.notEqual(head.rotation.x,r.headBase.x);
});
