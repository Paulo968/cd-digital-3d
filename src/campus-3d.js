import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// The existing operational model remains the only source of truth. This module owns rendering only.
const el=id=>document.getElementById(id), map=el('map'), wrap=map.parentElement;
const compact=innerWidth<720||new URLSearchParams(location.search).get('3d')==='leve';
const info=document.createElement('div');info.className='h3d-status';info.textContent='Carregando ambiente 3D…';wrap.append(info);
const geom={box:new T.BoxGeometry(1,1,1),sphere:new T.SphereGeometry(1,12,8),cylinder:new T.CylinderGeometry(1,1,1,12),roof:new T.CylinderGeometry(1,1,1,3,1,false,Math.PI/2)};
const mats=new Map(), obj=new T.Object3D(), color=new T.Color(), paper=new T.Color('#d6bb8d');
// Triangular gable roof, ridge parallel to local Z.
{const v=[-.5,0,-.5,.5,0,-.5,0,1,-.5,-.5,0,.5,.5,0,.5,0,1,.5],idx=[0,1,2,3,5,4,0,2,5,0,5,3,1,4,5,1,5,2,0,3,4,0,4,1];const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(idx);geom.roof=g.toNonIndexed();geom.roof.computeVertexNormals();}
function mat(c,r=.8){const key=c+':'+r;if(!mats.has(key))mats.set(key,new T.MeshStandardMaterial({color:c,roughness:r}));return mats.get(key);}
function matrix(x,y,z,w,h,d,rot=0,rz=0){obj.position.set(x,y,z);obj.scale.set(w,h,d);obj.rotation.set(0,rot,rz);obj.updateMatrix();return obj.matrix;}
function mesh(parent,c,x,y,z,w,h,d,kind='box',rot=0){const m=new T.Mesh(geom[kind],mat(c));m.position.set(x,y,z);m.scale.set(w,h,d);m.rotation.y=rot;parent.add(m);return m;}
function instance(parent,items,kind='box',material=null){if(!items.length)return null;const m=new T.InstancedMesh(geom[kind],material||new T.MeshStandardMaterial({color:0xffffff,roughness:.82}),items.length);for(let i=0;i<items.length;i++){const [x,y,z,w,h,d,c,rot=0,rz=0]=items[i];m.setMatrixAt(i,matrix(x,y,z,w,h,d,rot,rz));if(c!==null)m.setColorAt(i,color.set(c));}m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true;m.computeBoundingSphere();parent.add(m);return m;}
function textSprite(text,x,y,z,scale=12){const c=document.createElement('canvas');c.width=512;c.height=96;const ctx=c.getContext('2d');ctx.fillStyle='#183d43';ctx.beginPath();if(ctx.roundRect)ctx.roundRect(4,4,504,88,18);else ctx.rect(4,4,504,88);ctx.fill();ctx.fillStyle='#fff9e8';ctx.font='bold 34px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,256,48,480);const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;const sp=new T.Sprite(new T.SpriteMaterial({map:tex,depthTest:true,transparent:true}));sp.position.set(x,y,z);sp.scale.set(scale,scale*.1875,1);return sp;}
function concreteTexture(){const c=document.createElement('canvas');c.width=c.height=128;const ctx=c.getContext('2d'),d=ctx.createImageData(128,128);let seed=17;for(let i=0;i<d.data.length;i+=4){seed=(Math.imul(seed,1664525)+1013904223)>>>0;const v=229-(seed>>>27);d.data[i]=v;d.data[i+1]=v;d.data[i+2]=v;d.data[i+3]=255;}ctx.putImageData(d,0,0);const tex=new T.CanvasTexture(c);tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(100,52);tex.colorSpace=T.SRGBColorSpace;return tex;}
const mergedCache=new Map(),vertexMaterial=new T.MeshStandardMaterial({color:0xffffff,roughness:.84,vertexColors:true});
function merged(parent,parts){const key=JSON.stringify(parts);let geometry=mergedCache.get(key);if(!geometry){const gs=[];for(const [c,x,y,z,w,h,d,kind='box',ry=0,rz=0] of parts){const g=(geom[kind].index?geom[kind].toNonIndexed():geom[kind].clone()).applyMatrix4(matrix(x,y,z,w,h,d,ry,rz));g.deleteAttribute('uv');const n=g.attributes.position.count,colors=new Float32Array(n*3),co=new T.Color(c);for(let i=0;i<n;i++)co.toArray(colors,i*3);g.setAttribute('color',new T.BufferAttribute(colors,3));gs.push(g);}geometry=mergeGeometries(gs);gs.forEach(x=>x.dispose());mergedCache.set(key,geometry);}parent.add(new T.Mesh(geometry,vertexMaterial));}

const palletParts=[['#92613c',0,.09,0,1.5,.18,1.12],['#c99c62',0,.55,0,1.43,.8,1.05],['#e5c38e',0,.97,0,1.44,.06,1.06],['#f3e2b8',0,.58,0,.11,.82,1.07]];
function pallet(){const g=new T.Group();merged(g,palletParts);return g;}
function actor(kind,c){const group=new T.Group(),dark='#26383b',metal='#64767a';let parts=[];
 if(kind==='person'){parts=[[c,0,1.12,0,.48,.62,.34],['#394e60',-.13,.39,0,.2,.76,.22],['#394e60',.13,.39,0,.2,.76,.22],['#b88464',0,1.65,0,.23,.25,.22,'sphere'],['#f4c64d',0,1.8,0,.27,.12,.26,'sphere'],['#f9d76b',0,1.28,0,.49,.12,.35]];merged(group,parts);return group;}
 if(kind==='truck'||kind==='bus'||kind==='car'){const truck=kind==='truck',bus=kind==='bus',l=truck?10:bus?8:4.2,w=truck?2.55:bus?2.45:1.8,h=truck?3.45:bus?3:1.45;
 parts=[[dark,0,.42,0,l,.55,w],[c,truck?l*.33:0,.7+h*.46,0,truck?l*.31:l*.97,h*.83,w*.95],['#8fbdc9',l*.44,1+h*.48,0,.08,h*.25,w*.83]];
 if(truck)parts.push(['#e1e1d0',-l*.16,2.2,0,l*.63,2.85,w],['#bcc9c8',-l*.16,3.65,0,l*.64,.15,w]);else parts.push(['#a6cbd1',0,h*.85+.45,0,l*.57,h*.25,w*.98]);
 for(const x of [-l*.32,l*.32])for(const z of [-w*.48,w*.48])parts.push([dark,x,.41,z,.42,.25,.42,'cylinder',0,Math.PI/2]);
 merged(group,parts);return group;}
 const reach=kind==='reach',trans=kind==='trans',length=trans?1.6:2.45,width=trans?.8:1.18;
 parts=[[dark,0,.32,0,length,.35,width],[c,-.2,.61,0,length*.9,.48,width*.96],['#39484b',-.35,.92,0,.5,.12,.56]];
 for(const x of [-length*.36,length*.32])for(const z of [-width*.49,width*.49])parts.push([dark,x,.28,z,trans?.2:.34,.22,trans?.2:.34,'cylinder',0,Math.PI/2]);
 if(!trans){for(const z of [-width*.45,width*.45])for(const x of [-.88,.48])parts.push([dark,x,1.48,z,.09,1.45,.1]);parts.push([c,-.2,2.11,0,1.65,.11,width],['#d9ac86',-.2,1.5,0,.18,.22,.18,'sphere'],['#f2cf45',-.2,1.66,0,.22,.09,.22,'sphere'],['#577c87',-.22,1.13,0,.38,.48,.38]);}
 else parts.push([dark,-.72,1.05,0,.09,.86,.13],[dark,-.72,1.49,0,.26,.09,.48]);
 const mastH=reach?10.55:trans?.8:2.85;for(const z of [-.32,.32])parts.push([metal,length*.41,mastH/2+.25,z,.12,mastH,.12]);merged(group,parts);
 const carriage=new T.Group();merged(carriage,[[dark,0,.27,0,.14,.54,.83],[metal,.65,.06,-.32,1.35,.12,.13],[metal,.65,.06,.32,1.35,.12,.13]]);carriage.position.set(length*.43,.13,0);group.add(carriage);group.userData.carriage=carriage;
 const load=pallet();load.position.set(.84,.15,0);load.scale.set(.85,.85,.85);carriage.add(load);load.visible=false;group.userData.load=load;return group;
}
let detailedFront=null,detailLoading=false,detailFork=null,detailCargo=null,detailForkBase=0;
let renderer,cam,controls,scene,warehouse,town,sky,sun,staticStock,stockBed,stockCount=0,stockKey='',warehouseActors=new Map(),townActors=new Map(),stageActors=[],townCD,viewKey='',lastUpdate=0,lastFrame=0,liveMode='',userDrag=false,failed=false,frame=0;
const pointer=new T.Vector2(),ray=new T.Raycaster(),pickables=[];
function addActor(parent,e,kind=e.type,c=e.color){const a=actor(kind,c);a.userData.id=e.id;parent.add(a);pickables.push(a);return a;}
function makeWarehouse(){
 const g=new T.Group(),base=mesh(g,'#b7c3bd',125,-.65,64,278,1.2,146);const slab=mesh(g,'#c8d0c7',125,-.035,64,250,.06,128);slab.material=mat('#d1d8d0').clone();slab.material.map=concreteTexture();
 const lines=[],structure=[],trim=[],tables=[],labels=[];
 for(const x of [0,250])for(let i=0;i<6;i++){const z=S.cells[i].y;lines.push([x===0?7:243,.02,z,14,.025,13,'#8daab3'],[x===0?13:237,.035,z-6.7,14,.03,.12,'#f2ce59']);structure.push([x,2.8,z-5,.4,5.6,.36,'#376582'],[x,2.8,z+5,.4,5.6,.36,'#376582'],[x,5.55,z,.45,.45,10,'#376582']);labels.push([x===0?'E0'+(i+1):'S0'+(i+1),x===0?8:242,6.1,z,7]);}
 for(let i=0;i<6;i++){const c=S.cells[i],z=c.y;for(const [x,w,cl] of [[17,7,'#9ab7c0'],[224,10,'#e5ca8d'],[234,8,'#71b0a1'],[243,9,'#d7b052']])lines.push([x,.018,z,w,.023,12,cl]);for(const x of [230.8,235.2])tables.push([x,.85,z+2.4,2.8,.12,1.4,'#e8ecdf'],[x,.43,z+2.4,.19,.85,1.15,'#3c747f']);for(let b=0;b<4;b++)tables.push([228.3,.9,z-4.3+b*1.15,1.6,1.72,.07,'#39788e'],[228.5,.88,z-4.3+b*1.15,1.2,.13,.8,'#de9a4c']);labels.push(['S'+(i+1)+' · '+cellName(i),233,4.8,z+6.4,18]);}
 for(const a of S.aisles)for(const row of a.rows){const z=row.y;for(let b=0;b<CFG.bays;b++){const x=bx(b);
   if(b%2===0||b===79){for(const zz of [z-.88,z+.88])structure.push([x-1.15,5.8,zz,.11,11.6,.13,'#36799d']);}
   if(b%10===0)for(let l=0;l<CFG.levels;l++){const y=rz(l);for(const zz of [z-.83,z+.83])trim.push([x+10.53,y-.08,zz,23.3,.16,.10,'#d98142']);}
 } }
 for(let i=0;i<18;i++){const z=S.aisles[i].y;lines.push([120,.024,z-1.55,196,.027,.095,'#e7bc4c'],[120,.024,z+1.55,196,.027,.095,'#e7bc4c']);if(i%3===1)labels.push(['R'+String(i+1).padStart(2,'0'),20,3.2,z,7]);}
 for(const z of [4,124.5]){lines.push([125,.031,z,222,.025,1.7,'#529d86'],[125,.04,z-.94,222,.03,.08,'#f6e6a0'],[125,.04,z+.94,222,.03,.08,'#f6e6a0']);}
 for(let i=0;i<12;i++)for(let k=0;k<6;k++)lines.push([7+i*21+k*.56,.04,4,.28,.03,1.5,'#e6e8d7']);
 // Exterior road, peripheral landscape and visible dock apron.
 lines.push([-9,-.05,64,14,.08,128,'#718991'],[259,-.05,64,14,.08,128,'#718991'],[125,-.08,-10,278,.12,8,'#758b8f'],[125,-.08,138,278,.12,8,'#758b8f']);
 const shrubs=[];for(let i=0;i<25;i++){const x=6+i*10;shrubs.push([x,1.8,-7,1.6,1.8,1.6,'#709d69'],[x,1.8,135,1.6,1.8,1.6,'#709d69']);}
 instance(g,shrubs,'sphere');instance(g,lines);instance(g,structure);instance(g,trim);instance(g,tables);for(const l of labels)g.add(textSprite(...l));
 staticStock=new T.InstancedMesh(geom.box,new T.MeshStandardMaterial({color:0xffffff,roughness:.9}),23040);staticStock.instanceMatrix.setUsage(T.DynamicDrawUsage);staticStock.count=0;staticStock.frustumCulled=false;g.add(staticStock);
 stockBed=new T.InstancedMesh(geom.box,mat('#996c45'),23040);stockBed.instanceMatrix.setUsage(T.DynamicDrawUsage);stockBed.count=0;stockBed.frustumCulled=false;g.add(stockBed);
 for(const e of S.fleet)warehouseActors.set(e.id,addActor(g,e));
 for(const p of S.people)warehouseActors.set(p.id,addActor(g,p,'person'));
 for(const c of S.cells){const pair=[actor('truck','#568a94'),actor('truck','#d69c53')];pair.forEach(q=>g.add(q));const slots=Array.from({length:3},()=>{const p=pallet();g.add(p);return p});const cartons=Array.from({length:30},()=>mesh(g,'#d8b47b',0,0,0,.53,.43,.48));const inbound=Array.from({length:5},()=>{const p=pallet();g.add(p);return p});const outbound=Array.from({length:5},()=>{const p=pallet();g.add(p);return p});stageActors.push({pair,slots,cartons,inbound,outbound});}
 g.add(textSprite('HORIZONTE LOGÍSTICA · CD',125,10,-4,44));return g;
}
function syncStock(){
 let n=0;
 for(const a of S.aisles)for(const row of a.rows)for(let b=0;b<CFG.bays;b++)for(let l=0;l<CFG.levels;l++){const p=row.slots[b][l];if(!p)continue;const x=bx(b),z=row.y,y=rz(l);
 staticStock.setMatrixAt(n,matrix(x,y+.46,z,1.83,.84,1.42));staticStock.setColorAt(n,color.set(p.status==='Q'?'#d2a65f':SKUS[p.sku]?.color||'#d3b985').lerp(paper,p.status==='Q'?0:.60));stockBed.setMatrixAt(n,matrix(x,y+.04,z,1.89,.10,1.48));n++;}
 staticStock.count=stockBed.count=stockCount=n;staticStock.instanceMatrix.needsUpdate=stockBed.instanceMatrix.needsUpdate=true;if(staticStock.instanceColor)staticStock.instanceColor.needsUpdate=true;
}
async function prepareFront(){
 if(detailLoading||detailedFront)return;detailLoading=true;
 try{const r=await fetch('../doca3d/Doca07_Web.glb.gz');if(!r.ok||!r.body||typeof DecompressionStream==='undefined')return;const data=await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();const gltf=await new GLTFLoader().parseAsync(data,'');const f=gltf.scene.children.find(x=>x.name.startsWith('Empilhadeira'));if(!f)return;
 detailedFront=f;detailedFront.visible=false;detailFork=f.children.find(x=>x.name.startsWith('Carro'));if(detailFork){detailForkBase=detailFork.position.y;detailCargo=pallet();detailCargo.position.set(1.75,.18,0);detailCargo.scale.setScalar(.85);detailFork.add(detailCargo);}warehouse.add(f);pickables.push(f);
 }catch(e){console.warn('Modelo de detalhe não carregado; malha leve mantida.',e);}
}
function syncWarehouse(){
 const focused=getEntity(selected),activeFront=focused?.type==='front'&&camera.zoom>4;if(activeFront&&!detailedFront)prepareFront();if(detailedFront){detailedFront.visible=!!activeFront;if(activeFront){detailedFront.userData.id=focused.id;detailedFront.position.set(focused.x,0,focused.y);detailedFront.rotation.y=-focused.a;if(detailFork)detailFork.position.y=detailForkBase+(focused.lift||0);if(detailCargo)detailCargo.visible=!!focused.load;}}
 for(const e of [...S.fleet,...S.people]){const a=warehouseActors.get(e.id);if(!a)continue;a.visible=!(activeFront&&detailedFront&&e.id===focused.id);a.position.set(e.x,0,e.y);a.rotation.y=-e.a;if(a.userData.carriage){a.userData.carriage.position.y=.13+(e.lift||0);a.userData.carriage.position.x=(e.type==='trans'?1.6:2.45)*.43+(e.extension||0);a.userData.load.visible=Boolean(e.load);}}
 S.cells.forEach((c,i)=>{const {pair,slots,cartons,inbound,outbound}=stageActors[i],z=c.y;
 [c.truckIn,c.truckOut].forEach((t,j)=>{const a=pair[j];a.visible=t.mode!=='away';a.position.set(j===0?-4+t.offset:254+t.offset,0,z);a.rotation.y=j===0?0:Math.PI;});
 const arr=[c.stage,c.raw,c.ship],xs=[11,229.1,239.2];slots.forEach((a,j)=>{a.visible=!!arr[j];a.position.set(xs[j],0,z);});cartons.forEach((a,j)=>{a.visible=j<c.cartons.length;a.position.set(233.2+Math.floor(j/5)*.65,.45,z-3.1+(j%5)*.65);});
 inbound.forEach((a,j)=>{a.visible=pair[0].visible&&j<c.truckIn.cargo.length;const q=c.truckIn.cargo[j];if(q)a.position.set(q.x+(c.truckIn.offset||0),.2,z);});outbound.forEach((a,j)=>{a.visible=pair[1].visible&&j<c.truckOut.cargo.length;const q=c.truckOut.cargo[j];if(q)a.position.set(q.x+(c.truckOut.offset||0),.2,z);});
 });
}
function makeTown(){
 const g=new T.Group(),k=.1;
 mesh(g,'#a7bf8b',57.5,-.34,77.5,425,.6,350);
 const roads=[],marks=[],houses3=[],roofs=[],trees3=[],trunks=[],water=[];
 for(const e of TE){const a=TN[e.a],b=TN[e.b];const dx=(b[0]-a[0])*k,dz=(b[1]-a[1])*k,len=Math.hypot(dx,dz),x=(a[0]+b[0])*k/2,z=(a[1]+b[1])*k/2,rot=-Math.atan2(dz,dx);roads.push([x,.015,z,len+.5,.08,e.width*k,'#75888a',rot]);for(let j=1;j<len/5;j++){const f=j*5/len;marks.push([(a[0]+(b[0]-a[0])*f)*k,.06,(a[1]+(b[1]-a[1])*f)*k,1.8,.014,.065,'#e7e2bf',rot]);}}
 for(const [x,y] of Object.values(TN))roads.push([x*k,.016,y*k,1.75,.08,1.75,'#75888a']);
 for(let i=1;i<RIVER.length;i++){const a=RIVER[i-1],b=RIVER[i];if(b[1]<-850||a[1]>2400)continue;const dx=(b[0]-a[0])*k,dz=(b[1]-a[1])*k;water.push([(a[0]+b[0])*k/2,-.015,(a[1]+b[1])*k/2,Math.hypot(dx,dz)+1,.1,6.8,'#72aeb8',-Math.atan2(dz,dx)]);}
 for(const b of TOWN_BUILDINGS()){
 const [x,y]=lotPoint(b,b.w/2,b.d/2),w=b.w*k,d=b.d*k,h=(b.h||16)*k,rot=-(b.rot||0),c=b.c||b.wall||'#e1c8a0';houses3.push([x*k,h/2,y*k,w,h,d,typeof c==='string'?c:'#e1c8a0',rot]);if(b.roof&&!b.flat){roofs.push([x*k,h,y*k,w*1.08,b.roof*k,d*1.08,b.color||'#9e6451',rot]);}else houses3.push([x*k,h+.12,y*k,w*1.025,.24,d*1.025,'#8a9fa1',rot]);}
 for(const t of trees){const r=t.r*k;trunks.push([t.x*k,r*.6,t.y*k,r*.13,r*1.2,r*.13,'#8c7152']);trees3.push([t.x*k,r*1.35,t.y*k,r*.8,r*.97,r*.8,t.seed%3===0?'#649560':t.seed%3===1?'#85a667':'#568f73']);}
 instance(g,water);instance(g,roads);instance(g,marks);instance(g,houses3);instance(g,roofs,'roof');instance(g,trunks,'cylinder');instance(g,trees3,'sphere');
 townCD=mesh(g,'#b0c5c6',140.8,1.7,33.7,23.6,3.4,12.1);townCD.userData.id='town-cd';pickables.push(townCD);g.add(textSprite('CD · Horizonte',140.8,5.2,33.7,16));
 for(const d of DISTRICTS)g.add(textSprite(d.name,d.cx*k,4,d.cy*k,22));
 return g;
}
function syncTown(){
 const active=[...S.town.cars,...S.town.trips.filter(t=>t.finished===null)],ids=new Set();
 for(const a of active){ids.add(a.id);let m=townActors.get(a.id);if(!m){m=actor(a.kind,a.kind==='truck'?'#dba359':a.kind==='bus'?'#4b9f89':'#8dabbf');m.scale.setScalar(.1);m.userData.id='town-trip:'+a.id;town.add(m);townActors.set(a.id,m);if(a.kind==='truck')pickables.push(m);}m.visible=a.onRoad;if(a.onRoad){const p=roadRenderPose(a);m.position.set(p.x*.1,.04,p.y*.1);m.rotation.y=-p.a;}}
 for(const [id,m] of townActors)if(!ids.has(id)&&!id.startsWith('walker:'))m.visible=false;
 for(const [i,w] of WALKERS.entries()){const id='walker:'+i;let m=townActors.get(id);if(!m){m=actor('person','#e9be72');m.scale.setScalar(.1);townActors.set(id,m);town.add(m);}const p=walkerPose(w);m.position.set(p.x*.1,.05,p.y*.1);m.rotation.y=-p.a;}
}
function view(){
 if(streetMode&&streetTour&&S.t>=streetTourAt){streetTourAt=S.t+25;streetSelect((streetIndex+1)%CFG.aisles,true);}
 if(townMode&&townFollow&&!S.town.trips.some(t=>t.id===townFollow&&t.finished===null)){townFollow=null;viewKey='';}
 const isTown=townMode,street=streetMode,mode=isTown?'town':street?'street':'warehouse',e=getEntity(selected);
 warehouse.visible=!isTown;if(town)town.visible=isTown;
 // Legacy controls continue to choose operational sector, street, equipment and trip. Orbit is independent.
 const key=isTown?[mode,townFollow,townCam.x,townCam.y,townCam.zoom].join('|'):street?[mode,streetIndex,streetFollow,streetDir,streetZoom].join('|'):[mode,selected,follow,camera.x,camera.y,camera.zoom,detailMode].join('|');
 const changed=key!==viewKey;
 if(changed){viewKey=key;liveMode=mode;
   if(isTown){const t=new T.Vector3(townCam.x*.1,0,townCam.y*.1),dist=330/Math.max(.75,townCam.zoom)*(cam.aspect<1?1.30:1);setCamera(t,[dist*.65,dist*.78,dist*.72]);}
   else if(street){const a=S.aisles[streetIndex],x=streetFollow?a.r.x:streetCam,t=new T.Vector3(x,1.5,a.y);setCamera(t,[-streetDir*7.5/streetZoom,4/streetZoom,0.6]);}
   else{const d=Math.max(8,208/camera.zoom)*(cam.aspect<1?1.35:1),t=new T.Vector3(camera.x,Math.min(3,3/camera.zoom),camera.y);setCamera(t,[d*.87,d*.83,d*.75]);}
 }
 if(!userDrag){
   let target=null;if(isTown&&townFollow){const tr=S.town.trips.find(q=>q.id===townFollow&&q.finished===null);if(tr&&tr.onRoad){const p=roadRenderPose(tr);target=new T.Vector3(p.x*.1,0,p.y*.1);}}
   else if(street&&streetFollow){const a=S.aisles[streetIndex];target=new T.Vector3(a.r.x,1.5,a.y);}
   else if(!isTown&&follow&&e)target=new T.Vector3(e.x,Math.min(3,3/camera.zoom),e.y);
   if(target){const delta=target.sub(controls.target);controls.target.add(delta);cam.position.add(delta);}
 }
}
function setCamera(target,offset){controls.target.copy(target);cam.position.copy(target).add(new T.Vector3(...offset));controls.update();}
function resize3(){if(!renderer)return;const w=wrap.clientWidth,h=wrap.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();viewKey='';}
function setLighting(){const l=lightNow(),n=l.dark??0;sky.intensity=2.25-n*1.5;sun.intensity=2.4-n*1.9;scene.background.set(n>.5?'#233c51':'#b9d3cc');scene.fog.color.copy(scene.background);const ratio=Math.min(devicePixelRatio,compact?.85:graphicsMode==='light'||innerWidth<720?1:1.5);if(renderer.getPixelRatio()!==ratio)renderer.setPixelRatio(ratio);}
function loop3(now){if(failed)return;frame=requestAnimationFrame(loop3);if(window.dock3dVisible||document.hidden)return;try{
 const light=compact||graphicsMode==='light'||innerWidth<720;if(now-lastFrame<(light?40:27))return;lastFrame=now;
 if(now-lastUpdate>850){if(!townMode){syncStock();stockBed.visible=!compact&&graphicsMode!=='light'&&innerWidth>=720;}setLighting();lastUpdate=now;}
 if(townMode){if(!town){town=makeTown();scene.add(town);viewKey='';}syncTown();}else syncWarehouse();view();controls.update();renderer.render(scene,cam);}catch(e){fallback(e,'renderização');}}
function selectAt(e){if(!pointerDown||Math.hypot(e.clientX-pointerDown.x,e.clientY-pointerDown.y)>7)return;const r=renderer.domElement.getBoundingClientRect();pointer.set(((e.clientX-r.left)/r.width)*2-1,1-((e.clientY-r.top)/r.height)*2);ray.setFromCamera(pointer,cam);
 const candidates=pickables.filter(o=>o.visible&&o.parent?.visible&&(townMode?o===townCD||o.parent===town:o.parent===warehouse));const hits=ray.intersectObjects(candidates,true);if(!hits.length)return;let o=hits[0].object;while(o&&!o.userData.id)o=o.parent;if(!o)return;const id=o.userData.id;if(id==='town-cd')resetCam();else if(id.startsWith('town-trip:'))townFollowTrip(id.slice(10));else selectEntity(id,true);}
let pointerDown=null;
function fallback(reason,stage='inicialização'){if(failed)return;failed=true;cancelAnimationFrame(frame);window.horizonte3dActive=false;renderer?.domElement.remove();map.classList.remove('h3d-hidden');document.body.classList.remove('h3d-ready');info.classList.add('h3d-fallback');const message=document.createElement('span');let why=/WebGL|context/i.test(String(reason))?'O navegador não disponibilizou a aceleração 3D (WebGL).':'O 3D não conseguiu concluir a '+stage+'.';message.textContent='2,5D de segurança · '+why;const retry=document.createElement('button');retry.type='button';retry.textContent='Tentar 3D leve';retry.addEventListener('click',()=>{const u=new URL(location.href);u.searchParams.set('3d','leve');u.searchParams.set('v','20261230-2');location.assign(u.href);});info.replaceChildren(message,retry);window.horizonte3dFailure={stage,reason:String(reason)};console.warn('[Horizonte 3D]',reason);}
try{
 renderer=new T.WebGLRenderer({antialias:!compact&&innerWidth>720,powerPreference:'default',failIfMajorPerformanceCaveat:false});renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.14;
 renderer.domElement.id='horizonte3d';renderer.domElement.setAttribute('aria-label','Centro logístico tridimensional interativo');renderer.domElement.tabIndex=0;renderer.domElement.className='h3d-canvas';wrap.insertBefore(renderer.domElement,map.nextSibling);
 scene=new T.Scene();scene.background=new T.Color('#b9d3cc');scene.fog=new T.Fog('#b9d3cc',350,850);
 cam=new T.PerspectiveCamera(48,1,.08,1300);cam.position.set(290,175,185);controls=new OrbitControls(cam,renderer.domElement);controls.enableDamping=true;controls.maxPolarAngle=Math.PI*.485;controls.minDistance=2;controls.maxDistance=700;controls.target.set(125,0,64);controls.addEventListener('start',()=>userDrag=true);controls.addEventListener('end',()=>userDrag=false);
 sky=new T.HemisphereLight(0xf0fcff,0x8a9e80,2.25);sun=new T.DirectionalLight(0xffe8c1,2.4);sun.position.set(-60,160,85);scene.add(sky,sun);
 warehouse=makeWarehouse();scene.add(warehouse);
 // Controls that were retired in the isometric version are reattached to the same engine.
 el('streetSelect').replaceChildren(...S.aisles.map(a=>{const opt=document.createElement('option');opt.value=a.i;opt.textContent=streetName(a.i)+' · '+cellName(a.r.cell);return opt;}));
 el('streetOpen').addEventListener('click',()=>streetSetView('street'));
 el('streetPrev').addEventListener('click',()=>streetSelect((streetIndex+CFG.aisles-1)%CFG.aisles));
 el('streetNext').addEventListener('click',()=>streetSelect((streetIndex+1)%CFG.aisles));
 el('streetSelect').addEventListener('change',()=>streetSelect(el('streetSelect').value));
 el('streetFollow').addEventListener('click',()=>{streetFollow=!streetFollow;streetCam=S.aisles[streetIndex].r.x;updateUI();viewKey='';});
 el('streetDirection').addEventListener('click',()=>{streetDir*=-1;updateUI();viewKey='';});
 el('streetTour').addEventListener('click',()=>{streetTour=!streetTour;streetTourAt=S.t+25;updateUI();});
 for(const [id,kind] of [['camFront','front'],['camReach','reach'],['camTrans','trans']])el(id).addEventListener('click',()=>equipmentCamera(kind));
 map.classList.add('h3d-hidden');document.body.classList.add('h3d-ready');window.horizonte3dActive=true;info.textContent=compact?'3D leve · operação ao vivo':'3D · operação ao vivo';resetCam();resize3();syncStock();stockBed.visible=!compact;setLighting();new ResizeObserver(resize3).observe(wrap);
 renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();fallback('WebGL interrompido');});
 renderer.domElement.addEventListener('pointerdown',e=>{pointerDown={x:e.clientX,y:e.clientY};});renderer.domElement.addEventListener('pointerup',selectAt);
 el('photo4k').addEventListener('click',e=>{if(!window.horizonte3dActive)return;e.stopImmediatePropagation();const old=renderer.getPixelRatio(),w=wrap.clientWidth,h=wrap.clientHeight;renderer.setPixelRatio(1);renderer.setSize(3840,2160,false);const oldAspect=cam.aspect;cam.aspect=3840/2160;cam.updateProjectionMatrix();renderer.render(scene,cam);const a=document.createElement('a');a.download='Horizonte-3D.png';a.href=renderer.domElement.toDataURL('image/png');a.click();cam.aspect=oldAspect;cam.updateProjectionMatrix();renderer.setPixelRatio(old);renderer.setSize(w,h,false);},true);
 window.horizonte3dDiagnostics={snapshot:()=>({mode:liveMode,stock:stockCount,engineStock:S.occupied,machines:warehouseActors.size-S.people.length,people:S.people.length,roads:TE.length,cityActors:townActors.size,time:S.t,blenderFront:!!detailedFront?.visible,triangles:renderer.info.render.triangles,drawCalls:renderer.info.render.calls,pixelRatio:renderer.getPixelRatio()})};
 frame=requestAnimationFrame(loop3);
}catch(e){fallback(e);}
