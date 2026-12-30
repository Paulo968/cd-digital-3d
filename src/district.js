// Original modular 3D neighborhood. Instanced architecture uses the same PBR
// textures and metre scale as the CD; no new asset downloads.
import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {districtTraffic,districtBodies,CAR_COUNT,PEDESTRIAN_COUNT} from './district-motion.js';
import {collider} from './physics.js';

const Y=-1.02,ROAD='#59676a',CURB='#c6c2ae',GRASS='#829a71',WALK='#c6c9bd';
export function buildDistrict(scene,surfaces){
 const root=new T.Group();root.name='Bairro Horizonte';scene.add(root);
 const solids=[],batches=new Map(),materials=new Map(),cube=new T.BoxGeometry(1,1,1),ball=new T.IcosahedronGeometry(1,1),cylinder=new T.CylinderGeometry(1,1,1,10),roofShape=new T.Shape();
 roofShape.moveTo(-.5,0);roofShape.lineTo(.5,0);roofShape.lineTo(0,1);roofShape.closePath();
 const roofGeo=new T.ExtrudeGeometry(roofShape,{depth:1,bevelEnabled:false});roofGeo.translate(0,0,-.5);roofGeo.rotateY(Math.PI/2);
 // Tile pattern generated locally; shared between all clay roofs.
 const tiles=document.createElement('canvas');tiles.width=tiles.height=256;const tileCtx=tiles.getContext('2d');tileCtx.fillStyle='#c7bdb0';tileCtx.fillRect(0,0,256,256);
 for(let y=0;y<256;y+=32){for(let x=-16;x<256;x+=16){const xx=x+(y/32%2)*8;const shade=185+Math.round(30*Math.sin(x*1.37+y*.14));tileCtx.fillStyle='rgb('+shade+','+(shade-5)+','+(shade-9)+')';tileCtx.fillRect(xx+1,y+1,14,30);tileCtx.fillStyle='#d9d1c7';tileCtx.fillRect(xx+3,y+3,2,26);}tileCtx.fillStyle='#8e8780';tileCtx.fillRect(0,y,256,1.5);}
 const tileMap=new T.CanvasTexture(tiles);tileMap.colorSpace=T.SRGBColorSpace;tileMap.wrapS=tileMap.wrapT=T.RepeatWrapping;tileMap.repeat.set(2,1);surfaces.roof={map:tileMap,bumpMap:tileMap};
 const palette=(color,kind='',rough=.85)=>{const key=color+kind+rough;if(!materials.has(key)){const props={color,roughness:rough};if(kind&&surfaces[kind]){props.map=surfaces[kind].map;props.bumpMap=surfaces[kind].bumpMap;props.bumpScale=.009;}materials.set(key,new T.MeshStandardMaterial(props));}return materials.get(key);};
 const scratch=new T.Object3D();
 function inst(geo,color,x,y,z,w,h,d,kind='',yaw=0,rx=0,rz=0){const mat=palette(color,kind),key=geo.uuid+mat.uuid;if(!batches.has(key))batches.set(key,{geo,mat,items:[]});scratch.position.set(x,y,z);scratch.scale.set(w,h,d);scratch.rotation.set(rx,yaw,rz,'YXZ');scratch.updateMatrix();batches.get(key).items.push(scratch.matrix.clone());}
 const box=(color,x,y,z,w,h,d,kind='',yaw=0)=>inst(cube,color,x,y,z,w,h,d,kind,yaw);
 const floor=(color,x,z,w,d,top=Y,kind='concrete')=>box(color,x,top-.06,z,w,.12,d,kind);
 const obstacle=(label,x,z,w,h,d,y=Y)=>solids.push(collider(label,x,y+h/2,z,w/2,h/2,d/2,0,label,'structure'));
 function sign(label,x,y,z,w,h,bg='#35515b',yaw=0){
  const c=document.createElement('canvas');c.width=512;c.height=96;const ct=c.getContext('2d');ct.fillStyle=bg;ct.fillRect(0,0,c.width,c.height);ct.fillStyle='#f2f1e5';ct.font='bold 39px system-ui';ct.textAlign='center';ct.textBaseline='middle';ct.fillText(label,256,48,490);
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;const o=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex}));o.position.set(x,y,z);o.rotation.y=yaw;root.add(o);
 }
 // district terrain adjoins the logistics campus at z=-53, with a continuous road.
 floor('#8ea681',0,-94,99,82,Y-.15,'');floor(ROAD,0,-53.5,9,17); // old road ends at -45
 // Roads subdivided at intersections so their surfaces never Z-fight.
 for(const z of [-66,-95,-124])floor(ROAD,0,z,86,8);
 for(const [z,d] of [[-80.5,21],[-109.5,21],[-130,4]])floor(ROAD,0,z,9,d);
 for(const x of [-39,39])for(const [z,d] of [[-80.5,21],[-109.5,21]])floor(ROAD,x,z,8,d);
 for(const z of [-66,-95,-124])for(let x=-32;x<=32;x+=3.8)if(Math.abs(x)>6)box('#e3d9b0',x,Y+.008,z,1.9,.012,.085);
 for(const x of [-39,0,39])for(const [a,b] of [[-90,-71],[-119,-100]])for(let z=a;z<=b;z+=3.8)box('#e3d9b0',x,Y+.009,z,.09,.012,1.85);
 // One-way circulation markings on the outer road. Crosswalks are visual here.
 for(const z of [-70.85,-90.15,-99.85,-119.15])for(let x=-3.8;x<4;x+=.65)box('#e5e4d6',x,Y+.012,z,.34,.016,1.22);
 for(const x of [-34.15,34.15])for(let z=-68.7;z<-63.1;z+=.68)box('#e5e4d6',x,Y+.012,z,1.10,.016,.35);
 function block(x,z,w,d){floor(GRASS,x,z,w,d,Y+.07,'');for(const zz of [z-d/2+.75,z+d/2-.75])floor(WALK,x,zz,w,1.5,Y+.13);for(const xx of [x-w/2+.75,x+w/2-.75])floor(WALK,xx,z,1.5,d-3,Y+.13);}
 for(const x of [-20,20])for(const z of [-80.5,-109.5])block(x,z,29,21);
 // Street lights and tree variants; tree trunks are physically solid.
 function tree(x,z,variant=0){const h=2.5+variant*.36;inst(cylinder,'#886f52',x,Y+.12+h/2,z,.15,h,.15);obstacle('árvore '+x+','+z,x,z,.30,h,.30,Y+.12);
  const colors=['#527d56','#628951','#709854'];for(let i=0;i<3;i++)inst(ball,colors[(i+variant)%3],x+[-.44,.47,0][i],Y+h+.45+[0,.14,.65][i],z+[.11,-.14,.12][i],.90,.89+variant*.10,.86,'');
 }
 function lamp(x,z,side=1){inst(cylinder,'#647579',x,Y+1.9,z,.07,3.8,.07);box('#647579',x+side*.34,Y+3.72,z,.73,.10,.10);box('#dce4d6',x+side*.70,Y+3.66,z,.35,.09,.23);obstacle('poste '+x+','+z,x,z,.17,3.8,.17);}
 for(const x of [-33.4,-6.1,6.1,33.4])for(const z of [-72.5,-88.5,-101.5,-117.5])lamp(x,z,x<0?-1:1);
 for(const x of [-30.5,-22.3,-13.9,12.2,22.6,30.6])for(const z of [-70.9,-90.1,-99.9,-119.1])tree(x,z,Math.abs(Math.round(x+z))%3);
 function window(x,y,z,w,h,yaw=0){box('#f0eadb',x,y,z,w+.11,h+.11,.09,'',yaw);box('#74949e',x+Math.sin(yaw)*.059,y,z+Math.cos(yaw)*.059,w,h,.035,'',yaw);box('#e4e4da',x+Math.sin(yaw)*.081,y,z+Math.cos(yaw)*.081,.055,h,.04,'',yaw);}
 function house(x,z,front,style,index){
  const colors=['#d9c9a7','#d8b6a2','#b8c6af','#e7d7b2','#c6d3d2','#c9baa4','#cbb8a0'],roofs=['#a96647','#965c45','#b17450','#7d7271'];
  const w=6.8+(style===1?.5:0),d=5.4+(style===2?.5:0),h=2.6;const yaw=front===1?0:Math.PI,local=(a,b)=>[x+a*front,z+b*front],part=(color,a,y,b,ww,hh,dd,kind='')=>{const [xx,zz]=local(a,b);box(color,xx,y,zz,ww,hh,dd,kind,yaw);};
  floor('#a0b38d',x,z,8.5,8.6,Y+.09,'');part('#b7b5a4',0,Y+.14,0,w+.25,.20,d+.25,'concrete');
  part(colors[index%colors.length],0,Y+.23+h/2,0,w,h,d,'wall');obstacle('casa '+index,x,z,w,h+.3,d,Y+.1);
  if(style===2){part('#67797c',0,Y+3.05,0,w+.5,.23,d+.55,'metal');part(colors[index%colors.length],0,Y+3.20,-d/2+.12,w,.25,.22,'wall');part('#536b6d',-w*.31,Y+2.55,d/2+.28,2.3,.16,.85,'metal');}
  else{const r=roofs[index%roofs.length],ridge=1.05;inst(roofGeo,colors[index%colors.length],x,Y+2.79,z,w+.5,ridge,d+.70,'wall',yaw);const half=(d+.7)/2,ang=Math.atan2(ridge,half),len=Math.hypot(half,ridge);for(const s of [-1,1]){const [xx,zz]=local(0,s*half/2);inst(cube,r,xx,Y+2.79+ridge/2,zz,w+.52,.105,len,'roof',yaw,s*ang);}part(r,0,Y+3.86,0,w+.55,.10,.18);}
  const [wx,wz]=local(-w*.24,d/2+.025);window(wx,Y+1.65,wz,1.60,1.05,yaw);
  const [wx2,wz2]=local(w*.29,d/2+.025);window(wx2,Y+1.65,wz2,1.10,.88,yaw);
  part('#725744',.20,Y+1.22,d/2+.045,.86,2.14,.09,'wood');part('#c6ad80',.53,Y+1.28,d/2+.101,.075,.07,.07);
  // Side and rear elevation details, not only the front facade.
  for(const a of [-1,1]){const [sx,sz]=local(a*(w/2+.025),-.55);window(sx,Y+1.67,sz,1.25,.92,yaw+a*Math.PI/2);}
  for(const a of [-w*.24,w*.24]){const [bx,bz]=local(a,-d/2-.025);window(bx,Y+1.63,bz,1.25,.94,yaw+Math.PI);}
  part('#c2c4b9',-w/2+.10,Y+1.45,d/2+.08,.07,2.64,.07);
  if(style===2){const [tx,tz]=local(-w*.26,-d*.25);inst(cylinder,'#527b91',tx,Y+3.52,tz,.49,.63,.49);inst(cylinder,'#648da0',tx,Y+3.86,tz,.52,.09,.52);}
  part('#b8b3a3',.20,Y+.16,d/2+.50,1.6,.14,1.0,'concrete');
  part('#c5c5b7',1.9,Y+.128,d/2+.85,2.5,.035,2.0,'concrete');
  // Boundary wall leaves the pedestrian entrance and garage open.
  part('#c9c4b2',-2.55,Y+.44,d/2+1.40,2.35,.66,.15,'wall');part('#c9c4b2',-3.75,Y+.44,d/2+.60,.15,.66,1.7,'wall');
  for(const [a,b] of [[-3.0,d/2+.7],[-2.35,d/2+.7]]){const [xx,zz]=local(a,b);inst(ball,'#6c935e',xx,Y+.47,zz,.39,.39,.37);}
  if(style===1){part('#6e8286',2.4,Y+2.48,d/2+.58,2.65,.15,1.45,'metal');for(const a of [1.2,3.55])part('#718180',a,Y+1.30,d/2+1.2,.08,2.3,.08);}
 }
 let houses=0;for(const front of [1,-1])for(const x of [-29,-20,-11])house(x,front===1?-104.6:-114.8,front,houses%3,houses++);
 for(const front of [1,-1])for(const x of [24,32])house(x,front===1?-104.6:-114.8,front,houses%3,houses++);
 function factory(x,z,w,d,color,label){
  floor('#a7ab9f',x,z,w+2,d+2,Y+.13);box(color,x,Y+2.1,z,w,4.0,d,'wall');obstacle(label,x,z,w,4.2,d,Y+.12);
  box('#657987',x,Y+4.18,z,w+.5,.20,d+.5,'metal');box('#335b6c',x,Y+.50,z+d/2+.03,w,1.0,.10);
  for(const a of [-w*.27,w*.27]){box('#3e555d',x+a,Y+1.55,z+d/2+.08,3.0,3.0,.10,'metal');for(let h=.28;h<3;h+=.25)box('#7d969c',x+a,Y+h,z+d/2+.14,2.85,.045,.03);}
  sign(label,x,Y+3.65,z+d/2+.17,w*.85,.55);
  for(const a of [-w*.42,w*.42]){box('#76949b',x+a,Y+2.86,z+d/2+.09,.85,.62,.10);box('#e3e4d8',x+a,Y+2.86,z+d/2+.15,.06,.60,.04);}
  for(let i=0;i<4;i++){box('#bda35b',x-w/2+.4+i*.25,Y+.23,z+d/2+.65,.14,.45,.14);}
 }
 factory(-25.3,-82.1,13.8,10.2,'#c4d3ce','METALÚRGICA HORIZONTE');factory(-11.2,-82.4,10.5,9.6,'#d4d1ba','DISTRIBUIDORA');
 function shop(x,z,w,label,color){
  const d=7.2;floor('#c9c7b5',x,z,w+.5,d+.9,Y+.14);box(color,x,Y+1.65,z,w,3.0,d,'wall');obstacle(label,x,z,w,3.15,d,Y+.13);
  box('#70858a',x,Y+3.23,z,w+.25,.23,d+.25,'metal');box('#3c5660',x,Y+2.63,z+d/2+.12,w,.60,.17);sign(label,x,Y+2.64,z+d/2+.215,w-.35,.42);
  for(const a of [-w*.26,w*.26])window(x+a,Y+1.18,z+d/2+.08,w*.35,1.65);
  box('#e2ded0',x,Y+1.17,z+d/2+.13,.90,2.10,.10);box('#668d9c',x,Y+1.22,z+d/2+.19,.73,1.77,.03);
  box('#b5a07c',x,Y+2.28,z+d/2+.60,w+.15,.12,1.12,'metal');
 }
 shop(10.5,-82.7,8.1,'MERCADO HORIZONTE','#e1d4a7');shop(20,-82.7,8.0,'CAFÉ DA PRAÇA','#d8b59b');shop(29.5,-82.7,8.0,'AUTO CENTER','#bbc9c6');
 // Marked customer/employee parking and original parked-car silhouettes.
 for(const centre of [-20,20]){floor('#7d8582',centre,-73.9,25,4.0,Y+.08);for(let i=0;i<10;i++){box('#e6e2d0',centre-11.5+i*2.55,Y+.092,-73.9,.07,.018,3.8);}}
 // Neighborhood park: dedicated pedestrian loop with clear sidewalks.
 floor('#91aa7b',13.5,-110,13,18.8,Y+.08,'');
 for(const zz of [-117.6,-102.4])floor(WALK,13.5,zz,12.5,1.6,Y+.14);for(const xx of [8.3,18.7])floor(WALK,xx,-110,1.6,13.6,Y+.14);
 floor('#bda88a',13.5,-110,6.1,8,Y+.12);box('#75958e',13.5,Y+.40,-110,3.0,.64,3.0,'concrete');box('#9dc0be',13.5,Y+.734,-110,2.65,.035,2.65);obstacle('fonte da praça',13.5,-110,3,.76,3);
 for(const z of [-105.5,-114.5])for(const x of [11.2,15.8]){box('#925f43',x,Y+.56,z,1.6,.12,.42,'wood');box('#925f43',x,Y+.89,z-.17,1.6,.38,.09,'wood');for(const a of [-.6,.6])box('#536368',x+a,Y+.29,z,.10,.5,.28);obstacle('banco '+x+','+z,x,z,1.6,1,.42,Y+.05);}
 for(const [x,z] of [[10.8,-108],[16.2,-108],[10.8,-112],[16.2,-112]])tree(x,z,1);
 sign('PRAÇA DO HORIZONTE',13.5,Y+1.35,-101.0,4.7,.45);
 // Last-mile access point reachable by the actual outbound DT, before the
 // neighborhood loop. The model is a receiving post, not a second CD.
 floor('#a5a99c',-10,-55.3,10,7.4,Y+.06);
 box('#d2d9cd',-10,Y+1.52,-56,8,2.9,5.0,'wall');obstacle('posto de acesso',-10,-56,8,3.0,5,Y+.07);
 box('#446d7b',-10,Y+3.07,-56,8.4,.16,5.4,'metal');box('#3d5a63',-10,Y+1.22,-53.44,2.75,2.42,.10,'metal');
 sign('APOIO LOGÍSTICO',-10,Y+2.67,-53.39,6,.42);
 for(const a of [-2.65,2.65])window(-10+a,Y+1.5,-53.4,1.1,.95);
 tree(-16,-54.5,1);tree(9,-55,2);
 // Parking geometry is static; city traffic uses its own calibrated collider.
 function car(color,type=0){
  const g=new T.Group();const fixed=new Map();const rounded=new RoundedBoxGeometry(1,1,1,2,.11);
  const part=(c,x,y,z,w,h,d,rx=0)=>{const mat=palette(c,'',.53);const o=new T.Mesh(rounded,mat);o.position.set(x,y,z);o.rotation.x=rx;o.scale.set(w,h,d);o.updateMatrix();if(!fixed.has(mat))fixed.set(mat,[]);fixed.get(mat).push(rounded.clone().applyMatrix4(o.matrix));};
  part(color,0,.63,0,1.66,.64,3.83);part('#455d67',0,1.08,-.30,1.48,.70,1.84);part(color,0,1.40,-.30,1.40,.12,1.65);part(color,0,.91,1.26,1.57,.16,1.05);
  part('#39494c',0,.43,1.89,1.60,.22,.13);part('#39494c',0,.43,-1.89,1.60,.22,.13);
  for(const x of [-.58,.58]){part('#f5e9bd',x,.73,1.91,.38,.17,.09);part('#b83d3b',x,.73,-1.91,.32,.16,.09);}
  for(const x of [-.78,.78])part(color,x,1.07,.25,.14,.13,.28);
  for(const [m,parts] of fixed){const geom=mergeGeometries(parts);g.add(new T.Mesh(geom,m));parts.forEach(p=>p.dispose());}
  rounded.dispose();const wheels=[];
  for(const x of [-.83,.83])for(const z of [-1.19,1.19]){const pivot=new T.Group();pivot.position.set(x,.36,z);g.add(pivot);const tire=new T.Mesh(new T.CylinderGeometry(.35,.35,.23,12),palette('#303739'));tire.rotation.z=Math.PI/2;pivot.add(tire);const hub=new T.Mesh(new T.CylinderGeometry(.19,.19,.24,10),palette('#a6adae'));hub.rotation.z=Math.PI/2;pivot.add(hub);wheels.push(pivot);}
  return {g,wheels};
 }
 const carColors=['#3e7e9d','#c3a659','#e4e1d6','#a95646','#809477','#536c85'];
 const cars=Array.from({length:CAR_COUNT},(_,i)=>{const c=car(carColors[i],i%2);root.add(c.g);return c;});
 for(const [x,z,yaw,i] of [[-29,-74,0,1],[-23.8,-74,0,2],[-16.1,-74,0,3],[10.6,-74,0,0],[18.2,-74,0,4],[28.4,-74,0,5]]){const c=car(carColors[i]);c.g.position.set(x,Y+.09,z);c.g.rotation.y=yaw;root.add(c.g);obstacle('carro estacionado '+x,x,z,1.7,1.5,3.9,Y+.08);}
 const skin=['#b98661','#8a593f','#d6ab88','#af7957'],clothes=['#c28254','#5d829a','#748c65','#b4a7c8'];
 function civilian(i){
  const g=new T.Group();const make=(geo,c,x,y,z,sx,sy,sz,parent=g)=>{const m=new T.Mesh(geo,palette(c));m.position.set(x,y,z);m.scale.set(sx,sy,sz);parent.add(m);return m;};
  const capsule=new T.CapsuleGeometry(.1,.23,3,8),head=new T.SphereGeometry(.15,10,8),limbs=[];
  make(capsule,clothes[i],0,1.10,0,1.65,1.35,1.04);make(head,skin[i],0,1.54,.015,1.02,1.10,1);make(head,'#44362e',0,1.62,-.035,1.01,.60,1.01);for(const x of [-.052,.052])make(head,'#34353a',x,1.56,.149,.085,.095,.045);make(head,skin[i],0,1.51,.157,.14,.15,.18);
  for(const x of [-.12,.12]){const leg=new T.Group();leg.position.set(x,.87,0);g.add(leg);make(capsule,'#344956',0,-.35,0,.82,1.62,.86,leg);make(cube,'#343a3b',0,-.79,.042,.17,.14,.24,leg);limbs.push(leg);}
  for(const x of [-.235,.235]){const arm=new T.Group();arm.position.set(x,1.28,0);g.add(arm);make(capsule,skin[i],0,-.22,0,.67,1.15,.67,arm);make(head,skin[i],0,-.43,0,.43,.51,.43,arm);limbs.push(arm);}
  root.add(g);return {g,limbs};
 }
 const people=Array.from({length:PEDESTRIAN_COUNT},(_,i)=>civilian(i));
 // All static geometry draws in material/geometry batches.
 for(const {geo,mat,items} of batches.values()){const mesh=new T.InstancedMesh(geo,mat,items.length);items.forEach((m,i)=>mesh.setMatrixAt(i,m));mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere();root.add(mesh);}
 let traffic=districtTraffic(0);
 function update(t){traffic=districtTraffic(t);for(let i=0;i<cars.length;i++){const q=traffic.cars[i],car=cars[i];car.g.position.set(q.x,Y,q.z);car.g.rotation.y=q.yaw;for(const w of car.wheels)w.rotation.x=q.distance/.35;}
 for(let i=0;i<people.length;i++){const q=traffic.people[i],person=people[i];person.g.position.set(q.x,Y+.14,q.z);person.g.rotation.y=q.yaw;const swing=Math.sin(q.distance*10)*.34;person.limbs.forEach((l,j)=>l.rotation.x=(j===0||j===3?swing:-swing));}}
 update(0);
 return {root,solids,update,bodies:()=>districtBodies(traffic),stats:{houses,companies:5,cars:CAR_COUNT,people:PEDESTRIAN_COUNT}};
}
