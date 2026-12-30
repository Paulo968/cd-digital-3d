import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {warehouse} from './warehouse.js';
import {articulate,act} from './actors.js';
import {STAGE,FORK,track,loading,slotWorld,sweep,ease} from './motion.js';
import {createState,step,snapshot,activeOrder,activeVolume,markDivergence,recheck,SKUS,LABELS} from './engine.js';
const $=id=>document.getElementById(id),mobile=matchMedia('(max-width:640px)').matches;let state=createState(),running=false,speed=1,ready=false,follow=false,last=0,frame=0,lastUI=0,world,renderer,cam,controls,fork,truck,crew={},wheels=[],truckWheels=[],stockCart,forkCarriage,truckCargo=[],stockPackage,lastPhase='',cameraTarget=new T.Vector3(),cameraPosition=new T.Vector3(),transition=false,previousFork=null,collisionHit=null,wheelAngle=0;
const scene=new T.Scene();scene.background=new T.Color('#b7c9c3');scene.fog=new T.Fog('#b7c9c3',65,130);
const set=(id,v)=>{if($(id).textContent!==String(v))$(id).textContent=v;};
const clock=t=>[Math.floor(t/3600+6)%24,Math.floor(t/60)%60,Math.floor(t)%60].map(x=>String(x).padStart(2,'0')).join(':');
function worker(name,x,z,yaw){const source=crew[name];if(!source)return;source.base.set(x,0,z);source.yaw=yaw;act(source,[x,z],yaw,'idle',0)}
function pose(r,k,p,t,mode='walk'){const [x,z,yaw]=track(k,p);act(r,[x,z],yaw,mode,t);return [x,z,yaw]}
function updateScene(){
 const a=snapshot(state),ph=state.phase,p=a.progress,t=state.t,o=activeOrder(state),v=activeVolume(state);
 for(const r of Object.values(crew))act(r,[r.base.x,r.base.z],r.yaw,'idle',t);
 const reach=Math.sin(Math.PI*p), tableTop=1.075, beltTop=1.067;
 const carry=(r,k,progress,from,to,t)=>{const [x,z,yaw]=pose(r,k,progress,t,'carry');const anchor=[x+Math.sin(yaw)*.52,1.04,z+Math.cos(yaw)*.52];const p=progress;const w=p<.19?ease(p/.19):p>.80?ease((1-p)/.20):1;const base=p<.19?from:to;world.active.position.set(...anchor.map((v,i)=>v*w+base[i]*(1-w)));};
 const isVolume=['pick','belt','conference','blocked'].includes(ph);
 world.active.visible=isVolume;world.active.rotation.y=0;world.active.scale.setScalar(.9);
 world.active.position.set(-2.2,tableTop,-3.3);
 if(ph==='pick'){
  pose(crew.picker,[[0,[-2.4,-4.85,Math.PI]],[.35,[-2.4,-5.24,Math.PI]],[.65,[-2.4,-5.24,Math.PI]],[1,[-2.4,-4.85,Math.PI]]],p,t,p>.35&&p<.65?'pick':'walk');
  act(crew.table,[-2.2,-2.40],Math.PI,'pick',t,reach);
 }
 if(ph==='belt'){
  // Transfer at both ends: worker support, then rollers, then worker support.
  const start=[-2.2,tableTop,-3.3],entrance=[-1.2,beltTop,-.52],exit=[3.45,beltTop,-.52],end=[4.4,tableTop,-3.3];
  if(p<.34)carry(crew.table,[[0,[-2.2,-2.4,Math.PI]],[.19,[-2.2,-2.4,Math.PI]],[.42,[-2.2,-1.55,0]],[.65,[-2.2,-.52,0]],[.80,[-1.96,-.52,Math.PI/2]],[1,[-1.96,-.52,Math.PI/2]]],p/.34,start,entrance,t);
  else{
   pose(crew.table,[[0,[-1.96,-.52,Math.PI/2]],[.25,[-2.2,-2.4,Math.PI]],[1,[-2.2,-2.4,Math.PI]]],(p-.34)/.66,t,p<.51?'walk':'idle');
   if(p<.66){world.active.position.set(...track([[0,entrance],[1,exit]],(p-.34)/.32));pose(crew.check,[[0,[4.4,-2.4,Math.PI]],[.48,[4.4,-2.4,Math.PI]],[1,[4.20,-.52,-Math.PI/2]]],(p-.34)/.32,t,p>.495?'walk':'idle');}
   else carry(crew.check,[[0,[4.20,-.52,-Math.PI/2]],[.19,[4.20,-.52,-Math.PI/2]],[.38,[4.4,-.85,Math.PI]],[.80,[4.4,-2.4,Math.PI]],[1,[4.4,-2.4,Math.PI]]],(p-.66)/.34,exit,end,t);
  }
  world.rollers.forEach(x=>x.rotation.y=t*5);
 }
 const checked=o?.volumes.filter(v=>v.status==='checked').length||0;
 const loaded=['load','depart'].includes(ph),staged=['staging','load','depart'].includes(ph);
 world.stage.visible=ph!=='done'&&ph!=='depart'&&ph!=='arrive'||ph==='depart';
 world.stage.position.set(STAGE.x,0,STAGE.z);world.stage.rotation.y=STAGE.yaw;
 world.boxes.forEach((x,i)=>x.visible=staged||i<checked);
 if(ph==='conference'||ph==='blocked'){
  world.active.position.set(4.4,tableTop,-3.3);
  if(ph==='blocked'||state.inject){act(crew.check,[4.4,-2.4],Math.PI,'scan',t,reach);}
  else if(p<=.30){act(crew.check,[4.4,-2.4],Math.PI,'scan',t,reach);}
  else{
   const dest=slotWorld(checked),from=[4.4,tableTop,-3.3],drop=[dest[0]-.78,dest[2],Math.PI/2];
   if(p<.80){
    carry(crew.check,[[0,[4.4,-2.4,Math.PI]],[.19,[4.4,-2.4,Math.PI]],[.30,[4.55,-2.35,Math.PI/2]],[.75,[drop[0],-2.35,Math.PI/2]],[.80,drop],[1,drop]],(p-.3)/.5,from,dest,t);
    world.active.rotation.y=STAGE.yaw*ease((p-.4)/.20);
   }else{world.active.position.set(...dest);world.active.rotation.y=STAGE.yaw;pose(crew.check,[[0,drop],[.15,[drop[0],-2.35,0]],[.80,[4.4,-2.35,-Math.PI/2]],[1,[4.4,-2.4,Math.PI]]],(p-.8)/.2,t,'walk');}

  }
 }
 world.stock.forEach((arr,i)=>arr.forEach((x,j)=>x.visible=j<state.reserve[SKUS[i]]));
 stockCart.position.set(-5,0,1.5);stockCart.rotation.y=Math.PI;stockCart.visible=true;stockPackage.visible=false;
 if(ph==='replenish'&&v){
  const sku=SKUS.indexOf(v.sku),idx=state.reserve[v.sku]-1,source=world.stock[sku][idx],z=-6.8+2.4*sku;
  const k=[[0,[-5,1.5,Math.PI]],[.22,[-5,z,Math.PI]],[.33,[-5,z,Math.PI]],[.49,[-5,-4.85,0]],[.60,[-4.35,-4.85,Math.PI/2]],[.72,[-2.4,-4.85,Math.PI/2]],[.82,[-2.4,-4.85,Math.PI]],[.93,[-4.65,-4.85,-Math.PI/2]],[.98,[-5,1.5,0]],[1,[-5,1.5,Math.PI]]];
  const [x,zz,yaw]=track(k,p);stockCart.position.set(x,0,zz);stockCart.rotation.y=yaw;act(crew.replen,[x-Math.sin(yaw)*.68,zz-Math.cos(yaw)*.68],yaw,'push',t);
  if(p>=.22&&source){source.visible=false;world.active.visible=p<.33||p>=.72&&p<.82;world.active.scale.setScalar(.93);if(p<.33){world.active.rotation.y=yaw*ease((p-.22)/.11);world.active.position.set(...track([[0,source.position.toArray()],[1,[-5,.215,z]]],(p-.22)/.11));}else if(p<.82)world.active.position.set(...track([[0,[-2.4,.215,-4.85]],[.5,[-2.4,1.05,-5.4]],[1,[-2.4,.95,-6.10]]],(p-.72)/.10));stockPackage.visible=p>=.33&&p<.72;}
 }
 if(ph==='consolidate')pose(crew.leader,[[0,[13.6,5.5,Math.PI]],[.45,[13.0,-2.0,Math.PI]],[.7,[13.0,-2.0,-Math.PI/2]],[1,[13.6,5.5,0]]],p,t,'walk');
 let q={x:FORK.x,z:FORK.home,carriage:FORK.rest,pal:[STAGE.x,0,STAGE.z]};
 if(ph==='load')q=loading(p);
 if(ph==='load'){
   const others=Object.values(crew).map(r=>({name:'colaborador',x:r.person.position.x,z:r.person.position.z,hx:.28,hz:.28}));
   const result=sweep(previousFork||{x:FORK.x,z:FORK.home},q,others);if(result.hit)collisionHit=result.hit;
   if(result.hit){running=false;q={...q,...result.safe};}
   else{if(running)collisionHit=null;wheelAngle+=(q.z-(previousFork?.z??FORK.home))/.38;previousFork={x:q.x,z:q.z};}
   world.stage.position.set(...q.pal);
 }else{previousFork={x:FORK.x,z:FORK.home};collisionHit=null;}
 fork.position.set(q.x,0,q.z);fork.rotation.y=STAGE.yaw;if(forkCarriage)forkCarriage.position.y=q.carriage;
 wheels.forEach(x=>x.rotation.z=x.userData.base+wheelAngle);
 const delta=ph==='depart'?-10*ease(p):ph==='arrive'?-10*(1-ease(p)):0;
 truck.visible=ph!=='done';truck.position.set(11,-1.02,-10+delta);truckWheels.forEach(x=>x.rotation.x=x.userData.base+delta/.49);truckCargo.forEach(x=>x.visible=false);
 if(ph==='depart'){const end=loading(1);world.stage.position.set(end.pal[0],end.pal[1],end.pal[2]+delta);}
 if(ph==='arrive'||ph==='done')world.stage.visible=false;
}
function updateUI(){
 const a=snapshot(state),o=activeOrder(state),v=activeVolume(state);set('phase',collisionHit?'Obstáculo · movimento interrompido':LABELS[state.phase]);set('order',state.phase==='done'?'Turno finalizado':o.id);set('destination',state.phase==='done'?'2 cargas concluídas':o.destination);set('clock',clock(state.t));set('play',state.phase==='done'?'Concluído':running?'Ⅱ Pausar':state.t?'▶ Continuar':'▶ Iniciar turno');$('play').disabled=!ready||['done','blocked'].includes(state.phase);$('lamp').className=state.phase==='blocked'?'blocked':running?'running':'';for(const k of ['picked','checked','loaded'])set(k,a[k]+'/'+a.total);$('progress').style.width=(a.loaded/a.total*100)+'%';set('volume',v?v.id+' · '+v.sku+' · '+v.qty+' N':LABELS[state.phase]);$('divergence').disabled=!ready||state.inject||!v||['blocked','done'].includes(state.phase);$('recheck').disabled=!ready||state.phase!=='blocked';$('reset').disabled=!ready;
 const sig=JSON.stringify([state.reserve,state.pick]);if($('stockRows').dataset.sig!==sig){$('stockRows').dataset.sig=sig;$('stockRows').replaceChildren(...SKUS.map(k=>{const tr=document.createElement('tr');for(const x of [k,state.reserve[k],state.pick[k]]){const td=document.createElement('td');td.textContent=x;tr.append(td);}return tr;}))}
 const ev=state.events.map(e=>e.t+e.text).join('|');if($('events').dataset.sig!==ev){$('events').dataset.sig=ev;$('events').replaceChildren(...state.events.map(e=>{const li=document.createElement('li');li.textContent=clock(e.t)+' · '+e.text;return li}))}
}
const focusPoints={queue:[0,0,0],replenish:[-5.5,.7,-1],pick:[-1.2,1,-4.8],belt:[1.4,.7,-1],conference:[4.4,1,-3.3],blocked:[4.4,1,-3.3],consolidate:[8.3,.6,1],staging:[8.5,.5,-1.8],load:[11,.8,-4.7],depart:[11,.5,-9],arrive:[11,.5,-9],done:[0,0,0]};
function view(point,wide=false,instant=false){cameraTarget.set(...point);const offset=wide?(mobile?[67,50,31]:[24,25,32]):(mobile?[7,11,15]:[9,8,11]);cameraPosition.copy(cameraTarget).add(new T.Vector3(...offset));transition=!instant;if(instant){cam.position.copy(cameraPosition);controls.target.copy(cameraTarget);controls.update();}}
function resize(){if(!renderer)return;renderer.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()}
function loop(now){frame=requestAnimationFrame(loop);const dt=Math.min(.25,Math.max(0,(now-(last||now))/1000));last=now;if(running){const before=state.phase==='load'?state.elapsed:null;step(state,dt*speed);if(before!==null&&state.phase==='load'){const q=loading(snapshot(state).progress),others=Object.values(crew).map(r=>({name:'colaborador',x:r.base.x,z:r.base.z,hx:.28,hz:.28}));const result=sweep(previousFork||{x:FORK.x,z:FORK.home},q,others);if(result.hit){state.elapsed=before;state.t-=dt*speed;running=false;collisionHit=result.hit;}}}if(['blocked','done'].includes(state.phase))running=false;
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
 const source=find('Separador');const extra=source.clone(true);scene.add(extra);crew.replen=articulate(extra);crew.picker=articulate(find('Separadora'));crew.table=articulate(gltf.scene.children.find(o=>o.name.startsWith('Separador')&&!o.name.startsWith('Separadora')));crew.check=articulate(find('Conferente'));crew.leader=articulate(find('Líder'));worker('replen',-5,2.2,Math.PI);worker('picker',-2.4,-4.85,Math.PI);worker('table',-2.2,-2.4,Math.PI);worker('check',4.4,-2.4,Math.PI);worker('leader',13.6,5.5,-Math.PI/2);
 wheels=fork.children.filter(o=>o.name.startsWith('Roda'));wheels.forEach(w=>w.userData.base=w.rotation.z);forkCarriage=fork.children.find(o=>o.name.startsWith('Carro'));truckWheels=truck.children.filter(o=>o.name.startsWith('Roda'));truckWheels.forEach(w=>w.userData.base=w.rotation.x);truckCargo=truck.children.filter(o=>o.name.startsWith('Carga'));
 stockCart=new T.Group();scene.add(stockCart);const m=new T.MeshStandardMaterial({color:'#347a96',roughness:.6}),rubber=new T.MeshStandardMaterial({color:'#30383b'}),wood=new T.MeshStandardMaterial({color:'#c0935c',map:world.surfaces.wood.map,roughness:.85});
 const part=(w,h,d,x,y,z,mat=m)=>{const mesh=new T.Mesh(new T.BoxGeometry(w,h,d),mat);mesh.position.set(x,y,z);stockCart.add(mesh);return mesh};
 // Manual pallet jack: two low steel forks, steering column, loop handle, load rollers.
 for(const x of [-.21,.21]){part(.15,.07,.95,x,.073,.05);for(const z of [.39,-.30]){const w=new T.Mesh(new T.CylinderGeometry(.05,.05,.11,12),rubber);w.rotation.z=Math.PI/2;w.position.set(x,.05,z);stockCart.add(w);}}
 part(.52,.16,.20,0,.13,-.48);const stem=part(.065,.69,.065,0,.48,-.48);stem.rotation.x=-.16;part(.36,.055,.055,0,.82,-.55);part(.36,.055,.055,0,.99,-.55);for(const x of [-.16,.16])part(.055,.22,.055,x,.91,-.55);
 for(const x of [-.32,0,.32])for(const z of [-.30,.30])part(.09,.13,.11,x,.065,z,wood);for(let i=0;i<5;i++)part(.76,.08,.12,0,.175,-.32+i*.16,wood);
 const pkg=world.active.clone(true);pkg.scale.setScalar(.93);pkg.position.set(0,.215,0);stockCart.add(pkg);stockPackage=pkg;

 scene.traverse(o=>{if(o.isMesh){o.castShadow=!mobile;o.receiveShadow=!mobile}});
 ready=true;$('loading').hidden=true;updateScene();updateUI();renderer.render(scene,cam);window.cdDiagnostics={snapshot:()=>({...snapshot(state),ready,running,speed,drawCalls:renderer.info.render.calls,triangles:renderer.info.render.triangles,actors:Object.keys(crew),follow,collisionHit,fork:fork.position.toArray(),pallet:world.stage.position.toArray(),carriage:forkCarriage.position.y}),layout:{width:32,depth:19,docks:3}};frame=requestAnimationFrame(loop);
 }catch(e){console.error(e);err(e.message)}}
$('summary').onclick=()=>{$('drawer').hidden=!$('drawer').hidden;$('summary').setAttribute('aria-expanded',String(!$('drawer').hidden))};$('close').onclick=()=>{$('drawer').hidden=true;$('summary').setAttribute('aria-expanded','false')};$('play').onclick=()=>{running=!running;updateUI()};$('speed').onclick=()=>{speed=speed===4?1:speed*2;set('speed',speed+'×')};$('reset').onclick=()=>{state=createState();running=false;lastPhase='';previousFork=null;wheelAngle=0;collisionHit=null;updateScene();updateUI()};$('home').onclick=()=>{if(!ready)return;follow=false;$('focus').setAttribute('aria-pressed','false');view([0,0,-1],true)};$('focus').onclick=()=>{if(!ready)return;follow=!follow;$('focus').setAttribute('aria-pressed',String(follow));if(follow)view(focusPoints[state.phase],state.phase==='done')};$('divergence').onclick=()=>{markDivergence(state);updateUI()};$('recheck').onclick=()=>{if(recheck(state)){running=true;updateUI()}};$('fullscreen').onclick=()=>{if(document.fullscreenElement)document.exitFullscreen?.();else document.documentElement.requestFullscreen?.()};document.addEventListener('visibilitychange',()=>{if(document.hidden)running=false;last=0});init();
