import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {createState,step,snapshot,activeOrder,activeVolume,markDivergence,recheck,SKUS,LABELS,TIMES} from './engine.js';

const el=id=>document.getElementById(id), viewport=el('scene'), mobile=matchMedia('(max-width:720px)').matches;
let s=createState(),running=false,speed=1,renderer,cam,controls,root,truck,fork,stage,carry,replenCart,volume,checkedVolumes=[],reserveBoxes=[],pickBins=[],truckCargo=[],forkCarriage;
let renderId,prev=0,lastUI=0,lastPhase='',cameraMode='all',ready=false;
const scene=new T.Scene();scene.background=new T.Color('#b8ccc8');scene.fog=new T.Fog('#b8ccc8',38,100);
const materials=new Map(), boxGeo=new T.BoxGeometry(1,1,1), vec=new T.Vector3(), v2=new T.Vector3();
const set=(id,v)=>{if(el(id).textContent!==String(v))el(id).textContent=v;};
const pct=x=>Math.round(x*100)+'%';
const fmtTime=t=>{let n=Math.floor(t)+6*3600;return [Math.floor(n/3600)%24,Math.floor(n/60)%60,n%60].map(v=>String(v).padStart(2,'0')).join(':');};
function mat(c,roughness=.72){const k=c+roughness;if(!materials.has(k))materials.set(k,new T.MeshStandardMaterial({color:c,roughness}));return materials.get(k);}
function box(parent,c,x,y,z,w,h,d,m=null){const mesh=new T.Mesh(boxGeo,m||mat(c));mesh.position.set(x,y,z);mesh.scale.set(w,h,d);parent.add(mesh);return mesh;}
function texture(kind){
 const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d'),img=g.createImageData(256,256);let seed=2607;
 for(let i=0;i<img.data.length;i+=4){seed=(Math.imul(seed,1664525)+1013904223)>>>0;const n=(seed>>>27)-15;
  if(kind==='concrete'){const v=224+n;img.data[i]=v;img.data[i+1]=v;img.data[i+2]=v;}
  else{img.data[i]=232+n;img.data[i+1]=204+n;img.data[i+2]=163+n;}img.data[i+3]=255;}
 g.putImageData(img,0,0);if(kind==='paper'){g.globalAlpha=.13;g.strokeStyle='#9e815d';for(let i=0;i<100;i++){g.beginPath();g.moveTo(i*11%256,i*17%256);g.lineTo(i*11%256+3,i*17%256+7);g.stroke();}}
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());return t;
}
function applyModelTextures(concrete,paper){root.updateMatrixWorld(true);root.traverse(o=>{if(!o.isMesh||Array.isArray(o.material))return;const n=o.material.name||'',floor=/^(Concreto polido|Pátio • concreto cinza)$/.test(n),card=/^Papelão/.test(n);if(!floor&&!card)return;
 o.geometry=o.geometry.clone();const p=o.geometry.attributes.position,uv=new Float32Array(p.count*2),temp=new T.Vector3();
 for(let i=0;i<p.count;i++){temp.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld);if(floor){uv[2*i]=temp.x/1.3;uv[2*i+1]=temp.z/1.3;}else{uv[2*i]=(temp.x+temp.z)*1.7;uv[2*i+1]=temp.y*1.7;}}o.geometry.setAttribute('uv',new T.BufferAttribute(uv,2));o.material=o.material.clone();o.material.map=floor?concrete:paper;o.material.roughness=floor?.82:.91;o.material.needsUpdate=true;
 });}
function labelMesh(txt,w,h,x,y,z,rot=0){const c=document.createElement('canvas');c.width=512;c.height=128;const g=c.getContext('2d');g.fillStyle='#193e49';g.fillRect(0,0,512,128);g.fillStyle='#ebf5ed';g.font='bold 46px system-ui';g.textAlign='center';g.textBaseline='middle';g.fillText(txt,256,64,470);const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,side:T.DoubleSide}));m.position.set(x,y,z);m.rotation.y=rot;scene.add(m);return m;}
function makeCarton(paper,sku='A01'){
 const g=new T.Group(),m=new T.MeshStandardMaterial({color:'#d7b888',map:paper,roughness:.87});box(g,'',0,.235,0,.62,.47,.47,m);box(g,'#dfc59d',0,.474,0,.12,.014,.47);box(g,'#f0e7ce',0,.28,.237,.24,.15,.009);const line=box(g,'#344a45',0,.28,.244,.18,.016,.008);line.userData.sku=sku;return g;
}
function shadow(parent,x,z,w,d){const c=document.createElement('canvas');c.width=c.height=64;const ctx=c.getContext('2d'),g=ctx.createRadialGradient(32,32,3,32,32,32);g.addColorStop(0,'rgba(21,35,35,.24)');g.addColorStop(1,'rgba(21,35,35,0)');ctx.fillStyle=g;ctx.fillRect(0,0,64,64);const t=new T.CanvasTexture(c);const m=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1}));m.rotation.x=-Math.PI/2;m.position.set(x,.018,z);parent.add(m);return m;}
function buildReserve(concrete,paper){
 const g=new T.Group(),floor=mat('#b7c0b7').clone();floor.map=concrete.clone();floor.map.repeat.set(5,7);floor.map.needsUpdate=true;
 // Connected wing, intentionally a small, inspectable CD rather than a giant model.
 box(g,'#244753',-9.0,-.63,.4,4.3,1.2,10.15);box(g,'',-9.0,-.025,.4,4.3,.05,10.15,floor);
 box(g,'#d9e3de',-11.08,1.4,-.75,.12,2.8,7.6);box(g,'#e7ede6',-9,1.4,-4.55,4.2,2.8,.12);
 box(g,'#3e7892',-11.04,.19,-.75,.15,.38,7.6);box(g,'#3e7892',-9,.19,-4.48,4.2,.38,.15);
 const steel='#347b9c',beam='#e79b48',woody='#9b7149';for(const x of [-10.7,-8.75])for(const z of [-4.05,-2.16,-.27,1.62])box(g,steel,x,1.49,z,.095,2.98,.095);
 for(let l=0;l<3;l++)for(const z of [-4.05,-2.16,-.27,1.62])box(g,beam,-9.725,.19+l*.95,z,2.02,.12,.10);
 for(let l=0;l<3;l++)for(let k=0;k<3;k++){const z=-3.1+k*1.89;box(g,beam,-9.725,.19+l*.95,z,2.03,.08,1.72);box(g,woody,-9.725,.28+l*.95,z,1.70,.10,1.35);}
 for(let k=0;k<3;k++){reserveBoxes[k]=[];for(let j=0;j<4;j++){const cart=makeCarton(paper,SKUS[k]);cart.scale.setScalar(.96);cart.position.set(-9.72+(j%2? .36:-.36),.33+Math.floor(j/2)*.95,-3.1+k*1.89);g.add(cart);reserveBoxes[k].push(cart);}}
 // Pedestrian lane and floor marking connect the two modules through the open front.
 for(const z of [2.75,4.4])box(g,'#f1cc59',-9,.018,z,4.16,.023,.07);
 box(g,'#7cb29b',-9,.008,3.55,4.1,.014,1.58);for(let i=0;i<5;i++)box(g,'#e5eed8',-10.75+i*.8,.025,3.55,.18,.018,1.25);
 box(g,'#f0c65f',-8.05,.02,2.25,2.05,.02,.07);box(g,'#f0c65f',-7.06,.02,1.8,.07,.02,1.0);
 labelMesh('210 · RESERVA',3.7,.60,-9,3.02,-4.43);labelMesh('REPOSIÇÃO 211',3.1,.49,-9,2.72,1.60);
 // One actual replenishment pallet on a low cart, travels only when the engine replenishes.
 replenCart=new T.Group();box(replenCart,'#317a9b',0,.14,0,.89,.18,.66);box(replenCart,'#313e42',-.39,.45,0,.08,.68,.06);box(replenCart,'#313e42',-.39,.8,0,.09,.09,.44);for(const x of [-.31,.31])for(const z of [-.27,.27]){const w=new T.Mesh(new T.CylinderGeometry(.105,.105,.07,12),mat('#343b3d'));w.rotation.x=Math.PI/2;w.position.set(x,.095,z);replenCart.add(w);}
 const carton=makeCarton(paper);carton.position.y=.24;replenCart.add(carton);g.add(replenCart);replenCart.visible=false;
 scene.add(g);const worker=root.children.find(o=>o.name.startsWith('Separador')&&!o.name.startsWith('Separadora'));if(worker){const p=worker.clone(true);p.position.set(-8.05,0,1.35);p.rotation.y=-Math.PI/2;scene.add(p);}
 return g;
}
function route(points,t){t=Math.max(0,Math.min(1,t));const q=t*(points.length-1),i=Math.min(points.length-2,Math.floor(q)),f=q-i;return {x:T.MathUtils.lerp(points[i][0],points[i+1][0],f),z:T.MathUtils.lerp(points[i][1],points[i+1][1],f),a:-Math.atan2(points[i+1][1]-points[i][1],points[i+1][0]-points[i][0])};}
function pose(obj,p,y=0){obj.position.set(p.x,y,p.z);obj.rotation.y=p.a;}
function usePhase(){
 const snap=snapshot(s),p=snap.progress,ph=s.phase,order=activeOrder(s),v=activeVolume(s);
 // One moving carton corresponds to the active volume. No fake conveyor animation.
 volume.visible=['pick','belt','conference','blocked'].includes(ph);
 if(ph==='pick'){volume.position.set(-4.75,.89,.09);volume.scale.setScalar(.75+.25*p);}
 else if(ph==='belt'){volume.scale.setScalar(1);const q=route([[-4.15,-.52],[-2.65,-.52],[-1.1,-.52],[-.38,-1.47]],p);volume.position.set(q.x,.93,q.z);}
 else if(ph==='conference'||ph==='blocked'){volume.scale.setScalar(1);volume.position.set(-.43,.93,-2.02);}
 // The inspected cartons visibly accumulate in the consolidation zone.
 const checked=order?.volumes.filter(v=>v.status==='checked').length||0;
 checkedVolumes.forEach((o,i)=>{o.visible=i<checked;o.position.set(1.25+(i%3)*.61,.35,1.2+Math.floor(i/3)*.56);});
 stage.visible=['staging','load'].includes(ph)&&!(ph==='load'&&p>.29);
 carry.visible=ph==='load'&&p>=.29&&p<.84;
 truckCargo.forEach((o,i)=>o.visible=i===0&&((ph==='load'&&p>=.84)||ph==='depart'));
 const out=['depart','done','arrive'].includes(ph);truck.visible=ph!=='done';truck.position.z=truck.userData.baseZ-(ph==='depart'?9*p:ph==='arrive'?9*(1-p):0);
 fork.position.set(-.45,0,2.7);fork.rotation.y=.087;
 if(ph==='load'){
   if(p<.29){const q=route([[-.45,2.7],[.9,2.9],[1.7,2.9]],p/.29);pose(fork,q);}
   else if(p<.43){const q=route([[1.7,2.9],[.9,2.9],[2.0,2.9]],(p-.29)/.14);pose(fork,q);fork.rotation.y=0;}
   else if(p<.84){const q=route([[2,2.9],[3.9,2.9],[3.9,1.0],[3.9,-1.4],[3.9,-3.75]],(p-.43)/.41);pose(fork,q);}
   else{const q=route([[3.9,-3.75],[3.9,-1.4],[3.9,2.9],[1.1,2.9],[-.45,2.7]],(p-.84)/.16);pose(fork,q);}
 }
 if(forkCarriage)forkCarriage.position.y=ph==='load'&&p>.29&&p<.84?.14:0;
 replenCart.visible=ph==='replenish';if(replenCart.visible){const q=route([[-9.1,1.6],[-9.1,3.15],[-7.5,3.15],[-6.05,3.15],[-5.9,1.68]],p);pose(replenCart,q);}
 reserveBoxes.forEach((a,k)=>a.forEach((o,i)=>o.visible=i<s.reserve[SKUS[k]]));
}
function updateUI(force=false){
 const a=snapshot(s),o=activeOrder(s),v=activeVolume(s),ph=s.phase;
 set('live',ph==='done'?'Turno concluído':ph==='blocked'?'Ação necessária':running?'Em operação':'Pausado');el('lamp').classList.toggle('running',running&&ph!=='blocked'&&ph!=='done');
 set('play',ph==='done'?'Turno concluído':running?'Ⅱ Pausar':'▶ '+(s.t?'Continuar':'Iniciar turno'));el('play').disabled=!ready||ph==='done'||ph==='blocked';
 set('order',ph==='done'?'2 cargas concluídas':o.id);set('destination',ph==='done'?'Todos os volumes expedidos':o.destination);set('status',ph==='done'?'Concluído':ph==='blocked'?'Bloqueado':o.status==='staging'?'Staging':o.status==='loaded'?'Carregado':'Em processo');el('status').classList.toggle('blocked',ph==='blocked');
 for(const k of ['picked','checked','loaded'])set(k,a[k]+'/'+a.total);
 set('phase',LABELS[ph]);set('phaseScene',LABELS[ph]);set('volume',v?v.id+' · '+v.sku+' · '+v.qty+' N':o?.id||'—');set('clock',fmtTime(s.t));el('taskProgress').style.width=pct(a.progress);el('progress').style.width=pct(a.loaded/a.total);
 el('divergence').disabled=!ready||s.inject||s.phase==='blocked'||s.phase==='done'||!v;el('recheck').disabled=!ready||s.phase!=='blocked';
 const sig=JSON.stringify([s.reserve,s.pick]);if(force||el('stockRows').dataset.sig!==sig){el('stockRows').dataset.sig=sig;el('stockRows').replaceChildren(...SKUS.map(k=>{const tr=document.createElement('tr');for(const v of [k,s.reserve[k],s.pick[k]]){const td=document.createElement('td');td.textContent=v;tr.append(td);}return tr;}));}
 const eventsig=s.events.map(e=>e.t+e.text).join('|');if(force||el('eventList').dataset.sig!==eventsig){el('eventList').dataset.sig=eventsig;el('eventList').replaceChildren(...s.events.map(e=>{const li=document.createElement('li'),time=document.createElement('time'),span=document.createElement('span');time.textContent=fmtTime(e.t);span.textContent=e.text;li.append(time,span);return li;}));set('eventCount',s.events.length);}
}
const cameras={all:{target:[-2.5,.4,-1.5],offset:[20,15,23]},stock:{target:[-8.4,1.0,-.5],offset:[6,4.4,7]},pick:{target:[-4.3,1,-.6],offset:[5.5,3.5,6]},check:{target:[-.5,1,-1.55],offset:[5.1,3.4,5.1]},dock:{target:[3.5,.65,-1.45],offset:[7,5.8,8.2]}};
function setCamera(key){cameraMode=key;const c=cameras[key];if(!c)return;const factor=cam.aspect<.9?(key==='all'?1.25:1.11):1;controls.target.set(...c.target);cam.position.copy(controls.target).add(new T.Vector3(...c.offset).multiplyScalar(factor));controls.update();for(const b of document.querySelectorAll('[data-camera]')){b.classList.toggle('active',b.dataset.camera===key);b.setAttribute('aria-pressed',String(b.dataset.camera===key));}}
function resize(){if(!renderer)return;const w=viewport.clientWidth,h=viewport.clientHeight;if(w&&h){renderer.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();}}
function pauseError(message){running=false;ready=false;cancelAnimationFrame(renderId);const load=el('loading');load.hidden=false;load.replaceChildren();const h=document.createElement('strong'),p=document.createElement('span'),button=document.createElement('button');h.textContent='O CD 3D não conseguiu abrir';p.textContent=message+' Nenhuma versão 2,5D será exibida.';button.textContent='Tentar novamente';button.addEventListener('click',()=>location.reload());load.append(h,p,button);updateUI(true);set('live','3D indisponível');}
function animate(now){
 renderId=requestAnimationFrame(animate);
 const dt=Math.min(.10,Math.max(0,(now-(prev||now))/1000));prev=now;if(running&&s.phase!=='blocked'&&s.phase!=='done')step(s,dt*speed);if(s.phase==='done'||s.phase==='blocked')running=false;
 if(now-lastUI>100||lastPhase!==s.phase){updateUI();lastUI=now;lastPhase=s.phase;}
 usePhase();controls.update();renderer.render(scene,cam);
}
async function init(){
 try{
  renderer=new T.WebGLRenderer({antialias:!mobile,powerPreference:'default',failIfMajorPerformanceCaveat:false});renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;renderer.setPixelRatio(Math.min(devicePixelRatio,mobile?1.2:1.7));renderer.shadowMap.enabled=!mobile;renderer.shadowMap.type=T.PCFSoftShadowMap;viewport.prepend(renderer.domElement);renderer.domElement.setAttribute('aria-label','Centro de distribuição 3D interativo');
  renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();pauseError('A aceleração gráfica foi interrompida.');});
  cam=new T.PerspectiveCamera(43,1,.06,120);controls=new OrbitControls(cam,renderer.domElement);controls.enableDamping=true;controls.minDistance=2.7;controls.maxDistance=58;controls.maxPolarAngle=Math.PI*.487;
  scene.add(new T.HemisphereLight(0xf8fcff,0x788d7d,2.18));const sun=new T.DirectionalLight(0xffedd5,2.7);sun.position.set(4,13,10);sun.castShadow=!mobile;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-17,right:17,top:17,bottom:-17,near:.5,far:45});sun.shadow.normalBias=.025;sun.shadow.bias=-.0004;scene.add(sun);const fill=new T.DirectionalLight(0xb8d9ff,.65);fill.position.set(-7,5,-10);scene.add(fill);
  resize();setCamera('all');new ResizeObserver(resize).observe(viewport);
  const res=await fetch('./assets/CD-Separacao.glb.gz');if(!res.ok||!res.body||typeof DecompressionStream==='undefined')throw Error('Não foi possível carregar o modelo Blender.');const data=await new Response(res.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();const gltf=await new GLTFLoader().parseAsync(data,'');root=gltf.scene;scene.add(root);
  const find=prefix=>root.children.find(o=>o.name.startsWith(prefix));truck=find('Caminhão')||find('Caminho');fork=find('Empilhadeira');const staging=find('Staging'),belt=find('Esteira');if(!truck||!fork||!staging||!belt)throw Error('Modelo Blender incompleto');
  truck.userData.baseZ=truck.position.z;truckCargo=truck.children.filter(o=>o.name.startsWith('Carga'));for(const o of truckCargo)o.visible=false;
  const pallets=staging.children.filter(o=>/^Palete/.test(o.name));pallets.forEach(o=>o.visible=false);stage=pallets[0];if(!stage)throw Error('Palete ausente');stage.visible=false;
  belt.children.filter(o=>o.name.startsWith('Volume')).forEach(o=>o.visible=false);forkCarriage=fork.children.find(o=>o.name.startsWith('Carro'));carry=stage.clone(true);carry.position.set(1.66,.10,0);carry.visible=false;(forkCarriage||fork).add(carry);
  const concrete=texture('concrete'),paper=texture('paper');applyModelTextures(concrete,paper);buildReserve(concrete,paper);
  volume=makeCarton(paper);volume.visible=false;scene.add(volume);for(let i=0;i<6;i++){const q=makeCarton(paper);q.scale.setScalar(.86);q.visible=false;scene.add(q);checkedVolumes.push(q);}
  scene.traverse(o=>{if(o.isMesh&&!o.material.transparent){o.castShadow=!mobile;o.receiveShadow=!mobile;}});if(mobile){shadow(scene,-4.8,-2.45,3.9,2.2);shadow(scene,-4.8,.2,3.7,1.5);shadow(scene,-.4,-2,3.3,1.5);shadow(scene,-9,-1.2,3.4,5.2);}
  ready=true;el('loading').hidden=true;el('reset').disabled=false;updateUI(true);usePhase();renderer.render(scene,cam);renderId=requestAnimationFrame(animate);
  window.cdDiagnostics={snapshot:()=>({...snapshot(s),ready,running,speed,drawCalls:renderer.info.render.calls,triangles:renderer.info.render.triangles,camera:cameraMode,reserve:{...s.reserve},picking:{...s.pick},phase:s.phase})};
 }catch(e){console.error(e);pauseError(e.message||'Falha ao criar a cena.');}
}
for(const b of document.querySelectorAll('[data-camera]'))b.addEventListener('click',()=>{if(ready)setCamera(b.dataset.camera);});
for(const b of document.querySelectorAll('[data-speed]'))b.addEventListener('click',()=>{speed=+b.dataset.speed;document.querySelectorAll('[data-speed]').forEach(y=>{y.classList.toggle('active',y===b);y.setAttribute('aria-pressed',String(y===b));});});
el('play').addEventListener('click',()=>{if(!ready||s.phase==='blocked'||s.phase==='done')return;running=!running;updateUI(true);});
el('reset').addEventListener('click',()=>{if(!ready)return;s=createState();running=false;lastPhase='';updateUI(true);usePhase();});
el('divergence').addEventListener('click',()=>{if(markDivergence(s))updateUI(true);});
el('recheck').addEventListener('click',()=>{if(recheck(s)){running=true;updateUI(true);}});
el('fullscreen').addEventListener('click',async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else if(viewport.requestFullscreen)await viewport.requestFullscreen();}catch(e){console.warn('Tela cheia indisponível',e);}});
document.addEventListener('visibilitychange',()=>{if(document.hidden)running=false;prev=0;});
init();
