import test from 'node:test';import assert from 'node:assert/strict';
import {collider,intersects,spatialIndex,contacts,sweptContact,settleOn,fall} from '../src/physics.js';
import {boxSlot,STAGE,slotWorld} from '../src/motion.js';
const c=(id,x,y,z,hx=.3,hy=.3,hz=.3,yaw=0,owner=id,kind='solid')=>collider(id,x,y,z,hx,hy,hz,yaw,owner,kind);
test('3D oriented bounds distinguish contact from penetration and height',()=>{
 const a=c('caixa',0,.5,0,.3,.25,.2,Math.PI/4),b=c('piso',0,.1,0,1,.15,1);
 assert.equal(intersects(a,b),false);assert(intersects({...a,y:.46},b));
 assert(intersects(a,c('pessoa',.41,.5,0)));assert(!intersects(a,c('pessoa',1,.5,0)));
 const rail=c('barra',0,1,0,.8,.1,.08,Math.PI/4);
 assert(!intersects(rail,c('fora',.6,1,.6,.08,.08,.08)));
});
test('static and dynamic obstacles, including unrelated boxes, are detected',()=>{
 const wall=c('parede',1,.9,0,.08,.9,1),grid=spatialIndex([wall]);
 const person=c('pessoa',1,.85,0,.24,.85,.2),parcel=c('volume',.95,.8,0,.27,.22,.2);
 const hits=contacts([person,parcel],grid);
 assert(hits.some(p=>p.includes('parede')));assert(hits.some(p=>p.includes('pessoa')&&p.includes('volume')));
 // Same attachment intentionally ignored, unrelated body still collides.
 assert.equal(contacts([person,{...parcel,owner:person.owner}],spatialIndex([])).length,0);
});
test('sweep catches a narrow column even at high speed',()=>{
 const from=c('caixa',-3,.5,0),to={...from,x:3},post=c('coluna',0,.6,0,.045,.6,.05);
 const r=sweptContact(from,to,[post]);assert.equal(r.hit.id,'coluna');assert(!intersects(r.safe,post));
});
test('gravity settles on actual support and never falls through it',()=>{
 assert(settleOn(.2,0,.02)>.2);assert.equal(settleOn(.2,.2,.02),.2);
 assert.deepEqual(fall({y:.21,v:-3},.1,.2),{y:.2,v:0,grounded:true});
});
test('six real pallet slots do not interpenetrate',()=>{
 const boxes=Array.from({length:6},(_,i)=>{const [x,y,z]=slotWorld(i);return c('v'+i,x,y+.216,z,.27,.216,.2025,STAGE.yaw)});
 assert.equal(contacts(boxes,spatialIndex([])).length,0);
});
