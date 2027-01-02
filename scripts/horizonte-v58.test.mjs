import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {mountDiscoveries} from '../src/horizonte/discoveries.js';
import {fishingPose,fishingDuration} from '../src/horizonte/fishing.js';
import {fishingFrame} from '../src/horizonte/fishing-model.js';
import {makeFishingBuffer,bakeFishing} from '../src/horizonte/fishing-render.js';

test('V58 dog takes the hat, gets a close-up, and gives it back',()=>{
 const buffer=makeFishingBuffer();
 for(let t=0;t<fishingDuration;t+=.25){
  const pose=fishingPose(t);
  const {count,positions}=bakeFishing(buffer,pose,.83);
  assert.ok(count>9000&&count%3===0&&count*3<=positions.length);
  assert.ok(positions.subarray(0,count*3).every(Number.isFinite));
 }
 assert.deepEqual([0,15,17,26,27,29].map(t=>fishingPose(t).hat.owner),['fisher','air','dog','dog','air','fisher']);
 for(const [w,h] of [[240,480],[460,240],[360,780]]){
  const close=fishingFrame(18.5,w,h);
  assert.ok(close.scale>fishingFrame(0,w,h).scale&&close.offset>0);
 }
});

test('V58 diary includes the V59 bridge, ignores unknown ids and remembers replays',t=>{
 const html=readFileSync(new URL('../public/horizonte/index.html',import.meta.url),'utf8');
 const ids=[...html.matchAll(/<button data-egg="([^"]+)"/g)].map(m=>m[1]);
 assert.deepEqual(ids,['bridge-past','river','ceres-visitor','mystery-station','mystery-river','bridge-night']);
 const buttons=ids.map(egg=>{
  const label={};
  return {dataset:{egg},classList:{toggle(){}},querySelector:()=>label};
 });
 const counter={},root={querySelectorAll:()=>buttons,querySelector:()=>counter};
 const old=Object.getOwnPropertyDescriptor(globalThis,'localStorage');
 t.after(()=>{if(old)Object.defineProperty(globalThis,'localStorage',old);else delete globalThis.localStorage});
 let state='["obsolete"]';
 Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:()=>state,setItem:(_,v)=>{state=v}}});
 const visit=mountDiscoveries(root);
 assert.equal(counter.textContent,'0 de 6 visitas');
 visit('river');visit('river');visit('unknown');
 assert.equal(counter.textContent,'1 de 6 visitas');
 assert.match(buttons[ids.indexOf('river')].querySelector().textContent,/Rever/);
 const resume=mountDiscoveries(root);
 assert.equal(counter.textContent,'1 de 6 visitas');
 ids.forEach(resume);
 assert.equal(counter.textContent,'6 de 6 visitas');
 state='broken';
 globalThis.localStorage.setItem=()=>{throw Error('blocked')};
 mountDiscoveries(root)('river');
 assert.match(counter.textContent,/^1 de 6/);
});
