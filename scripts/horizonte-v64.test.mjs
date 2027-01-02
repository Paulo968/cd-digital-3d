import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createPress,startPress,advancePress,pressDialogue,pressEffects,pressFrame,saucerPose,bushParts,visitorRise,visitor,crowd,questionAt,questionEnd,speechAt,speechEnd,pressDuration,arrivalAt,beamAt,liftAt,boardedAt,departureAt,shipGoneAt} from '../src/horizonte/station-press.js';
import {alienModel,reporterModel,shipModel} from '../src/horizonte/station-show-model.js';
import {pixelMeshTriangles} from '../src/horizonte/visitor-pixel.js';
import {createMysteries,stationIncident} from '../src/horizonte/logistics-mysteries.js';
test('ship arrives only after dialogue; beam opens, visitor is lifted and boards before departure',()=>{
 assert.ok(speechEnd<arrivalAt&&arrivalAt<beamAt&&beamAt<liftAt&&liftAt<boardedAt&&boardedAt<departureAt&&departureAt<shipGoneAt&&shipGoneAt<pressDuration);
 assert.equal(saucerPose(speechEnd).visible,false);
 assert.equal(saucerPose(beamAt-.1).beam,0);
 assert.equal(saucerPose(liftAt).lift,0);
 assert.ok(saucerPose(liftAt+1).alienZ>0);
 assert.equal(visitorRise(boardedAt),0);
 assert.equal(saucerPose(boardedAt).lift,1);
 assert.equal(saucerPose(departureAt).x,visitor.x);
 assert.ok(saucerPose(departureAt+1).x>visitor.x);
 assert.equal(saucerPose(shipGoneAt).visible,false);
});
test('camera frames both speakers and saucer without a forced global 3D mode',()=>{
 const w=280,h=450,wide=pressFrame(.5,w,h),q=pressFrame(4,w,h),r=pressFrame(8,w,h),u=pressFrame(14,w,h);
 assert.ok(q.scale>wide.scale*3&&r.scale>wide.scale*3);
 assert.equal(r.x,visitor.x);assert.equal(r.y,visitor.y);
 assert.ok(u.scale<r.scale&&u.z>r.z);
 for(let t=0;t<=pressDuration;t+=.1)assert.ok(Object.values(pressFrame(t,w,h)).every(Number.isFinite));
});
test('local models contain finite triangles and lens/eyes/antennae geometry',()=>{
 for(const p of [alienModel(8,0,true),alienModel(14,.5,false),reporterModel(crowd[0],0,4,questionAt,questionEnd,speechAt,speechEnd),reporterModel(crowd[2],2,13,questionAt,questionEnd,speechAt,speechEnd,.8),shipModel(14)]){
  assert.ok(p.length>25);const f=pixelMeshTriangles(p,55,-Math.PI/4);
  assert.ok(f.length>700&&f.every(x=>x.p.flat().every(Number.isFinite)&&x.rgb.every(Number.isFinite)));
 }
});
test('FX trigger once, original speech order and one WMS incident per play are preserved',()=>{
 const s=createPress(),ledger=createMysteries();startPress(s);let effects=[],voices=0;
 for(let i=0;i<250;i++){const before=s.age;voices+=advancePress(s,.1,{x:visitor.x+100,y:visitor.y,scale:4,locked:true});effects.push(...pressEffects(before,s.age));stationIncident(ledger,s.plays)}
 assert.equal(voices,1);assert.deepEqual(effects.map(x=>x.id),['arrival','beam','departure']);
 assert.equal(ledger.stationVisits,1);assert.equal(ledger.stationPending,true);
 assert.equal(pressDialogue({age:questionAt}).speaker,'Repórter');assert.equal(pressDialogue({age:speechAt}).speaker,'Visitante');
 assert.equal(pressDialogue({age:beamAt}),null);
});
test('world uses explicit return, camera, one-shot sound, and local mesh renderer',()=>{
 const src=readFileSync(new URL('../src/horizonte/world.js',import.meta.url),'utf8'),html=readFileSync(new URL('../public/horizonte/index.html',import.meta.url),'utf8'),audio=readFileSync(new URL('../src/horizonte/ambience.js',import.meta.url),'utf8');
 assert.match(src,/aimPress\(/);assert.match(src,/syncStationMediaAge\(pressScene,pressMedia,pressDuration\)/);assert.match(src,/pressMedia\.start\(\)/);assert.match(html,/id="press-back"/);
 assert.match(audio,/function pressFx/);assert.match(audio,/ufoBus=null/);assert.doesNotMatch(html,/id="terrain-toggle"/);
});

test('organic foreground leaves stay below the visitor face and do not obscure dialogue',()=>{const leaves=bushParts(3,8,true);assert.ok(leaves.every(p=>p.kind==='oval'&&p.center[2]+p.size[2]/2<.8));assert.ok(saucerPose(speechAt).alienZ>.25);assert.ok(boardedAt-liftAt>4)});

