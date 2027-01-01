// Shared order ledger from the WMS to delivery. One electric transporter and one
// truck serialize departure/return, preserving the identities of all 30 orders.
import {orderTemplates,outputPose,availableLot} from './order-engine.js';
import {marketRoutes,marketDelivery} from './cd-route.js';
import {obstacles,staging,box,segmentBlocked,local,inside,building,docks} from './cd-layout.js';
import {towns,access,plot} from './geography.js';
import {motionPlan,sampleMotion,handlingPlan,sampleHandling,offset,pose} from './motion-plan.js';
const hypot=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),mix=(a,b,t)=>a+(b-a)*t;
const p=(x,y,z=0,a=0)=>({x,y,z,a});
const dock=docks.find(d=>d.id==='E01'),dockPoint=[dock.x,-77.5],truckPoint=[dock.x,-84.5];
const all=marketRoutes.filter(m=>m.market.id!==marketDelivery.market.id);
const inCeres=m=>Math.hypot(m.market.hx-towns.Ceres[0],m.market.hy-towns.Ceres[1])<Math.hypot(m.market.hx-towns.Rialma[0],m.market.hy-towns.Rialma[1]);
export const stores=[...all.filter(m=>!inCeres(m)).slice(0,3),...all.filter(inCeres).slice(0,3)].map((m,i)=>({...m,id:'M'+(i+1),name:'Mercado '+(inCeres(m)?'Ceres':'Rialma')+' '+(i%3+1)}));
const blockers=[...obstacles,...staging];
// Steady-state workers and service corridors are excluded from the distribution route.
for(const t of orderTemplates){for(const a of Object.values(t.job.initial))blockers.push(box(a.id,'person',a.x,a.y,.65,.65));if(t.checker)blockers.push(box(t.checker.id,'person',t.checker.x,t.checker.y,.65,.65));}
for(const [id,x,y,r] of [['pilot-trans',-90.5,-77.5,1],['pilot-worker',86,-74.5,.35],['pilot-cart',84.9,-77.5,.8],['pilot-checker',61.5,-11.8,.35]])blockers.push(box(id,'person',x,y,r*2,r*2));
for(const x of [-50,0,52])blockers.push(box('service-'+x,'service',x,-65,.8,19));
// Index once: coarse route grid, exact segment checks after reconstruction.
const cell=4,index=new Map();
for(const b of blockers)for(let ix=Math.floor((b.x0-2.5)/cell);ix<=Math.floor((b.x1+2.5)/cell);ix++)for(let iy=Math.floor((b.y0-2.5)/cell);iy<=Math.floor((b.y1+2.5)/cell);iy++){const k=ix+','+iy;if(!index.has(k))index.set(k,[]);index.get(k).push(b)}
const near=(a,b)=>{const s=new Set();for(let x=Math.floor(Math.min(a[0],b[0])/cell);x<=Math.floor(Math.max(a[0],b[0])/cell);x++)for(let y=Math.floor(Math.min(a[1],b[1])/cell);y<=Math.floor(Math.max(a[1],b[1])/cell);y++)for(const o of index.get(x+','+y)||[])s.add(o);return s};
const clear=(a,b,r=1.2)=>![...near(a,b)].some(o=>segmentBlocked(a,b,o,r));
function carryClear(a,b){const d=hypot(a,b);if(d<1e-6)return clear(a,b,1.1);const x=(b[0]-a[0])/d*1.5,y=(b[1]-a[1])/d*1.5;return clear(a,b,1.1)&&clear([a[0]+x,a[1]+y],[b[0]+x,b[1]+y],.65)}
const key=(x,y)=>x+','+y;
function gridRoute(from,to){
 const start=from.map(Math.round),goal=to.map(Math.round),skey=key(...start),gkey=key(...goal),q=[{p:start,f:hypot(start,goal)}],dist=new Map([[skey,0]]),prev=new Map(),points=new Map([[skey,start]]),seen=new Set();
 while(q.length){q.sort((a,b)=>b.f-a.f);const {p:a}=q.pop(),k=key(...a);if(seen.has(k))continue;seen.add(k);
  if(k===gkey){const path=[];let z=k;while(z){path.push(points.get(z));z=prev.get(z)}path.reverse();const full=[from,...path,to].filter((v,i,arr)=>!i||hypot(v,arr[i-1])>.001);
   // Simplify line-of-sight only through validated body envelopes.
   const out=[full[0]];for(let i=0;i<full.length-1;){let j=full.length-1;while(j>i+1&&!carryClear(full[i],full[j]))j--;out.push(full[j]);i=j}return out;}
  for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const b=[a[0]+dx,a[1]+dy],n=key(...b);if(b[0]<-122||b[0]>122||b[1]<-78||b[1]>6||seen.has(n)||!carryClear(a,b))continue;const d=dist.get(k)+Math.hypot(dx,dy);if(d>=(dist.get(n)??Infinity))continue;dist.set(n,d);prev.set(n,k);points.set(n,b);q.push({p:b,f:d+hypot(b,goal)})}
 }
 throw Error('No dispatch path '+from+' '+to)
}
const routeCache=new Map();
export function dispatchRoute(i){
 if(routeCache.has(i))return routeCache.get(i);
 const t=orderTemplates[i],approach=[t.output.x,t.output.y+1.5],lead=[t.output.x,t.output.y+3.3];
 const route=[...gridRoute(dockPoint,lead),approach];if(!route.slice(1).every((v,j)=>carryClear(route[j],v)))throw Error('Blocked dispatch leg '+i);routeCache.set(i,route);return route
}
const length=route=>route.slice(1).reduce((n,b,i)=>n+hypot(route[i],b),0);
export function routePose(route,distance){
 let remaining=Math.max(0,distance);for(let i=1;i<route.length;i++){const a=route[i-1],b=route[i],d=hypot(a,b);if(remaining<=d||i===route.length-1){const t=d?Math.min(1,remaining/d):0;return p(mix(a[0],b[0],t),mix(a[1],b[1],t),0,Math.atan2(b[1]-a[1],b[0]-a[0]))}remaining-=d}return p(...route[0])
}
const roadCache=new Map(),planCache=new Map();
function roadRoute(i){if(!roadCache.has(i))roadCache.set(i,[truckPoint,[dock.x,-118],[-66.6,-118],[-66.6,-130],...stores[i].route.slice(1).map(q=>local(...q))]);return roadCache.get(i)}
const north=Math.PI/2,south=-north;
function plans(i){
 if(planCache.has(i))return planCache.get(i);
 const path=dispatchRoute(i),road=roadRoute(i);
 const collect=motionPlan(path,{speed:2,startAngle:north,endAngle:south});
 const reverse=motionPlan(path.slice().reverse(),{speed:2,startAngle:south,endAngle:north,reverse:true});
 const drive=motionPlan(road,{speed:12,turnSpeed:.8,startAngle:south,ease:true});
 // Return along the same mapped graph; reverse into the final dock bay.
 const backRoute=road.slice().reverse(),last=backRoute.pop();
 const home=motionPlan(backRoute,{speed:12,turnSpeed:.8,startAngle:drive.end.a,endAngle:south,ease:true});
 const park=motionPlan([backRoute.at(-1),last],{speed:2,turnSpeed:.8,reverse:true,startAngle:south,endAngle:south,ease:true});
 const result={collect,reverse,drive,home,park};planCache.set(i,result);return result
}
const PALLET_LIFT=.18;
const palletAt=(trans,lift=PALLET_LIFT)=>({...offset(trans,1.5,0,lift),a:trans.a+north});
function bundleAt(t,j,pallet){const o=outputPose(t,j);return offset(pallet,o.x-t.output.x,o.y-t.output.y,o.z)}
function cargoPlans(i,count,unload=false){
 const t=orderTemplates[i],r=plans(i),out=[];
 const pal=palletAt(r.reverse.end),end=r.drive.end,m=stores[i].market;
 const front=local(m.hx+m.s*(m.houseD/2+1.1),m.hy-m.c*(m.houseD/2+1.1));
 const sideSign=Math.sign((front[0]-end.x)*-Math.sin(end.a)+(front[1]-end.y)*Math.cos(end.a))||1;
 const rear=offset(end,-4.5,1.7*sideSign),pickup=offset(end,-4.5,0);
 const h=Math.atan2(front[1]-rear.y,front[0]-rear.x),approach=[front[0]-Math.cos(h)*.7,front[1]-Math.sin(h)*.7];
 let total=0;
 for(let j=0;j<count;j++){
  const from=unload?offset(end,-3.93,(j%2-.5)*.44,1.12):bundleAt(t,j,pal);
  const target=unload?pose(front[0]+(j%2-.5)*.44,front[1]+Math.floor(j/2)*.38,0,h):pose(dock.x+(j%2-.5)*.44,-80.62,1.12+Math.floor(j/4)*.56,south);
  const points=unload?[[pickup.x,pickup.y],[rear.x,rear.y],approach]:[[pal.x+1.05,pal.y],[dock.x+1.1,-77.1],[dock.x+1.1,-79.05],[dock.x,-79.8]];
  const step=handlingPlan(from,target,points,{initialAngle:unload?end.a:Math.PI,finalAngle:unload?h:south});
  out.push({...step,start:total,end:total+step.duration});total+=step.duration
 }
 return {steps:out,duration:total};
}
const cargoCache=new Map();
function handling(i,count,unload=false){const key=i+':'+count+':'+unload;if(!cargoCache.has(key))cargoCache.set(key,cargoPlans(i,count,unload));return cargoCache.get(key)}
function activeHandling(plan,elapsed){const index=plan.steps.findIndex(x=>elapsed<x.end);if(index===-1)return null;const step=plan.steps[index];return {index,...sampleHandling(step,elapsed-step.start)}}
export function createDistribution(){
 return {time:0,phase:'aguardando',i:-1,elapsed:0,loaded:[],doneCells:[],ships:[],sales:[],stores:stores.map(m=>({id:m.id,name:m.name,stock:{},demand:{},sold:0,received:0})),finished:false,reorders:0};
}
const get=(wave,id)=>wave.orders.find(o=>o.id===id);
const lotFor=(wave,o)=>wave.cells.find(c=>c.id===o.cell).lots.find(l=>l.id===o.lot);
function moveLedger(wave,ids,from,to,status){for(const id of ids){const o=get(wave,id),l=lotFor(wave,o);if((l[from]||0)<o.qty)throw Error('Distribution stock missing '+id);l[from]-=o.qty;l[to]=(l[to]||0)+o.qty;o.status=status}}
const phase=(s,v)=>{s.phase=v;s.elapsed=0};
export function advanceDistribution(s,wave,dt,pilotDone=true,allowDeparture=true){
 if(!Number.isFinite(dt)||dt<0)throw Error('Invalid distribution step');if(!pilotDone||!wave.finished)return s;
 // All carrier movement is serialized. While road trips run, the next truck waits at the CD.
 while(dt>1e-8&&!s.finished){const step=Math.min(dt,.25);dt-=step;s.time+=step;s.elapsed+=step;
  if(s.phase==='aguardando'){
   if(!allowDeparture){s.elapsed=0;break}
   const i=wave.cells.findIndex((c,j)=>!s.doneCells.includes(j)&&c.completed.length>0&&c.completed.every(id=>get(wave,id).status==='liberado'));
   if(i<0){if(wave.cells.every(c=>c.completed.length===0))s.finished=true;continue}
   s.i=i;s.loaded=wave.cells[i].completed.slice();phase(s,'coleta');continue
  }
  const i=s.i,r=plans(i);
  if(s.phase==='coleta'&&s.elapsed>=r.collect.duration){moveLedger(wave,s.loaded,'staged','cart','carregando');phase(s,'acoplar')}
  else if(s.phase==='acoplar'&&s.elapsed>=1.5){phase(s,'doca')}
  else if(s.phase==='doca'&&s.elapsed>=r.reverse.duration){phase(s,'carregar')}
  else if(s.phase==='carregar'){const plan=handling(i,s.loaded.length);for(let j=0;j<s.loaded.length;j++){const id=s.loaded[j];if(s.elapsed>=plan.steps[j].start+plan.steps[j].deposit&&get(wave,id).status==='carregando')moveLedger(wave,[id],'cart','truck','carregado')}if(s.elapsed>=plan.duration){for(const id of s.loaded)get(wave,id).status='em trânsito';s.ships.push({store:stores[i].id,orders:s.loaded.slice(),qty:s.loaded.reduce((n,id)=>n+get(wave,id).qty,0),departed:s.time,received:null});phase(s,'viagem')}}
  else if(s.phase==='viagem'&&s.elapsed>=r.drive.duration){phase(s,'descarga')}
  else if(s.phase==='descarga'){const store=s.stores[i],plan=handling(i,s.loaded.length,true);for(let j=0;j<s.loaded.length;j++){const id=s.loaded[j],o=get(wave,id);if(s.elapsed>=plan.steps[j].start+plan.steps[j].deposit&&o.status==='em trânsito'){moveLedger(wave,[id],'truck','market','entregue');store.stock[o.sku]=(store.stock[o.sku]||0)+o.qty;store.received+=o.qty}}if(s.elapsed>=plan.duration){const ship=s.ships.at(-1);ship.received=s.time;phase(s,'retorno')}}
  else if(s.phase==='retorno'&&s.elapsed>=r.home.duration+r.park.duration){s.doneCells.push(i);wave.cells[i].completed=wave.cells[i].completed.filter(id=>!s.loaded.includes(id));s.loaded=[];s.i=-1;phase(s,'aguardando')}
 }
 return s;
}
// Purchase only after a physical receipt; FEFO among delivered lots. Shortages create demand, not stock.
export function purchase(s,wave,storeIndex,sku,qty=1){
 const store=s.stores[storeIndex];if(!store||!Number.isInteger(qty)||qty<1)return 0;
 let left=qty,sold=0;const orders=s.ships.filter(sh=>sh.store===store.id&&sh.received!==null).flatMap(sh=>sh.orders.map(id=>get(wave,id))).filter(o=>o.sku===sku).sort((a,b)=>lotFor(wave,a).expiry.localeCompare(lotFor(wave,b).expiry));
 for(const o of orders){const l=lotFor(wave,o),n=Math.min(left,l.market||0,store.stock[sku]||0);if(n<=0)continue;l.market-=n;l.sold=(l.sold||0)+n;store.stock[sku]-=n;store.sold+=n;sold+=n;left-=n;if(!left)break}
 if(left)store.demand[sku]=(store.demand[sku]||0)+left;
 if(sold){s.sales.push({store:store.id,sku,qty:sold,time:s.time});if(s.sales.length>150)s.sales.shift()}
 return sold;
}
// Replenishment policy uses real store inventory, observed lost sales and
// whole, available FEFO batches. It neither invents stock nor promises backorders.
export function replenishmentStatus(s,wave,i){
 const c=wave.cells[i],store=s.stores[i],sku=c.sku,stock=store.stock[sku]||0,lost=store.demand[sku]||0;
 const point=lost>=6?6:3,target=point+6;
 const pending=wave.orders.filter(o=>o.sku===sku&&o.id.startsWith('HZ-R')&&o.status!=='entregue').reduce((n,o)=>n+o.qty,0);
 const available=c.lots.filter(l=>l.quality==='livre').reduce((n,l)=>n+Math.floor(l.pick/3)*3,0);
 const batches=stock+pending>point?0:Math.min(2,Math.floor(available/3),Math.ceil(Math.max(0,target-stock-pending)/3));
 return {sku,stock,lost,point,target,pending,available,batches,shortage:stock+pending<=point&&!batches};
}
export function requestRestocks(s,wave){
 if(!s.finished||!wave.finished)return 0;
 let count=0;
 for(let i=0;i<stores.length;i++){
  const c=wave.cells[i],plan=replenishmentStatus(s,wave,i);
  for(let j=0;j<plan.batches;j++){const id='HZ-R'+String(++s.reorders).padStart(3,'0');wave.orders.push({id,sku:c.sku,qty:3,arrival:wave.time,priority:'urgente',status:'fila',lot:null,cell:null,assignedAt:null,checkedAt:null,checkedQty:0,stagedAt:null});count++}
 }
 if(count){wave.finished=false;s.finished=false;s.doneCells=[];s.phase='aguardando'}
 return count;
}
// Manual customer replenishment wave, same finite ledger and full independent count.
export function requestTrainingWave(s,wave){
 if(!s.finished||!wave.finished)return 0;let count=0;
 for(const c of wave.cells){const pick=c.lots.filter(l=>l.quality==='livre').reduce((n,l)=>n+l.pick,0);
  const qty=Math.min(2,Math.floor(pick/3));for(let j=0;j<qty;j++){const id='HZ-R'+String(++s.reorders).padStart(3,'0');wave.orders.push({id,sku:c.sku,qty:3,arrival:wave.time,priority:'urgente',status:'fila',lot:null,cell:null,assignedAt:null,checkedAt:null,checkedQty:0,stagedAt:null});count++}}
 if(count){wave.finished=false;s.finished=false;s.doneCells=[];s.phase='aguardando'}return count;
}
export function distributionSnapshot(s){return {phase:s.phase,time:s.time,finished:s.finished,reorders:s.reorders,shipments:s.ships.map(x=>({...x})),stores:structuredClone(s.stores),active:s.i>=0?stores[s.i].name:null,delivered:s.stores.reduce((n,x)=>n+x.received,0),sold:s.stores.reduce((n,x)=>n+x.sold,0)}}
const machine=(pos,kind='trans')=>({...pos,id:'dispatch-'+kind,kind,layer:'actor',indoor:inside(building,pos.x,pos.y),lift:.18,reach:0,color:'#c0924a',name:kind==='truck'?'Leandro':'Fábio'});
export function distributionObjects(s,wave){
 const out=[];let trans=p(...dockPoint,0,north),truck=p(...truckPoint,0,south),cargo=null,lift=0;
 if(s.i>=0){const i=s.i,t=orderTemplates[i],r=plans(i);
  if(s.phase==='coleta')trans=sampleMotion(r.collect,s.elapsed);
  else if(s.phase==='acoplar'){trans=r.collect.end;lift=PALLET_LIFT*Math.min(1,s.elapsed/1.5);cargo=palletAt(trans,lift)}
  else if(s.phase==='doca'){trans=sampleMotion(r.reverse,s.elapsed);lift=PALLET_LIFT;cargo=palletAt(trans)}
  else if(s.phase==='carregar'){trans=r.reverse.end;lift=PALLET_LIFT;cargo=palletAt(trans)}
  else if(s.phase==='viagem')truck=sampleMotion(r.drive,s.elapsed);
  else if(s.phase==='descarga')truck=r.drive.end;
  else if(s.phase==='retorno')truck=s.elapsed<r.home.duration?sampleMotion(r.home,s.elapsed):sampleMotion(r.park,s.elapsed-r.home.duration);
  if(cargo){
   out.push({...cargo,id:'dispatch-pallet',kind:'pallet',layer:'cargo',indoor:true});
   const active=s.phase==='carregar'?activeHandling(handling(i,s.loaded.length),s.elapsed):null;
   for(let j=0;j<s.loaded.length;j++){const o=get(wave,s.loaded[j]);if(o.status!=='carregando')continue;
    const q=active?.index===j?active.cargo:bundleAt(t,j,cargo);
    out.push({...q,id:o.id,kind:'cartons',layer:'cargo',indoor:inside(building,q.x,q.y),checked:true,support:active?.index===j?active.support:'pallet'})}
   if(active)out.push({...active.actor,id:'dispatch-loader',kind:'human',layer:'actor',indoor:inside(building,active.actor.x,active.actor.y),time:active.actor.moving?s.elapsed:0,carrying:active.support==='hand'||active.support==='handling',name:'Fábio · carregamento'});
  }
  if(s.phase==='descarga'){
   const plan=handling(i,s.loaded.length,true),active=activeHandling(plan,s.elapsed);
   if(active)out.push({...active.actor,id:'dispatch-driver',kind:'human',layer:'actor',indoor:false,time:active.actor.moving?s.elapsed:0,carrying:active.support==='hand'||active.support==='handling',name:'Leandro'});
   for(let j=0;j<s.loaded.length;j++){const o=get(wave,s.loaded[j]);const q=o.status==='entregue'?plan.steps[j].target:active?.index===j&&active.support!=='source'?active.cargo:null;
    if(q)out.push({...q,id:o.id,kind:'cartons',layer:'cargo',indoor:false,checked:true,support:o.status==='entregue'?'market':active.support})}
  }
 }
 out.push({...machine(trans),lift},machine(truck,'truck'));
 return out;
}
export const dispatchGeometry={dockPoint,truckPoint,clear,roadRoute,plans,handling};
