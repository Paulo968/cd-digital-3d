// Shared order ledger from the WMS to delivery. One electric transporter and one
// truck serialize departure/return, preserving the identities of all 30 orders.
import {orderTemplates,outputPose,availableLot} from './order-engine.js';
import {marketRoutes,marketDelivery} from './cd-route.js';
import {obstacles,staging,box,segmentBlocked,local,inside,building,docks} from './cd-layout.js';
import {towns,access,plot} from './geography.js';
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
function roadRoute(i){return [truckPoint,[dock.x,-118],[-66.6,-118],[-66.6,-130],...stores[i].route.slice(1).map(q=>local(...q))]}
export function createDistribution(){
 return {time:0,phase:'aguardando',i:-1,elapsed:0,loaded:[],doneCells:[],ships:[],sales:[],stores:stores.map(m=>({id:m.id,name:m.name,stock:{},demand:{},sold:0,received:0})),finished:false,reorders:0};
}
const get=(wave,id)=>wave.orders.find(o=>o.id===id);
const lotFor=(wave,o)=>wave.cells.find(c=>c.id===o.cell).lots.find(l=>l.id===o.lot);
function moveLedger(wave,ids,from,to,status){for(const id of ids){const o=get(wave,id),l=lotFor(wave,o);if((l[from]||0)<o.qty)throw Error('Distribution stock missing '+id);l[from]-=o.qty;l[to]=(l[to]||0)+o.qty;o.status=status}}
const phase=(s,v)=>{s.phase=v;s.elapsed=0};
export function advanceDistribution(s,wave,dt,pilotDone=true){
 if(!Number.isFinite(dt)||dt<0)throw Error('Invalid distribution step');if(!pilotDone||!wave.finished)return s;
 // All carrier movement is serialized. While road trips run, the next truck waits at the CD.
 while(dt>1e-8&&!s.finished){const step=Math.min(dt,.25);dt-=step;s.time+=step;s.elapsed+=step;
  if(s.phase==='aguardando'){
   const i=wave.cells.findIndex((c,j)=>!s.doneCells.includes(j)&&c.completed.length>0&&c.completed.every(id=>get(wave,id).status==='liberado'));
   if(i<0){if(wave.cells.every(c=>c.completed.length===0))s.finished=true;continue}
   s.i=i;s.loaded=wave.cells[i].completed.slice();phase(s,'coleta');continue
  }
  const i=s.i,route=dispatchRoute(i),metres=length(route),road=roadRoute(i),roadMetres=length(road);
  if(s.phase==='coleta'&&s.elapsed>=metres/2){phase(s,'acoplar')}
  else if(s.phase==='acoplar'&&s.elapsed>=1.5){moveLedger(wave,s.loaded,'staged','cart','carregando');phase(s,'doca')}
  else if(s.phase==='doca'&&s.elapsed>=metres/2){phase(s,'carregar')}
  else if(s.phase==='carregar'){for(let j=0;j<s.loaded.length;j++){const id=s.loaded[j];if(s.elapsed>=j*8+4&&get(wave,id).status==='carregando')moveLedger(wave,[id],'cart','truck','carregado')}if(s.elapsed>=s.loaded.length*8){for(const id of s.loaded)get(wave,id).status='em trânsito';s.ships.push({store:stores[i].id,orders:s.loaded.slice(),qty:s.loaded.reduce((n,id)=>n+get(wave,id).qty,0),departed:s.time,received:null});phase(s,'viagem')}}
  else if(s.phase==='viagem'&&s.elapsed>=roadMetres/12){phase(s,'descarga')}
  else if(s.phase==='descarga'){const store=s.stores[i];for(let j=0;j<s.loaded.length;j++){const id=s.loaded[j],o=get(wave,id);if(s.elapsed>=j*8+4&&o.status==='em trânsito'){moveLedger(wave,[id],'truck','market','entregue');store.stock[o.sku]=(store.stock[o.sku]||0)+o.qty;store.received+=o.qty}}if(s.elapsed>=s.loaded.length*8){const ship=s.ships.at(-1);ship.received=s.time;phase(s,'retorno')}}
  else if(s.phase==='retorno'&&s.elapsed>=roadMetres/12){s.doneCells.push(i);wave.cells[i].completed=wave.cells[i].completed.filter(id=>!s.loaded.includes(id));s.loaded=[];s.i=-1;phase(s,'aguardando')}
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
export function requestRestocks(s,wave){
 if(!s.finished||!wave.finished)return 0;
 let count=0;
 for(let i=0;i<stores.length;i++){
  const c=wave.cells[i],store=s.stores[i],sku=c.sku,stock=store.stock[sku]||0;
  if(stock>3)continue;
  const available=c.lots.filter(l=>l.quality==='livre').reduce((n,l)=>n+l.pick,0);
  const qty=Math.min(2,Math.floor(available/3));
  for(let j=0;j<qty;j++){const id='HZ-R'+String(++s.reorders).padStart(3,'0');wave.orders.push({id,sku,qty:3,arrival:wave.time,priority:'urgente',status:'fila',lot:null,cell:null,assignedAt:null,checkedAt:null,checkedQty:0,stagedAt:null});count++}
 }
 if(count){wave.finished=false;s.finished=false;s.doneCells=[];s.phase='aguardando'}
 return count;
}
export function distributionSnapshot(s){return {phase:s.phase,time:s.time,finished:s.finished,reorders:s.reorders,shipments:s.ships.map(x=>({...x})),stores:structuredClone(s.stores),active:s.i>=0?stores[s.i].name:null,delivered:s.stores.reduce((n,x)=>n+x.received,0),sold:s.stores.reduce((n,x)=>n+x.sold,0)}}
const machine=(pos,kind='trans')=>({...pos,id:'dispatch-'+kind,kind,layer:'actor',indoor:inside(building,pos.x,pos.y),lift:.18,reach:0,color:'#c0924a',name:kind==='truck'?'Leandro':'Fábio'});
export function distributionObjects(s,wave){
 const out=[];let trans=p(...dockPoint,0,Math.PI/2),truck=p(...truckPoint,0,-Math.PI/2),cargo=null;
 if(s.i>=0){const i=s.i,t=orderTemplates[i],route=dispatchRoute(i),m=length(route),road=roadRoute(i),rm=length(road);
  if(s.phase==='coleta')trans=routePose(route,s.elapsed*2);
  else if(s.phase==='acoplar')trans={...routePose(route,m),a:-Math.PI/2};
  else if(s.phase==='doca'){trans=routePose(route,m-s.elapsed*2);cargo=p(trans.x+Math.cos(trans.a)*1.5,trans.y+Math.sin(trans.a)*1.5,.18,trans.a)}
  else if(['viagem','descarga','retorno'].includes(s.phase)){truck=routePose(road,s.phase==='viagem'?s.elapsed*12:s.phase==='retorno'?rm-s.elapsed*12:rm);if(s.phase==='retorno')truck.a+=Math.PI}
  if(s.phase==='carregar'){trans=routePose(route,0);cargo=p(trans.x+Math.cos(trans.a)*1.5,trans.y+Math.sin(trans.a)*1.5,.18,trans.a);}
  if(cargo){out.push({...cargo,id:'dispatch-pallet',kind:'pallet',layer:'cargo',indoor:true});for(let j=0;j<s.loaded.length;j++){const o=get(wave,s.loaded[j]);if(o.status!=='carregando')continue;
    const q=p(cargo.x+(j%2-.5)*.4,cargo.y+Math.floor(j%4/2)*.4,cargo.z+.18+Math.floor(j/4)*.56,cargo.a);
    if(s.phase==='carregar'){const f=Math.max(0,Math.min(1,(s.elapsed-j*8)/4));if(f>=1)continue;const path=[[q.x,q.y],[dock.x+1.1,-77.1],[dock.x+1.1,-79.2],[dock.x,-81.3]];const pos=routePose(path,length(path)*f);q.x=pos.x;q.y=pos.y;q.z=mix(q.z,1.12,f);}
    out.push({...q,id:o.id,kind:'cartons',layer:'cargo',indoor:inside(building,q.x,q.y),checked:true})}}
  if(s.phase==='carregar'){const f=(s.elapsed%8)/4,slot=s.loaded[Math.min(s.loaded.length-1,Math.floor(s.elapsed/8))],path=[[cargo.x,cargo.y],[dock.x+1.1,-77.1],[dock.x+1.1,-79.2],[dock.x,-79.2]];const pos=routePose(path,length(path)*(f<=1?f:2-f));out.push({...pos,id:'dispatch-loader',kind:'human',layer:'actor',indoor:true,time:s.elapsed,name:'Fábio · carregamento'});}
  if(s.phase==='descarga'){const dest=local(stores[i].market.hx,stores[i].market.hy),mkt=stores[i].market,front=local(mkt.hx+mkt.s*(mkt.houseD/2+1.1),mkt.hy-mkt.c*(mkt.houseD/2+1.1));
   const f=(s.elapsed%8)/4,frac=f<=1?f:2-f;const loader=p(mix(truck.x,front[0],frac),mix(truck.y,front[1],frac),0,Math.atan2(front[1]-truck.y,front[0]-truck.x)+(f>1?Math.PI:0));out.push({...loader,id:'dispatch-driver',kind:'human',layer:'actor',indoor:false,time:s.elapsed,name:'Leandro'});
   for(let j=0;j<s.loaded.length;j++){const f=Math.max(0,Math.min(1,(s.elapsed-j*8)/4));if(f<=0)continue;out.push({...p(mix(truck.x,front[0],f)+(j%2)*.32,mix(truck.y,front[1],f)+Math.floor(j/2)*.34,mix(1.1,.1,f)),id:s.loaded[j],kind:'cartons',layer:'cargo',indoor:false,checked:true})}
  }
 }
 out.push(machine(trans),machine(truck,'truck'));
 return out;
}
export const dispatchGeometry={dockPoint,truckPoint,clear,roadRoute};
