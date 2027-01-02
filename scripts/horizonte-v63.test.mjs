import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {recitalGeometry,recitalTriangles} from '../src/horizonte/recital-mesh.js';
import {recitalCamera,recitalViewport} from '../src/horizonte/recital-camera.js';
import {recitalTiming,recitalPhase} from '../src/horizonte/recital-score.js';
test('recital has real articulated geometry and the bow passes through the instrument contact point',()=>{
 for(let t=recitalTiming.intro;t<recitalTiming.musicEnd;t+=.37){
  const {parts,hand,tip,contact}=recitalGeometry(t,'playing');
  assert.ok(parts.length>100);
  for(const p of parts){assert.ok((p.verts||[p.c,p.size,p.axis||[]]).flat().every(Number.isFinite))}
  const a=contact.map((v,i)=>v-hand[i]),b=tip.map((v,i)=>v-hand[i]);
  const cross=[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  assert.ok(Math.hypot(...cross)<1e-8);
  assert.ok(Math.hypot(...a)<Math.hypot(...b));
 }
});
test('performer, violin and bow all have finite shaded triangles during performance and reverence',()=>{
 for(const t of [0,recitalTiming.intro+.4,recitalTiming.musicEnd-1,recitalTiming.musicEnd+1,recitalTiming.applauseEnd+1]){
  const f=recitalTriangles(t,recitalPhase(t),123);assert.ok(f.length>4000&&f.length<18000);assert.ok(f.every(x=>x.p.flat().every(Number.isFinite)&&x.rgb.every(Number.isFinite)));
 }
 assert.notDeepEqual(recitalGeometry(recitalTiming.musicEnd+.1,'applause').parts,recitalGeometry(recitalTiming.musicEnd+1,'applause').parts);
});
test('portrait viewport enlarges the musician and framing resets for the standing applause',()=>{
 assert.deepEqual(recitalViewport(390,800),{width:640,height:720});assert.deepEqual(recitalViewport(1000,700),{width:960,height:600});
 for(const [w,h] of [[640,720],[960,600]]){
  const start=recitalCamera(0,w,h),close=recitalCamera(recitalTiming.intro+4,w,h),end=recitalCamera(recitalTiming.musicEnd+.4,w,h);
  assert.ok(close.zoom>start.zoom*1.4);assert.equal(start.zoom,end.zoom);assert.equal(start.y,end.y);
 }
});
test('the updated theatre uses local CPU art and existing audio as its clock',()=>{
 const src=readFileSync(new URL('../src/horizonte/theatre-interior.js',import.meta.url),'utf8');
 assert.match(src,/paintRecitalMesh\(g,480,370,123,t,phase\)/);
 assert.match(src,/media\.audio\.currentTime/);
 assert.match(src,/standing=clapping/);
 assert.doesNotMatch(src,/WebGL|terrain3d|setTerrainMode/);
});
