// Rigid articulated joints reconstructed from the original Blender mesh islands.
// Keep the exact faces, PPE and silhouette; do not replace the characters with primitives.
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
const pivot=(parent,x,y,z)=>{const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g;};
function islands(mesh){
 const g=mesh.geometry,p=g.attributes.position,n=p.count,index=g.index?.array||Array.from({length:n},(_,i)=>i),parent=Array.from({length:n},(_,i)=>i),weld=new Map();
 const find=i=>{while(parent[i]!==i){parent[i]=parent[parent[i]];i=parent[i];}return i;};
 const join=(a,b)=>{parent[find(a)]=find(b);};
 for(let i=0;i<n;i++){const key=[p.getX(i),p.getY(i),p.getZ(i)].map(x=>Math.round(x*10000)).join(',');if(weld.has(key))join(i,weld.get(key));else weld.set(key,i);}
 for(let i=0;i<index.length;i+=3){join(index[i],index[i+1]);join(index[i],index[i+2]);}
 const groups=new Map();for(let i=0;i<index.length;i+=3){const k=find(index[i]);if(!groups.has(k))groups.set(k,[]);groups.get(k).push(index[i],index[i+1],index[i+2]);}
 return [...groups.values()];
}
function split(mesh,rig){
 const g=mesh.geometry,p=g.attributes.position,material=mesh.material,name=material.name||'',batches=new Map();
 for(const ids of islands(mesh)){let min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];for(const i of ids){const q=[p.getX(i),p.getY(i),p.getZ(i)];for(let k=0;k<3;k++){min[k]=Math.min(min[k],q[k]);max[k]=Math.max(max[k],q[k]);}}
  const x=(min[0]+max[0])/2,y=(min[1]+max[1])/2,z=(min[2]+max[2])/2,side=x<0?'L':'R';let key='body';
  if(y<.77&&(/Calça|Botina|Carvão|refletiva/.test(name)))key='leg'+side;
  else if((/Pele|Luvas/.test(name)&&y<1.49&&Math.abs(x)>.09)||(/Uniforme • Azul/.test(name)&&Math.abs(x)>.23))key='arm'+side;
  else if(/Painel digital|Luz • Freio/.test(name)||(/Pintura • Azul noite/.test(name)&&Math.abs(x)>.06&&z>.15))key='armR';
  if(!batches.has(key))batches.set(key,[]);batches.get(key).push(...ids);
 }
 for(const [key,ids] of batches){const target=rig[key]||rig.body,geo=new T.BufferGeometry(),map=new Map(),newIndices=[],attrs={};for(const [name,a] of Object.entries(g.attributes))attrs[name]=[];
 for(const i of ids){if(!map.has(i)){map.set(i,map.size);for(const [name,a] of Object.entries(g.attributes)){for(let j=0;j<a.itemSize;j++){let value=a.array[i*a.itemSize+j];if(name==='position'&&key!=='body')value-=target.position.getComponent(j);attrs[name].push(value);}}}newIndices.push(map.get(i));}
 for(const [name,values] of Object.entries(attrs)){const a=g.attributes[name];geo.setAttribute(name,new T.BufferAttribute(new a.array.constructor(values),a.itemSize,a.normalized));}geo.setIndex(newIndices);geo.computeBoundingSphere();target.add(new T.Mesh(geo,material));
 }
}
// Rounded palms with four individual fingers and a thumb, keeping the original
// measured contact anchor so the V7 carried-box and jack poses do not change.
const fingerGeo=new T.CapsuleGeometry(.012,.035,3,7), palmGeo=new T.SphereGeometry(1,10,8), thumbGeo=new T.CapsuleGeometry(.016,.027,3,7);
function detailedHand(arm,centre,side,material){
 const group=pivot(arm,...centre.toArray());const mesh=(geometry,x,y,z,sx,sy,sz)=>{const o=new T.Mesh(geometry,material);o.position.set(x,y,z);o.scale.set(sx,sy,sz);group.add(o);return o;};
 mesh(palmGeo,0,0,-.006,.045,.032,.047);
 for(let i=0;i<4;i++){const f=mesh(fingerGeo,(i-1.5)*.021,-.012,.033,1,1-(i===0||i===3?.17:0),1);f.rotation.x=Math.PI/2-.55;}
 const thumb=mesh(thumbGeo,side==='L'?.044:-.044,.004,.008,1,1,1);thumb.rotation.z=side==='L'?-.76:.76;thumb.rotation.x=1.05;
 const parts=group.children.map(o=>{o.updateMatrix();return o.geometry.clone().applyMatrix4(o.matrix);});
 const merged=mergeGeometries(parts);group.clear();if(merged)group.add(new T.Mesh(merged,material));parts.forEach(p=>p.dispose());
 return group;
}
function clipboard(rig){
 // The old screen was attached to the torso and faced away from its reader.
 for(const m of [...rig.body.children])if(/Terminal • tela|Pintura • Azul noite/.test(m.material.name))rig.body.remove(m);
 const board=pivot(rig.armL,...rig.hands.L.toArray());board.position.add(new T.Vector3(.105,.08,.035));board.rotation.x=.55;
 const block=(color,x,y,z,w,h,d)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshStandardMaterial({color,roughness:.8}));m.position.set(x,y,z);board.add(m);return m;};
 block('#4c5c60',0,0,0,.27,.35,.024);
 // Local -Z is the reader-facing side, not the side toward the viewer.
 block('#f2eee0',0,0,-.015,.237,.31,.008);block('#859398',0,.144,-.022,.092,.036,.016);
 for(let i=0;i<5;i++){block('#627c81',.017,.087-i*.042,-.021,.145,.008,.003);block('#86918b',-.087,.087-i*.042,-.022,.022,.022,.003);}
 block('#26394c',.109,-.047,-.024,.011,.13,.012);
 rig.clipboard=board;
}
export function articulate(person){
 if(!person)return null;const head=person.children.find(x=>x.name.startsWith('Cabeça'));const body=person.children.find(x=>x!==head);if(!head||!body)return null;
 const rig={body:new T.Group(),head,person,base:person.position.clone(),yaw:person.rotation.y};
 person.add(rig.body);for(const [key,x,y] of [['legL',-.097,.87],['legR',.097,.87],['armL',-.22,1.36],['armR',.22,1.36]])rig[key]=pivot(person,x,y,0);
 body.traverse(m=>{if(m.isMesh)split(m,rig);});person.remove(body);rig.headBase=head.rotation.clone();
 // Imported quaternions may decompose to X=Z=PI. All motion uses a pure Y heading.
 const trunk=rig.trunk=pivot(person,0,.87,0);
 for(const o of [rig.body,head,rig.armL,rig.armR]){person.remove(o);o.position.y-=.87;trunk.add(o);}
 rig.hands={};rig.devices=[];rig.soles={};
 for(const side of ['L','R']){
  const arm=rig['arm'+side],box=new T.Box3();
  for(const mesh of arm.children){if(/Luvas/.test(mesh.material.name)){mesh.geometry.computeBoundingBox();box.union(mesh.geometry.boundingBox)}if(/Painel digital|Luz • Freio|Pintura • Azul noite/.test(mesh.material.name))rig.devices.push(mesh);}
  rig.hands[side]=box.isEmpty()?new T.Vector3(0,-.20,.30):box.getCenter(new T.Vector3());
  const glove=arm.children.find(m=>/Luvas/.test(m.material?.name||''));
  if(glove){glove.visible=false;detailedHand(arm,rig.hands[side],side,glove.material);}

  const foot=new T.Box3();
  for(const mesh of rig['leg'+side].children)if(/Botina|Carvão/.test(mesh.material.name)){mesh.geometry.computeBoundingBox();foot.union(mesh.geometry.boundingBox);}
  rig.soles[side]=foot.isEmpty()?null:[foot.min.y,foot.min.z,foot.max.z];
 }
 if(person.name.startsWith('Líder'))clipboard(rig);
 return rig;
}
// Keep at least one measured sole on the floor instead of floating during strides.
export function groundFeet(rig){
 let min=Infinity;
 for(const side of ['L','R']){const sole=rig.soles[side];if(!sole)continue;const leg=rig['leg'+side],a=leg.rotation.x;for(const z of sole.slice(1))min=Math.min(min,leg.position.y+sole[0]*leg.scale.y*Math.cos(a)-z*Math.sin(a));}
 if(Number.isFinite(min))rig.person.position.y=-min;
}
// The model's toes, eyes and gloves point along local +Z.
export function act(rig,position,yaw,mode,t,reach=0,gait=null){
 if(!rig)return;const {person,head,armL,armR,legL,legR,trunk}=rig,walking=gait?gait.moving:(mode==='walk'||mode==='push'||mode==='carry'),cycle=Math.sin(gait?gait.distance*12:t*10),stride=walking?cycle*.32:0;
 person.position.set(position[0],0,position[1]);person.rotation.set(0,yaw,0);
 trunk.position.y=.87;trunk.rotation.set(0,0,0);
 for(const leg of [legL,legR]){leg.position.y=.87;leg.scale.set(1,1,1);}
 legL.rotation.set(stride,0,0);legR.rotation.set(-stride,0,0);
 // Rigid original arms retain their original bent shape; rotate shoulders toward contact.
 armL.rotation.set(mode==='carry'?-.20:mode==='push'?.12:walking?-stride*.65:reach*.42,0,mode==='pick'?-.07*reach:0);
 armR.rotation.set(mode==='carry'?-.20:mode==='push'?.12:walking?stride*.45:reach*.55,0,mode==='pick'?.07*reach:0);
 for(const mesh of rig.devices)mesh.visible=mode!=='carry'&&mode!=='push';
 if(rig.clipboard){rig.clipboard.visible=mode!=='carry'&&mode!=='push';armL.rotation.set(-.13,0,0);armR.rotation.set(-.13,0,0);}

 head.rotation.copy(rig.headBase);head.rotation.x+=rig.clipboard&&rig.clipboard.visible&&!walking?.20:mode==='scan'? .16+.08*Math.sin(t*5):mode==='pick'?.10*reach:0;
 head.rotation.y+=walking?.05*Math.sin(t*4):.06*Math.sin(t*2);groundFeet(rig);
}
// Grip targets are world points on the actual object. Each imported glove's measured
// centre is used as its contact point. For low surfaces lower the hips and lean forward.
export function grip(rig,left,right,low=0){
 const {person,trunk,legL,legR}=rig,crouch=Math.max(0,Math.min(1,low));
 trunk.position.y=.87-.34*crouch;trunk.rotation.x=.67*crouch;
 for(const leg of [legL,legR]){leg.position.y=trunk.position.y;leg.scale.y=trunk.position.y/.87; if(crouch>.05)leg.rotation.x*=1-crouch;}
 for(const mesh of rig.devices)mesh.visible=false;if(rig.clipboard)rig.clipboard.visible=false;
 groundFeet(rig);person.updateMatrixWorld(true);
 for(const [side,target] of [['L',left],['R',right]]){
  const arm=rig['arm'+side],local=trunk.worldToLocal(target.clone()).sub(arm.position);
  if(local.lengthSq()>1e-8)arm.quaternion.setFromUnitVectors(rig.hands[side].clone().normalize(),local.normalize());
 }
 person.updateMatrixWorld(true);
}
export function handPosition(rig,side){return rig['arm'+side].localToWorld(rig.hands[side].clone());}
