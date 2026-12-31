import {collider,intersects,footprint,spatialIndex} from './physics.js';
import {PIXEL_SOLIDS,rackId} from './pixel-layout.js';
import {PUTAWAY_MANIFEST as M,LIVE_HANDOFF,RIDER_HOME,REACH_HOME,LOAD_OFFSET} from './putaway-layout.js';

const rad=Math.PI,angle=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
const EPS=.00001,STEP=.05;
const loc=(v,x,z)=>[v.x+Math.cos(v.yaw)*x+Math.sin(v.yaw)*z,v.z-Math.sin(v.yaw)*x+Math.cos(v.yaw)*z];
const payload=v=>{const [x,z]=loc(v,0,v.offset);return [x,v.lift,z];};
const approach=(a,b,d)=>a+Math.sign(b-a)*Math.min(Math.abs(b-a),d);
const move=(x,z,yaw)=>({type:'move',x,z,yaw});
const turn=yaw=>({type:'turn',yaw});
const route=(x,z)=>({type:'route',x,z});
const lift=y=>({type:'lift',y});
const extend=v=>({type:'extend',v});
const pickup=()=>({type:'attach'});
const release=(where)=>({type:'release',where});
const ready=(p)=>({type:'waitHandoff',p});
const make=(id,home)=>({id,x:home[0],z:home[1],yaw:home[2],offset:LOAD_OFFSET,lift:0,job:null,queue:[],moving:false,carrying:false,blocked:false,done:0});
const staticIndex=spatialIndex(PIXEL_SOLIDS);
const shape=(id,v,localZ,y,hx,hy,hz,kind)=>{const [x,z]=loc(v,0,localZ);return collider(id,x,y,z,hx,hy,hz,v.yaw,v.id,kind);};
const machineShapes=v=>{
 const p=[shape(v.id+':body',v,-.46,.95,v.id==='reach'?.61:.45,.95,.70,'vehicle')];
 // Include chassis canopy/mast and the complete tines, not only the actor's centre.
 if(v.id==='reach')p.push(shape(v.id+':mast',v,.28,Math.max(3.1,v.lift+.75)/2,.35,Math.max(3.1,v.lift+.75)/2,.16,'mast'));
 const front=v.offset+.57,start=.27;
 p.push(shape(v.id+':forks',v,(start+front)/2,v.lift+.043,.30,.035,(front-start)/2,'forks'));
 return p;
};
const palletShape=p=>collider(p.id,p.position[0],p.position[1]+.64,p.position[2],.56,.64,.55,p.yaw,p.owner||p.id,'pallet');
const personShape=p=>collider(p.id,p.x,.86,p.z,.23,.86,.19,p.yaw,p.id,'person');
function sync(o,v){
 if(!v.carrying)return;
 const p=o.pallets.find(x=>x.id===v.job);p.position=payload(v);p.yaw=v.yaw;
}
function dynamicShapes(o,except){
 const a=[];
 for(const v of [o.rider,o.reach])if(v.id!==except)a.push(...machineShapes(v));
 if(o.inspector.id!==except)a.push(personShape(o.inspector));
 for(const p of o.pallets)if(p.owner!==except)a.push(palletShape(p));
 if(o.obstacle)a.push(o.obstacle);
 return a;
}
function collision(o,v,next){
 const parts=machineShapes(next),job=o.pallets.find(p=>p.id===v.job),d=dynamicShapes(o,v.id);
 if(v.carrying&&job)parts.push(palletShape({...job,position:payload(next),yaw:next.yaw,owner:v.id}));
 const allowedRack=job&&rackId(job.rackX,job.bayZ);
 for(const a of parts){
  for(const b of [...staticIndex.query(a),...d]){
   if(a.owner===b.owner)continue;
   // Only the job pallet's fork slots may interpenetrate; never its carton body/chassis.
   if(a.kind==='forks'&&b.id===v.job&&b.kind==='pallet'&&Math.abs(a.y-b.y+.60)<.15)continue;
   // The rack envelope stands for many individual structural parts. Only the assigned
   // level/slot is opened, and only at the final telescopic transfer, not for the chassis.
   if(b.id===allowedRack&&v.id==='reach'&&(a.kind==='forks'||a.kind==='pallet')&&job&&
      Math.abs(next.z-job.slotZ)<.08&&Math.abs(angle(next.yaw,rad/2))<.03&&Math.abs(next.lift-job.levelY)<.20)continue;
   if(intersects(a,b))return b.id;
  }
 }
 return null;
}
// Conservative A* on a metric grid with swept, inflated obstacles. It plans for
// the entire empty/loaded machine's turning radius, not a point at its centre.
const GRID=.75,B={x0:-59.2,x1:-44.1,z0:-1.8,z1:44};
function clearance(x,z,r,obstacles){
 if(x<B.x0||x>B.x1||z<B.z0||z>B.z1)return false;
 for(const it of obstacles){const b=footprint(it),dx=Math.max(Math.abs(x-b.x)-b.hx,0),dz=Math.max(Math.abs(z-b.z)-b.hz,0);if(dx*dx+dz*dz<r*r)return false;}
 return true;
}
function segmentClear(a,b,r,obstacles){
 const d=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.ceil(d/.20));
 for(let i=0;i<=n;i++)if(!clearance(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n,r,obstacles))return false;
 return true;
}
export function planRoute(start,goal,obstacles,r=1.92){
 if(segmentClear(start,goal,r,obstacles))return[goal];
 const nx=Math.floor((B.x1-B.x0)/GRID)+1,nz=Math.floor((B.z1-B.z0)/GRID)+1;
 const point=(i)=>[B.x0+(i%nx)*GRID,B.z0+Math.floor(i/nx)*GRID];
 const near=p=>{let ids=[];for(let i=0;i<nx*nz;i++){const a=point(i),d=Math.hypot(a[0]-p[0],a[1]-p[1]);if(d<1.6&&segmentClear(p,a,r,obstacles))ids.push([i,d]);}return ids;};
 const starts=near(start),ends=near(goal);if(!starts.length||!ends.length)return null;
 const end=new Set(ends.map(v=>v[0])),open=[],g=new Map(),parent=new Map(),closed=new Set();
 const heuristic=i=>Math.hypot(point(i)[0]-goal[0],point(i)[1]-goal[1]);
 for(const [i,d] of starts){g.set(i,d);open.push({i,f:d+heuristic(i)});}
 let found=null;
 while(open.length){
  open.sort((a,b)=>b.f-a.f);const {i}=open.pop();if(closed.has(i))continue;closed.add(i);
  if(end.has(i)){found=i;break;}
  const x=i%nx,z=Math.floor(i/nx);
  for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]]){
   const jx=x+dx,jz=z+dz,j=jz*nx+jx;if(jx<0||jx>=nx||jz<0||jz>=nz||closed.has(j))continue;
   if(!segmentClear(point(i),point(j),r,obstacles))continue;const score=g.get(i)+Math.hypot(dx,dz)*GRID;
   if(score<(g.get(j)??Infinity)){g.set(j,score);parent.set(j,i);open.push({i:j,f:score+heuristic(j)});}
  }
 }
 if(found===null)return null;
 const raw=[goal];for(let i=found;i!==undefined;i=parent.get(i))raw.push(point(i));raw.push(start);raw.reverse();
 const result=[];let n=0;while(n<raw.length-1){let j=raw.length-1;while(j>n+1&&!segmentClear(raw[n],raw[j],r,obstacles))j--;result.push(raw[j]);n=j;}
 return result;
}
export function createPhysicalInbound(){
 return {time:0,inspector:{id:'inspector',x:M[0].fromX,z:-5.35,yaw:0,walking:false,scanning:false,scan:0,index:0},rider:make('rider',RIDER_HOME),reach:make('reach',REACH_HOME),
 obstacle:null,pallets:M.map(p=>({...p,position:[p.fromX,0,-4],yaw:0,owner:null,status:'waiting'})),moves:0,stops:0,replans:0,attachments:0,placements:0,collision:null,events:[],complete:false};
}
function log(o,action,p,v){o.events.push({t:Math.round(o.time*10)/10,action,pallet:p?.id||null,actor:v?.id||null});if(o.events.length>30)o.events.shift();}
function inspectorTick(o,dt){
 const a=o.inspector,p=o.pallets[a.index];a.walking=false;a.scanning=false;if(!p)return;
 if(Math.abs(p.fromX-a.x)>.001){
  const next={...a,x:approach(a.x,p.fromX,1.35*dt),yaw:p.fromX>a.x?rad/2:-rad/2};
  if(![...dynamicShapes(o,a.id),...staticIndex.query(personShape(next))].some(b=>b.owner!==a.id&&intersects(personShape(next),b))){Object.assign(a,next);a.walking=true;}return;
 }
 a.yaw=0;a.scanning=true;a.scan+=dt;if(a.scan>=3.2){p.status='released';a.index++;a.scan=0;a.scanning=false;log(o,'Conferido e liberado',p,a);}
}
function launch(o,v){
 if(v.queue.length||v.job)return;
 if(v.id==='rider'){
  const p=o.pallets.find(a=>a.status==='released');if(!p)return;
  v.job=p.id;p.status='assigned';
  const x=p.fromX;
  v.queue=[route(x,.9),turn(rad),move(x,-2.75,rad),pickup(),lift(.14),move(x,.9,rad),route(-47.5,16.2),ready(p.id),turn(0),move(-47.5,19.75,0),lift(0),release('handoff'),move(-47.5,16.2,0),route(...RIDER_HOME.slice(0,2)),turn(RIDER_HOME[2])];
  log(o,'Tarefa de transferência emitida',p,v);
 }else{
  const p=o.pallets.find(a=>a.status==='handoff');if(!p)return;
  v.job=p.id;p.status='reach-assigned';const z=p.slotZ,ex=p.slotX-(-46.5);
  v.queue=[route(-47.5,27.8),turn(rad),move(-47.5,22.25,rad),pickup(),lift(.18),move(-47.5,27.8,rad),route(-47.5,z),turn(rad/2),lift(p.levelY+.12),move(-46.5,z,rad/2),extend(ex),lift(p.levelY),release('rack'),extend(LOAD_OFFSET),move(-47.5,z,rad/2),lift(0),route(...REACH_HOME.slice(0,2)),turn(REACH_HOME[2])];
  log(o,'Tarefa de armazenagem emitida',p,v);
 }
}
function tryPose(o,v,pose,dt){
 const next={...v,...pose};const delta=Math.max(Math.hypot(next.x-v.x,next.z-v.z),Math.abs(angle(v.yaw,next.yaw))*2,Math.abs(next.lift-v.lift),Math.abs(next.offset-v.offset));
 const n=Math.max(1,Math.ceil(delta/.035));
 for(let i=1;i<=n;i++){const f=i/n,q={...next,x:v.x+(next.x-v.x)*f,z:v.z+(next.z-v.z)*f,yaw:v.yaw+angle(v.yaw,next.yaw)*f,lift:v.lift+(next.lift-v.lift)*f,offset:v.offset+(next.offset-v.offset)*f};
  const hit=collision(o,v,q);if(hit){if(!v.blocked){o.stops++;o.collision={actor:v.id,obstacle:hit,t:o.time};}v.blocked=true;v.wait=(v.wait||0)+dt;v.moving=false;return false;}}
 if(delta>EPS)o.moves++;Object.assign(v,pose);v.blocked=false;v.wait=0;sync(o,v);return true;
}
function turnToward(o,v,yaw,dt){
 const d=angle(v.yaw,yaw);if(Math.abs(d)<.005){v.yaw=yaw;sync(o,v);return true;}
 const next=v.yaw+Math.sign(d)*Math.min(Math.abs(d),1.65*dt);v.moving=true;
 if(!tryPose(o,v,{yaw:next},dt))return false;return Math.abs(angle(v.yaw,yaw))<.005;
}
function travel(o,v,x,z,yaw,dt){
 if(!turnToward(o,v,yaw,dt))return false;
 const d=Math.hypot(x-v.x,z-v.z);if(d<EPS)return true;
 const velocity=v.id==='reach'?(v.lift>1?.56:1.65):2.2, f=Math.min(1,velocity*dt/d);v.moving=true;
 if(!tryPose(o,v,{x:v.x+(x-v.x)*f,z:v.z+(z-v.z)*f},dt))return false;return f>=1-EPS;
}
function execute(o,v,c,dt){
 const p=o.pallets.find(p=>p.id===v.job);
 switch(c.type){
  case 'route':{
   if(!c.points){
    // At a route start the vehicle may be just short of the inflated boundary.
    const obstacles=[...PIXEL_SOLIDS,...dynamicShapes(o,v.id)].filter(x=>x.kind!=='forks'&&x.kind!=='mast');
    c.points=planRoute([v.x,v.z],[c.x,c.z],obstacles,1.91);
    if(!c.points){v.blocked=true;v.moving=false;return false;}o.replans++;
   }
   if(!c.points.length)return true;
   const [x,z]=c.points[0],d=Math.hypot(x-v.x,z-v.z),yaw=d<EPS?v.yaw:Math.atan2(x-v.x,z-v.z);
   if(travel(o,v,x,z,yaw,dt))c.points.shift();
   else if(v.wait>.65){c.points=null;v.wait=0;}return !!c.points&&!c.points.length;
  }
  case 'move':return travel(o,v,c.x,c.z,c.yaw,dt);
  case 'turn':return turnToward(o,v,c.yaw,dt);
  case 'lift':{
   const next=approach(v.lift,c.y,(v.id==='reach'?1.05:.27)*dt);return tryPose(o,v,{lift:next},dt)&&Math.abs(next-c.y)<EPS;
  }
  case 'extend':{const next=approach(v.offset,c.v,.48*dt);return tryPose(o,v,{offset:next},dt)&&Math.abs(next-c.v)<EPS;}
  case 'waitHandoff':return !o.pallets.some(p=>['handoff','reach-assigned'].includes(p.status));
  case 'attach':{
   const pos=payload(v);if(!p||p.owner||Math.hypot(pos[0]-p.position[0],pos[2]-p.position[2])>.045||Math.abs(pos[1]-p.position[1])>.045){v.blocked=true;return false;}
   p.owner=v.id;p.status=v.id==='rider'?'transport':'store';v.carrying=true;o.attachments++;sync(o,v);log(o,'Garfos encaixados e vínculo físico',p,v);return true;
  }
  case 'release':{
   if(!p||!v.carrying||p.owner!==v.id)return false;
   const q=payload(v),expected=c.where==='rack'?[p.slotX,p.levelY,p.slotZ]:LIVE_HANDOFF;
   if(Math.hypot(q[0]-expected[0],q[2]-expected[2])>.045||Math.abs(q[1]-expected[1])>.025){v.blocked=true;return false;}
   p.position=[...expected];p.owner=null;p.status=c.where==='rack'?'stored':'handoff';v.carrying=false;v.done++;o.placements++;log(o,c.where==='rack'?'Apoio confirmado na estante':'Apoio confirmado no piso',p,v);return true;
  }
  default:throw new Error('Comando desconhecido: '+c.type);
 }
}
function vehicleTick(o,v,dt){
 v.moving=false;launch(o,v);const c=v.queue[0];if(!c)return;
 if(execute(o,v,c,dt)){v.queue.shift();v.blocked=false;v.wait=0;if(!v.queue.length){v.job=null;v.carrying=false;}}
}
export function advancePhysical(o,dt){
 let remaining=dt;while(remaining>EPS){const d=Math.min(STEP,remaining);o.time+=d;remaining-=d;inspectorTick(o,d);vehicleTick(o,o.rider,d);vehicleTick(o,o.reach,d);
 o.complete=o.pallets.every(p=>p.status==='stored')&&!o.rider.queue.length&&!o.reach.queue.length;
 if(o.complete)break;
 }return o;
}
const label={waiting:'Aguardando conferência',released:'Liberado',assigned:'Liberado · coleta',transport:'Em transporte',handoff:'Na rua · aguardando retrátil','reach-assigned':'Na rua · coleta',store:'Em armazenagem',stored:'Armazenado'};
export function toggleInterdiction(o){
 if(o.obstacle){o.obstacle=null;for(const v of [o.rider,o.reach])if(v.queue[0]?.type==='route')v.queue[0].points=null;return{enabled:false,accepted:true};}
 const q=collider('interdicao',-52,0.65,8,.65,.65,.35,0,'interdicao','barrier');
 // Do not spawn a barrier on a machine, a person, a load, or immediately within its turning envelope.
 if([o.rider,o.reach,o.inspector].some(v=>Math.hypot(v.x-q.x,v.z-q.z)<3.0)||dynamicShapes(o).some(b=>intersects(b,q)))return{enabled:false,accepted:false};
 o.obstacle=q;for(const v of [o.rider,o.reach])if(v.queue[0]?.type==='route')v.queue[0].points=null;
 return{enabled:true,accepted:true};
}
export function physicalInbound(o){
 const pallet=o.pallets.map(p=>({...p,state:label[p.status],stored:p.status==='stored'}));
 const v=a=>({...a,queue:undefined,route:a.queue[0]?.type==='route'?a.queue[0].points||[]:[]});
 return {pallets:pallet,rider:v(o.rider),reach:v(o.reach),inspector:{...o.inspector},stored:pallet.filter(p=>p.stored).length,
 checked:o.inspector.index,handoff:pallet.filter(p=>p.status==='handoff'||p.status==='reach-assigned').length,complete:o.complete,
 physics:{moves:o.moves,stops:o.stops,replans:o.replans,attachments:o.attachments,placements:o.placements,lastStop:o.collision,events:o.events.slice(-6)},
 obstacle:o.obstacle?{x:o.obstacle.x,z:o.obstacle.z}:null,routes:[o.rider,o.reach].map(a=>({id:a.id,points:[[a.x,a.z],...(a.queue[0]?.points||[])]}))};
}
export function physicalContacts(o){
 // Validated poses are checked again against every independent moving assembly.
 return [o.rider,o.reach].map(v=>({id:v.id,hit:collision(o,v,v)})).filter(x=>x.hit);
}
