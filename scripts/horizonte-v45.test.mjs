import test from 'node:test';
import assert from 'node:assert/strict';
import {advanceFishingVisit,fishingPose} from '../src/horizonte/fishing.js';
import {paganiniNotes,recitalTiming,recitalPhase} from '../src/horizonte/recital-score.js';
import {theatre,theatreContains} from '../src/horizonte/theatre.js';
import {city} from '../src/horizonte/city-art.js';
import {roadDistance,riverDistance,halfRiver} from '../src/horizonte/geography.js';
import {isSceneView,outsideSceneTap} from '../src/horizonte/scene-navigation.js';
import {homeRecitalDuration} from '../src/horizonte/night-life.js';
test('fishing starts only nearby and completes a single story, with revisit and weather pause',()=>{
 const s={boatTime:0,fishingTime:0};assert.deepEqual(advanceFishingVisit(s,100,{near:false}),[]);assert.equal(s.boatTime,0);
 advanceFishingVisit(s,1,{near:true,ready:false});assert.equal(s.fishingTime,0);
 const events=advanceFishingVisit(s,30,{near:true});assert.ok(events.some(e=>e.id==='splash'));assert.ok(events.some(e=>e.id==='climb'));assert.ok(s.boatTime>0);
 assert.deepEqual(advanceFishingVisit(s,50,{near:true}),[]);assert.ok(s.fishingTime<30);
 advanceFishingVisit(s,1,{near:false});assert.equal(s.fishingTime,0);advanceFishingVisit(s,1,{near:true});assert.equal(s.fishingTime,1);assert.equal(fishingPose(18).swim,1);
});
test('recital timing, score, house music and theatre site',()=>{
 assert.ok(paganiniNotes.length>30);assert.equal(recitalPhase(2),'playing');assert.equal(recitalPhase(recitalTiming.musicEnd+.1),'applause');assert.equal(recitalPhase(recitalTiming.applauseEnd+.1),'curtain');assert.equal(recitalPhase(recitalTiming.curtainEnd+.1),'done');assert.ok(homeRecitalDuration>35);assert.ok(isSceneView('theatre'));assert.equal(outsideSceneTap('theatre',0,0,100,100),false);
 for(let x=theatre.x-16;x<=theatre.x+16;x+=2)for(let y=theatre.y-12;y<=theatre.y+12;y+=2){assert.ok(theatreContains(x,y));assert.equal(city.at(x,y),undefined);assert.ok(roadDistance(x,y)>0);assert.ok(riverDistance(x,y,100)>halfRiver)}
});
