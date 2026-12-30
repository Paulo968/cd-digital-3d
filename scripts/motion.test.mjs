import test from 'node:test';import assert from 'node:assert/strict';
import {loading,collision,sweep,FORK,STAGE,slotWorld} from '../src/motion.js';
const near=(a,b)=>assert(Math.abs(a-b)<1e-7);
test('pallet stays supported through all loading phases and is delivered once',()=>{
 for(let i=0;i<=1000;i++){const p=i/1000,q=loading(p);assert(q.pal[1]>=0);assert(!collision(q));if(q.attached){near(q.pal[2],q.z-FORK.offset);near(q.pal[1],q.carriage-FORK.rest)}else if(!q.delivered){near(q.pal[2],STAGE.z);near(q.pal[1],0)}else{near(q.pal[2],FORK.drop-FORK.offset);near(q.pal[1],FORK.deck)}}
 for(const p of [.24,.36,.68,.78]){const a=loading(p-1e-7),b=loading(p+1e-7);assert(Math.hypot(...a.pal.map((v,i)=>v-b.pal[i]))<.001)}
 assert.equal(new Set(Array.from({length:6},(_,i)=>slotWorld(i).join(','))).size,6);
});
test('collision sweep cannot tunnel through a worker in the aisle',()=>{const a=loading(0),b=loading(.68),person={name:'colaborador',x:11,z:-5,hx:.28,hz:.28};const r=sweep(a,b,[person]);assert.equal(r.hit,'colaborador');assert(!collision(r.safe,[person]));assert(!sweep(a,b).hit);});
