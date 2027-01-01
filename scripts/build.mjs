import {cpSync,mkdirSync,rmSync,readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const dist=new URL('../dist/',import.meta.url);
rmSync(dist,{force:true,recursive:true});mkdirSync(dist,{recursive:true});
cpSync(new URL('../public/',import.meta.url),dist,{recursive:true});
// Each release gets content-addressed assets. An updated HTML page cannot
// accidentally load frontend code or styles cached from an earlier release.
const page=new URL('horizonte/index.html',dist);
let html=readFileSync(page,'utf8');
for(const [name,attr] of [['world.js','src'],['world.css','href']]){
 const data=readFileSync(new URL('horizonte/'+name,dist));
 const hash=createHash('sha256').update(data).digest('hex').slice(0,12);
 const fingerprint=name.replace(/\.[^.]+$/,ext=>'.'+hash+ext);
 writeFileSync(new URL('horizonte/'+fingerprint,dist),data);
 const original=attr+'="'+name+'"';
 if(!html.includes(original))throw new Error('Asset reference missing from Horizonte: '+name);
 html=html.replace(original,attr+'="'+fingerprint+'"');
}
writeFileSync(page,html);
console.log('CD 3D publicado em dist, com cache versionado do Horizonte.');
