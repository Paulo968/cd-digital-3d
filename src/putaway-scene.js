import * as T from 'three';
import {articulate,act} from './actors.js';
import {LIVE_AISLE,PUTAWAY_MANIFEST as M} from './putaway-layout.js';

const unit=new T.BoxGeometry(1,1,1),wheelGeo=new T.CylinderGeometry(1,1,1,20);
const mat=(color,metalness=0,roughness=.68)=>new T.MeshStandardMaterial({color,metalness,roughness});
const paint=mat('#e69329',.2,.36),blue=mat('#327a99',.22,.35),steel=mat('#717e81',.53,.48),dark=mat('#26343a',.3,.48),rubber=mat('#23282b'),silver=mat('#c3ccca',.55,.36),black=mat('#121c22'),yellow=mat('#e1b24a'),white=mat('#e8ece6'),red=mat('#dd4635'),green=mat('#68af89');
function group(parent,x=0,y=0,z=0){const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g}
function box(parent,m,x,y,z,w,h,d){const o=new T.Mesh(unit,m);o.position.set(x,y,z);o.scale.set(w,h,d);parent.add(o);return o;}
function wheel(parent,x,y,z,r,width){
 const pivot=group(parent,x,y,z),o=new T.Mesh(wheelGeo,rubber);o.rotation.z=Math.PI/2;o.scale.set(r,width,r);pivot.add(o);
 const hub=new T.Mesh(wheelGeo,steel);hub.rotation.z=Math.PI/2;hub.scale.set(r*.51,width+.018,r*.51);pivot.add(hub);
 box(pivot,dark,0,r*.72,0,width+.02,r*.16,r*.21);return pivot;
}
function sign(parent,label,x,y,z,w,h,rx=0,ry=0,bg='#244a5c'){
 const c=document.createElement('canvas');c.width=512;c.height=96;const ctx=c.getContext('2d');ctx.fillStyle=bg;ctx.fillRect(0,0,c.width,c.height);ctx.fillStyle='#f6f3e9';ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 44px system-ui';ctx.fillText(label,256,48,490);
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,side:T.DoubleSide}));m.position.set(x,y,z);m.rotation.set(rx,ry,0);parent.add(m);return m;
}
function operator(parent,source,color){
 const person=source.clone(true),materials=new Map();parent.add(person);
 person.traverse(o=>{if(!o.isMesh)return;const m=o.material;if(!m||!(/Uniforme|Calça/.test(m.name)))return;if(!materials.has(m)){const copy=m.clone();copy.color.set(color);materials.set(m,copy);}o.material=materials.get(m);});
 return articulate(person);
}
function rider(parent,source){
 const root=group(parent);root.name='Transpaleteira elétrica embarcada';
 box(root,steel,0,.16,-.44,.88,.22,1.38);box(root,paint,0,.49,.01,.86,.67,.48);
 box(root,dark,0,.84,.01,.80,.08,.44);box(root,black,0,.27,-.78,.82,.045,.60);
 for(let i=0;i<6;i++)box(root,steel,0,.296,-1.03+i*.09,.75,.009,.022);
 for(const x of [-.39,.39]){box(root,steel,x,.43,-.91,.065,.27,.39);box(root,dark,x,.62,-.67,.065,.52,.08);}
 box(root,silver,0,.99,-.20,.08,.41,.08);box(root,black,0,1.19,-.17,.48,.07,.14);box(root,dark,0,1.225,-.16,.20,.04,.16);box(root,red,.15,1.24,-.16,.07,.04,.08);
 box(root,white,0,.61,-.241,.56,.10,.025);box(root,red,0,.40,-1.12,.35,.067,.04);
 const wheels=[wheel(root,0,.14,-.91,.14,.15),wheel(root,-.32,.10,.1,.10,.11),wheel(root,.32,.10,.1,.10,.11)];
 const forks=group(root);
 for(const x of [-.25,.25]){box(forks,steel,x,.049,.50,.16,.065,1.72);box(forks,dark,x,.040,1.27,.155,.05,.14);wheels.push(wheel(forks,x,.045,1.12,.045,.12));}
 const rig=operator(root,source,'#375f80');
 sign(root,'TPE 01',0,.59,-.26,.46,.12,0,Math.PI,'#26343a');
 return {root,wheels,forks,rig,platform:.30,seatZ:-.80,controlsZ:-.17,controlsY:1.20};
}
function reach(parent,source){
 const root=group(parent);root.name='Empilhadeira retrátil';
 box(root,dark,0,.25,-.45,1.16,.35,1.37);box(root,blue,0,.67,-.03,1.20,.78,.50);
 box(root,blue,-.44,.64,-.72,.31,.72,.71);box(root,blue,.44,.64,-.72,.31,.72,.71);box(root,black,0,.40,-.76,.62,.06,.58);
 box(root,steel,0,1.09,-.08,.63,.09,.32);box(root,black,0,1.15,-.18,.45,.06,.22);box(root,red,.19,1.19,-.18,.06,.04,.07);
 for(const x of [-.52,.52]){for(const z of [-1.03,.17])box(root,dark,x,1.45,z,.065,1.81,.065);box(root,dark,x,2.35,-.43,.08,.10,1.25);}
 for(const z of [-1.03,-.75,-.44,-.13,.17])box(root,steel,0,2.35,z,1.12,.09,.065);
 box(root,yellow,.5,2.45,-1.03,.12,.16,.12);box(root,red,0,.67,-1.15,.37,.09,.027);
 const wheels=[wheel(root,0,.21,-.84,.21,.24),wheel(root,-.47,.15,.18,.15,.15),wheel(root,.47,.15,.18,.15,.15)];
 // Main mast, three telescoping stages and horizontally moving carriage.
 for(const x of [-.29,.29])box(root,dark,x,1.72,.29,.11,3.35,.16);box(root,steel,0,3.37,.29,.70,.14,.15);
 const stages=[];
 for(let i=0;i<3;i++){
  const g=group(root,0,0,.25+i*.045);const w=.25-i*.035;
  for(const x of [-w,w])box(g,i===2?silver:steel,x,1.40,0,.065,2.78,.075);
  box(g,steel,0,2.74,0,w*2+.09,.09,.10);stages.push(g);
 }
 const carriage=group(root);
 box(carriage,dark,0,.33,.32,.67,.65,.15);
 for(const x of [-.30,.30])box(carriage,steel,x,.056,.88,.16,.10,1.34);
 const slide=group(root);
 // Extend the physical telescoping linkage, not the cargo alone.
 for(const x of [-.25,.25])box(slide,silver,x,.10,0,.10,.13,1);
 const rig=operator(root,source,'#227974');sign(root,'ERT 02',0,.69,-1.17,.55,.145,0,Math.PI,'#26343a');
 const light=box(root,green,0,2.43,-.80,.13,.13,.13);
 return{root,wheels,forks:carriage,slide,stages,rig,platform:.435,seatZ:-.75,controlsZ:-.23,controlsY:1.17,light};
}
function setMachine(m,v,t){
 const prev=m.previous,dx=prev?v.x-prev.x:0,dz=prev?v.z-prev.z:0;const d=dx*Math.sin(v.yaw)+dz*Math.cos(v.yaw);
 if(!prev||t<prev.t)m.angle=0;else m.angle+=d/.14;
 m.previous={x:v.x,z:v.z,t};m.root.position.set(v.x,0,v.z);m.root.rotation.y=v.yaw;
 for(const w of m.wheels)w.rotation.x=m.angle;
 m.forks.position.y=v.lift;m.forks.position.z=v.offset-1.25;
 if(m.slide){const extension=Math.max(0,v.offset-1.25);m.slide.position.set(0,v.lift,.29+extension/2);m.slide.scale.z=.22+extension;for(let i=0;i<3;i++)m.stages[i].position.y=Math.max(0,Math.min((i+1)*2.10,v.lift-.65-(2-i)*.7));m.light.material=v.carrying?yellow:green;}
 if(m.rig){act(m.rig,[0,m.seatZ],0,'idle',t);m.rig.person.position.y+=m.platform;
  // Imported gloves retain their bent shape; turn shoulders toward the control grip.
  m.root.updateMatrixWorld(true);m.rig.armL.rotation.x=-.23;m.rig.armR.rotation.x=-.23;
  for(const [side,x] of [['L',-.19],['R',.19]]){const target=m.root.localToWorld(new T.Vector3(x,m.controlsY,m.controlsZ)),arm=m.rig['arm'+side],local=m.rig.trunk.worldToLocal(target).sub(arm.position);if(local.lengthSq()>1e-8)arm.quaternion.setFromUnitVectors(m.rig.hands[side].clone().normalize(),local.normalize());}
  for(const o of m.rig.devices)o.visible=false;
 }
}
function pallet(parent,p,surfaces){
 const g=group(parent);g.name=p.id+' · '+p.address;const wood=mat('#b38b56'),card=mat('#d0aa74'),tape=mat('#e7d0a6'),strap=mat('#466f6a');
 if(surfaces.wood)wood.map=surfaces.wood.map;if(surfaces.paper)card.map=surfaces.paper.map;
 for(const x of [-.43,0,.43]){box(g,wood,x,.019,0,.16,.038,1.10);for(const z of [-.42,0,.42])box(g,wood,x,.073,z,.16,.07,.17);}
 for(let i=0;i<6;i++)box(g,wood,0,.132,-.46+i*.184,1.10,.045,.164);
 for(let l=0;l<3;l++)for(const x of [-.265,.265])for(const z of [-.265,.265]){
  const y=.158+.185+l*.37;box(g,card,x,y,z,.519,.365,.519);box(g,tape,x,y+.184,z,.065,.003,.519);
 }
 for(const x of [-.33,.33]){box(g,strap,x,1.274,0,.025,.009,1.06);for(const z of [-.531,.531])box(g,strap,x,.719,z,.025,1.11,.007);}
 sign(g,p.id,.05,.96,.537,.45,.16,0,0,'#244a5c');
 sign(g,p.id,0,.96,-.537,.45,.16,0,Math.PI,'#244a5c');sign(g,p.id,-.537,.96,0,.45,.16,0,-Math.PI/2,'#244a5c');return g;
}
export function buildPutaway(parent,source,surfaces={}){
 const root=group(parent);root.name='V12 · Recebimento de paletes e armazenagem viva';
 const r=rider(root,source),q=reach(root,source),inspector=operator(root,source,'#657b51'),pallets=M.map(p=>pallet(root,p,surfaces));
 const line=(x,z,w,d,m=yellow)=>box(root,m,x,.024,z,w,.013,d);
 for(const p of M){for(const dx of [-.79,.79])line(p.fromX+dx,-4,.075,1.62);for(const dz of [-.79,.79])line(p.fromX,-4+dz,1.65,.075);sign(root,p.id,p.fromX,.038,-2.98,1.67,.34,-Math.PI/2);}
 // Clear handoff square, machine lanes and a segregated pedestrian strip.
 for(const dx of [-.86,.86])line(LIVE_AISLE+dx,21,.10,1.7);
 for(const dz of [-.86,.86])line(LIVE_AISLE,21+dz,1.8,.10);
 for(const dx of [-1.73,1.73])line(LIVE_AISLE+dx,35,.085,13.2);
 for(const z of [-6.2,-4.95])line(-50,z,14,.075,white);
 sign(root,'RECEBIMENTO DE PALETES',-50,.040,2.9,12,1.15,-Math.PI/2);
 sign(root,'PULMÃO · ENTREGA',LIVE_AISLE,.04,18.05,3.3,.70,-Math.PI/2);
 sign(root,'RUA O-01 · RETRÁTIL',LIVE_AISLE,.04,29.3,3.2,.65,-Math.PI/2);
 for(const p of M)sign(root,p.address,p.rackX-1.54,p.levelY-.14,p.slotZ,.82,.20,0,-Math.PI/2);
 return {root,rider:r,reach:q,pallets,inspector,update(s,t){
  setMachine(r,s.rider,t);setMachine(q,s.reach,t);
  for(let i=0;i<pallets.length;i++){pallets[i].position.set(...s.pallets[i].position);pallets[i].rotation.y=s.pallets[i].yaw;}
  act(inspector,[s.inspector.x,s.inspector.z],s.inspector.yaw,s.inspector.scanning?'scan':s.inspector.walking?'walk':'idle',t,.65,{moving:s.inspector.walking,distance:s.inspector.distance});
 }};
}
