import test from 'node:test';
import assert from 'node:assert/strict';
import {crossings,oldBridge,newBridge,bridgeAt,bridgeFaces,mapRise,traffic} from '../src/horizonte/bridge-model.js';
import {moment,duration,linger,story,advanceVisit} from '../src/horizonte/bridge-visit.js';
import {roads,riverDistance} from '../src/horizonte/geography.js';
import {createBridgePainter} from '../src/horizonte/bridge-art.js';
import {readFileSync} from 'node:fs';

test('V59 arches and beams stay on separate mapped river crossings',()=>{
 assert.equal(bridgeAt(95.5,-507.5).b,oldBridge);
 assert.equal(bridgeAt(87,-431).b,newBridge);
 for(const b of crossings){
  assert.ok(roads[b.id].bridge);
  assert.deepEqual(b.path,[...roads[b.id].points].reverse());
  assert.ok(Array.from({length:101},(_,i)=>riverDistance(...b.sample(b.length*i/100).slice(0,2))).some(d=>d<2));
  for(const d of b.at){
   const [x,y]=b.sample(d);
   assert.ok(b.nearest(x,y).distance<1e-6);
  }
  assert.equal(mapRise(b,0),0);
  assert.equal(mapRise(b,b.length),0);
  for(const model of [bridgeFaces(b),bridgeFaces(b,d=>mapRise(b,d),0)]){
   assert.ok(model.lamps.length>=4);
   for(const f of [...model.under,...model.road,...model.front]){
    assert.ok(f.p.length>=3&&f.p.flat().every(Number.isFinite));
   }
  }
  for(const t of [0,5.4,1200]){
   const list=traffic(b,t);
   for(const dir of [-1,1])for(const walker of [true,false])assert.ok(list.some(m=>m.dir===dir&&!!m.walker===walker));
   assert.ok(list.every(m=>m.d>=0&&m.d<=b.length&&Math.abs(m.side)<b.width/2));
  }
 }
});

test('V59 midnight needs a close camera and a continuous stay, never the ghost truck at 02:00',()=>{
 const state={seconds:0,shown:false};
 const tick=(dt,hour=0,x=95.5,y=-507.5,s=2)=>linger(state,dt,hour,x,y,s);
 assert.equal(tick(4,2),false);
 assert.equal(tick(4,0,95.5,-507.5,.2),false);
 assert.equal(tick(2),false);assert.equal(tick(1,0,0,0),false);
 assert.equal(tick(1),false);assert.equal(tick(1.6),true);
 assert.equal(tick(4),false);assert.equal(tick(1,12),false);
 assert.equal(tick(3,0,87,-431),true);
 assert.equal(moment(0).night,true);
 assert.equal(moment(4).past,true);
 assert.equal(moment(25).past,true);
 assert.equal(moment(27).past,false);
 assert.equal(moment(duration).night,false);
 assert.equal(moment(duration).line,story.length-1);
});

test('V59 portrait and landscape projection has finite vertices in both eras',()=>{
 let draws=0,copies=0;
 const check=(...v)=>{assert.ok(v.every(Number.isFinite));draws++};
 const g={fillRect:check,moveTo:check,lineTo:check,ellipse:check,arc:check,scale:check,translate:check,
  createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}}),
  beginPath(){},stroke(){},fill(){},save(){},restore(){},closePath(){},drawImage(){copies++}};
 const paint=createBridgePainter(()=>({getContext:()=>g}));
 for(const [w,h] of [[320,568],[844,390]]){
  for(const view of ['old','nova','past']){
   draws=0;
   for(const t of [1,6,12,17,25]){
    copies=0;
    paint(g,w,h,view,t,t===1);
    assert.ok(copies<=2,'Only the background and reflection may be copied per frame');
   }
   assert.ok(draws>1000);
  }
 }
 const html=readFileSync(new URL('../public/horizonte/index.html',import.meta.url),'utf8');
 for(const route of ['ponte-do-passado','pontes','pescaria','segredos'])assert.ok(html.includes("local==='"+route+"'"));
});

test('V59 clock keeps the visit at 30 seconds when drawing is throttled',()=>{
 let time=0;
 for(let i=1;i<=30;i++)time=advanceVisit(time,i*1000,(i+1)*1000,false);
 assert.equal(time,duration);
 assert.equal(advanceVisit(5,100,5500,true),5);
 assert.equal(advanceVisit(5,0,15000,false),5);
});
