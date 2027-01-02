import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {visitorPersonModel,limousineModel} from '../src/horizonte/visitor-model.js';
import {visitorShowPose,visitorShowObjects,createVisitorShow,startVisitorShow,advanceVisitorShow,pickupAt,departureAt,driverBoardedAt,showDuration} from '../src/horizonte/visitor-show.js';
const world=readFileSync(new URL('../src/horizonte/world.js',import.meta.url),'utf8'),renderer=readFileSync(new URL('../src/horizonte/world-3d.js',import.meta.url),'utf8');
test('3D uses the same choreography and isolated render pool with no duplicate limousine',()=>{
 assert.match(world,/visitorShowObjects\(visitorShow\),\.\.\.commuteObjects/);
 assert.match(world,/\.\.\.neighborhoodObjects\(neighborhood\)\.filter\(o=>!visitorShow\.active\|\|visitorShow\.age>=showDuration\|\|o\.kind!=='limousine'\)/);
 assert.match(renderer,/visitorRenderer\.draw\(localActors\.filter/);
 assert.match(world,/if\(!mode3D&&!terrainPending\)setTerrainMode\(true\)/);
 assert.match(world,/restorePixel=visitorReturn&&!visitorReturn\.terrain3D/);
});
test('limousine has round wheels and opening doors without advancing before the driver boards',()=>{
 const carAt=t=>limousineModel({...visitorShowPose(t).car,time:t,id:'show-limousine'});
 const closed=carAt(2),open=carAt(17.5);
 assert.equal(closed.filter(p=>p.kind==='rod'&&p.color==='#242a2c').length,4);
 assert.ok(open.some(p=>p.yaw<-.5));
 assert.equal(visitorShowPose(driverBoardedAt).driver.visible,false);
 assert.equal(visitorShowPose(departureAt).car.moving,false);
 assert.ok(visitorShowPose(departureAt+.1).car.moving);
});
test('balloons are attached to one hand only after retrieval; individual wind and strings move',()=>{
 const model=(t,w)=>visitorPersonModel({...visitorShowPose(t).performer,kind:'visitor-performer',time:t},w);
 assert.equal(model(pickupAt-.1,1).filter(p=>p.finish==='balloon').length,0);
 const a=model(20,0),b=model(20.2,1),balloons=a.filter(p=>p.finish==='balloon'),strings=a.filter(p=>p.color==='#f0e8cb');
 assert.equal(balloons.length,13);assert.equal(strings.length,13);
 const ends=strings.map(p=>p.center.map((v,i)=>v-p.axis[i]/2)); assert.ok(ends.every(p=>p.every((v,i)=>Math.abs(v-ends[0][i])<1e-7)));
 assert.notDeepEqual(balloons.map(p=>p.center),b.filter(p=>p.finish==='balloon').map(p=>p.center));
});
test('all parts stay finite across the sequence, including seated driver, dance, retrieval and flight',()=>{
 const s=createVisitorShow();startVisitorShow(s);
 for(let i=0;i<showDuration*10;i++){for(const a of visitorShowObjects(s)){
  const parts=a.kind==='limousine'?limousineModel(a):visitorPersonModel(a,.5);
  assert.ok(parts.length>5&&parts.length<240);
  for(const p of parts)assert.ok([...p.center,...p.size,...(p.axis||[])].every(Number.isFinite)&&p.size.every(v=>v>0));
 }advanceVisitorShow(s,.1)}
});
