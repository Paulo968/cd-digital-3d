import test from 'node:test';
import assert from 'node:assert/strict';
import {neighborhoodScenes,createNeighborhood,seedNeighborhood,advanceNeighborhood,neighborhoodObjects,neighborhoodSnapshot,visitorObject,routePose} from '../src/horizonte/neighborhood-life.js';
import {roadDistance,riverDistance,halfRiver,plot} from '../src/horizonte/geography.js';
import {city} from '../src/horizonte/city-art.js';
import {phrase,tempo} from '../src/horizonte/visitor-music.js';
test('V42 populates both cities with distributed valid street circuits and high daytime density',()=>{
 for(const town of ['Ceres','Rialma'])assert.ok(neighborhoodScenes.filter(s=>s.type==='street'&&s.town===town).length>=20);
 const s=seedNeighborhood(createNeighborhood(),18.15),p=neighborhoodSnapshot(s);assert.ok(p.total>=220);assert.ok(p.visible>=180);const all=neighborhoodObjects(s);assert.equal(new Set(all.map(a=>a.id)).size,all.length);
 for(const scene of neighborhoodScenes.filter(s=>s.type==='street'))for(const a of scene.actors){for(let d=0;d<a.route.len;d+=1.1){const q=routePose(a.route,d);assert.ok(roadDistance(q.x,q.y)>.5);assert.equal(city.at(q.x,q.y,.3),undefined);assert.ok(riverDistance(q.x,q.y,100)>halfRiver)}}
});
test('V42 streets sustain daytime movement without close encounters on the same circuit',()=>{
 const s=seedNeighborhood(createNeighborhood(),18.15);
 for(let i=0;i<400;i++){advanceNeighborhood(s,.1,{hour:18.15});const groups=new Map();for(const a of neighborhoodObjects(s).filter(a=>a.kind==='human'&&a.scene.includes('-rua-'))){if(!groups.has(a.scene))groups.set(a.scene,[]);groups.get(a.scene).push(a)}
 for(const a of groups.values())for(let j=0;j<a.length;j++)for(let k=j+1;k<a.length;k++)assert.ok(Math.hypot(a[j].x-a[k].x,a[j].y-a[k].y)>.75)}
});
test('Original white limousine follows actual streets, responds to traffic and does not appear at dawn/night',()=>{
 assert.equal(visitorObject(seedNeighborhood(createNeighborhood(),6)),null);assert.equal(visitorObject(seedNeighborhood(createNeighborhood(),22)),null);
 const s=seedNeighborhood(createNeighborhood(),12),a=visitorObject(s);assert.ok(a);assert.ok(neighborhoodObjects(s).some(o=>o.kind==='limousine'));const car=neighborhoodScenes.find(s=>s.type==='visitor').actors[0];for(let d=0;d<car.route.len;d+=.5){const p=routePose(car.route,d);assert.ok(roadDistance(p.x,p.y,20)<-1);for(const u of [-4.6,0,4.6])for(const v of [-1.1,0,1.1])assert.equal(city.at(p.x+u*Math.cos(p.a)-v*Math.sin(p.a),p.y+u*Math.sin(p.a)+v*Math.cos(p.a),.1),undefined)}
 advanceNeighborhood(s,1,{hour:12});const b=visitorObject(s);assert.ok(Math.hypot(a.x-b.x,a.y-b.y)>1);advanceNeighborhood(s,.2,{hour:12,traffic:[{x:b.x-plot.x+Math.cos(b.a)*5,y:b.y-plot.y+Math.sin(b.a)*5} ]});assert.equal(visitorObject(s).status,'Aguardando o trânsito');
 assert.ok(tempo>90&&phrase.length>12&&phrase.every(([t,n,d])=>t>=0&&t<16&&n>40&&d>0));
});

import {limousineParts} from '../src/horizonte/limousine-art.js';
test('V43 roof opening, waving passenger, weather protection and generic public label',()=>{
 const s=seedNeighborhood(createNeighborhood(),12);let a=neighborhoodObjects(s).find(o=>o.kind==='limousine');assert.ok(a.roofOpen);assert.equal(a.name,'Visitante misterioso');assert.equal(neighborhoodScenes.find(x=>x.type==='visitor').name,'Limusine misteriosa');
 const p=limousineParts(0,true,true),q=limousineParts(.4,true,true),closed=limousineParts(0,false,true);assert.ok(p.some(b=>b.z>2.4));assert.ok(closed.every(b=>b.z<1.7));assert.notDeepEqual(p,q);assert.ok(!p.some(b=>b.z>=1.52&&b.z<1.62&&b.x-b.l/2<-1.34&&b.x+b.l/2>-1.34&&b.y-b.w/2<0&&b.y+b.w/2>0));
 advanceNeighborhood(s,.1,{hour:12,rain:.5});a=neighborhoodObjects(s).find(o=>o.kind==='limousine');assert.ok(a&&!a.roofOpen);
});
