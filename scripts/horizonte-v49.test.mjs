import test from 'node:test';
import assert from 'node:assert/strict';
import {reporterVoice} from '../src/horizonte/reporter-voice.js';
import {alienVoice} from '../src/horizonte/alien-voice.js';
import {questionAt,questionEnd,speechAt,speechEnd,pressDialogue} from '../src/horizonte/station-press.js';
import {readFileSync} from 'node:fs';
test('recorded reporter and visitor assets are bundled with room for each clip',()=>{assert.ok(Buffer.from(reporterVoice,'base64').length>12000);assert.ok(Buffer.from(alienVoice,'base64').length>10000);assert.ok(questionEnd-questionAt>=2.568);assert.ok(speechEnd-speechAt>=3.408);assert.ok(speechAt-questionEnd>=.5);assert.equal(pressDialogue({age:questionAt}).speaker,'Repórter');assert.equal(pressDialogue({age:questionEnd}),null);assert.equal(pressDialogue({age:speechAt}).speaker,'Visitante');});
test('single subtitle panel, touch replay and no browser text-to-speech',()=>{const a=readFileSync(new URL('../src/horizonte/ambience.js',import.meta.url),'utf8');const css=readFileSync(new URL('../public/horizonte/world.css',import.meta.url),'utf8');const html=readFileSync(new URL('../public/horizonte/index.html',import.meta.url),'utf8');assert.match(a,/decode\(reporterVoice\)/);assert.doesNotMatch(a,/speechSynthesis/);assert.equal((html.match(/id="press-caption"/g)||[]).length,1);assert.match(css,/#press-controls button\{pointer-events:auto/);});
