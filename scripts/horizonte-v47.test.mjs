import test from 'node:test';
import assert from 'node:assert/strict';
import {districtStyle,streetDetails,lampProfile,lampLight,drawStreetLamp} from '../src/horizonte/street-art.js';
import {towns,roadDistance,riverDistance,halfRiver,project} from '../src/horizonte/geography.js';
import {lampsIn} from '../src/horizonte/city-detail.js';
import {crosswalks,crosswalkGeometry} from '../src/horizonte/city-art.js';
test('Each city has distinct, deterministic street detailing with a bounded budget',()=>{
 for(const [n,[x,y]] of Object.entries(towns)){
  const r={x0:x-220,y0:y-220,x1:x+220,y1:y+220},marks=streetDetails(r,2);
  assert.equal(districtStyle(x,y),n.toLowerCase());assert.ok(marks.length>100&&marks.length<=2500);assert.deepEqual(marks,streetDetails(r,2));assert.ok(streetDetails(r,2,'economy').length<=600);assert.equal(streetDetails(r,.25).length,0);
  assert.ok(marks.some(m=>m.kind==='grain'));assert.ok(marks.some(m=>m.kind==='patch'));assert.ok(marks.some(m=>m.kind==='edge'));
  const lamps=lampsIn(r);assert.ok(lamps.length>50);assert.ok(lamps.every(l=>roadDistance(l.x,l.y,25)>.5&&riverDistance(l.x,l.y,50)>=halfRiver+7));
  for(const l of lamps){const p=lampProfile(l),q=lampLight(l);assert.equal(p.classic,n==='Ceres');assert.equal(q.x,p.headX);assert.equal(q.y,p.headY);assert.equal(q.z,p.h);assert.ok(p.h>4)}
 }
});
test('crosswalk stripes remain within the road width and lights draw at both times',()=>{
 assert.ok(crosswalks.length>10);
 for(const c of crosswalks.slice(0,100)){const q=crosswalkGeometry(c);assert.ok(q.stripes.length>=5);for(const stripe of q.stripes)for(const [x,y] of stripe){const normal=-(x-c.x)*c.dy+(y-c.y)*c.dx;assert.ok(Math.abs(normal)<c.w/2)}}
 let painted=0;const ctx={beginPath(){},moveTo(){},lineTo(){},closePath(){},fill(){painted++},stroke(){painted++}};
 for(const [x,y] of Object.values(towns))for(const day of [1,0])drawStreetLamp(ctx,project,5,{x,y,a:1.3},day);assert.ok(painted>50)
});
