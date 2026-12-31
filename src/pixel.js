import {createPixelState,advancePixel,pixelAt,CREW} from './pixel-model.js';
import {createPixelArt,project} from './pixel-art.js';
import {createCityArt,cityProject} from './pixel-city.js';
import {toggleInterdiction} from './pixel-operations.js';
const $=id=>document.getElementById(id),canvas=$('canvas'),world=$('world');
let state=createPixelState(),data=pixelAt(state),running=true,speed=4,selected='reach',following=false,showLabels=true,showRoutes=true,roof=false,cityClock=0,last=0,lastUI=0,rendered=0;
const art=createPixelArt(canvas);let city=null;const cam={x:0,y:0,zoom:.5},target={...cam};let mode='district',drag=null,frameId;
const viewPoints={world:{x:-8,z:-17,zoom:.37},district:{x:-16,z:0,zoom:.69},rialma:{x:28,z:5,zoom:1.55},ceres:{x:-20,z:-64,zoom:1.60},overview:{x:-44,z:12,zoom:1},receiving:{x:-51,z:2,zoom:2.1},storage:{x:-46,z:35,zoom:2.1},picking:{x:-28,z:7,zoom:2.0}};
function scaleFor(){
 const screenW=canvas.width,screenH=canvas.height;return mode==='region'?Math.max(.10,Math.min(screenW/2500,screenH/1510)):Math.max(.14,Math.min(screenW/1970,screenH/1090));
}
function view(which,instant=false){
 mode=which;following=false;if(['receiving','storage','picking'].includes(which)){roof=false;$('roof').setAttribute('aria-pressed','false');}const base=scaleFor();
 if(which==='region'){
  if(!city)city=createCityArt(canvas);
  target.zoom=base*(matchMedia('(max-width:760px)').matches?1.42:1.06);target.x=0;target.y=0;
 }else{const v=viewPoints[which],p=project(v.x,v.z,which==='storage'?2:0);
  target.zoom=Math.max(which==='world'&&matchMedia('(max-width:760px)').matches?.10:.15,base*v.zoom*(matchMedia('(max-width:760px)').matches&&!['overview','district','world'].includes(which)?1.45:1));target.x=-p[0]*target.zoom;target.y=-p[1]*target.zoom+(['world','district'].includes(which)?38:['rialma','ceres'].includes(which)?58:which==='overview'?-12:4);}
 $('geoCredit').hidden=which!=='region';$('districtCredit').hidden=which==='region';
 if(instant)Object.assign(cam,target);
 for(const b of document.querySelectorAll('[data-view]'))b.classList.toggle('active',b.dataset.view===which);
 updateFollow();
}
function resize(){
 const rect=world.getBoundingClientRect(),ratio=Math.min(1,1100/Math.max(1,rect.width));canvas.width=Math.max(200,Math.round(rect.width*ratio));canvas.height=Math.max(200,Math.round(rect.height*ratio));const keep=following,prevZoom=target.zoom;view(mode,true);if(keep){following=true;target.zoom=Math.max(prevZoom,scaleFor()*2.1);updateFollow();}
}
function updateFollow(){const b=$('follow');b.setAttribute('aria-pressed',String(following));b.textContent=following?'Parar de acompanhar':'Acompanhar na câmera';}
const initialNote='As rotas desviam dos obstáculos e os paletes acompanham os garfos.';
const text=(id,v)=>{const el=$(id);if(el.textContent!==String(v))el.textContent=v;};
const clock=t=>[Math.floor((t+1e-7)/3600+6)%24,Math.floor((t+1e-7)/60)%60,Math.floor(t+1e-7)%60].map(v=>String(v).padStart(2,'0')).join(':');
function setSelected(id,camera=false){
 selected=id;if(camera){roof=false;$('roof').setAttribute('aria-pressed','false');}if(camera&&mode==='region')view('overview',true);following=camera;$('detail').hidden=false;if(camera){target.zoom=Math.max(target.zoom,Math.max(.8,scaleFor()*2.2));}
 if(matchMedia('(max-width:760px)').matches&&camera)togglePanel(false);updateFollow();ui();
}
function togglePanel(on){$('panel').hidden=!on;$('panelToggle').setAttribute('aria-expanded',String(on));}
const rows=new Map();
for(const p of data.inbound.pallets){
 const row=document.createElement('div');row.className='pallet';const main=document.createElement('div'),name=document.createElement('b'),address=document.createElement('small'),status=document.createElement('em');name.textContent=p.id;address.textContent=p.address;main.append(name,address);row.append(main,status);rows.set(p.id,{row,status});$('palletRows').append(row);
}
const teamRows=new Map();
for(const p of CREW){
 const button=document.createElement('button');button.className='person';button.setAttribute('aria-pressed','false');const avatar=document.createElement('span');avatar.className='avatar';avatar.style.background=p.color;avatar.textContent=p.name[0];const group=document.createElement('span'),name=document.createElement('strong'),task=document.createElement('small'),counter=document.createElement('span');name.textContent=p.name+' · '+p.role;counter.className='counter';group.append(name,task);button.append(avatar,group,counter);button.onclick=()=>setSelected(p.id);$('teamRows').append(button);teamRows.set(p.id,{button,task,counter});
}
function ui(){
 const {inbound,n,t}=data;const ph=inbound.physics;const blocked=inbound.rider.blocked||inbound.reach.blocked;text('attachments',ph.attachments);text('placements',ph.placements);text('routesCount',ph.replans);text('stops',ph.stops);text('physicsStatus',blocked?'Aguardando passagem':inbound.obstacle?'Área interditada':'Rota livre');$('physicsStatus').classList.toggle('blocked',blocked);$('barrier').setAttribute('aria-pressed',String(!!inbound.obstacle));$('barrier').textContent=inbound.obstacle?'Liberar área':'Interditar área';text('stored',inbound.stored+'/3');text('progress',inbound.stored+'/3');text('checked',n.checked+'/'+n.total);text('picked',n.picked+'/'+n.total);text('shipped',n.loaded+'/'+n.total);text('clock',clock(t));text('dtSent',n.trips.length+'/2');text('dtDelivered',n.delivered+'/2');$('progressBar').style.width=(inbound.stored/3*100)+'%';
 text('play',data.done?'✓ Concluído':running?'Ⅱ Pausar':'▶ Iniciar');$('play').disabled=data.done;$('lamp').classList.toggle('paused',!running);
 text('status',data.done?'Turno concluído':running?'Turno ativo · '+(n.activeCount+Number(inbound.inspector.scanning||inbound.inspector.walking)+Number(inbound.rider.moving)+Number(inbound.reach.moving))+' atividades':'Turno pausado');
 for(const p of inbound.pallets){const e=rows.get(p.id);e.status.textContent=p.state;e.row.classList.toggle('done',p.stored);}
 for(const a of data.actors){const e=teamRows.get(a.id);e.task.textContent=a.task;e.counter.textContent=a.done;e.button.setAttribute('aria-pressed',String(a.id===selected));}
 const a=data.actors.find(p=>p.id===selected);if(a){
  $('detail').hidden=false;const detail=$('workerDetails'),sig=a.id+a.task+a.done+a.address;if(detail.dataset.sig!==sig){detail.dataset.sig=sig;const title=document.createElement('strong');title.textContent=a.name+' · '+a.role;const task=document.createElement('div');task.textContent=a.task;const done=document.createElement('div');done.textContent='Concluídos: '+a.done;detail.replaceChildren(title,task,done);if(a.address){const x=document.createElement('div');x.textContent='Destino: '+a.address;detail.append(x);}}
 }updateFollow();
}
function zoom(f,px=canvas.width/2,py=canvas.height/2){
 following=false;const z=Math.max(mode==='region'||(mode==='world'&&matchMedia('(max-width:760px)').matches)?.10:.13,Math.min(mode==='region'?4.0:2.7,target.zoom*f));const dx=px-canvas.width/2,dy=py-canvas.height/2,k=z/target.zoom;target.x=dx-(dx-target.x)*k;target.y=dy-(dy-target.y)*k;target.zoom=z;updateFollow();
}
function local(e){const rect=canvas.getBoundingClientRect();return [(e.clientX-rect.left)*canvas.width/rect.width,(e.clientY-rect.top)*canvas.height/rect.height];}
function actorAt(x,y){
 if(mode==='region'){if(city){const [cx,cy]=city.sitePoint;if(Math.hypot(cx*cam.zoom+canvas.width/2+cam.x-x,cy*cam.zoom+canvas.height/2+cam.y-y)<Math.max(25,40*cam.zoom))view('overview');}return null;}
 const hits=data.actors.map(a=>{const z=a.id==='reach'?Math.max(1.3,a.lift*.5):1.1,p=project(a.x,a.z,z);return{id:a.id,d:Math.hypot(p[0]*cam.zoom+canvas.width/2+cam.x-x,p[1]*cam.zoom+canvas.height/2+cam.y-y)};}).sort((a,b)=>a.d-b.d);
 return hits[0]?.d<Math.max(16,27*cam.zoom)?hits[0].id:null;
}
const pointers=new Map();let pinch=null;
canvas.addEventListener('pointerdown',e=>{canvas.setPointerCapture(e.pointerId);const p=local(e);pointers.set(e.pointerId,p);if(pointers.size===1){drag={start:p,last:p,moved:false};}else if(pointers.size===2){const [a,b]=[...pointers.values()];pinch={d:Math.hypot(a[0]-b[0],a[1]-b[1])};drag=null;}});
canvas.addEventListener('pointermove',e=>{if(!pointers.has(e.pointerId))return;const p=local(e);pointers.set(e.pointerId,p);
 if(pointers.size===2&&pinch){const [a,b]=[...pointers.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinch.d>1)zoom(d/pinch.d,(a[0]+b[0])/2,(a[1]+b[1])/2);pinch.d=d;}
 else if(drag){const dx=p[0]-drag.last[0],dy=p[1]-drag.last[1];if(Math.hypot(p[0]-drag.start[0],p[1]-drag.start[1])>3)drag.moved=true;if(drag.moved){target.x+=dx;target.y+=dy;cam.x=target.x;cam.y=target.y;following=false;updateFollow();}drag.last=p;}});
function release(e){const p=local(e);if(drag&&!drag.moved&&pointers.size===1){const id=actorAt(...p);if(id){setSelected(id);if(matchMedia('(max-width:760px)').matches)togglePanel(true);}}pointers.delete(e.pointerId);drag=null;pinch=null;}
canvas.addEventListener('pointerup',release);canvas.addEventListener('pointercancel',e=>{pointers.delete(e.pointerId);drag=null;pinch=null;});canvas.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(-e.deltaY*.0014),...local(e));},{passive:false});
$('play').onclick=()=>{running=!running;ui();};$('speed').onclick=()=>{speed=[1,2,4,8,16][([1,2,4,8,16].indexOf(speed)+1)%5];text('speed',speed+'×');};
$('reset').onclick=()=>{state=createPixelState();data=pixelAt(state);cityClock=0;running=false;text('physicsNote',initialNote);ui();paint();};
$('routes').onclick=()=>{showRoutes=!showRoutes;$('routes').setAttribute('aria-pressed',String(showRoutes));};
$('barrier').onclick=()=>{if(['region','world','district','rialma','ceres'].includes(mode))view('overview');const q=toggleInterdiction(state.physical);data=pixelAt(state);text('physicsNote',!q.accepted?'Aguarde o equipamento sair da zona; não é seguro inserir o obstáculo agora.':q.enabled?'Área interditada: o planejamento recalcula o caminho.':'Área liberada: circulação normal.');ui();};
$('zoomOut').onclick=()=>zoom(.8);$('zoomIn').onclick=()=>zoom(1.25);$('center').onclick=()=>view(mode==='region'?'region':'district');
$('roof').onclick=()=>{if(mode==='region')view('district');roof=!roof;$('roof').setAttribute('aria-pressed',String(roof));};
$('labels').onclick=()=>{showLabels=!showLabels;$('labels').setAttribute('aria-pressed',String(showLabels));};
$('follow').onclick=()=>{if(following){following=false;updateFollow();}else setSelected(selected,true);};
$('panelToggle').onclick=()=>togglePanel($('panel').hidden);for(const b of document.querySelectorAll('[data-view]'))b.onclick=()=>view(b.dataset.view);
new ResizeObserver(resize).observe(world);if(matchMedia('(max-width:760px)').matches){mode='district';togglePanel(false);}
function paint(){if(mode==='region'&&city)city.render({...data,t:cityClock},cam,showLabels);else art.render({...data,showRoutes,showLabels,roof,cityTime:cityClock,districtLabels:['world','district','rialma','ceres'].includes(mode)||cam.zoom<.27,worldLabels:mode==='world'||cam.zoom<.25},cam,selected,showLabels);}
resize();ui();function loop(now){
 const dt=Math.min(.08,Math.max(0,(now-(last||now))/1000));last=now;
 if(running){advancePixel(state,dt*speed);data=pixelAt(state);cityClock=data.t;if(data.done)running=false;}else if(data.done)cityClock+=dt*4;
 if(following){const a=data.actors.find(p=>p.id===selected);if(a){const p=project(a.x,a.z,a.id==='reach'?(a.lift||0)*.56:0);target.x=-p[0]*target.zoom;target.y=-p[1]*target.zoom;}}
 const blend=1-Math.exp(-dt*9);for(const key of ['x','y','zoom'])cam[key]+=(target[key]-cam[key])*blend;
 paint();rendered++;
 if(now-lastUI>145){lastUI=now;ui();}
 frameId=requestAnimationFrame(loop);
}
window.pixelDiagnostics={snapshot:()=>({data,running,speed,selected,following,mode,roof,rendered,city:city?.stats,world:art.stats(),camera:{...cam},scale:canvas.width}),seek:t=>{state=createPixelState();advancePixel(state,Math.max(0,t));data=pixelAt(state);running=false;cityClock=data.t;text('physicsNote',initialNote);ui();paint();return data;}};
document.addEventListener('visibilitychange',()=>{if(document.hidden)running=false;last=0;});
frameId=requestAnimationFrame(loop);
