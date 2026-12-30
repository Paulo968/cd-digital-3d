import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const $=id=>document.getElementById(id), viewport=$('viewport'), integrated=new URLSearchParams(location.search).get('integrado')==='1'&&parent!==window;
const set=(id,v)=>{$(id).textContent=v;};
let state=null, root, truck, staging=[], cargo=[], boxes=[], leader, forklift, mixer, clips=[], renderer, camera, controls, sun, concrete, frameId, lastFrame=0, light=matchMedia('(max-width:720px)').matches, mode='orbit', walkDir=0;
let truckZ=0, leaderZ=0, leaderX=0, leaderRotation=0;
const scene=new THREE.Scene();scene.background=new THREE.Color(0xb5c9c9);scene.fog=new THREE.Fog(0xb5c9c9,35,80);
const clock=new THREE.Clock();
function report(msg){$('sceneStatus').hidden=false;set('sceneStatus',msg);}
const labels={arrive:'Aproximando',docked:'Na doca',depart:'Saindo',away:'Ausente'};
function renderState(){
  if(!state)return;
  const s=state,l=s.load;
  set('connection',s.paused?'Motor conectado · turno pausado':'Motor conectado · turno ativo');
  set('dockName','Doca 07 visual · '+s.dock+' / '+s.sector);
  set('loadId',l?.id??'Sem carga ativa');
  set('destination',l?.destination??'Aguardando alocação de carga');
  set('loadStatus',l?.status??'Disponível');
  for(const key of ['picked','checked','loaded'])set(key,l?l[key]+' / '+l.volumes:'—');
  $('progress').style.width=(l?Math.min(100,100*l.loaded/l.volumes):0)+'%';
  set('clock',s.time+' · '+s.speed+'×');
  set('forkTask',s.equipment.id+' · '+s.equipment.task);
  set('truck',labels[s.truck.mode]+' · '+s.truck.pallets+' palete(s)');
  set('stage',s.stage?'1 · consolidado':'0');
  set('queue',s.queue);
  if(root){
    truck.visible=s.truck.mode!=='away';truck.position.z=truckZ-Math.max(0,Math.min(20,s.truck.offset))*.38;
    staging.forEach((p,i)=>{p.visible=i===0&&s.stage;});
    cargo.forEach((p,i)=>{p.visible=i<s.truck.pallets;});
    boxes.forEach((p,i)=>{p.visible=i<s.pending;});
  }
}
if(integrated){
  $('return').hidden=true;set('connection','Conectando ao motor do CD…');
  window.addEventListener('message',e=>{
    if(e.origin!==location.origin||e.source!==parent||e.data?.kind!=='horizonte-dock3d-v1')return;
    const s=e.data;
    if(!s.truck||!s.equipment||!labels[s.truck.mode]||!Number.isFinite(s.simTime))return;
    state=s;renderState();
  });
  parent.postMessage({kind:'horizonte-dock3d-ready'},location.origin);
  window.addEventListener('keydown',e=>{if(e.key==='Escape')parent.postMessage({kind:'horizonte-dock3d-close'},location.origin);});
}
function quality(){
  renderer.setPixelRatio(Math.min(devicePixelRatio,light?1:1.65));
  renderer.shadowMap.enabled=!light;
  sun.castShadow=!light;
  root?.traverse(o=>{if(o.isMesh){o.castShadow=!light;o.receiveShadow=!light;for(const m of [].concat(o.material))m.needsUpdate=true;}});
  $('quality').setAttribute('aria-pressed',String(light));
  set('quality',light?'Qualidade leve ✓':'Qualidade leve');
  resize();
}
function resize(){if(!renderer)return;const w=viewport.clientWidth,h=viewport.clientHeight;if(w&&h){renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();}}
function resetView(){
  if(mode==='walk'){leader.position.set(leaderX,leader.position.y,leaderZ);leader.rotation.y=leaderRotation;walkCamera(true);}
  else {const f=camera.aspect<1?1.22:1;camera.position.set(15*f,13*f,19*f);controls.target.set(0,.6,-2.2);controls.update();}
}
function walkCamera(immediate=false){
  const desired=new THREE.Vector3(leader.position.x,2.8,leader.position.z+3.6), target=new THREE.Vector3(leader.position.x,1.3,leader.position.z-2.7);
  if(immediate)camera.position.copy(desired);else camera.position.lerp(desired,.16);
  camera.lookAt(target);
}
function setMode(next){
  if(next==='walk'&&!leader)return;
  mode=next;controls.enabled=mode==='orbit';$('orbit').setAttribute('aria-pressed',String(mode==='orbit'));$('walk').setAttribute('aria-pressed',String(mode==='walk'));
  $('walkControls').hidden=mode!=='walk';walkDir=0;
  set('help',mode==='walk'?'Ronda pela faixa de pedestres · mantenha ← ou → pressionado':'Arraste para girar · pinça ou rolagem para aproximar');
  if(mode==='walk'){leader.rotation.y=Math.PI;walkCamera(true);}else resetView();
}
function addControls(){
  $('orbit').addEventListener('click',()=>setMode('orbit'));$('walk').addEventListener('click',()=>setMode('walk'));$('resetView').addEventListener('click',resetView);
  $('quality').addEventListener('click',()=>{light=!light;quality();});
  for(const b of document.querySelectorAll('[data-walk]')){
    b.addEventListener('pointerdown',e=>{b.setPointerCapture(e.pointerId);walkDir=Number(b.dataset.walk);});
    for(const type of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(type,()=>{walkDir=0;});
  }
  window.addEventListener('keydown',e=>{if(mode==='walk'&&['ArrowLeft','ArrowRight','a','d'].includes(e.key)){e.preventDefault();walkDir=['ArrowLeft','a'].includes(e.key)?-1:1;}});
  window.addEventListener('keyup',e=>{if(['ArrowLeft','ArrowRight','a','d'].includes(e.key))walkDir=0;});
  window.addEventListener('blur',()=>{walkDir=0;});
}
function makeTexture(){
  // Deterministic procedural image, independent of the GLB. No third-party texture assets.
  const canvas=document.createElement('canvas');canvas.width=canvas.height=256;
  const ctx=canvas.getContext('2d'),im=ctx.createImageData(256,256);let seed=2607;
  for(let i=0;i<im.data.length;i+=4){seed=(Math.imul(seed,1664525)+1013904223)>>>0;const v=218+(seed>>>27)-15;im.data[i]=im.data[i+1]=im.data[i+2]=v;im.data[i+3]=255;}
  ctx.putImageData(im,0,0);
  const tex=new THREE.CanvasTexture(canvas);tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());tex.colorSpace=THREE.SRGBColorSpace;
  return tex;
}
function applyConcrete(){
  concrete=makeTexture();root.updateMatrixWorld(true);
  root.traverse(o=>{
    if(!o.isMesh||Array.isArray(o.material)||!/^(Concreto polido|Pátio • concreto cinza)$/.test(o.material.name))return;
    o.geometry=o.geometry.clone();const p=o.geometry.attributes.position,uvs=new Float32Array(p.count*2),v=new THREE.Vector3();
    for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld);uvs[2*i]=v.x/1.3;uvs[2*i+1]=v.z/1.3;}
    o.geometry.setAttribute('uv',new THREE.BufferAttribute(uvs,2));o.material=o.material.clone();o.material.map=concrete;o.material.roughness=.82;o.material.needsUpdate=true;
  });
}
function tick(now){
  frameId=requestAnimationFrame(tick);
  if(light&&now-lastFrame<32)return;
  lastFrame=now;
  const dt=Math.min(.06,clock.getDelta());
  if(mixer){
    // Illustrative trajectories are visible only while unconferred volumes exist.
    const rate=integrated?(state&&!state.paused?Math.min(state.speed,4):0):1;
    mixer.update(dt*rate);
  }
  if(mode==='walk'&&leader){
    leader.position.x=THREE.MathUtils.clamp(leader.position.x+walkDir*dt*1.65,-6.1,6.1);
    if(walkDir)leader.rotation.y=walkDir>0?Math.PI/2:-Math.PI/2;
    walkCamera();
  }else controls.update();
  renderer.render(scene,camera);
}
async function start(){
  try{
    renderer=new THREE.WebGLRenderer({antialias:!light,powerPreference:'low-power'});
    renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.1;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
    renderer.domElement.setAttribute('aria-label','Doca tridimensional interativa');viewport.prepend(renderer.domElement);
    renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();cancelAnimationFrame(frameId);report('A GPU interrompeu o 3D. Reabra o piloto ou volte ao 2,5D.');});
    camera=new THREE.PerspectiveCamera(45,1,.07,100);
    controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=true;controls.minDistance=3;controls.maxDistance=38;controls.maxPolarAngle=Math.PI*.48;
    scene.add(new THREE.HemisphereLight(0xf5fcff,0x748779,2.15));
    sun=new THREE.DirectionalLight(0xffedcd,2.8);sun.position.set(5,13,8);sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-12,right:12,top:12,bottom:-12,near:.5,far:40});sun.shadow.bias=-.0004;sun.shadow.normalBias=.025;scene.add(sun);
    const fill=new THREE.DirectionalLight(0xb8d9ff,.65);fill.position.set(-7,5,-10);scene.add(fill);
    resetView();quality();new ResizeObserver(resize).observe(viewport);addControls();
    report('Carregando modelo Blender…');
    const res=await fetch('./Doca07_Web.glb.gz');if(!res.ok)throw Error('Modelo indisponível ('+res.status+')');
    if(!res.body||typeof DecompressionStream==='undefined')throw Error('Navegador sem suporte à descompressão do modelo');
    const data=await new Response(res.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
    const gltf=await new GLTFLoader().parseAsync(data,'');root=gltf.scene;scene.add(root);
    const get=prefix=>root.children.find(o=>o.name.startsWith(prefix));
    // GLTFLoader normalizes spaces and punctuation in node names; use stable letters/prefixes.
    const find=(obj,prefix)=>obj?.children.filter(o=>o.name.startsWith(prefix))||[];
    truck=get('Caminhão')||get('Caminho');leader=get('Líder')||get('Lder');forklift=get('Empilhadeira');
    const stageRoot=get('Staging'),belt=get('Esteira');
    if(!truck||!leader||!stageRoot||!belt||!forklift)throw Error('Modelo incompleto');
    truckZ=truck.position.z;leaderX=leader.position.x;leaderZ=leader.position.z;leaderRotation=leader.rotation.y;
    staging=find(stageRoot,'Palete');cargo=find(truck,'Carga');boxes=find(belt,'Volume');
    applyConcrete();quality();
    mixer=new THREE.AnimationMixer(root);clips=gltf.animations;for(const clip of clips)mixer.clipAction(clip).play();
    if(integrated&&!state){truck.visible=false;staging.forEach(o=>o.visible=false);cargo.forEach(o=>o.visible=false);boxes.forEach(o=>o.visible=false);}
    renderState();$('sceneStatus').hidden=true;resetView();frameId=requestAnimationFrame(tick);
    window.dock3dDiagnostics={snapshot:()=>({loaded:true,mode,light,connected:!!state,load:state?.load??null,stagingVisible:staging.filter(o=>o.visible).length,truckVisible:truck.visible,boxCount:boxes.filter(o=>o.visible).length,texture:!!concrete,triangles:renderer.info.render.triangles})};
  }catch(e){console.error(e);report('Não foi possível abrir o 3D.\n'+e.message+'\nUse ← Operação para retornar ao modo 2,5D.');}
}
window.addEventListener('pagehide',()=>{cancelAnimationFrame(frameId);renderer?.dispose();});
start();
