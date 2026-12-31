import {clamp,ease,mix,turn} from './motion.js';
import {collider,permitted} from './physics.js';
import {CAMPUS_RACKS} from './campus-layout.js';
import {LIVE_AISLE, LIVE_HANDOFF,RIDER_HOME,REACH_HOME,LOAD_OFFSET,PUTAWAY_MANIFEST as M} from './putaway-layout.js';

const rHome=RIDER_HOME,qHome=REACH_HOME;
const same=(a,b,t)=>mix(a,b,ease(t));
function sample(keys,t){
 if(t<=keys[0][0])return keys[0].slice(1);
 for(let i=1;i<keys.length;i++){const a=keys[i-1],b=keys[i];if(t<=b[0]){const f=(t-a[0])/(b[0]-a[0]);return [same(a[1],b[1],f),same(a[2],b[2],f),turn(a[3],b[3],f)];}}
 return keys.at(-1).slice(1);
}
const axis=(k,t)=>sample(k.map(([time,v])=>[time,v,0,0]),t)[0];
const payload=(p,offset,y)=>[p.x+Math.sin(p.yaw)*offset,y,p.z+Math.cos(p.yaw)*offset];
function gRider(p,t){
 const r=t-p.start, x=p.fromX,yaw=p.fromX<LIVE_AISLE?Math.PI/2:-Math.PI/2;
 const keys=[[0,...rHome],[2,-57,10,Math.PI/2],[6,x,10,Math.PI/2],[8,x,10,Math.PI],[16,x,-2.75,Math.PI],[18,x,-2.75,Math.PI],[21,x,.5,Math.PI],[23,x,.5,0],[26,x,9,0],[28,x,9,yaw],[31,LIVE_AISLE,9,yaw],[33,LIVE_AISLE,9,0],[40,LIVE_AISLE,19.75,0],[42,LIVE_AISLE,19.75,0],[45,LIVE_AISLE,15.5,0],[47,LIVE_AISLE,15.5,-Math.PI/2],[51,-57,15.5,-Math.PI/2],[53,-57,15.5,Math.PI],[57,...rHome]];
 const [xx,z,a]=sample(keys,r),lift=axis([[0,0],[16,0],[18,.11],[40,.11],[42,0],[57,0]],r);
 return {x:xx,z,yaw:a,lift,offset:LOAD_OFFSET,job:p.id,relative:r,carrying:r>=16&&r<42,moving:r>0&&r<57};
}
function gReach(p,t){
 const r=t-p.start, z=p.slotZ, x=-46.5, offset=p.slotX-x, level=p.levelY;
 const keys=[[48,...qHome],[54,LIVE_AISLE,22.25,Math.PI],[56,LIVE_AISLE,22.25,Math.PI],[62,LIVE_AISLE,26,Math.PI],[64,LIVE_AISLE,26,0],[70,LIVE_AISLE,z,0],[72,LIVE_AISLE,z,Math.PI/2],[81,LIVE_AISLE,z,Math.PI/2],[84,x,z,Math.PI/2],[95,x,z,Math.PI/2],[97,LIVE_AISLE,z,Math.PI/2],[104,LIVE_AISLE,z,Math.PI/2],[106,LIVE_AISLE,z,Math.PI],[114,...qHome]];
 const [xx,zz,yaw]=sample(keys,r),lift=axis([[48,0],[54,0],[56,.18],[72,.18],[81,level+.12],[90,level+.12],[92,level],[97,level],[104,0],[114,0]],r),reach=axis([[48,LOAD_OFFSET],[84,LOAD_OFFSET],[90,offset],[92,offset],[95,LOAD_OFFSET],[114,LOAD_OFFSET]],r);
 return {x:xx,z:zz,yaw,lift,offset:reach,job:p.id,relative:r,carrying:r>=54&&r<92,moving:r>48&&r<114,allowedRack:r>=84&&r<=95?rackOwner(p):null};
}
const rackOwner=p=>'rack-campus-'+CAMPUS_RACKS.findIndex(b=>b.x===p.rackX&&Math.abs(b.z-p.bayZ)<.01);
const latest=(t,delay)=>M.findLast(p=>p.start+delay<=t);
const parked=(v)=>({x:v[0],z:v[1],yaw:v[2],lift:0,offset:LOAD_OFFSET,job:null,relative:-1,moving:false,carrying:false});
export const PUTAWAY_END=M.at(-1).start+114;
const status=(p,t)=>t<p.checkAt?'Aguardando conferência':t<p.checkAt+4?'Conferindo':t<p.start+16?'Liberado':t<p.start+42?'Em transporte':t<p.start+54?'Na rua · aguardando retrátil':t<p.start+92?'Em armazenagem':'Armazenado';
export function putawayAt(t){
 t=Math.max(0,t);
 const r=latest(t,0),q=latest(t,48),rider=r?gRider(r,t):parked(rHome),reach=q?gReach(q,t):parked(qHome);
 const pallets=M.map(p=>{
  const rel=t-p.start, state=status(p,t);
  let position=[p.fromX,0,-4],yaw=0,owner=null,allowedRack=null;
  if(rel>=16&&rel<42){const v=gRider(p,t);position=payload(v,v.offset,v.lift);yaw=v.yaw;owner='rider';}
  else if(rel>=42&&rel<54){position=[...LIVE_HANDOFF];}
  else if(rel>=54&&rel<92){const v=gReach(p,t);position=payload(v,v.offset,v.lift);yaw=v.yaw;owner='reach';allowedRack=v.allowedRack;}
  else if(rel>=92){position=[p.slotX,p.levelY,p.slotZ];yaw=Math.PI/2;allowedRack=rackOwner(p);}
  return {id:p.id,sku:p.sku,address:p.address,state,position,yaw,owner,allowedRack,level:p.level+1,stored:rel>=92};
 });
 const checked=M.filter(p=>t>=p.checkAt+4).length;
 const current=M.find(p=>t<p.checkAt+4)||M.at(-1);
 const scanProgress=clamp((t-current.checkAt)/4);
 let ix=current.fromX,z=-5.35,walking=false;
 // Move the checker along the isolated north pedestrian strip; no travel on machine routes.
 if(t<current.checkAt){const i=M.indexOf(current);if(i>0){const f=clamp((t-(current.checkAt-6))/6);ix=mix(M[i-1].fromX,current.fromX,ease(f));walking=f>0&&f<1;}}
 const inspector={x:ix,z,yaw:walking?Math.PI/2:0,walking,distance:ix-M[0].fromX,scanning:t>=current.checkAt&&t<current.checkAt+4,progress:scanProgress};
 const stored=pallets.filter(p=>p.stored).length,handoff=pallets.filter(p=>p.state.startsWith('Na rua')).length;
 const active=pallets.find(p=>p.owner==='reach')||pallets.find(p=>p.owner==='rider')||pallets.find(p=>p.state!=='Armazenado')||pallets.at(-1);
 return {pallets,rider,reach,inspector,checked,stored,handoff,activeId:active.id,complete:stored===M.length};
}
// Simplified envelopes for independent moving equipment. Fork/load mating and entry
// into the assigned rack are allowed; all unrelated contacts stay forbidden.
const rect=(id,v,localZ,y,hx,hy,hz,kind,extra={})=>Object.assign(collider(id,v.x+Math.sin(v.yaw)*localZ,y,v.z+Math.cos(v.yaw)*localZ,hx,hy,hz,v.yaw,id,kind),extra);
export function putawayBodies(s){
 const b=[];
 for(const [key,v,w] of [['rider',s.rider,.45],['reach',s.reach,.61]]){
  b.push(rect('live-'+key,v,-.46,.95,w,.95,.70,'live-machine'));
  const end=v.offset+.57,start=.27,length=end-start;
  b.push(rect('live-forks-'+key,v,(start+end)/2,v.lift+.043,.45,.035,length/2,'live-forks',{machine:key,allowPallet:v.job,allowedRack:v.allowedRack}));
 }
 for(const p of s.pallets){const [x,y,z]=p.position;b.push(Object.assign(collider('live-pallet-'+p.id,x,y+.64,z,.56,.64,.56,p.yaw,'live-pallet-'+p.id,'live-pallet'),{palletId:p.id,machine:p.owner,allowedRack:p.allowedRack}));}
 b.push(collider('live-inspector',s.inspector.x,.87,s.inspector.z,.23,.86,.19,0,'live-inspector','person'));
 return b;
}
export function putawayAllowed(a,b){
 if(permitted(a,b))return true;
 for(const [x,y] of [[a,b],[b,a]]){
  if(x.allowedRack&&x.allowedRack===y.owner&&(x.kind==='live-forks'||x.kind==='live-pallet'))return true;
  if(x.kind==='live-forks'&&y.kind==='live-machine'&&y.id==='live-'+x.machine)return true;
  if(x.kind==='live-forks'&&y.kind==='live-pallet'&&x.allowPallet===y.palletId)return true;
 }
 return false;
}
