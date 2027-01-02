import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {visitorAudioReady,createVisitorShow,startVisitorShow,advanceVisitorShow,showDuration} from '../src/horizonte/visitor-show.js';
test('visitor waits for browser audio and then plays from zero without losing cues',()=>{
 const s=createVisitorShow();startVisitorShow(s);
 for(let i=0;i<40;i++)advanceVisitorShow(s,visitorAudioReady(s.age,false)?0.1:0);
 assert.equal(s.age,0);
 let cues=[];for(let i=0;i<320;i++)cues.push(...advanceVisitorShow(s,visitorAudioReady(s.age,true)?0.1:0));
 assert.equal(cues.filter(c=>c.id==='driver').length,1);
 assert.ok(visitorAudioReady(showDuration,false));assert.ok(visitorAudioReady(0,false,true));
});
test('scene attempts sound immediately and waits only if playback is blocked; close shot and no generic voxel head',()=>{
 const world=readFileSync(new URL('../src/horizonte/world.js',import.meta.url),'utf8');
 const art=readFileSync(new URL('../src/horizonte/visitor-show-art.js',import.meta.url),'utf8');
 assert.match(world,/startVisitorShow\(visitorShow\);try\{ambience.start\(\)\}/);
 assert.match(world,/advanceVisitorShow\(visitorShow,ready\?dt:0\)/);
 assert.match(world,/portrait=Math.min\(48/);
 assert.match(art,/Rounded sculpted fringe/);
 assert.match(art,/Saturated slim sunglasses/);
});
