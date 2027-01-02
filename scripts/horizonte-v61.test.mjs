import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {visitorFrame} from '../src/horizonte/visitor-camera.js';
import {visitorPersonModel,limousineModel} from '../src/horizonte/visitor-model.js';
import {visitorTriangles} from '../src/horizonte/visitor-pixel.js';
import {visitorShowPose,showDuration} from '../src/horizonte/visitor-show.js';
test('the city stays pixel-only even on devices with WebGL and old 3d links',()=>{
 const html=readFileSync(new URL('../public/horizonte/index.html',import.meta.url),'utf8');
 const world=readFileSync(new URL('../src/horizonte/world.js',import.meta.url),'utf8');
 const art=readFileSync(new URL('../src/horizonte/cd-live-art.js',import.meta.url),'utf8');
 assert.doesNotMatch(html,/id="terrain-toggle"|id="terrain3d"/);
 assert.doesNotMatch(world,/setTerrainMode|terrain3d\.js/);
 assert.match(art,/paintVisitorPixel\(g,screen,scale,o,vw,vh,wind\)/);
});
test('mobile cinematic camera actually enlarges the dancer and follows the flying performer',()=>{
 const w=420,h=650,p=visitorShowPose(11),dance=visitorFrame(p,w,h),arrival=visitorFrame(visitorShowPose(1),w,h);
 assert.ok(dance.scale>=100&&dance.scale>arrival.scale*3);
 assert.equal(dance.x,p.performer.x);assert.equal(dance.y,p.performer.y);
 const flying=visitorShowPose(23),f=visitorFrame(flying,w,h);
 assert.ok(f.z>flying.performer.z+1);
 for(let t=0;t<=showDuration;t+=.1)assert.ok(Object.values(visitorFrame(visitorShowPose(t),w,h)).every(Number.isFinite));
});
test('sculpted visitor renders finite shaded triangles, including the balloons',()=>{
 for(const t of [9,11,15,18.5,21,23]){
  const p=visitorShowPose(t),o={...p.performer,kind:'visitor-performer',time:t};
  const faces=visitorTriangles(o,100,.5);
  assert.ok(faces.length>1000);
  assert.ok(faces.every(f=>f.p.flat().every(Number.isFinite)&&f.rgb.every(Number.isFinite)));
 }
});

test('spectators have a solid pelvis and the roof passenger uses round sculpted geometry',()=>{
 const p=visitorPersonModel({kind:'visitor-spectator',time:11});assert.ok(p.some(x=>x.kind==='oval'&&x.center[2]===.85&&x.size[2]>=.29));
 const car=limousineModel({kind:'limousine',roofOpen:true,time:1});assert.ok(car.some(x=>x.kind==='oval'&&x.center[2]>2.4));
});
