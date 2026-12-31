import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {warehouse} from './warehouse.js';
import {buildDistrict} from './district.js';
import {buildCampus} from './campus.js';
import {CAMPUS_SECTORS,CAMPUS_BOUNDS} from './campus-layout.js';
import {collider,contacts as detectContacts,spatialIndex,permitted,intersects,settleOn} from './physics.js';
import {articulate,act,grip,handPosition} from './actors.js';
import {STAGE,FORK,track,loading,slotWorld,ease,walkTrack,turn} from './motion.js';
import {createState,step,snapshot,activeOrder,activeVolume,volumeAt,markDivergence,recheck,LABELS} from './network.js';
import {SKUS} from './engine.js';
import {buildPutaway} from './putaway-scene.js';
import {putawayAt,putawayBodies,putawayAllowed} from './putaway.js';
import {inboundAt,MANIFEST} from './inbound.js';
const $=id=>document.getElementById(id),mobile=matchMedia('(max-width:640px)').matches;let state=createState(),running=false,speed=1,ready=false,follow=false,last=0,frame=0,lastUI=0,world,district,campus,renderer,cam,controls,fork,truck,crew={},wheels=[],truckWheels=[],stockCart,forkCarriage,truckCargo=[],truckDoors,tripVehicles=[],stockPackage,lastPhase='',cameraTarget=new T.Vector3(),cameraPosition=new T.Vector3(),transition=false,previousFork=null,collisionHit=null,wheelAngle=0,physicalIndex,physicalBodies=[],physicalHits=[],carrier=null,putawayScene,livePutaway,followPal=false;
const scene=new T.Scene();scene.background=new T.Color('#b7c9c3');scene.fog=new T.Fog('#b7c9c3',550,1080);
const set=(id,v)=>{if($(id).textContent!==String(v))$(id).textContent=v;};
const clock=t=>[Math.floor(t/3600+6)%24,Math.floor(t/60)%60,Math.floor(t)%60].map(x=>String(x).padStart(2,'0')).join(':');
function worker(name,x,z,yaw){const source=crew[name];if(!source)return;source.base.set(x,0,z);source.yaw=yaw;act(source,[x,z],yaw,'idle',0)}
function pose(r,k,p,t,mode='walk'){const q=walkTrack(k,p);act(r,[q.x,q.z],q.yaw,mode,t,0,q);return q;}
function updateScene(){
 const a=snapshot(state),L=state.lanes,t=state.t,o=activeOrder(state),dock=L.dock,ph=dock?.phase||(state.phase==='done'?'done':'work'),p=dock?dock.elapsed/dock.duration:0;
 for(const r of Object.values(crew))act(r,[r.base.x,r.base.z],r.yaw,'idle',t);
 carrier=null;const tableTop=1.075,beltTop=1.067;
 for(const obj of Object.values(world.parcels)){obj.visible=false;obj.userData.carrier=null;obj.scale.setScalar(.9);obj.rotation.y=0;}
 const use=(name,visible=true)=>{world.active=world.parcels[name];world.active.visible=visible;return world.active;};
 const progress=j=>j?j.elapsed/j.duration:0;
 const contacts=(r,box,yaw,low=0)=>{const base=new T.Vector3(...box),off=(x,y,z)=>new T.Vector3(x,y,z).applyAxisAngle(new T.Vector3(0,1,0),yaw).add(base);grip(r,off(-.22,.12,-.17),off(.22,.12,-.17),low);};
 const carry=(r,k,p,from,to,t,initialYaw=0,finalYaw=0)=>{
  carrier=r;world.active.userData.carrier=Object.keys(crew).find(k=>crew[k]===r);const q=pose(r,k,p,t,'carry'),dir=new T.Vector3(Math.sin(q.yaw),0,Math.cos(q.yaw));
  const body=new T.Vector3(q.x,1.00,q.z).addScaledVector(dir,.46);contacts(r,body.toArray(),q.yaw);
  // The centre of the rear contact surface follows the actual glove anchors.
  const held=handPosition(r,'L').add(handPosition(r,'R')).multiplyScalar(.5).addScaledVector(dir,.17);held.y-=.12;
  const w=p<.19?ease(p/.19):p>.80?ease((1-p)/.20):1,base=p<.19?from:to;
  const yaw=p<.19?turn(initialYaw,q.yaw,p/.19):p>.80?turn(finalYaw,q.yaw,(1-p)/.20):q.yaw;
  const pos=held.toArray().map((v,i)=>v*w+base[i]*(1-w));
  if(from[0]<-5.8&&from[1]>1.2){const clear=ease((-5.0-pos[0])/.15);pos[1]=Math.max(pos[1],from[1]*clear+pos[1]*(1-clear));}
  // Place above the jack handle, then lower vertically into its deck.
  if(from[0]<-4.5&&from[1]<.3&&p<.45){
   if(p<.19){const f=ease((p-.10)/.09);pos[0]=from[0]+(held.x-from[0])*f;pos[2]=from[2]+(held.z-from[2])*f;pos[1]=from[1]+(1.25-from[1])*ease(p/.10);}
   else pos[1]=Math.max(pos[1],1.25+(pos[1]-1.25)*ease((p-.32)/.13));
  }
  if(to[0]<-4.5&&to[1]<.3&&p>.29){const lift=ease((p-.29)/.12);pos[1]=Math.max(pos[1],pos[1]+(1.25-pos[1])*lift);if(p>.80){const f=ease((p-.80)/.12);pos[0]=held.x+(to[0]-held.x)*f;pos[2]=held.z+(to[2]-held.z)*f;pos[1]=p<.92?1.25:1.25+(to[1]-1.25)*ease((p-.92)/.08);}}

  // Lift off the support before translating; approach the destination from above.
  const footprint=collider('teste',pos[0],0,pos[2],.30*world.active.scale.x,1,.225*world.active.scale.x,yaw);
  for(const c of physicalIndex.query(footprint)){const top=c.y+c.hy;if(c.hy<=.085&&c.hx>.25&&c.hz>.09&&top>pos[1]&&top-pos[1]<.52&&intersects({...footprint,y:c.y,hy:.01},{...c,y:c.y},.002))pos[1]=top;}
  if(to[1]<.9&&to[0]>9&&p>.80){const fixed=turn(q.yaw,finalYaw,ease((p-.80)/.06));world.active.rotation.y=fixed;const f=ease((p-.80)/.12);pos[0]=held.x+(to[0]-held.x)*f;pos[2]=held.z+(to[2]-held.z)*f;pos[1]=p<.92?Math.max(held.y,to[1]+.48):Math.max(to[1],(to[1]+.48)*(1-ease((p-.92)/.08))+to[1]*ease((p-.92)/.08));}
  else world.active.rotation.y=yaw;
  if(p>.98){const landing=settleOn(to[1],(p-.98)/.02*.16,.012);pos[0]=to[0];pos[1]=landing;pos[2]=to[2];world.active.rotation.y=finalYaw;}
  world.active.position.set(...pos);
  const low=Math.max(0,Math.min(1,(.94-pos[1])/.72));contacts(r,pos,q.yaw,low);
 };

 // Receiving has its own manifest and isolated aisle, and runs alongside the V7 lanes.
 const inbound=inboundAt(t),idx=inbound.index,fromX=-27+(idx-1)*.82,toX=-21+(idx-1)*.82,storeX=-23.5+(idx-1)*1.08;
 const returning=inbound.phase==='return',transferring=inbound.phase==='transfer',putaway=inbound.phase==='putaway';
 world.arriving.forEach((o,i)=>o.visible=i>idx||i===idx&&['waiting','inspect'].includes(inbound.phase));
 world.received.forEach((o,i)=>o.visible=i===idx&&inbound.phase==='store');
 world.stored.forEach((o,i)=>o.visible=i<inbound.stored);
 use('inbound',transferring||putaway);
 const start=[fromX,1.075,-4.70],end=[toX,1.075,-4.70],reserve=[storeX,1.075,-.34],first=[fromX,-4.14,Math.PI],last=[toX,-4.14,Math.PI],storedPose=[storeX,-.91,0];
 if(inbound.phase==='inspect'){act(crew.inbound,[fromX,-4.14],Math.PI,'scan',t,.45);}
 else if(transferring){carry(crew.inbound,[[0,first],[.19,first],[.28,[fromX-.60,-4.14,-Math.PI/2]],[.42,[fromX-.60,-3.12,0]],[.67,[toX,-3.12,Math.PI/2]],[.80,last],[1,last]],inbound.progress,start,end,t);}
 else if(inbound.phase==='store'){act(crew.inbound,[toX,-4.14],Math.PI,'scan',t,.2);}
 else if(putaway){carry(crew.inbound,[[0,last],[.19,last],[.31,[toX-.55,-4.14,-Math.PI/2]],[.46,[toX-.55,-2.45,0]],[.67,[storeX,-2.45,-Math.PI/2]],[.80,storedPose],[1,storedPose]],inbound.progress,end,reserve,t);}
 else if(returning){const nextX=-27+(Math.min(idx+1,2)-1)*.82;pose(crew.inbound,[[0,storedPose],[.24,[storeX,-2.45,Math.PI]],[.76,[nextX,-2.45,-Math.PI/2]],[1,[nextX,-4.14,Math.PI]]],inbound.progress,t);}
 else if(inbound.phase==='done')act(crew.inbound,[-26.18,-4.14],Math.PI,'idle',t);
 act(crew.returns,[25,-3.9],Math.PI,'scan',t,.35+.20*Math.sin(t*.8));
 act(crew.packing,[25,2.72],Math.PI,'pick',t,.35+.35*Math.sin(t*.65));
 act(crew.office,[-2,19],Math.PI,'scan',t,.2);
 const pickJob=L.pick;
 if(pickJob||state.readyVolume!==null){
  use('picking');world.active.position.set(-2.2,tableTop,-2.98);
  if(pickJob){const p=progress(pickJob),reach=Math.sin(Math.PI*p);
   pose(crew.picker,[[0,[-2.4,-4.85,Math.PI]],[.35,[-2.4,-5.24,Math.PI]],[.65,[-2.4,-5.24,Math.PI]],[1,[-2.4,-4.85,Math.PI]]],p,t,p>.35&&p<.65?'pick':'walk');
   act(crew.table,[-2.2,-2.43],Math.PI,'pick',t,reach);
  }
 }
 const feed=L.feed,transport=L.transport,receive=L.receive;
 if(feed||transport||receive||state.beltVolume!==null){
  use('conveyor');
  const start=[-2.2,tableTop,-2.98],entrance=[-1.2,beltTop,-.52],exit=[3.45,beltTop,-.52],end=[4.4,tableTop,-2.98],middle=[1.30,beltTop,-.52];
  if(feed){const p=progress(feed);
   if(p<.66)carry(crew.table,[[0,[-2.2,-2.43,Math.PI]],[.19,[-2.2,-2.43,Math.PI]],[.42,[-2.2,-1.55,0]],[.65,[-2.2,-.52,0]],[.80,[-1.79,-.52,Math.PI/2]],[1,[-1.79,-.52,Math.PI/2]]],p/.66,start,entrance,t);
   else {const f=(p-.66)/.34;world.active.position.set(...track([[0,entrance],[1,middle]],f));pose(crew.table,[[0,[-1.79,-.52,Math.PI/2]],[1,[-2.2,-2.43,Math.PI]]],f,t);}
  }else if(transport)world.active.position.set(...track([[0,middle],[1,exit]],progress(transport)));
  else if(receive){const p=progress(receive);
   if(p<.35){world.active.position.set(...exit);pose(crew.check,[[0,[4.4,-2.43,Math.PI]],[1,[4.02,-.52,-Math.PI/2]]],p/.35,t);}
   else carry(crew.check,[[0,[4.02,-.52,-Math.PI/2]],[.19,[4.02,-.52,-Math.PI/2]],[.38,[4.4,-.85,Math.PI]],[.80,[4.4,-2.43,Math.PI]],[1,[4.4,-2.43,Math.PI]]],(p-.35)/.65,exit,end,t);
  }else world.active.position.set(...exit);
  if(feed||transport)world.rollers.forEach(x=>x.rotation.y=t*5);
 }
 const checked=o?.volumes.filter(v=>v.status==='checked').length||0;
 const loaded=['load','depart'].includes(ph),staged=['staging','load','depart'].includes(ph);
 world.stage.visible=ph!=='done'&&ph!=='depart'&&ph!=='arrive'||ph==='depart';
 world.stage.position.set(STAGE.x,0,STAGE.z);world.stage.rotation.y=STAGE.yaw;
 world.boxes.forEach((x,i)=>x.visible=staged||i<checked);
 if(L.conference||state.blockedVolume!==null){
  use('conference');const p=progress(L.conference),reach=Math.sin(Math.PI*p);world.active.position.set(4.4,tableTop,-2.98);
  if(state.blockedVolume!==null||L.conference?.reject){act(crew.check,[4.4,-2.4],Math.PI,'scan',t,reach);}
  else if(p<=.30){act(crew.check,[4.4,-2.4],Math.PI,'scan',t,reach);}
  else{
   const dest=slotWorld(checked),from=[4.4,tableTop,-2.98],side=dest[0]<STAGE.x?-1:1;
   const drop=[dest[0]+side*.60,dest[2],-side*Math.PI/2],aisle=[drop[0],-1.62,Math.PI],back=[4.4,-2.43,Math.PI];
   if(p<.80)carry(crew.check,[[0,back],[.19,back],[.34,[5.65,-1.62,Math.PI/2]],[.68,[aisle[0],aisle[1],Math.PI/2]],[.80,drop],[1,drop]],(p-.3)/.5,from,dest,t,0,STAGE.yaw);
   else{world.active.position.set(...dest);world.active.rotation.y=STAGE.yaw;pose(crew.check,[[0,drop],[.24,[aisle[0],aisle[1],0]],[.78,[5.65,-1.62,-Math.PI/2]],[1,back]],(p-.8)/.2,t,'walk');}


  }
 }
 world.stock.forEach((arr,i)=>arr.forEach((x,j)=>x.visible=j<state.reserve[SKUS[i]]));
 stockCart.position.set(-4.88,0,1.5);stockCart.rotation.y=Math.PI;stockCart.visible=true;stockPackage.visible=false;
 if(L.replenish){
  use('replenishment',false);const p=progress(L.replenish),sku=SKUS.indexOf(L.replenish.sku),idx=state.reserve[L.replenish.sku]-1,source=world.stock[sku][idx],orig=source.position.toArray();
  const pickup=[-4.88,orig[2]-.91,Math.PI],home=[-4.88,1.5,Math.PI],stand=(x,z,yaw)=>[x-Math.sin(yaw)*.94,z-Math.cos(yaw)*.94,yaw];
  const homePose=stand(...home),pickupPose=stand(...pickup),grab=[-5.20,orig[2],-Math.PI/2],deposit=[-4.88,pickup[1]+.94,Math.PI];
  const travel=track([[0,home],[.20,pickup],[.42,pickup],[.66,home],[1,home]],p),[x,z,yaw]=travel;
  stockCart.position.set(x,0,z);stockCart.rotation.y=yaw;const person=stand(x,z,yaw);
  act(crew.replen,person,yaw,'push',t,0,{moving:p<.20||p>.42&&p<.66,distance:Math.abs(z-home[1])});
  stockCart.updateMatrixWorld(true);grip(crew.replen,stockCart.localToWorld(new T.Vector3(-.16,1.06,-.55)),stockCart.localToWorld(new T.Vector3(.16,1.06,-.55)));
  const cartBase=[pickup[0],.215,pickup[1]],cartEnd=[home[0],.215,home[1]],shelf=[-3.67,1.025,-5.12],shelfPose=[-4.35,-5.12,Math.PI/2];
  if(p>=.20&&p<.42){
   const f=(p-.20)/.22;source.visible=f<.18;world.active.visible=f>=.18&&f<.86;world.active.scale.setScalar(.93);
   if(f<.18)pose(crew.replen,[[0,pickupPose],[1,grab]],f/.18,t);
   else if(f<.86)carry(crew.replen,[[0,grab],[.19,grab],[.50,[-4.88,orig[2],Math.PI]],[.80,deposit],[1,deposit]],(f-.18)/.68,orig,cartBase,t,0,Math.PI);
   else pose(crew.replen,[[0,deposit],[1,pickupPose]],(f-.86)/.14,t);
   stockPackage.visible=f>=.86;
  }else if(p>=.42&&p<.66){source.visible=false;stockPackage.visible=true;}
  else if(p>=.66){
   source.visible=false;const f=(p-.66)/.34;world.active.visible=true;world.active.scale.setScalar(.93);
   const waypoint=[-4.12,2.45,Math.PI/2],past=[-4.12,.5,Math.PI],corner=[-4.35,-4.65,Math.PI];
   if(f<.78)carry(crew.replen,[[0,homePose],[.19,homePose],[.30,waypoint],[.47,past],[.69,corner],[.80,shelfPose],[1,shelfPose]],f/.78,cartEnd,shelf,t,Math.PI,0);
   else{carrier=null;world.active.position.set(...shelf);world.active.rotation.y=0;pose(crew.replen,[[0,shelfPose],[.24,corner],[.72,waypoint],[1,homePose]],(f-.78)/.22,t);}
  }


 }
 if(ph==='consolidate')pose(crew.leader,[[0,[13.6,5.5,Math.PI]],[.45,[13.0,-2.0,Math.PI]],[.7,[13.0,-2.0,-Math.PI/2]],[1,[13.6,5.5,0]]],p,t,'walk');
 let q={x:FORK.x,z:FORK.home,carriage:FORK.rest,pal:[STAGE.x,0,STAGE.z]};
 if(ph==='load')q=loading(p);
 if(ph==='load'){
   wheelAngle+=(q.z-(previousFork?.z??FORK.home))/.38;previousFork={x:q.x,z:q.z};
   world.stage.position.set(...q.pal);
 }else previousFork={x:FORK.x,z:FORK.home};

 fork.position.set(q.x,0,q.z);fork.rotation.y=STAGE.yaw;if(forkCarriage)forkCarriage.position.y=q.carriage;
 wheels.forEach(x=>x.rotation.z=x.userData.base+wheelAngle);
 const delta=ph==='depart'?-10*ease(p):ph==='arrive'?-10*(1-ease((p-11/15)/(4/15))):0;
 truck.visible=ph!=='done'&&state.phase!=='road'&&!(ph==='arrive'&&p<11/15);truck.position.set(11,-1.02,-10+delta);truckWheels.forEach(x=>x.rotation.x=x.userData.base+delta/.49);truckCargo.forEach(x=>x.visible=false);if(truckDoors)truckDoors.visible=ph==='depart';
 if(ph==='depart'){const end=loading(1);world.stage.position.set(end.pal[0],end.pal[1],end.pal[2]+delta);}
 if(ph==='arrive'||ph==='done'||state.phase==='road')world.stage.visible=false;
 tripVehicles.forEach((v,i)=>{const trip=a.trips.find(x=>x.id===v.id);v.model.visible=!!trip;if(!trip)return;v.model.position.set(trip.x,-1.02,trip.z);v.model.rotation.y=trip.yaw;v.wheels.forEach(w=>w.rotation.x=w.userData.base-trip.distance/.49);});

 livePutaway=putawayAt(t);putawayScene.update(livePutaway,t);
 district.update(t);physicalBodies=[...buildBodies(ph,p),...district.bodies(),...putawayBodies(livePutaway)];
 physicalHits=detectContacts(physicalBodies,physicalIndex,physicalAllow);

}
// Attachments share a collision owner; intentional supports touch, never duplicate.
// Actor envelope conservatively encloses torso and legs (hands handled by the load).
function buildBodies(ph,p){
 const result=[],put=(...args)=>result.push(collider(...args)),boxFrom=(id,obj,owner,kind,half=[.27,.216,.203])=>{const pos=obj.getWorldPosition(new T.Vector3()),q=obj.getWorldQuaternion(new T.Quaternion()),yaw=new T.Euler().setFromQuaternion(q,'YXZ').y;put(id,pos.x,pos.y+half[1],pos.z,...half,yaw,owner,kind)};
 for(const [name,r] of Object.entries(crew)){const {x,z}=r.person.position;put('pessoa '+name,x,.86,z,.24,.84,.19,r.person.rotation.y,'worker-'+name,'person');}
 const {x,z}=stockCart.position,yaw=stockCart.rotation.y;
 put('paleteira',x,.1075,z,.38,.1075,.53,yaw,'jack','jack');put('puxador',x-Math.sin(yaw)*.48,.66,z-Math.cos(yaw)*.48,.19,.54,.075,yaw,'jack','handle');
 if(stockPackage.visible)boxFrom('caixa na paleteira',stockPackage,'jack','carton',[.279,.223,.209]);
 const q=ph==='load'?loading(p):{x:FORK.x,z:FORK.home,carriage:FORK.rest};put('empilhadeira',fork.position.x,1.23,fork.position.z+.13,.69,1.22,1.33,0,'fork','vehicle');put('garfos',fork.position.x,.14+q.carriage,fork.position.z-1.86,.59,.045,.68,0,'fork','tines');
 if(world.stage.visible){const pos=world.stage.position;put('palete',pos.x,pos.y+.098,pos.z,.48,.098,.56,0,'stage','pallet');for(let i=0;i<world.boxes.length;i++)if(world.boxes[i].visible)boxFrom('volume palete '+i,world.boxes[i],'staged-'+i,'carton');}
 for(const [name,obj] of Object.entries(world.parcels))if(obj.visible){const person=obj.userData.carrier;boxFrom('volume '+name,obj,person?'worker-'+person:'parcel-'+name,'active',[.30*obj.scale.x,.24*obj.scale.x,.225*obj.scale.x]);}
 for(const [kind,list] of [['entrada',world.arriving],['recebido',world.received],['reserva recebida',world.stored]])for(let i=0;i<list.length;i++)if(list[i].visible)boxFrom(kind+' '+i,list[i],kind+i,'inventory');
 for(let i=0;i<world.stock.length;i++)for(let j=0;j<world.stock[i].length;j++)if(world.stock[i][j].visible)boxFrom('estoque '+i+' '+j,world.stock[i][j],'stock-'+i+'-'+j,'inventory',[.279,.223,.209]);
 for(const v of tripVehicles)if(v.model.visible){const {x,z}=v.model.position,yaw=v.model.rotation.y;put('caminhão em rota '+v.id,x-Math.sin(yaw)*3.4,.63,z-Math.cos(yaw)*3.4,1.44,1.65,3.37,yaw,'route-'+v.id,'truck');}
 // Truck sides, roof and floor use the current docked/arriving/departing transform.
 if(truck.visible){const tz=truck.position.z;put('baú lateral E',9.75,.95,tz-2.4,.11,1.10,2.4,0,'truck','truck');put('baú lateral D',12.25,.95,tz-2.4,.11,1.10,2.4,0,'truck','truck');put('piso do baú',11,-.025,tz-2.43,1.175,.065,2.43,0,'truck','support');put('teto do baú',11,2.22,tz-2.43,1.24,.05,2.43,0,'truck','truck');}
 return result;
}
function physicalAllow(a,b){
 if(putawayAllowed(a,b))return true;
 if((a.kind==='handle'&&b.id==='pessoa replen')||(b.kind==='handle'&&a.id==='pessoa replen'))return true;
 // Structural inventory is deliberately stored in rack bays and is stationary; only
 // moving bodies test against the stored cartons, which remain independent obstacles.
 if(a.kind==='inventory'&&b.kind==='structure'||b.kind==='inventory'&&a.kind==='structure')return true;
 if(a.owner==='truck'&&b.kind==='structure'||b.owner==='truck'&&a.kind==='structure')return true;
 return false;
}
function updateUI(){
 const a=snapshot(state),o=activeOrder(state),v=activeVolume(state);set('phase',collisionHit?'Colisão evitada · movimento interrompido':a.activeCount>1?a.activeCount+' atividades em paralelo':LABELS[state.phase]);set('order',state.phase==='done'?'Turno finalizado':o.id);set('destination',state.phase==='done'?'2 cargas concluídas':o.destination);set('parallelCount',a.activeCount+' simultâneas');set('queues',a.buffers.separation+' separação · '+a.buffers.conveyor+' esteira · '+a.buffers.blocked+' bloqueados');const names={replenish:'Abastecimento',pick:'Picking',feed:'Alimentação',transport:'Esteira',receive:'Recepção',conference:'Conferência',dock:'Expedição'};const signature=a.active.map(j=>j.lane+j.id+Math.floor(j.progress*100)).join('|');if($('lanes').dataset.sig!==signature){$('lanes').dataset.sig=signature;$('lanes').replaceChildren(...a.active.map(j=>{const li=document.createElement('div');li.className='lane';const name=document.createElement('strong');name.textContent=names[j.lane];const detail=document.createElement('small');detail.textContent=j.id||LABELS[j.phase];const line=document.createElement('i');line.style.width=Math.round(j.progress*100)+'%';li.append(name,detail,line);return li}));} const inbound=inboundAt(state.t);set('inboundCount',inbound.stored+'/'+MANIFEST.length);set('inboundStatus',({waiting:'Aguardando entrada',inspect:'Conferência documental',transfer:'Movimentação do volume',store:'Validação do recebimento',putaway:'Transferência para reserva',return:'Retorno ao posto',done:'Manifesto recebido'})[inbound.phase]);set('receivedStock',a.receivedN+' N · reserva recebida');set('tripSummary',a.inTransit+' em trânsito · '+a.delivered+' no destino');const tripSig=a.trips.map(r=>r.id+r.phase+Math.floor(r.progress*100)).join('|');if($('tripRows').dataset.sig!==tripSig){$('tripRows').dataset.sig=tripSig;$('tripRows').replaceChildren(...a.trips.map(r=>{const li=document.createElement('li');li.textContent=r.id+' · '+r.destination+' · '+(r.phase==='delivered'?'Chegou ao destino':Math.round(r.progress*100)+'% em rota');return li;}));}set('clock',clock(state.t));set('play',state.phase==='done'?'Concluído':running?'Ⅱ Pausar':state.t?'▶ Continuar':'▶ Iniciar turno');$('play').disabled=!ready||['done','blocked'].includes(state.phase);$('lamp').className=state.phase==='blocked'?'blocked':running?'running':'';for(const k of ['picked','checked','loaded'])set(k,a[k]+'/'+a.total);$('progress').style.width=(a.loaded/a.total*100)+'%';set('volume',collisionHit?collisionHit:v?v.id+' · '+v.sku+' · '+v.qty+' N':LABELS[state.phase]);$('divergence').disabled=!ready||state.inject||state.blocked||state.phase==='done';$('recheck').disabled=!ready||state.blockedVolume===null;$('reset').disabled=!ready;
 const live=livePutaway||putawayAt(state.t);if(followPal&&!collisionHit){const active=live.pallets.find(p=>p.id===live.activeId);set('phase',active.state);set('order',active.id+' · '+active.address);}set('palletCount',live.stored+'/3 armazenados');set('palletCheck',live.checked+'/3 conferidos · '+live.handoff+' na rua');const liveSig=live.pallets.map(p=>p.id+p.state).join('|');if($('palletRows').dataset.sig!==liveSig){$('palletRows').dataset.sig=liveSig;$('palletRows').replaceChildren(...live.pallets.map(p=>{const li=document.createElement('li');li.textContent=p.id+' · '+p.address+' · '+p.state;return li;}));}
 const sig=JSON.stringify([state.reserve,state.pick]);if($('stockRows').dataset.sig!==sig){$('stockRows').dataset.sig=sig;$('stockRows').replaceChildren(...SKUS.map(k=>{const tr=document.createElement('tr');for(const x of [k,state.reserve[k],state.pick[k]]){const td=document.createElement('td');td.textContent=x;tr.append(td);}return tr;}))}
 const ev=state.events.map(e=>e.t+e.text).join('|');if($('events').dataset.sig!==ev){$('events').dataset.sig=ev;$('events').replaceChildren(...state.events.map(e=>{const li=document.createElement('li');li.textContent=clock(e.t)+' · '+e.text;return li}))}
}
const sectorPoints={...CAMPUS_SECTORS,industrial:[-20,0,-75],shops:[20,0,-75],neighborhood:[-20,0,-102],park:[13.5,0,-110],road:[11,0,-34],receiving:[-25,0,-5],reserve:[-25,1,2],picking:[-3,1,-4.5],shipping:[11,0,-4],returns:[25,0,-3],packing:[25,0,2],staging:[17,0,18],supplies:[-25,1,19],maintenance:[-13,0,19],office:[-2,0,18]};
const focusPoints={road:[11,0,-34],queue:[0,0,0],replenish:[-5.5,.7,-1],pick:[-1.2,1,-4.8],belt:[1.4,.7,-1],feed:[-1.6,.7,-1],transport:[1.4,.7,-1],receive:[4.4,1,-1],wait:[3.5,1,-.52],conference:[4.4,1,-3.3],blocked:[4.4,1,-3.3],consolidate:[8.3,.6,1],staging:[8.5,.5,-1.8],load:[11,.8,-4.7],depart:[11,.5,-9],arrive:[11,.5,-9],done:[0,0,0]};
const districtCentre=new T.Vector3(0,0,-95);let districtMode=false,mode='inside';
function setMode(next){
 if(next!=='inside')stopPal();mode=next;districtMode=next==='city';campus?.setExterior(next!=='inside');
 for(const [id,v] of [['cityToggle','city'],['exterior','yard'],['inside','inside']])$(id).setAttribute('aria-pressed',String(next===v));
}
function finishView(instant){transition=!instant;if(instant){cam.position.copy(cameraPosition);controls.target.copy(cameraTarget);controls.update();}}
function overview(exterior=false,instant=false){
 const b=CAMPUS_BOUNDS,aspect=cam.aspect;cameraTarget.set(0,2,(b.z0+b.z1)/2);
 const dir=new T.Vector3(...(aspect<.8?[.99,1.40,exterior?-.37:.32]:[.55,1.0,exterior?-.82:.82])).normalize();
 const right=new T.Vector3(0,1,0).cross(dir).normalize(),up=dir.clone().cross(right);
 const tanY=Math.tan(T.MathUtils.degToRad(cam.fov/2))*.82,tanX=tanY*aspect;
 let distance=0;for(const x of [b.x0,b.x1])for(const y of [b.y0,b.y1])for(const z of [b.z0,b.z1]){
  const v=new T.Vector3(x,y,z).sub(cameraTarget),depth=v.dot(dir);
  distance=Math.max(distance,depth+Math.abs(v.dot(right))/tanX,depth+Math.abs(v.dot(up))/tanY);
 }
 cameraPosition.copy(cameraTarget).addScaledVector(dir,distance+5);finishView(instant);
}
function view(point,wide=false,instant=false){if(wide){setMode('inside');overview(false,instant);return}
 cameraTarget.set(...point);const offset=mobile?[9,12,17]:[12,10,15];cameraPosition.copy(cameraTarget).add(new T.Vector3(...offset));finishView(instant);
}
function viewDistrict(){setMode('city');cameraTarget.set(0,0,-95);cameraPosition.copy(cameraTarget).add(new T.Vector3(...(mobile?[165,135,18]:[54,67,65])));transition=true;}
function goCD(){setMode('inside');overview();}
function goYard(){setMode('yard');overview(true);}
function stopPal(){followPal=false;$('putawayView').setAttribute('aria-pressed','false');}
function stopFollow(){follow=false;$('focus').setAttribute('aria-pressed','false');stopPal();}
function followPallet(){const a=livePutaway||putawayAt(state.t),p=a.pallets.find(p=>p.id===a.activeId);if(!p)return;const [x,y,z]=p.position;cameraTarget.set(x,y+1.0,z);if(z>15)cameraPosition.set(-48.7,y+3.6,z+7.0);else cameraPosition.set(Math.max(-58.2,x-5.5),y+6,z+7.0);transition=true;}
function resize(){if(!renderer)return;renderer.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()}
// Validate intermediate positions, not just rendered frames. No ledger transition
// is committed if a collider would penetrate an unrelated solid.
function advancePhysics(dt){
 let remaining=dt;
 while(remaining>1e-7&&running){
  const slice=Math.min(.025,remaining),before=structuredClone(state),prev=previousFork&&{...previousFork},wheel=wheelAngle;
  step(state,slice);updateScene();
  if(physicalHits.length){
   const hit=physicalHits[0].join(' × ');state=before;previousFork=prev;wheelAngle=wheel;running=false;updateScene();wheelAngle=wheel;collisionHit=hit;return;
  }
  collisionHit=null;remaining-=slice;if(['blocked','done'].includes(state.phase))running=false;
 }
}
function loop(now){frame=requestAnimationFrame(loop);const dt=Math.min(.085,Math.max(0,(now-(last||now))/1000));last=now;if(running)advancePhysics(dt*speed);
 if(state.phase!==lastPhase){if(follow){setMode('inside');view(focusPoints[state.phase],state.phase==='done')};lastPhase=state.phase;updateUI()}
 if(now-lastUI>150){updateUI();lastUI=now}
 if(followPal)followPallet();
 if(transition){const blend=1-Math.exp(-dt*5);cam.position.lerp(cameraPosition,blend);controls.target.lerp(cameraTarget,blend);if(cam.position.distanceTo(cameraPosition)<.07)transition=false;}controls.update();district.root.visible=districtMode||controls.target.distanceTo(districtCentre)<60;campus.setDetail(cam.position.distanceTo(controls.target));renderer.render(scene,cam)}

function err(message){cancelAnimationFrame(frame);ready=false;running=false;const l=$('loading');l.hidden=false;l.replaceChildren();const h=document.createElement('strong');h.textContent='Não foi possível abrir o CD 3D';const p=document.createElement('small');p.textContent=message;const b=document.createElement('button');b.textContent='Tentar novamente';b.onclick=()=>location.reload();l.append(h,p,b)}
async function init(){try{
 renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(devicePixelRatio,mobile?1.6:1.8));renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.13;renderer.shadowMap.enabled=!mobile;renderer.shadowMap.type=T.PCFSoftShadowMap;$('scene').append(renderer.domElement);renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();err('A aceleração gráfica foi interrompida.');});
 cam=new T.PerspectiveCamera(43,innerWidth/innerHeight,.1,1200);controls=new OrbitControls(cam,renderer.domElement);controls.enableDamping=true;controls.minDistance=2.3;controls.maxDistance=950;controls.maxPolarAngle=Math.PI*.483;controls.addEventListener('start',()=>{transition=false;stopFollow()});resize();overview(false,true);window.addEventListener('resize',resize);
 scene.add(new T.HemisphereLight(0xf7fbff,0x8a9c86,2.2));const sun=new T.DirectionalLight(0xffecd2,2.5);sun.position.set(16,22,15);sun.castShadow=!mobile;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-45,right:45,top:45,bottom:-45,near:1,far:90});sun.shadow.normalBias=.025;sun.shadow.bias=-.0004;scene.add(sun);const fill=new T.DirectionalLight(0xa8d5e7,.5);fill.position.set(-12,8,-5);scene.add(fill);
 world=warehouse(scene,renderer);campus=buildCampus(scene,world.surfaces);world.parcels={picking:world.active,inbound:world.inboundCarton};for(const key of ['conveyor','conference','replenishment']){const parcel=world.active.clone(true);world.g.add(parcel);world.parcels[key]=parcel;}district=buildDistrict(scene,world.surfaces);physicalIndex=spatialIndex([...world.solids,...campus.solids,...district.solids]);
 const res=await fetch('./assets/equipamentos.glb.gz');if(!res.ok||!res.body)throw Error('Falha ao carregar equipamentos.');const data=await new Response(res.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();const gltf=await new GLTFLoader().parseAsync(data,'');scene.add(gltf.scene);const find=prefix=>gltf.scene.children.find(o=>o.name.startsWith(prefix));
 fork=find('Empilhadeira');truck=find('Caminhão')||find('Caminho');if(!fork||!truck)throw Error('Equipamentos indisponíveis.');
 const source=find('Separador');putawayScene=buildPutaway(campus.inside,source,world.surfaces);const extra=source.clone(true);scene.add(extra);crew.replen=articulate(extra);
 for(const name of ['inbound','returns','packing','office']){const o=source.clone(true);scene.add(o);crew[name]=articulate(o);}
 worker('inbound',-27.82,-4.14,Math.PI);worker('returns',25,-3.9,Math.PI);worker('packing',25,2.72,Math.PI);worker('office',-2,19,Math.PI);crew.picker=articulate(find('Separadora'));crew.table=articulate(gltf.scene.children.find(o=>o.name.startsWith('Separador')&&!o.name.startsWith('Separadora')));crew.check=articulate(find('Conferente'));crew.leader=articulate(find('Líder'));worker('replen',-4.88,2.44,Math.PI);worker('picker',-2.4,-4.85,Math.PI);worker('table',-2.2,-2.43,Math.PI);worker('check',4.4,-2.43,Math.PI);worker('leader',13.6,5.5,-Math.PI/2);
 wheels=fork.children.filter(o=>o.name.startsWith('Roda'));wheels.forEach(w=>w.userData.base=w.rotation.z);forkCarriage=fork.children.find(o=>o.name.startsWith('Carro'));truckWheels=truck.children.filter(o=>o.name.startsWith('Roda'));truckWheels.forEach(w=>w.userData.base=w.rotation.x);truckCargo=truck.children.filter(o=>o.name.startsWith('Carga'));
 // Lock the rear doors before pulling away. Keep the loading opening accessible
 // while the truck is docked, and reuse the closed geometry on road vehicles.
 truckDoors=new T.Group();truckDoors.name='Portas traseiras';truck.add(truckDoors);
 const doorMat=new T.MeshStandardMaterial({color:'#d8dfde',roughness:.54}),barMat=new T.MeshStandardMaterial({color:'#59686b',metalness:.35,roughness:.45});
 const doorPart=(x,y,z,w,h,d,material)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),material);m.position.set(x,y,z);truckDoors.add(m);};
 for(const x of [-.60,.60]){doorPart(x,2.09,.022,1.19,2.08,.06,doorMat);doorPart(x,2.09,.069,.045,1.9,.06,barMat);doorPart(x,1.49,.102,.27,.055,.055,barMat);}
 truckDoors.visible=false;
 for(const o of state.orders){const model=truck.clone(true);scene.add(model);model.visible=false;
  model.children.filter(x=>x.name.startsWith('Carga')).forEach(x=>x.visible=false);model.getObjectByName('Portas traseiras').visible=true;
  const wheels=model.children.filter(x=>x.name.startsWith('Roda'));wheels.forEach(w=>w.userData.base=w.rotation.x);
  const cargo=world.stage.clone(true);cargo.position.set(0,1.065,-.60);cargo.rotation.y=STAGE.yaw;cargo.visible=true;cargo.children.forEach(c=>c.visible=true);model.add(cargo);
  tripVehicles.push({id:o.id,model,wheels});
 }
 stockCart=new T.Group();scene.add(stockCart);const m=new T.MeshStandardMaterial({color:'#347a96',roughness:.6}),rubber=new T.MeshStandardMaterial({color:'#30383b'}),wood=new T.MeshStandardMaterial({color:'#c0935c',map:world.surfaces.wood.map,roughness:.85});
 const part=(w,h,d,x,y,z,mat=m)=>{const mesh=new T.Mesh(new T.BoxGeometry(w,h,d),mat);mesh.position.set(x,y,z);stockCart.add(mesh);return mesh};
 // Manual pallet jack: two low steel forks, steering column, loop handle, load rollers.
 for(const x of [-.21,.21]){part(.15,.07,.95,x,.073,.05);for(const z of [.39,-.30]){const w=new T.Mesh(new T.CylinderGeometry(.05,.05,.11,12),rubber);w.rotation.z=Math.PI/2;w.position.set(x,.05,z);stockCart.add(w);}}
 part(.52,.16,.20,0,.13,-.48);const stem=part(.065,.90,.065,0,.59,-.48);stem.rotation.x=-.16;part(.36,.055,.055,0,.96,-.55);part(.36,.055,.055,0,1.13,-.55);for(const x of [-.16,.16])part(.055,.22,.055,x,1.045,-.55);
 for(const x of [-.32,0,.32])for(const z of [-.30,.30])part(.09,.13,.11,x,.065,z,wood);for(let i=0;i<5;i++)part(.76,.08,.12,0,.175,-.32+i*.16,wood);
 const pkg=world.active.clone(true);pkg.scale.setScalar(.93);pkg.position.set(0,.215,0);stockCart.add(pkg);stockPackage=pkg;

 scene.traverse(o=>{if(o.isMesh){o.castShadow=!mobile;o.receiveShadow=!mobile}});district.root.traverse(o=>{if(o.isMesh)o.castShadow=false});campus.root.traverse(o=>{if(o.isMesh)o.castShadow=false});
 district.root.visible=false;campus.setDetail(cam.position.distanceTo(controls.target));ready=true;$('loading').hidden=true;updateScene();updateUI();renderer.render(scene,cam);window.cdDiagnostics={snapshot:()=>({...snapshot(state),ready,running,speed,drawCalls:renderer.info.render.calls,triangles:renderer.info.render.triangles,actors:Object.keys(crew),follow,collisionHit,physicalHits,physicsBodies:physicalBodies.length,fork:fork.position.toArray(),pallet:world.stage.position.toArray(),carriage:forkCarriage.position.y}),layout:campus.stats,core:world.expansion,viewMode:()=>mode,district:district.stats,inbound:()=>inboundAt(state.t),putaway:()=>putawayAt(state.t)};frame=requestAnimationFrame(loop);
 }catch(e){console.error(e);err(e.message)}}
$('sector').onchange=()=>{const value=$('sector').value,target=sectorPoints[value];if(!ready||(!target&&value!=='district'))return;stopFollow();if(value==='district')viewDistrict();else if(value==='aerial')goCD();else if(value==='yard')goYard();else if(value==='liveOverview'){setMode('inside');cameraTarget.set(-49,1,19);cameraPosition.copy(cameraTarget).add(new T.Vector3(-30,32,36));finishView(false);}else{setMode(target[2]<-50?'city':'inside');view(target);}$('drawer').hidden=true;$('summary').setAttribute('aria-expanded','false');$('sector').value='';};
$('summary').onclick=()=>{$('drawer').hidden=!$('drawer').hidden;$('summary').setAttribute('aria-expanded',String(!$('drawer').hidden))};$('close').onclick=()=>{$('drawer').hidden=true;$('summary').setAttribute('aria-expanded','false')};$('play').onclick=()=>{running=!running;updateUI()};$('speed').onclick=()=>{speed=speed===4?1:speed*2;set('speed',speed+'×')};$('reset').onclick=()=>{state=createState();running=false;lastPhase='';previousFork=null;wheelAngle=0;collisionHit=null;updateScene();updateUI()};$('home').onclick=()=>{if(!ready)return;stopFollow();goCD()};$('cityToggle').onclick=()=>{if(!ready)return;stopFollow();viewDistrict()};$('exterior').onclick=()=>{if(!ready)return;stopFollow();goYard()};$('inside').onclick=()=>{if(!ready)return;stopFollow();goCD()};$('focus').onclick=()=>{if(!ready)return;stopPal();follow=!follow;$('focus').setAttribute('aria-pressed',String(follow));if(follow){setMode('inside');view(focusPoints[state.phase],state.phase==='done')}};$('putawayView').onclick=()=>{if(!ready)return;const on=!followPal;stopFollow();if(on){setMode('inside');followPal=true;$('putawayView').setAttribute('aria-pressed','true');followPallet();}};$('divergence').onclick=()=>{markDivergence(state);updateScene();updateUI()};$('recheck').onclick=()=>{if(recheck(state)){running=true;updateScene();updateUI()}};$('fullscreen').onclick=()=>{if(document.fullscreenElement)document.exitFullscreen?.();else document.documentElement.requestFullscreen?.()};document.addEventListener('visibilitychange',()=>{if(document.hidden)running=false;last=0});init();
