import * as T from 'three';
import {surface} from './materials.js';
import {STAGE,boxSlot} from './motion.js';
import {collider} from './physics.js';
export function warehouse(scene,renderer){
 const g=new T.Group();scene.add(g);
 const geo=new T.BoxGeometry(1,1,1),batch=new Map(),mats=new Map(),surfaces={},solids=[];
 for(const k of ['concrete','paper','metal','wall','wood','fabric','rubber'])surfaces[k]=surface(k,renderer);
 const mat=(color,kind='',rough=.75)=>{const key=color+kind+rough;if(!mats.has(key)){const opts={color,roughness:rough};if(kind){opts.map=surfaces[kind].map;opts.bumpMap=surfaces[kind].bumpMap;opts.bumpScale=kind==='concrete'?.025:.012;}mats.set(key,new T.MeshStandardMaterial(opts));}return mats.get(key)};
 const add=(m,x,y,z,w,h,d)=>{if(!batch.has(m))batch.set(m,[]);batch.get(m).push([x,y,z,w,h,d]);};
 const box=(color,x,y,z,w,h,d,kind='',rough=.75)=>{add(mat(color,kind,rough),x,y,z,w,h,d);if(h>=.07&&y+h/2>.08&&w>=.065&&d>=.075)solids.push(collider('estrutura '+solids.length,x,y,z,w/2,h/2,d/2,0,'static-'+solids.length,'structure'));};
 const mesh=(parent,color,x,y,z,w,h,d,kind='')=>{const o=new T.Mesh(geo,mat(color,kind));o.position.set(x,y,z);o.scale.set(w,h,d);parent.add(o);return o};
 function sign(label,x,y,z,w,h,angle=0,background='#1b4053'){const c=document.createElement('canvas');c.width=512;c.height=128;const ctx=c.getContext('2d');ctx.fillStyle=background;ctx.fillRect(0,0,512,128);ctx.fillStyle='#f3f4e9';ctx.font='bold 48px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(label,256,64,480);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;const o=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:t,side:T.DoubleSide}));o.position.set(x,y,z);o.rotation.y=angle;g.add(o);return o}
 function floorLabel(label,x,z,w,h){const o=sign(label,x,.027,z,w,h,0,'#3e776b');o.rotation.x=-Math.PI/2;return o}
 function carton(parent,x,y,z,scale=1){const c=new T.Group();parent.add(c);c.position.set(x,y,z);c.scale.setScalar(scale);mesh(c,'#c59b64',0,.24,0,.60,.48,.45,'paper');mesh(c,'#e1c5a0',0,.484,0,.10,.009,.45);mesh(c,'#f0e8d7',0,.28,.23,.25,.14,.009);for(let i=0;i<8;i++)mesh(c,'#333a39',-.085+i*.023,.28,.237,.009,.085,.005);return c}
 function pallet(parent,x,y,z){const p=new T.Group();parent.add(p);p.position.set(x,y,z);for(const dz of [-.42,0,.42])for(const dx of [-.46,0,.46])mesh(p,'#9b754a',dx,.061,dz,.18,.122,.11,'wood');for(let i=0;i<6;i++)mesh(p,'#c0935c',-.47+i*.19,.16,0,.16,.076,.96,'wood');const boxes=Array.from({length:6},(_,i)=>{const b=boxSlot(i);return carton(p,b.x,b.y,b.z,.9)});return {p,boxes}}

 const floorMat=mat('#e0e0d8','concrete',.85).clone();floorMat.map=surfaces.concrete.map.clone();floorMat.map.repeat.set(16,10);floorMat.map.needsUpdate=true;floorMat.bumpMap=surfaces.concrete.bumpMap.clone();floorMat.bumpMap.repeat.set(16,10);floorMat.bumpMap.needsUpdate=true;
 box('#344b50',0,-.43,0,32,.8,19);box('#6d7d7e',11,-1.10,-19.5,9.6,.16,20.0,'concrete');add(floorMat,0,-.025,0,32,.05,19);
 // Back and left walls only: open cutaway keeps the entire process visible.
 box('#d6dfdb',-3.25,2.7,-9.35,25.5,5.4,.22,'wall');box('#d6dfdb',14.25,2.7,-9.35,3.5,5.4,.22,'wall');box('#d6dfdb',11.0,4.35,-9.35,3.1,2.1,.22,'wall');box('#d6dfdb',-15.9,2.7,-3.7,.22,5.4,11.4,'wall');box('#386073',-3.25,.46,-9.20,25.5,.9,.12);box('#386073',14.25,.46,-9.20,3.5,.9,.12);box('#386073',-15.75,.46,-3.7,.12,.9,11.3);
 for(const x of [-15.7,-10.5,-5.25,0,5.25,9.3,12.7,15.7]){box('#536e77',x,2.65,-9.10,.26,5.3,.30,'metal');box('#536e77',x,5.25,-9.05,.35,.30,.46,'metal');}
 box('#536e77',0,5.2,-9.03,31.8,.23,.3,'metal');
 for(const x of [-13,-7.8,-2.6,2.6,7.8,13]){box('#7897a1',x,4.38,-9.203,3.5,.92,.07);for(const xx of [x-1.74,x,x+1.74])box('#e9ebe4',xx,4.38,-9.14,.07,.92,.07);box('#e3e7e2',x,4.38,-9.13,3.55,.06,.08)}
 // Concrete joints; pedestrian corridor and traffic separation.
 for(let x=-12;x<16;x+=4)box('#aeb4ad',x,.004,0,.016,.009,18.6);
 for(let z=-6;z<9;z+=4)box('#aeb4ad',0,.005,z,31.7,.009,.016);
 box('#6b998b',0,.009,7.55,31.6,.016,2.1);for(const z of [6.45,8.65])box('#edc450',0,.020,z,31.6,.020,.075);
 for(let x=-15;x<16;x+=1.1)box('#e4ead7',x,.024,7.55,.17,.012,1.72);
 // Storage 210: three rack aisles, 4 levels and 3 bays.
 const blue='#2e648e',orange='#d68f3c';for(const x of [-13.6,-10.0,-6.4]){
 for(const z of [-8,-5.6,-3.2,-.8])for(const dx of [-.77,.77]){box(blue,x+dx,2,z,.10,4,.10,'metal');box('#e3a747',x+dx,.16,z,.20,.32,.21);}
 for(let n=0;n<4;n++){let y=.27+n*1.03;for(let k=0;k<3;k++){const z=-6.8+2.4*k;for(const dx of [-.77,.77])box(orange,x+dx,y,z,.11,.13,2.40,'metal');box('#b58b59',x,y+.10,z,1.45,.12,2.22,'wood');for(let q=0;q<4;q++){if(x===-6.4&&n<2)continue;const xx=x+(q%2-.5)*.66,zz=z+(Math.floor(q/2)-.5)*.99;box('#cba26f',xx,y+.43,zz,.63,.56,.88,'paper');box('#efe4cd',xx,y+.45,zz+.445,.24,.15,.008);box('#a78c67',xx,y+.716,zz,.08,.008,.88);}}}
 sign('RUA '+['A','B','C'][[-13.6,-10,-6.4].indexOf(x)],x,4.22,-.69,1.5,.38);for(const dx of [-1.15,1.15])box('#e4bc50',x+dx,.024,-4.4,.065,.016,8);
 }sign('210 · ARMAZENAGEM',-10.1,3.25,-9.13,5.5,.7);
 // Flow rack 211, bins and picking desks.
 for(const x of [-2.7,0.1]){for(const dx of [-1.30,1.30])for(const z of [-7.9,-5.95])box(blue,x+dx,1.61,z,.1,3.22,.1,'metal');
 for(let k=0;k<4;k++){const y=.20+k*.81;box(orange,x,y,-6.02,2.68,.11,.13,'metal');box('#63828c',x,y+.06,-6.92,2.6,.07,1.8,'metal');for(let n=0;n<4;n++){const xx=x-1.0+n*.66;box(k===3?'#c5a476':'#357d9a',xx,y+.21,-6.65,.57,.28,.98,k===3?'paper':'');box('#f0e9d5',xx,y+.23,-6.145,.24,.10,.015);}}
 sign('211 · PICKING',x,3.43,-5.88,2.45,.40);}
 function table(x,z,w=2){for(const dx of [-w/2+.14,w/2-.14])for(const dz of [-.40,.40])box('#32617c',x+dx,.48,z+dz,.10,.96,.1,'metal');box('#bcc9c8',x,1.02,z,w,.11,1.07,'metal');box('#49798d',x,.30,z,w-.13,.07,.9,'metal');}
 table(-2.2,-3.3);table(.5,-3.3);table(4.4,-3.3);
 // Dedicated 211 replenishment handover bench, clear of the cart lane.
 box('#bec9c8',-3.67,.99,-5.12,.72,.07,.60,'metal');for(const dx of [-.28,.28])for(const dz of [-.23,.23])box('#32617c',-3.67+dx,.48,-5.12+dz,.07,.96,.07,'metal');
 // RF station and returnable box.
 for(const x of [-2.2,.5,4.4]){box('#34494b',x+.57,1.23,-3.65,.12,.38,.12);box('#223b42',x+.57,1.51,-3.65,.55,.35,.075);box('#91bfaa',x+.57,1.51,-3.60,.47,.26,.011);}
 box('#327e9c',-2.85,1.18,-3.56,.68,.25,.48);box('#327e9c',.32,1.18,-3.3,.68,.25,.48);
 floorLabel('SEPARAÇÃO',-1.1,-1.55,4.7,1.02);floorLabel('CONFERÊNCIA',4.4,-1.55,2.6,.8);
 // Roller conveyor with actual steel cylinders.
 const rollerGeo=new T.CylinderGeometry(.067,.067,.94,12);const rollerMat=mat('#a0abad','metal',.46);const rollers=[];
 for(let x=-1.2;x<3.5;x+=.15){const m=new T.Mesh(rollerGeo,rollerMat);m.rotation.x=Math.PI/2;m.position.set(x,1.00,-.52);g.add(m);rollers.push(m);}
 solids.push(collider('superfície da esteira',1.15,1.005,-.52,2.43,.062,.47));
 for(const z of [-1.04,-.0])box('#365c70',1.1,.90,z,5.0,.16,.10,'metal');for(const x of [-1.2,.4,2.1,3.5])for(const z of [-.93,-.1])box('#365c70',x,.46,z,.1,.91,.1,'metal');
 // Staging grids and three dock doors.
 for(const x of [7.4,11.0,14.6]){for(const z of [-4.8,-1.9]){for(const dz of [-1.15,1.15])box('#dabb54',x,.019,z+dz,3.0,.014,.065);for(const dx of [-1.5,1.5])box('#dabb54',x+dx,.019,z,.065,.014,2.3);}
 for(const dx of [-1.50,1.50])box('#234354',x+dx,1.61,-9.04,.27,3.22,.33,'metal');box('#234354',x,3.25,-9.04,3.22,.25,.32,'metal');if(x!==11){box('#536e76',x,1.64,-9.20,2.82,3.0,.08,'metal');for(let y=.25;y<3.1;y+=.25)box('#7b9299',x,y,-9.132,2.77,.045,.07,'metal');}
 sign('DOCA '+(1+[7.4,11,14.6].indexOf(x)),x,3.62,-9.02,2.7,.44);for(const dx of [-1.6,1.6]){box('#e2ae39',x+dx,.41,-7.75,.18,.82,.18);for(let q=0;q<3;q++)box('#344047',x+dx,.17+q*.25,-7.75,.19,.10,.19);}}
 floorLabel('STAGING',8.6,.35,2.8,.85);box('#78878c',11,.012,-9.74,2.24,.07,.58,'metal');
 // Active stock and pallet meshes are animated by the simulation.
 const stock=[];for(let i=0;i<3;i++){stock[i]=[];for(let j=0;j<4;j++)stock[i].push(carton(g,-6.08,.43+Math.floor(j/2)*1.03,-6.8+2.4*i+(j%2-.5)*.7,.93));}
 // Expansion is appended around the V7 coordinates; no original lane is moved.
 // West: inbound and reserve. East: returns/packing. Front: dispatch support.
 const expansion={width:68,depth:34,docks:8,centre:[0,0,7.5]};
 const slab=(x,z,w,d)=>{box('#344b50',x,-.43,z,w,.8,d);add(floorMat,x,-.025,z,w,.05,d);};
 slab(-25,0,18,19);slab(25,0,18,19);slab(0,17,68,15);
 box('#6d7d7e',-13.9,-1.10,-15,40.2,.16,11,'concrete');box('#6d7d7e',24.9,-1.10,-15,18.2,.16,11,'concrete');
 // Exterior apron and dock recesses: doors are closed except for the existing active bay.
 for(const [x,label] of [[-31,'R01'],[-25,'R02'],[-19,'R03'],[20,'E04'],[27,'E05']]){
  box('#d1dedb',x,4.35,-9.35,5.8,2.1,.22,'wall');box('#4d6770',x,1.62,-9.20,3.2,3.24,.16,'metal');
  for(let y=.24;y<3.15;y+=.26)box('#8da2a7',x,y,-9.09,3.15,.045,.08,'metal');
  for(const side of [-1,1]){box('#426477',x+side*1.83,1.7,-9.02,.28,3.4,.32,'metal');box('#e5b244',x+side*1.9,.4,-7.9,.18,.8,.18);}
  sign(label,x,3.68,-9.02,2.4,.44);
 }
 for(const [x,w] of [[-33.1,1.8],[-28,2.5],[-22,2.5],[-16.9,1.8],[17.1,1.8],[23.5,3.4],[30.7,6.2]])box('#d6dfdb',x,2.7,-9.35,w,5.4,.22,'wall');
 for(const x of [-33.85,33.85]){box('#d6dfdb',x,2.7,7.5,.24,5.4,33.7,'wall');box('#386073',x+(x<0?.15:-.15),.45,7.5,.12,.9,33.5);for(let z=-7;z<=21;z+=7)box('#5b7480',x+(x<0?.20:-.20),2.7,z,.35,5.4,.35,'metal');}
 // Grid and safety lanes (paint only).
 for(let x=-32;x<=32;x+=4){box('#aeb4ad',x,.004,17,.016,.009,14.8);if(Math.abs(x)>16)box('#aeb4ad',x,.004,0,.016,.009,18.7);}
 for(let z=11;z<25;z+=4)box('#aeb4ad',0,.005,z,67.6,.009,.016);
 for(const x of [-25,25]){box('#6b998b',x,.009,7.55,17.7,.016,2.1);for(const z of [6.45,8.65])box('#edc450',x,.020,z,17.7,.020,.075);}
 box('#6b998b',0,.009,11.3,67.6,.016,2.3);for(const z of [10.1,12.5])box('#edc450',0,.020,z,67.6,.02,.08);
 for(let x=-33;x<34;x+=1.1)box('#e4ead7',x,.023,11.3,.17,.012,1.9);
 const zone=(name,x,z,w=5)=>floorLabel(name,x,z,w,1.25);
 const bay=(x,z,w=3,d=2.6)=>{for(const dz of [-d/2,d/2])box('#dabb54',x,.019,z+dz,w,.014,.065);for(const dx of [-w/2,w/2])box('#dabb54',x+dx,.019,z,.065,.014,d);};
 // Batched pallets and racks: no new texture packs or separate asset downloads.
 function staticPallet(x,z,levels=2){for(let i=0;i<5;i++)box('#b58a55',x-.48+i*.24,.15,z,.20,.13,1.0,'wood');for(let a=0;a<levels;a++)for(const dx of [-.26,.26])for(const dz of [-.25,.25]){const y=.44+a*.48;box('#c59b64',x+dx,y,z+dz,.49,.46,.48,'paper');box('#e5cfad',x+dx,y+.235,z+dz,.08,.009,.48);box('#eee5d3',x+dx,y,z+dz+.245,.20,.12,.01);}}
 function reserveRack(x,z){for(const dx of [-.8,.8])for(const dz of [-1.5,1.5])box(blue,x+dx,2.25,z+dz,.12,4.5,.12,'metal');for(let n=0;n<4;n++){const y=.26+n*1.05;for(const dx of [-.8,.8])box(orange,x+dx,y,z,.12,.13,3.1,'metal');box('#b58b59',x,y+.10,z,1.5,.11,2.85,'wood');for(const dz of [-.94,0,.94])for(const dx of [-.37,.37]){box('#cba26f',x+dx,y+.46,z+dz,.68,.60,.85,'paper');box('#efe4cd',x+dx,y+.46,z+dz+.43,.22,.13,.009);}}}
 zone('RECEBIMENTO',-26,-7.2,8);for(const x of [-31,-29,-17.9]){bay(x,-5.8,1.8,2.6);staticPallet(x,-5.8,2);}
 // Active inbound tables are intentionally clear, with a free walking aisle at z=-3.
 table(-27,-5,2.8);table(-21,-5,2.8);
 sign('CONFERÊNCIA DE ENTRADA',-24,4.78,-8.9,6.5,.6);
 zone('INSPEÇÃO / ENTRADA',-24,-1.2,7);
 zone('RESERVA AÉREA',-24,4.5,6);
 for(const x of [-31,-26,-21,-18])reserveRack(x,2.1);
 zone('DEVOLUÇÕES',25,-6.9,6);for(const x of [20,25,30]){table(x,-4.8);bay(x,-1.6);staticPallet(x,-1.6,1);}
 zone('EMBALAGEM',25,3.7,6);for(const x of [20,25,30])table(x,1.8);
 // Forward extension: staging lanes, supplies, maintenance and operations office.
 zone('CONSOLIDAÇÃO / EXPEDIÇÃO',15,14.3,10);for(const x of [5,9,13,17,21,25,29])for(const z of [17,21]){bay(x,z,3,3);if((x+z)%3!==0)staticPallet(x,z,(x+z)%2+1);}
 zone('INSUMOS',-25,14.3,6);for(const x of [-30,-26,-22])for(const z of [17,21])reserveRack(x,z);
 zone('MANUTENÇÃO',-13,14.3,6);for(const z of [17.5,21.3]){table(-12,z);box('#c4a445',-15,.55,z,1.35,1.1,.75,'metal');}
 zone('GESTÃO DO TURNO',-3,14.3,6);for(const x of [-6,-2,2]){table(x,18);box('#243c42',x,1.52,17.7,.62,.4,.08);box('#8bb3af',x,1.52,17.755,.54,.32,.03);}
 // Overhead structure, aisle markers and safety points in the new wings.
 for(const x of [-32,-16,16,32])for(const z of [9.8,23.8]){box('#536e77',x,2.65,z,.31,5.3,.31,'metal');box('#e3a747',x,.25,z,.47,.50,.47);box('#364b50',x,5.13,z,.62,.22,.62);}
 for(const x of [-31,-19,19,31]){box('#526b75',x,5.15,-8.90,.26,.23,.45,'metal');box('#e4e9dc',x,5.02,-8.72,.80,.11,.22);}
 for(const x of [-32,-16,16,32]){box('#a43e35',x+.5,.65,23.8,.19,.58,.20,'metal');box('#293c3b',x+.5,.97,23.8,.13,.09,.12);sign('EXT',x+.5,1.46,23.79,.45,.22,0,'#a43e35');}
 for(const x of [20,25,30]){box('#327e9c',x-.30,1.19,1.8,.54,.23,.44);box('#c69e62',x+.40,1.30,1.8,.40,.45,.44,'paper');box('#31464b',x+.57,1.26,-5.12,.10,.38,.10);box('#263d43',x+.57,1.51,-5.12,.54,.35,.08);box('#91bfaa',x+.57,1.51,-5.068,.45,.25,.015);}
 // Ground reserve receiving station, clear of the rack and handling aisle.
 table(-23.5,-.05,3.5);zone('RESERVA RECEBIDA',-23.5,-1.25,5);
 // Exterior road links the dock apron to two simulated logistics destinations.
 // Apron at y=-1.02 so the vehicle wheels meet the asphalt.
 const asphalt='#59676a',line='#e2d8b8';
 // Campus base, continuation endpoints and sidewalks; the full city is not
 // loaded yet. The destinations are small virtual logistics posts.
 add(mat('#88a29a','concrete'),0,-1.32,-12,90,.24,82);
 box(asphalt,11,-1.10,-32.25,10,.16,5.5,'concrete');
 box(asphalt,0,-1.10,-40,80,.16,10,'concrete');
 for(let z=-23;z>=-34;z-=2.3)box(line,11,-1.01,z,.095,.01,1.2);
 for(let x=-29;x<=32;x+=3.2)if(Math.abs(x-11)>6)box(line,x,-1.01,-40,1.65,.01,.095);
 for(const x of [-29,31]){
  box('#8b9e99',x,-.99,-47,8,.08,4,'concrete');
  box('#d1dcd6',x,.35,-50,7.5,2.7,3.8,'wall');box('#456b78',x,1.77,-50,8,.20,4.15,'metal');
  box('#426070',x,.14,-48.03,2.5,2.1,.12,'metal');
  for(let y=-.73;y<1.1;y+=.22)box('#81949a',x,y,-47.95,2.4,.035,.06);
  for(const dx of [-2.5,2.5]){box('#7399a5',x+dx,.52,-47.95,1.42,1.1,.09);box('#e0e5de',x+dx,.52,-47.89,.065,1.1,.05);}
  sign(x<0?'DESTINO LOCAL':'DESTINO REGIONAL',x,1.46,-47.9,5,.42);
 }
 sign('SAÍDA · HORIZONTE',17.5,1.8,-31,4.6,.65);
 // Separate inbound manifest visible in the scene, not allocated to V7 outbound inventory.
 const arriving=Array.from({length:3},(_,i)=>carton(g,-27+(i-1)*.82,1.075,-4.70,.9));
 const received=Array.from({length:3},(_,i)=>{const o=carton(g,-21+(i-1)*.82,1.075,-4.70,.9);o.visible=false;return o;});
 const stored=Array.from({length:3},(_,i)=>{const o=carton(g,-23.5+(i-1)*1.08,1.075,-.34,.9);o.visible=false;return o;});
 const inboundCarton=carton(g,-27,1.075,-4.72,.9);inboundCarton.visible=false;
 const active=carton(g,-2.2,1.075,-3.3,.9);
 const palletAssembly=pallet(g,STAGE.x,0,STAGE.z),stage=palletAssembly.p;stage.rotation.y=STAGE.yaw;const boxes=palletAssembly.boxes;boxes.forEach(x=>x.visible=false);active.visible=false;
 for(const [material,items] of batch){const o=new T.InstancedMesh(geo,material,items.length);const m=new T.Matrix4();items.forEach(([x,y,z,w,h,d],i)=>{m.makeScale(w,h,d);m.setPosition(x,y,z);o.setMatrixAt(i,m)});o.instanceMatrix.needsUpdate=true;g.add(o)}
 return {g,active,stage,boxes,stock,rollers,surfaces,solids,expansion,arriving,received,stored,inboundCarton};
}
