import test from 'node:test';
import assert from 'node:assert/strict';
import {createPress,startPress,advancePress,pressDialogue,pressPhase,visitorRise,visitor,reporter,reporterQuestion,visitorReply,questionAt,questionEnd,speechAt,speechEnd,pressDuration} from '../src/horizonte/station-press.js';
const near={...visitor,scale:8};
test('reporter requests a message, then silence, then visitor replies',()=>{
 const s=createPress();
 assert.equal(pressDialogue(s),null);
 startPress(s);
 assert.equal(advancePress(s,questionAt,near),false);
 assert.deepEqual(pressDialogue(s),{speaker:'Repórter',text:reporterQuestion,...reporter});
 assert.equal(visitorRise(s.age),1);
 assert.equal(advancePress(s,questionEnd-questionAt+.02,near),false);
 assert.equal(pressDialogue(s),null);
 assert.match(pressPhase(s),/instante/);
 assert.equal(advancePress(s,speechAt-s.age+.02,near),true);
 assert.deepEqual(pressDialogue(s),{speaker:'Visitante',text:visitorReply,...visitor});
 assert.equal(visitorRise(s.age),1);
 assert.equal(advancePress(s,speechEnd-s.age+.2,near),false);
 assert.equal(pressDialogue(s),null);
 advancePress(s,pressDuration-s.age,near);
 assert.equal(visitorRise(s.age),0);
});
test('leaving aborts dialogue; returning or replaying starts a new interview',()=>{
 const s=createPress();startPress(s);advancePress(s,questionAt+.1,near);
 advancePress(s,.1,{...near,x:near.x+100});
 assert.equal(s.inside,false);assert.equal(pressDialogue(s),null);
 advancePress(s,.1,near);assert.equal(s.plays,2);assert.equal(pressDialogue(s),null);
 startPress(s);assert.equal(s.age,0);assert.equal(s.plays,3);
});
