import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createStartupGate,startupStages} from '../src/horizonte/startup.js';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('loader waits for textures, menu, requested URL scene and its first real drawing',()=>{
 const updates=[],reveals=[];
 const gate=createStartupGate({progress:s=>updates.push(s),ready:s=>reveals.push(s)});
 assert.equal(gate.mark('frame'),false);
 for(const stage of ['menu','architecture','alternate','warehouse'])gate.mark(stage);
 assert.equal(gate.mark('frame'),false,'a frame before applying the requested URL cannot expose the map');
 assert.equal(reveals.length,0);
 gate.mark('route');assert.equal(gate.pending,true);
 assert.equal(gate.mark('frame'),true);assert.equal(gate.pending,false);
 assert.equal(reveals.length,1);assert.deepEqual(reveals[0].completed,startupStages);
 gate.mark('frame');assert.equal(reveals.length,1);assert.equal(updates.length,6);
});
test('asset failure shows a terminal, recoverable failure; no stale frame reveals city',()=>{
 let reason='',shown=false;
 const gate=createStartupGate({error:m=>reason=m,ready:()=>shown=true});
 gate.mark('menu');gate.fail('Falha de textura');
 for(const stage of startupStages)gate.mark(stage);
 assert.equal(gate.failed,true);assert.equal(reason,'Falha de textura');assert.equal(shown,false);
});
test('critical gate precedes all external CSS and the legacy camera tab no longer exists',()=>{
 const html=read('public/horizonte/index.html'),dock=read('src/horizonte/menu-dock.js'),world=read('src/horizonte/world.js');
 assert.match(html,/<html lang="pt-BR" class="horizon-booting">/);
 assert.ok(html.indexOf('id="startup-css"')<html.indexOf('href="world.css"'));
 assert.match(html,/horizon-booting #world \*\{visibility:hidden!important\}/);
 assert.match(html,/<main id="world" inert aria-busy="true"/);
 assert.match(html,/document.documentElement.classList.remove\('horizon-booting'\)/);
 assert.match(html,/id="boot-retry"/);assert.equal((html.match(/class="boot-face /g)||[]).length,3);
 assert.equal((html.match(/--i:\d+;--dx:/g)||[]).length,27);
 assert.doesNotMatch(dock,/\['camera',/);assert.doesNotMatch(html,/class="bottom"/);
 assert.match(html,/class="map-controls"/);
 assert.match(world,/startup.mark\('frame'\)/);assert.match(world,/startup.mark\('route'\)/);
});
