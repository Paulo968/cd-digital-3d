import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {isRiverVisit,shouldIntroduceRiver} from '../src/horizonte/river-legend.js';
test('Only guided river visits introduce history once per session',()=>{
 for(const v of ['river','mystery-river']){assert.equal(isRiverVisit(v),true);assert.equal(shouldIntroduceRiver(v,false),true);assert.equal(shouldIntroduceRiver(v,true),false)}
 for(const v of ['region','ceres','rialma','cd','mystery-station','ipe'])assert.equal(shouldIntroduceRiver(v,false),false);
});
test('River history has three labeled oral traditions, sources, and two reentry buttons',()=>{
 const h=readFileSync(new URL('../public/horizonte/index.html',import.meta.url),'utf8'),d=h.match(/<dialog id="river-history"[\s\S]*?<\/dialog>/)[0];
 assert.equal((d.match(/<article>/g)||[]).length,3);for(const name of ['A promessa dos garimpeiros','A grande enchente','As canoas sem tripulação','tradição oral','comprovada','Prefeitura de Rialma','Mauro Cruz'])assert.ok(d.includes(name),name);
 assert.equal((h.match(/data-river-history/g)||[]).length,2);assert.ok(h.includes('id="legend-replay"'));assert.ok(h.includes('id="river-history-continue"'));
});
