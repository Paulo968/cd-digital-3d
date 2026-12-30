import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {gunzipSync} from 'node:zlib';import {createHash} from 'node:crypto';
const glb=gunzipSync(readFileSync(new URL('../public/assets/CD-Separacao.glb.gz',import.meta.url)));
assert.equal(createHash('sha256').update(glb).digest('hex'),'edb9795658c0b91b21619bd7619f48575ce8e5d008cfbcac6271a35d86ab6345');
assert.equal(glb.toString('ascii',0,4),'glTF');
const html=readFileSync(new URL('../public/index.html',import.meta.url),'utf8');
assert(html.includes('assets/cd.js'));assert(!html.includes('vila/distrito'));console.log('PASS: GLB original íntegro e aplicação isolada.');
