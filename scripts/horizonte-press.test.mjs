import test from 'node:test';
import assert from 'node:assert/strict';
import {createPress,startPress,advancePress,visitor,visitorRise,pressDuration,speechAt,speechEnd,boardedAt,crowd} from '../src/horizonte/station-press.js';
import {alienVoice} from '../src/horizonte/alien-voice.js';
const near={...visitor,scale:4};
test('station arrival triggers one speech cue and does not loop',()=>{const s=createPress();let cues=0;for(let i=0;i<Math.ceil(pressDuration*10)+2;i++)cues+=advancePress(s,.1,near);assert.equal(cues,1);assert.equal(s.plays,1);assert.equal(s.age,pressDuration);assert.equal(visitorRise(s.age),0);advancePress(s,1,{x:0,y:0,scale:4});advancePress(s,.1,near);assert.equal(s.plays,2)});
test('replay restarts encounter, speaking character appears then hides',()=>{const s=createPress();startPress(s);assert.equal(visitorRise(0),0);assert.equal(visitorRise(4),1);assert.equal(visitorRise(speechAt),1);assert.equal(visitorRise(speechEnd+2),1);assert.equal(visitorRise(boardedAt),0);assert.equal(advancePress(s,speechAt+.1,near),true);assert.equal(advancePress(s,1,near),false);startPress(s);assert.equal(s.age,0)});
test('crowd has unique stations and embedded original MP3',()=>{assert.equal(new Set(crowd.map(a=>a.slice(0,2).join(','))).size,crowd.length);assert.ok(crowd.filter(a=>a[2]==='reporter').length>=2);assert.ok(Buffer.from(alienVoice,'base64').length>10000)});

