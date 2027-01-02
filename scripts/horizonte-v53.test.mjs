import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {visitorAudioRestart,createVisitorShow,startVisitorShow,advanceVisitorShow,showDuration} from '../src/horizonte/visitor-show.js';
// V55 supersedes the V53 audio gate: the visit starts immediately like other easter eggs.
test('visitor can start immediately and once audio becomes available can restart without missing cues',()=>{
 const s=createVisitorShow();startVisitorShow(s);
 for(let i=0;i<40;i++)advanceVisitorShow(s,.1);
 assert.ok(s.age>3.9);assert.equal(visitorAudioRestart(s.age,true,false),false);
 assert.ok(visitorAudioRestart(s.age,true,true));startVisitorShow(s);
 assert.equal(s.age,0);
 let cues=[];for(let i=0;i<360;i++)cues.push(...advanceVisitorShow(s,.1));
 assert.equal(cues.filter(c=>c.id==='driver').length,1);
 assert.equal(visitorAudioRestart(showDuration,true,true),false);
 assert.equal(visitorAudioRestart(0,true,true),false);
 assert.equal(visitorAudioRestart(10,false,true),false);
});
test('scene attempts audio immediately without its own permission buttons; close shot and illustrated character preserved',()=>{
 const world=readFileSync(new URL('../src/horizonte/world.js',import.meta.url),'utf8');
 const art=readFileSync(new URL('../src/horizonte/visitor-show-art.js',import.meta.url),'utf8');
 const html=readFileSync(new URL('../public/horizonte/index.html',import.meta.url),'utf8');
 assert.match(world,/startVisitorShow\(visitorShow\);try\{ambience.start\(\)\}/);
 assert.match(world,/advanceVisitorShow\(visitorShow,dt\)/);
 assert.match(world,/if\(ambience.audible\)ambience.showCue/);
 assert.doesNotMatch(html,/visitor-start|visitor-silent/);
 assert.doesNotMatch(world,/Som aguardando liberação do navegador/);
 assert.match(world,/visitorFrame\(p,w,h\)/);
 assert.match(art,/Rounded sculpted fringe/);
 assert.match(art,/Saturated slim sunglasses/);
});

