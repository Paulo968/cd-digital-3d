import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,mkdtempSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {spawnSync} from 'node:child_process';
import {churchModel} from '../src/horizonte/church-model.js';
import {roadDistance} from '../src/horizonte/geography.js';
import {mappedLandmarks,landmarkCenter} from '../src/horizonte/landmark-art.js';

test('V57 church geometry fits the sprite, has night glass and distinct silhouettes',()=>{
 const heights={};
 for(const l of mappedLandmarks){
  const {id}=l,[x0,y0]=landmarkCenter(l);
  const model=churchModel(id);
  assert.equal(churchModel(id),model);
  for(const [u,v] of model.foundation)assert.ok(roadDistance(x0+u,y0+v)>1,id+' pavement clearance');
  assert.ok(model.faces.some(f=>f.lit));
  heights[id]=0;
  for(const f of model.faces){
   assert.ok(f.points.length>=3);
   for(const [x,y,z] of f.points){
    assert.ok(Math.abs((x+y)*Math.SQRT1_2)<32);
    assert.ok(Math.abs((x-y)*Math.SQRT1_2*.5-z*.8660254)<32);
    heights[id]=Math.max(heights[id],z);
   }
  }
 }
 assert.ok(heights['matriz-rialma']>heights['matriz-ceres']+10);
});

// Exercise the real dock and stylesheet without networking or map assets.
// Uses Chrome when available on the runner, without adding a browser dependency.
test('V57 phone menus fit in portrait and landscape and close without reaching the map',t=>{
 const chrome=['google-chrome','chromium','chromium-browser'].find(bin=>spawnSync(bin,['--version']).status===0);
 if(!chrome)return t.skip('Chrome unavailable');
 const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
 const css=read('public/horizonte/world.css');
 const html=read('public/horizonte/index.html').split('<script')[0]
   .replace('<link rel="stylesheet" href="world.css">','<style>'+css+'</style>');
 const js=read('src/horizonte/menu-dock.js').replace('export function mountDock','function mountDock');
 const verify=()=>{
   const $=s=>document.querySelector(s);
   const check=(ok,why)=>{if(!ok)throw Error(innerWidth+'x'+innerHeight+' '+why)};
   document.documentElement.classList.remove('horizon-booting');
   $('#world').removeAttribute('inert');$('#city-loader').hidden=true;
   const dock=mountDock();
   let taps=0;
   $('#land').onclick=()=>taps++;
   $('#environment-toggle').onclick=()=>$('#environment-controls').hidden=false;
   $('#op-toggle').onclick=()=>$('#operation').classList.remove('collapsed');
   for(const mode of ['ceres','cd','tech']){
    dock.context(mode);
    $('#cd-tools').hidden=mode!=='cd';
    const buttons=[...document.querySelectorAll('#world-dock>button:not([hidden])')];
    check(buttons.length===(mode==='ceres'?5:6),mode+' count');
    const bar=$('#world-dock').getBoundingClientRect();
    for(const b of buttons){
     const id=b.dataset.menu,r=b.getBoundingClientRect();
     check(r.height>=44&&r.top>=0&&r.bottom<=innerHeight&&r.left>=0&&r.right<=innerWidth,id+' bounds');
     const hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
     check(b.contains(hit),id+' hit target');
     hit.click();
     const p=$('#dock-'+id),box=p.getBoundingClientRect();
     check(!p.hidden&&document.querySelectorAll('.dock-popover:not([hidden])').length===1,id+' active');
     check(box.height>0&&box.top>=0&&box.bottom<=bar.top,id+' panel');
     check(p.scrollWidth<=p.clientWidth+1,id+' horizontal overflow '+p.scrollWidth+'/'+p.clientWidth);
     p.scrollTop=p.scrollHeight;
     const c=p.querySelector('.dock-heading button'),cr=c.getBoundingClientRect();
     check(c.contains(document.elementFromPoint(cr.x+15,cr.y+15)),id+' sticky close');
    }
    $('#dock-backdrop').click();
    check($('#dock-panels').hidden&&taps===0,'outside click');
    dock.open('locais');
    check($('#dock-locais').scrollTop===0,'reopen scroll');
    $('button[data-view="matriz-ceres"]').click();
    check($('#dock-panels').hidden,'destination close');
    dock.open('eggs');
    $('#egg-list [data-egg=river] .visit-action').click();
    check($('#dock-panels').hidden,'close on nested visit label');
    dock.open('locais');
    $('#about-city').click();
    check(!$('#dock-projeto').hidden&&!$('#panel').hidden,'project access');
    dock.close();
   }
   const visit=$('#bridge-visit');
   visit.showModal();
   for(const story of [false,true]){
    for(const b of visit.querySelectorAll('[data-crossing],#bridge-light,#bridge-map'))b.hidden=story;
    for(const b of visit.querySelectorAll('#bridge-pause,#bridge-voice,#bridge-skip,#bridge-meter,#bridge-words'))b.hidden=!story;
    $('#bridge-title').textContent=story?'A ponte do passado':'Ponte Velha';
    $('#bridge-era').textContent=story?'DÉCADA DE 1940':'CERES ↔ RIALMA';
    $('#bridge-words').textContent='De uma margem à outra, passavam trabalhadores, ferramentas e mantimentos.';
    for(const b of visit.querySelectorAll('button:not([hidden])')){
     const r=b.getBoundingClientRect();
     check(r.height>=44&&r.top>=0&&r.left>=0&&r.bottom<=innerHeight&&r.right<=innerWidth,b.id+' bounds');
     check(b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)),b.id+' interactive');
    }
   }
   visit.close();
 };
 const dir=mkdtempSync(join(tmpdir(),'hz-menu-'));
 try{
  const file=join(dir,'index.html');
  const frame=html+'<script>'+js+'\ntry{('+verify.toString()+')();parent.report("ok")}catch(e){parent.report(e.message)}</script>';
  writeFileSync(file,'<!doctype html><body><output></output><script>function report(s){document.querySelector("output").textContent+=s+"|"}'+
   'for(const [w,h] of [[320,568],[360,680],[390,844],[640,360],[800,360],[915,412]]){const f=document.createElement("iframe");f.width=w;f.height=h;f.srcdoc='+
   JSON.stringify(frame).replaceAll('<','\\u003c')+';document.body.append(f)}</script>');
  const result=spawnSync(chrome,['--headless','--disable-gpu','--no-first-run','--user-data-dir='+dir+'/profile','--dump-dom',pathToFileURL(file).href],{encoding:'utf8',timeout:20000,maxBuffer:2000000});
  assert.equal(result.status,0,result.stderr?.slice(-350));
  assert.equal(result.stdout.match(/<output>(.*?)<\/output>/)?.[1],'ok|'.repeat(6));
 }finally{rmSync(dir,{recursive:true,force:true,maxRetries:3})}
});

test('V57 render both churches on the terrain, check actual WebGL frames',async t=>{
 const chrome=['google-chrome','chromium','chromium-browser'].find(bin=>spawnSync(bin,['--version']).status===0);
 if(!chrome)return t.skip('Chrome unavailable');
 const {buildSync}=await import('esbuild');
 const dir=mkdtempSync(join(tmpdir(),'hz-church-'));
 try{
  const file=join(dir,'terrain.html');
  buildSync({entryPoints:['src/horizonte/world-3d.js'],bundle:true,minify:true,outfile:join(dir,'terrain.js')});
  const centres=mappedLandmarks.map(landmarkCenter);
  const render=locations=>{
   const canvas=document.createElement('canvas'),gl=canvas.getContext('webgl2',{antialias:false});
   if(!gl)return 'unavailable';
   const world=window.Horizonte3D.createWorld3D(canvas);
   const w=256,h=360,pixels=new Uint8Array(w*h*4);
   for(const [x,y] of locations){
    const cam={u:(x+y)*Math.SQRT1_2,v:(x-y)*Math.SQRT1_2*.5-5,scale:4};
    for(const day of [1,0]){
     const frame=world.draw({w,h,cam,day,hour:day?12:0,weather:{rain:0,cloud:0},actors:[],quality:'economy'});
     gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
     if(!frame.triangles||gl.getError()!==gl.NO_ERROR||new Set(new Uint32Array(pixels.buffer)).size<16)throw Error('Empty or invalid frame');
    }
   }
   for(const [x,y] of [[95.5,-507.5],[87,-431]]){
    const cam={u:(x+y)*Math.SQRT1_2,v:(x-y)*Math.SQRT1_2*.5-5,scale:3};
    for(const day of [1,0]){
     world.draw({w,h,cam,day,hour:day?12:0,weather:{rain:0,cloud:0},actors:[],quality:'economy',bridgeTime:12});
     gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
     if(gl.getError()!==gl.NO_ERROR||new Set(new Uint32Array(pixels.buffer)).size<16)throw Error('Invalid bridge frame');
    }
   }
   const boat={x:201.15,y:20.39,a:.832,time:18.25};
   const cam={u:(boat.x+boat.y)*Math.SQRT1_2+.85,v:(boat.x-boat.y)*Math.SQRT1_2*.5-1.07,scale:65};
   const scene={cam,w,h,day:1,hour:12,weather:{rain:0,cloud:0},actors:[],quality:'economy'};
   const before=world.draw(scene);
   const withBoat=world.draw({...scene,boat});
   gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
   if(gl.getError()!==gl.NO_ERROR||withBoat.triangles-before.triangles<3000||new Set(new Uint32Array(pixels.buffer)).size<16)throw Error('Missing fishing scene');
   if(world.draw(scene).triangles!==before.triangles)throw Error('Boat still visible after leaving');
   return 'ok';
  };
  writeFileSync(file,'<!doctype html><output></output><script src="terrain.js"></script><script>try{document.querySelector("output").textContent=('+render.toString()+')('+JSON.stringify(centres)+')}catch(e){document.querySelector("output").textContent=e.message}</script>');
  const result=spawnSync(chrome,['--headless','--use-angle=swiftshader','--no-first-run','--user-data-dir='+dir+'/profile','--dump-dom',pathToFileURL(file).href],{encoding:'utf8',timeout:45000});
  assert.equal(result.status,0,result.stderr?.slice(-400));
  const status=result.stdout.match(/<output>(.*?)<\/output>/)?.[1];
  if(status==='unavailable')return t.skip('WebGL2 unavailable');
  assert.equal(status,'ok');
 }finally{rmSync(dir,{recursive:true,force:true,maxRetries:3})}
});

