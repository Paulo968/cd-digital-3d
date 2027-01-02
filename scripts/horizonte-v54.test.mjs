import test from 'node:test';
import assert from 'node:assert/strict';
import {visitorShowPose,createVisitorShow,startVisitorShow,advanceVisitorShow,visitorShowObjects,showDuration,showCues,pickupAt,departureAt,driverBoardedAt} from '../src/horizonte/visitor-show.js';
import {createNeighborhood,advanceNeighborhood,resumeVisitorRoute,visitorObject,neighborhoodObjects} from '../src/horizonte/neighborhood-life.js';

test('balloons are only retrieved after the visitor enters the rear door',()=>{
 for (let t=15.4;t<pickupAt;t+=.01) assert.equal(visitorShowPose(t).performer.balo,0);
 const hidden=visitorShowPose(17.25);assert.equal(hidden.performer.visible,false);assert.ok(hidden.car.open>.99);
 const emerging=visitorShowPose(17.7);assert.ok(emerging.performer.visible&&emerging.performer.balo>0&&emerging.performer.balo<1);
 assert.ok(visitorShowPose(18).performer.balo>.99);assert.ok(visitorShowPose(18).car.open>.99);
 assert.equal(showCues.find(c=>c[1]==='balloons')[0],pickupAt);
 assert.equal(visitorShowPose(19.5).car.open,0);
});
test('driver returns via open front door, fully boards, closes it, then the car moves',()=>{
 const parked=visitorShowPose(28.5).car;
 assert.ok(visitorShowPose(29.8).car.frontDoor>.99);
 assert.ok(visitorShowPose(30.3).driver.visible);
 assert.equal(visitorShowPose(driverBoardedAt).driver.visible,false);
 for(let t=28.5;t<=departureAt;t+=.025){const p=visitorShowPose(t);assert.equal(p.car.moving,false);assert.equal(p.car.distance,parked.distance)}
 const depart=visitorShowPose(departureAt+.1);assert.equal(depart.driver.visible,false);assert.equal(depart.car.frontDoor,0);assert.equal(depart.car.moving,true);
 assert.ok(visitorShowPose(showDuration).car.distance>parked.distance+10);
});
test('handoff continues the original mapped route without duplicate car or returning passenger',()=>{
 const s=createVisitorShow(),life=createNeighborhood();startVisitorShow(s);advanceVisitorShow(s,showDuration);
 const p=visitorShowPose(s.age);assert.equal(visitorShowObjects(s).length,0);
 assert.ok(resumeVisitorRoute(life,p.car.distance));
 const at=visitorObject(life);assert.ok(Math.hypot(at.x-p.car.x,at.y-p.car.y)<1e-7);
 advanceNeighborhood(life,1,{hour:12});const next=visitorObject(life);
 assert.ok(Math.hypot(next.x-at.x,next.y-at.y)>4);assert.equal(next.passengerGone,true);
 const cars=neighborhoodObjects(life).filter(o=>o.kind==='limousine');assert.equal(cars.length,1);assert.equal(cars[0].roofOpen,false);assert.equal(cars[0].hidePassenger,true);
 for(let i=0;i<60;i++)advanceNeighborhood(life,1,{hour:12});
 assert.ok(visitorObject(life));assert.equal(visitorObject(life).passengerGone,true);
});
