import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {warehouse} from './warehouse.js';
import {articulate,act} from './actors.js';
import {createState,step,snapshot,activeOrder,activeVolume,markDivergence,recheck,SKUS,LABELS} from './engine.js';
const $=id=>document.getElementById(id),mobile=matchMedia('(max-width:640px)').matches;let state=createState(),running=false,speed=1,ready=false,follow=false,last=0,frame=0,lastUI=0,world,renderer,cam,controls,fork,truck,crew={},wheels=[],truckWheels=[],stockCart,forkCarriage,truckCargo=[],lastPhase='',cameraTarget=new T.Vector3(),cameraPosition=new T.Vector3(),transition=false;
const scene=new T.Scene();scene.background=new T.Color('#b7c9c3');scene.fog=new T.Fog('#b7c9c3',65,130);
const set=(id,v)=>{if($(id).textContent!==String(v))$(id).textContent=v;};
const clock=t=>[Math.floor(t/3600+6)%24,Math.floor(t/60)%60,Math.floor(t)%60].map(x=>String(x).padStart(2,'0')).join(':');
function route(points,t){const n=Math.max(0,Math.min(1,t))*(points.length-1),i=Math.min(points.length-2,Math.floor(n)),f=n-i,a=points[i],b=points[i+1];return {x:T.MathUtils.lerp(a[0],b[0],f),z:T.MathUtils.lerp(a[1],b[1],f),yaw:Math.atan2(b[0]-a[0],b[1]-a[1])};}
function place(o,p){o.position.set(p.x,0,p.z);o.rotation.y=p.yaw-Math.PI/2}
function worker(name,x,z,yaw){const source=crew[name];if(!source)return;source.base.set(x,0,z);source.yaw=yaw;act(source,[x,z],yaw,'idle',0)}
function updateScene(){
 const a=snapshot(state),ph=state.phase,p=a.progress,t=state.t,o=activeOrder(state);
 for(const r of Object.values(crew))act(r,[r.base.x,r.base.z],r.yaw,'idle',t);
 const reach=Math.sin(Math.PI*p);
 if(ph==='pick'){
  const v=crew.picker;if(v){if(p<.3){const q=route([[-2.4,-4.8],[-.9,-4.8]],p/.3);act(v,[q.x,q.z],q.yaw,'walk',t);}else if(p<.70){act(v,[-.9,-4.8],Math.PI,'pick',t,reach);}else{const q=route([[-.9,-4.8],[-2.4,-4.8]],(p-.7)/.3);act(v,[q.x,q.z],q.yaw,'walk',t);}}
  if(crew.table)act(crew.table,[.5,-2.5],Math.PI,'pick',t,reach);
 }
 if(ph==='conference'||ph==='blocked')act(crew.check,[4.4,-2.5],Math.PI,'scan',t,reach);
 if(ph==='replenish'){const q=route([[-6.4,.5],[-5.2,1.5],[-2.4,1.5],[-2.4,-2.1]],p);stockCart.visible=true;stockCart.position.set(q.x,0,q.z);stockCart.rotation.y=q.yaw;act(crew.replen,[q.x-Math.sin(q.yaw)*.65,q.z-Math.cos(q.yaw)*.65],q.yaw,'push',t);}else stockCart.visible=false;
 if(ph==='consolidate'||ph==='staging'){const q=route([[13.6,5.5],[8.8,5.5]],ph==='consolidate'?p:1-p);act(crew.leader,[q.x,q.z],q.yaw,'walk',t);}
 world.active.visible=['pick','belt','conference','blocked'].includes(ph);
 if(ph==='pick')world.active.position.set(-2.2,1.08,-3.3);
 if(ph==='belt'){const q=route([[-1.2,-.52],[1.2,-.52],[3.45,-.52],[4.4,-3.3]],p);world.active.position.set(q.x,1.08,q.z);}
 if(ph==='conference'||ph==='blocked')world.active.position.set(4.0,1.08,-3.3);
 const checked=o?.volumes.filter(v=>v.status==='checked').length||0;world.checked.forEach((x,i)=>x.visible=i<checked);
 world.stock.forEach((v,i)=>v.forEach((x,j)=>x.visible=j<state.reserve[SKUS[i]]));
 world.stage.visible=ph==='staging'||(ph==='load'&&p<.27);
 fork.position.set(7,0,3.2);fork.rotation.y=-Math.PI/2;
 world.carry.visible=false;world.carry.position.set(0,0,0);
 if(ph==='load'){
  let q;if(p<.27)q=route([[7,3.2],[8.2,3.2],[8.2,-.5]],p/.27);
  else if(p<.80)q=route([[8.2,-.5],[8.2,2.9],[11,2.9],[11,-7.4]],(p-.27)/.53);
  else q=route([[11,-7.4],[11,2.9],[7,3.2]],(p-.8)/.2);
  place(fork,q);
  if(p>=.27&&p<.80){world.carry.visible=true;const front=new T.Vector3(1.55,.13,0).applyAxisAngle(new T.Vector3(0,1,0),fork.rotation.y);world.carry.position.copy(fork.position).add(front);world.carry.rotation.y=fork.rotation.y;}
 }
 wheels.forEach(x=>x.rotation.z=x.userData.base+(ph==='load'?p*35:0));if(forkCarriage)forkCarriage.position.y=ph==='load'&&p>.27&&p<.80?.12:0;
 truck.visible=ph!=='done';truck.position.set(11,-1.02,-10.0-(ph==='depart'?10*p:ph==='arrive'?10*(1-p):0));truckWheels.forEach(x=>x.rotation.x=x.userData.base+(['depart','arrive'].includes(ph)?p*23:0));truckCargo.forEach(x=>x.visible=(ph==='load'&&p>=.80)||ph==='depart');
 if(ph==='belt')world.rollers.forEach(x=>x.rotation.y=t*5);
}
function updateUI(){
 const a=snapshot(state),o=activeOrder(state),v=activeVolume(state);set('phase',LABELS[state.phase]);set('order',state.phase==='done'?'Turno finalizado':o.id);set('destination',state.phase==='done'?'2 cargas concluídas':o.destination);set('clock',clock(state.t));set('play',state.phase==='done'?'Concluído':running?'Ⅱ Pausar':state.t?'▶ Continuar':'▶ Iniciar turno');$('play').disabled=!ready||['done','blocked'].includes(state.phase);$('lamp').className=state.phase==='blocked'?'blocked':running?'running':'';for(const k of ['picked','checked','loaded'])set(k,a[k]+'/'+a.total);$('progress').style.width=(a.loaded/a.total*100)+'%';set('volume',v?v.id+' · '+v.sku+' · '+v.qty+' N':LABELS[state.phase]);$('divergence').disabled=!ready||state.inject||!v||['blocked','done'].includes(state.phase);$('recheck').disabled=!ready||state.phase!=='blocked';$('reset').disabled=!ready;
 const sig=JSON.stringify([state.reserve,state.pick]);if($('stockRows').dataset.sig!==sig){$('stockRows').dataset.sig=sig;$('stockRows').replaceChildren(...SKUS.map(k=>{const tr=document.createElement('tr');for(const x of [k,state.reserve[k],state.pick[k]]){const td=document.createElement('td');td.textContent=x;tr.append(td);}return tr;}))}
 const ev=state.events.map(e=>e.t+e.text).join('|');if($('events').dataset.sig!==ev){$('events').dataset.sig=ev;$('events').replaceChildren(...state.events.map(e=>{const li=document.createElement('li');li.textContent=clock(e.t)+' · '+e.text;return li}))}
}
const focusPoints={queue:[0,0,0],replenish:[-5.5,.7,-1],pick:[-1.2,1,-4.8],belt:[1.4,.7,-1],conference:[4.4,1,-3.3],blocked:[4.4,1,-3.3],consolidate:[8.3,.6,1],staging:[8.5,.5,-1.8],load:[10,.6,-3],depart:[11,.5,-9],arrive:[11,.5,-9],done:[0,0,0]};
function view(point,wide=false,instant=false){cameraTarget.set(...point);const offset=wide?(mobile?[67,50,31]:[24,25,32]):(mobile?[7,11,15]:[9,8,11]);cameraPosition.copy(cameraTarget).add(new T.Vector3(...offset));transition=!instant;if(instant){cam.position.copy(cameraPosition);controls.target.copy(cameraTarget);controls.update();}}
function resize(){if(!renderer)return;renderer.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()}
function loop(now){frame=requestAnimationFrame(loop);const dt=Math.min(.25,Math.max(0,(now-(last||now))/1000));last=now;if(running)step(state,dt*speed);if(['blocked','done'].includes(state.phase))running=false;
 if(state.phase!==lastPhase){if(follow)view(focusPoints[state.phase],state.phase==='done');lastPhase=state.phase;updateUI()}
 if(now-lastUI>150){updateUI();lastUI=now}
 updateScene();if(transition){const blend=1-Math.exp(-dt*5);cam.position.lerp(cameraPosition,blend);controls.target.lerp(cameraTarget,blend);if(cam.position.distanceTo(cameraPosition)<.07)transition=false;}controls.update();renderer.render(scene,cam)}
function err(message){cancelAnimationFrame(frame);ready=false;running=false;const l=$('loading');l.hidden=false;l.replaceChildren();const h=document.createElement('strong');h.textContent='Não foi possível abrir o CD 3D';const p=document.createElement('small');p.textContent=message;const b=document.createElement('button');b.textContent='Tentar novamente';b.onclick=()=>location.reload();l.append(h,p,b)}
async function init(){try{
 renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(devicePixelRatio,mobile?1.6:1.8));renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.13;renderer.shadowMap.enabled=!mobile;renderer.shadowMap.type=T.PCFSoftShadowMap;$('scene').append(renderer.domElement);renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();err('A aceleração gráfica foi interrompida.');});
 cam=new T.PerspectiveCamera(43,innerWidth/innerHeight,.1,180);controls=new OrbitControls(cam,renderer.domElement);controls.enableDamping=true;controls.minDistance=2.3;controls.maxDistance=110;controls.maxPolarAngle=Math.PI*.483;controls.addEventListener('start',()=>{transition=false;follow=false;$('focus').setAttribute('aria-pressed','false')});resize();view([0,0,-1],true,true);window.addEventListener('resize',resize);
 scene.add(new T.HemisphereLight(0xf7fbff,0x8a9c86,2.2));const sun=new T.DirectionalLight(0xffecd2,2.5);sun.position.set(16,22,15);sun.castShadow=!mobile;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-24,right:24,top:24,bottom:-24,near:1,far:90});sun.shadow.normalBias=.025;sun.shadow.bias=-.0004;scene.add(sun);const fill=new T.DirectionalLight(0xa8d5e7,.5);fill.position.set(-12,8,-5);scene.add(fill);
 world=warehouse(scene,renderer);
 const res=await fetch('./assets/equipamentos.glb.gz');if(!res.ok||!res.body)throw Error('Falha ao carregar equipamentos.');const data=await new Response(res.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();const gltf=await new GLTFLoader().parseAsync(data,'');scene.add(gltf.scene);const find=prefix=>gltf.scene.children.find(o=>o.name.startsWith(prefix));
 fork=find('Empilhadeira');truck=find('Caminhão')||find('Caminho');if(!fork||!truck)throw Error('Equipamentos indisponíveis.');
 const source=find('Separador');const extra=source.clone(true);scene.add(extra);crew.replen=articulate(extra);crew.picker=articulate(find('Separadora'));crew.table=articulate(gltf.scene.children.find(o=>o.name.startsWith('Separador')&&!o.name.startsWith('Separadora')));crew.check=articulate(find('Conferente'));crew.leader=articulate(find('Líder'));worker('replen',-6.4,1.8,Math.PI);worker('picker',-2.4,-4.8,Math.PI);worker('table',.5,-2.5,Math.PI);worker('check',4.4,-2.5,Math.PI);worker('leader',13.6,5.5,-Math.PI/2);
 wheels=fork.children.filter(o=>o.name.startsWith('Roda'));wheels.forEach(w=>w.userData.base=w.rotation.z);forkCarriage=fork.children.find(o=>o.name.startsWith('Carro'));truckWheels=truck.children.filter(o=>o.name.startsWith('Roda'));truckWheels.forEach(w=>w.userData.base=w.rotation.x);truckCargo=truck.children.filter(o=>o.name.startsWith('Carga'));
 stockCart=new T.Group();scene.add(stockCart);const m=new T.MeshStandardMaterial({color:'#347a96',roughness:.6});const deck=new T.Mesh(new T.BoxGeometry(.75,.15,.90),m);deck.position.y=.14;stockCart.add(deck);const bar=new T.Mesh(new T.BoxGeometry(.06,.85,.06),m);bar.position.set(0,.50,-.39);stockCart.add(bar);const pkg=new T.Mesh(new T.BoxGeometry(.60,.48,.45),new T.MeshStandardMaterial({color:'#d4a675',map:world.surfaces.paper.map,roughness:.9}));pkg.position.y=.46;stockCart.add(pkg);for(const x of [-.30,.30])for(const z of [-.33,.33]){const w=new T.Mesh(new T.CylinderGeometry(.085,.085,.06,10),new T.MeshStandardMaterial({color:'#30383b'}));w.rotation.z=Math.PI/2;w.position.set(x,.10,z);stockCart.add(w)}
 scene.traverse(o=>{if(o.isMesh){o.castShadow=!mobile;o.receiveShadow=!mobile}});
 ready=true;$('loading').hidden=true;updateScene();updateUI();renderer.render(scene,cam);window.cdDiagnostics={snapshot:()=>({...snapshot(state),ready,running,speed,drawCalls:renderer.info.render.calls,triangles:renderer.info.render.triangles,actors:Object.keys(crew),follow}),layout:{width:32,depth:19,docks:3}};frame=requestAnimationFrame(loop);
 }catch(e){console.error(e);err(e.message)}}
$('summary').onclick=()=>{$('drawer').hidden=!$('drawer').hidden;$('summary').setAttribute('aria-expanded',String(!$('drawer').hidden))};$('close').onclick=()=>{$('drawer').hidden=true;$('summary').setAttribute('aria-expanded','false')};$('play').onclick=()=>{running=!running;updateUI()};$('speed').onclick=()=>{speed=speed===4?1:speed*2;set('speed',speed+'×')};$('reset').onclick=()=>{state=createState();running=false;lastPhase='';updateScene();updateUI()};$('home').onclick=()=>{if(!ready)return;follow=false;$('focus').setAttribute('aria-pressed','false');view([0,0,-1],true)};$('focus').onclick=()=>{if(!ready)return;follow=!follow;$('focus').setAttribute('aria-pressed',String(follow));if(follow)view(focusPoints[state.phase],state.phase==='done')};$('divergence').onclick=()=>{markDivergence(state);updateUI()};$('recheck').onclick=()=>{if(recheck(state)){running=true;updateUI()}};$('fullscreen').onclick=()=>{if(document.fullscreenElement)document.exitFullscreen?.();else document.documentElement.requestFullscreen?.()};document.addEventListener('visibilitychange',()=>{if(document.hidden)running=false;last=0});init();
