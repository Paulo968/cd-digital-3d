import test from 'node:test';
import assert from 'node:assert/strict';
import {sauloDayPose,sauloDayStatus,sauloDayCamera,dayCycle,sauloTiming,familyPose} from '../src/horizonte/saulo-art.js';
import {readFileSync} from 'node:fs';
test('day family cooks, walks around the sofa, plays and returns in a continuous cycle',()=>{
 const start=sauloDayPose(0),walk=sauloDayPose(13),play=sauloDayPose(20),back=sauloDayPose(29);
 assert.equal(start.phase,'cook');assert.equal(start.actors[0].action,'cook');assert.equal(walk.phase,'walk');assert.equal(play.phase,'play');assert.equal(back.phase,'return');
 assert.ok(start.actors[0].y<3.5);assert.ok(play.actors[0].y>7);
 assert.deepEqual(sauloDayPose(dayCycle),start);
 assert.ok(sauloDayCamera(20,true).zoom>sauloDayCamera(0,true).zoom);
 assert.equal(sauloDayStatus(20),'Brincadeira em família');
 for(let t=0;t<dayCycle;t+=.2){const {actors,ball}=sauloDayPose(t);assert.equal(actors.length,3);assert.ok(ball.z>=.1);assert.ok(ball.x>actors[1].x&&ball.x<actors[2].x);}
});
test('day loop uses elapsed time and leaves the night media clock untouched',()=>{
 const source=readFileSync(new URL('../src/horizonte/paulo-home.js',import.meta.url),'utf8');
 assert.match(source,/camila\|\|!n\?\(performance.now\(\)-started\)\/1000:media.state/);
 assert.match(source,/if\(lit\)drawSauloDay\(g,p,time\)/);
 assert.match(source,/if\(view==='ipe'&&night\(\)\)media.start\(\)/);
 assert.match(source,/replay.onclick=restart/);
 assert.equal(familyPose(0,sauloTiming.intro+.1).facing,'saulo');
});
