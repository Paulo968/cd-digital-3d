import * as T from 'three';
import {collider} from './physics.js';
import {CAMPUS as C,CAMPUS_DOCKS,CAMPUS_RACKS} from './campus-layout.js';
import {isLiveRackSlot} from './putaway-layout.js';

// Large original architecture. Shared meshes/materials; repeated goods are instanced.
// Architectural/stock abundance is scenery, not simulated SAP stock.
export function buildCampus(scene,surfaces){
 const root=new T.Group();root.name='Campus logístico · 40.000 m²';scene.add(root);
 const inside=new T.Group(),shell=new T.Group(),outside=new T.Group(),facade=new T.Group(),detail=new T.Group();root.add(inside,shell,outside,facade);inside.add(detail);detail.name='Detalhes de cargas próximas';
 inside.name='Armazenagem e estrutura';shell.name='Cobertura e fachadas';outside.name='Pátio e terreno';
 const materials=new Map(), batches=new Map(),solid=[],geo=new T.BoxGeometry(1,1,1);
 const material=(color,kind='',rough=.8)=>{const k=[color,kind,rough].join('|');if(!materials.has(k)){
  const opts={color,roughness:rough};if(kind&&surfaces[kind]){opts.map=surfaces[kind].map;opts.bumpMap=surfaces[kind].bumpMap;opts.bumpScale=kind==='metal'?.012:.025;}
  if(kind==='metal')opts.metalness=.18;
  materials.set(k,new T.MeshStandardMaterial(opts));}return materials.get(k)};
 function box(group,color,x,y,z,w,h,d,kind='',angle=0,collision=false){
  const mat=material('#ffffff',kind);
  // Spatially bounded instances allow frustum culling at sector/ground-level zoom.
  // Very broad floors/roof stay in a separate batch instead of inflating a local chunk.
  const chunk=(group===inside||group===detail)&&Math.max(w,d)<25?Math.floor((x-C.minX)/50)+':'+Math.floor((z-C.minZ)/50):'wide';
  const key=group.uuid+mat.uuid+chunk;
  if(!batches.has(key))batches.set(key,{group,mat,items:[]});batches.get(key).items.push([x,y,z,w,h,d,angle,color]);
  if(collision)solid.push(collider('campus '+solid.length,x,y,z,w/2,h/2,d/2,0,'campus-'+solid.length,'structure'));
 }
 const deck=(x,z,w,d)=>{box(inside,'#b5b9b4',x,-.035,z,w,.07,d,'concrete');box(outside,'#69767a',x,-.46,z,w,.82,d,'concrete');};
 // Infill around the preserved 68 × 34 core, never over an existing operating lane.
 deck(-79.5,7.5,91,34);deck(79.5,7.5,91,34);deck(0,87.5,250,126);
 box(outside,'#788b69',0,-1.57,53,298,.20,241);
 for(const s of [-1,1]){
  box(outside,'#697477',s*79.5,-1.10,-26.5,91,.16,34,'concrete');
  box(outside,'#6f7d80',s*79.5,-1.08,-41.5,91,.18,4.2,'concrete');
  // Yard lanes, truck reversing guides and wheel stops. No objects cross original route.
  for(const x of CAMPUS_DOCKS.filter(x=>Math.sign(x)===s)){
   for(const dx of [-1.95,1.95])box(outside,'#ded9bc',x+dx,-1.008,-21,.065,.012,20.5);
   box(outside,'#dab550',x,-1.002,-12.4,3.45,.018,.11);
   box(outside,'#d6d4bc',x,-1.005,-35,1.8,.014,.10);
  }
  for(let x=39;x<124;x+=4.7)box(outside,'#e4d9b6',x*s,-.998,-40.5,2.25,.012,.095);
  // Original simplified parked trailer silhouettes; parked outside the active road.
  for(const x of CAMPUS_DOCKS.filter(x=>Math.sign(x)===s).filter((_,i)=>i%4===1)){
   box(outside,'#e1e4e1',x,.67,-21.5,2.52,2.9,12.8,'metal',0,true);
   box(outside,'#69777b',x,-.67,-21.5,2.38,.30,12.9,'metal');
   box(outside,'#bcc6c7',x,.67,-27.96,2.5,2.9,.10,'metal');
   box(outside,'#d6a746',x,.23,-29.10,2.4,2.25,2.2,'metal',0,true);
   box(outside,'#41565e',x,.89,-30.15,1.89,.76,.08);
   for(const zz of [-27.7,-26,-18.0,-17,-16])for(const dx of [-1.11,1.11])box(outside,'#252d30',x+dx,-.66,zz,.25,.62,.65,'rubber');
  }
 }
 // Outer pavement at the rear contains marked parking; not a route in the engine.
 box(outside,'#697477',0,-1.1,161,250,.16,20,'concrete');
 for(let x=-117;x<=117;x+=3.2){box(outside,'#e1d9bb',x,-1.008,164,.07,.012,5.8);if(Math.round(x)%4===0){box(outside,'#cbd4d1',x+1.2,-.42,164,2.15,1.14,4.6,'metal');box(outside,'#46616a',x+1.2,.23,164,1.8,.20,2.5);}}
 // Front dock facade: 34 nominal extra bays join the old 8 without shifting them.
 const steel='#355b71',orange='#d28c46',guard='#e0b24d';
 for(const x of CAMPUS_DOCKS){
  box(facade,'#dedfd9',x,4.25,-9.36,5.0,2.3,.24,'wall');
  box(facade,'#2f4046',x,1.62,-9.36,3.9,3.4,.38);
  box(facade,'#7d8d95',x,1.62,-9.13,3.15,3.22,.16,'metal');
  for(let y=.22;y<3.2;y+=.24)box(facade,'#a7afb1',x,y,-9.03,3.15,.035,.035,'metal');
  for(const dx of [-2.35,2.35]){box(facade,'#dde0da',x+dx,1.8,-9.33,.28,3.6,.26,'wall');box(facade,guard,x+dx*.80,.44,-8.0,.18,.88,.18);}
  box(facade,'#454f54',x,.35,-9.72,3.8,.70,.3,'metal');box(outside,'#31434a',x,-.28,-9.73,3.3,.46,.20,'rubber');
  box(outside,'#d6ab46',x+1.7,2.9,-9.72,.14,.14,.13);
 }
 // These are visible in both exterior and cutaway modes.
 box(facade,'#dce1df',0,7.95,-9.39,250,5.12,.28,'wall');
 box(facade,'#576e79',0,5.41,-9.15,250,.12,.16,'metal');
 box(facade,'#74868f',0,4.98,-10.2,250,.20,1.80,'metal');
 // Continuous slab grid. Expansion surfaces are split from the original operational core.
 for(let x=-120;x<=120;x+=10){box(inside,'#858e8a',x,.008,87.5,.028,.015,125.8);if(Math.abs(x)>34)box(inside,'#858e8a',x,.008,7.5,.028,.015,33.9)}
 for(let z=-5;z<150;z+=8){if(z>24.5)box(inside,'#858e8a',0,.009,z,249.8,.014,.028);else for(const s of [-1,1])box(inside,'#858e8a',s*79.5,.009,z,90.8,.014,.028)}
 const floorLine=(x,z,w,d,color='#e3ba52')=>box(inside,color,x,.017,z,w,.014,d);
 for(const z of [27,77,119,143]){
  // The V10 core ends at z=24.5. A cross aisle bridges all new wings.
  floorLine(0,z,249.6,4.2,'#77978a');for(const dz of [-2.05,2.05])floorLine(0,z+dz,249.6,.105);
  for(let x=-122;x<124;x+=2.2)floorLine(x,z,.27,3.0,'#e9eee3');
 }
 for(const s of [-1,1]){floorLine(s*36.8,72,2.2,156,'#729589');for(const dx of [-1.1,1.1])floorLine(s*36.8+dx,72,.08,156);}
 // Dense high-bay reserve. One collider envelope per rack bay, not per visual carton.
 const cartonColors=['#b18c59','#c3a067','#d2b78a','#b0a58e','#bb9b71'];
 let positions=0,loaded=0;
 const bays= CAMPUS_RACKS;
 for(const [i,b] of bays.entries()){
  const {x,z}=b;
  for(const dx of [-1.43,1.43]){
   box(inside,steel,x+dx,4.38,z-1.72,.14,8.76,.14,'metal');
   box(inside,steel,x+dx,4.38,z+1.72,.14,8.76,.14,'metal');
   for(let l=0;l<5;l++)box(inside,orange,x+dx,.23+l*1.76,z,.14,.16,3.55,'metal');
   box(inside,guard,x+dx,.30,z-1.72,.25,.60,.26);
  }
  solid.push(collider('rack campus '+i,x,4.38,z,1.55,4.38,1.79,0,'rack-campus-'+i,'structure'));
  for(let l=0;l<5;l++){
   const level=.23+l*1.76;box(inside,'#a8a29a',x,level+.12,z,2.92,.09,3.36,'metal');
   for(const dx of [-.71,.71])for(const dz of [-.82,.82]){
    positions++;const hash=(Math.imul(i+17,1664525)+l*3127+Math.round(dx*100)*541+Math.round(dz*100)*79)>>>0;
    if(hash%11<3||isLiveRackSlot(x,z,l,dx,dz))continue;loaded++;
    const color=cartonColors[hash%cartonColors.length],height=1.02+(hash%4)*.10;
    box(inside,'#98764d',x+dx,level+.21,z+dz,1.18,.14,1.20,'wood');
    box(inside,color,x+dx,level+.30+height/2,z+dz,1.12,height,1.12,'paper');
    // Wrapped pallet load, bands and white logistics label.
    box(detail,'#e9e4d7',x+dx,level+.65,z+dz+.568,.36,.18,.012);
    box(detail,'#d2c3a6',x+dx,level+.30+height+.005,z+dz,.11,.01,1.12);
   }
  }
 }
 // Floor staging and larger packing work cells in front of the active V10 core.
 for(const x of [-27,-18,-9,0,9,18,27])for(const z of [34,45,56]){
  for(const dz of [-3.3,3.3])floorLine(x,z+dz,7.0,.10);
  for(const dx of [-3.5,3.5])floorLine(x+dx,z,.10,6.6);
  if(x<0){
   box(inside,'#284d5d',x,.53,z,5.4,1.06,.17,'metal',0,true);
   box(inside,'#a1b0ae',x,1.13,z,5.5,.17,1.6,'metal',0,true);
   for(let n=0;n<4;n++){box(inside,'#c29d6e',x-1.8+n*1.18,1.55,z,.84,.68,1.0,'paper');box(inside,'#cbd9d8',x-1.8+n*1.18,1.8,z-.55,.28,.42,.07);}
  }else for(const dx of [-2.3,0,2.3])for(const dz of [-1.9,1.9]){
   const h=.85+((Math.round(x+z+dx+dz)%3+3)%3)*.30;
   box(inside,'#9b784f',x+dx,.12,z+dz,1.55,.24,1.4,'wood',0,true);
   box(inside,'#c3a278',x+dx,.24+h/2,z+dz,1.48,h,1.32,'paper',0,true);
   box(inside,'#d8c9a8',x+dx,.24+h+.01,z+dz,.12,.02,1.32);
  }
 }
 // Towering steel columns and horizontal trusses at cross-aisles; no obstruction in core.
 for(const x of [-123,-82,-41,0,41,82,123])for(const z of [27,77,119,149]){
  if(x===0&&z===27)continue; // central operational corridor is kept clear
  box(inside,'#516b77',x,5.25,z,.52,10.5,.52,'metal',0,true);box(inside,guard,x,.55,z,.78,1.1,.78);
 }
 for(const z of [27,77,119,149]){
  box(inside,'#536b75',0,10.0,z,249.3,.22,.35,'metal');
  for(let x=-118;x<=118;x+=12)box(inside,'#e9e8d6',x,9.50,z,6,.10,.32);
 }
 // Exterior envelope is toggled independently of the operation.
 for(const x of [-124.85,124.85]){
  box(shell,'#d3d9d5',x,5.25,70.5,.30,10.5,160,'wall');
  box(shell,'#758b92',x,1.0,70.5,.36,2.0,160,'metal');
 }
 box(shell,'#d3d9d5',0,5.25,150.35,250,10.5,.30,'wall');
 box(shell,'#758b92',0,1.0,150.20,250,2,.34,'metal');
 for(let x=-118;x<120;x+=7.5){box(shell,'#627b86',x,6.8,150.12,3.5,.9,.09);box(shell,'#e2e7e1',x,6.8,150.05,.10,.9,.10);}
 // Shallow double-slope roof, seam ribs, skylight strips and ridge.
 const slope=Math.atan2(C.ridge-C.eave,C.depth/2),length=Math.hypot(C.depth/2,C.ridge-C.eave);
 for(const s of [-1,1]){
  const z=70.5+s*40,ang=s*slope;box(shell,'#aebbc0',0,12,z,250.6,.24,length+.5,'metal',ang);
  for(let x=-124;x<125;x+=2.5)box(shell,'#84969e',x,12.16,z,.065,.08,length,'metal',ang);
  for(let x=-112;x<113;x+=28)box(shell,'#e1edea',x,12.20,z,3.6,.08,length*.78,'metal',ang);
 }
 for(const x of [-125,125]){
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute([x,10.5,-9.5,x,10.5,150.5,x,13.5,70.5],3));geo.computeVertexNormals();
  const mat=material('#d3d9d5').clone();mat.side=T.DoubleSide;shell.add(new T.Mesh(geo,mat));
 }
 box(shell,'#83959d',0,13.56,70.5,250.8,.13,.27,'metal');
 // Raised rear services annex. Original design, not the actual company's floor plan.
 box(shell,'#d6dfdb',0,2.0,153.6,15,4,6.8,'wall');box(shell,'#4b6976',0,4.12,153.6,15.4,.25,7.0,'metal');
 for(const x of [-5,0,5])box(shell,'#446b7b',x,1.8,157.05,2.9,2.25,.10);
 // Exterior warehouse label and area/sector labels, readable at sector zoom.
 function sign(parent,label,x,y,z,w,h,rx=0,ry=0){
  const c=document.createElement('canvas');c.width=w<3?256:1024;c.height=w<3?64:128;const ctx=c.getContext('2d');ctx.fillStyle='#244a5c';ctx.fillRect(0,0,c.width,c.height);ctx.fillStyle='#eef1e6';ctx.font='bold '+Math.round(c.height*.52)+'px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(label,c.width/2,c.height/2,c.width*.95);
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;const mesh=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,side:T.DoubleSide}));mesh.position.set(x,y,z);mesh.rotation.set(rx,ry,0);parent.add(mesh);
 }
 sign(outside,'HORIZONTE · CENTRO DE DISTRIBUIÇÃO',0,8.2,-9.60,35,2.4,0,Math.PI);
 for(const [label,x,z] of [['RESERVA AÉREA · OESTE',-77,27],['RESERVA AÉREA · LESTE',77,27],['ARMAZENAGEM DE ALTA DENSIDADE',0,77],['EMBALAGEM',-17,27],['CONSOLIDAÇÃO',17,27]])sign(inside,label,x,.036,z,Math.min(22,label.length*.65),1.25,-Math.PI/2);
 for(const [i,x] of CAMPUS_DOCKS.entries())sign(facade,'D'+String(i+9).padStart(2,'0'),x,3.95,-9.00,2.3,.5);
 const dummy=new T.Object3D(),color=new T.Color();let instances=0;
 for(const {group,mat,items} of batches.values()){
  const mesh=new T.InstancedMesh(geo,mat,items.length);items.forEach(([x,y,z,w,h,d,angle,c],i)=>{dummy.position.set(x,y,z);dummy.rotation.set(angle,0,0);dummy.scale.set(w,h,d);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);mesh.setColorAt(i,color.set(c));});mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor.needsUpdate=true;mesh.computeBoundingSphere();group.add(mesh);instances+=items.length;
 }
 shell.visible=false;
 return {root,inside,shell,outside,detail,solids:solid,stats:{...C,docks:C.coreDocks+CAMPUS_DOCKS.length,rackBays:bays.length,scenicPalletPositions:positions,scenicPallets:loaded,instances,meshBatches:batches.size},setExterior(value){shell.visible=value;inside.visible=!value;},setDetail(distance){detail.visible=distance<110;}};
}
