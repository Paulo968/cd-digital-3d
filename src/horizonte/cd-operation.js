// One complete, deterministic pilot shipment. All positions are in metres relative to the CD.
// No stock is created by animation: four identifiable lots of three cartons keep a single support.
import {docks,racks,slots,flows,benches,local,world,obstacles,staging,inside} from './cd-layout.js';
import {cdPath,marketDelivery} from './cd-route.js';
const PI=Math.PI,dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),mix=(a,b,t)=>a+(b-a)*t;
const norm=a=>Math.atan2(Math.sin(a),Math.cos(a));
const xy=a=>[a.x,a.y];
const targetSlot=slots.find(s=>s.id==='A10-04-E-4-1');
const targetFlow=flows.find(s=>s.id==='F01-04');
const bench=benches.find(s=>s.id==='B11');
const inbound=docks.find(d=>d.id==='R06'),outbound=docks.find(d=>d.id==='E06');
const aisle=-42.7,fa=60.65,ba=64.25;
const handoff=[aisle,9],flowPallet=[fa,21.5],cartStart=[fa,31],cartBench=[ba,bench.y],truckStart=[outbound.x,-84.5];
const m=marketDelivery.market,marketFront=local(m.hx+m.s*(m.houseD/2+1.1),m.hy-m.c*(m.houseD/2+1.1));
export const pilot=Object.freeze({slot:targetSlot,flow:targetFlow,bench,inbound,outbound,handoff,flowPallet,cartStart,cartBench,truckStart,market:marketDelivery.market,marketFront,deliveryDistance:marketDelivery.distance,quantity:12});
export const stages=[
 ['receber','Recebimento','Juliana · transpaleteira'],['armazenar','Armazenagem aérea','Rafael · retrátil'],['reabastecer','Reabastecimento','Rafael · retrátil'],['flow','Reposição Flow Rack','Camila · reabastecimento'],['separar','Separação unitária','Camila · separação'],['conferir','Conferência cega','Diego · conferência'],['expedir','Expedição','Camila · expedição'],['entregar','Entrega ao mercado','Bruno · motorista'],['final','Entrega concluída','Pedido HZ-001']
];
export function initialActors(){return {
 trans:{id:'trans',kind:'trans',x:inbound.x,y:-77.5,a:PI/2,lift:0,reach:0,name:'Juliana'},
 reach:{id:'reach',kind:'reach',x:aisle,y:75,a:-PI/2,lift:0,reach:0,name:'Rafael'},
 worker:{id:'worker',kind:'human',x:fa,y:28.6,a:-PI/2,lift:0,reach:0,name:'Camila'},
 checker:{id:'checker',kind:'human',x:61.5,y:bench.y+2.2,a:PI,lift:0,reach:0,name:'Diego'},
 cart:{id:'cart',kind:'cart',x:cartStart[0],y:cartStart[1],a:-PI/2,lift:0,reach:0,name:'Carro de separação'},
 truck:{id:'truck',kind:'truck',x:truckStart[0],y:truckStart[1],a:-PI/2,lift:0,reach:0,name:'Bruno'},driver:{id:'driver',kind:'human',x:truckStart[0],y:truckStart[1],a:-PI/2,lift:0,reach:0,name:'Bruno',hidden:true}
}}
const front=(a,d,z=0)=>({x:a.x+Math.cos(a.a)*d,y:a.y+Math.sin(a.a)*d,z});
export function palletPose(s){const a=s.pallet.carrier?s.actors[s.pallet.carrier]:null;return a?{...front(a,1.5+a.reach,a.lift),a:a.a}:{...s.pallet.position}}
export function supportPose(s,b){
 const i=b.index,n=i%2?1:-1,k=i<2?-1:1;
 if(b.support==='moving')return {...b.position};
 if(b.support==='pallet'){const p=palletPose(s),a=p.a||0;return {x:p.x+Math.cos(a)*n*.28-Math.sin(a)*k*.24,y:p.y+Math.sin(a)*n*.28+Math.cos(a)*k*.24,z:p.z+.2,a}}
 if(b.support==='flow')return{x:targetFlow.x+1.17,y:targetFlow.y+(i-1.5)*.61,z:1.02}
 if(b.support==='cart'){const a=s.actors.cart,p=front(a,.16,.61);return{x:p.x+n*.23,y:p.y+k*.23,z:p.z}}
 if(b.support==='bench')return{x:bench.x+1.3-n*.28,y:bench.y+k*.27,z:1.15}
 if(b.support==='truck'){const a=s.actors.truck,p=front(a,-3.3,1.12);return{x:p.x+n*.27,y:p.y+k*.27,z:p.z}}
 if(b.support==='market')return{x:marketFront[0]+n*.27,y:marketFront[1]+k*.27,z:0};
 throw Error('Unknown support '+b.support)
}
function buildProgram(){
 const actions=[],p=initialActors();let stage=0;
 const phase=i=>{stage=i;actions.push({type:'phase',stage:i,duration:0})};
 const hold=(seconds,label)=>actions.push({type:'hold',duration:seconds,label,stage});
 const act=(type,id,to,seconds,label)=>{const a=p[id],from={...a};Object.assign(a,to);actions.push({type,id,from,to:{...a},duration:Math.max(.001,seconds),label,stage})};
 const turn=(id,a)=>{const angle=norm(a-p[id].a);if(Math.abs(angle)>.001)act('turn',id,{a:p[id].a+angle},Math.abs(angle)/1.9)};
 const line=(id,q,speed=2,reverse=false)=>{const a=p[id],d=dist(xy(a),q);if(d<1e-6)return;turn(id,Math.atan2(q[1]-a.y,q[0]-a.x)+(reverse?PI:0));act('move',id,{x:q[0],y:q[1]},d/speed)};
 const route=(id,q,speed=2)=>{const path=cdPath(xy(p[id]),q);if(!path)throw Error('Missing CD path '+id+' '+xy(p[id])+' → '+q);for(const pt of path.slice(1))line(id,pt,speed)};
 const lift=(id,z)=>act('lift',id,{lift:z},Math.abs(p[id].lift-z)/1.3+.15);
 const extend=(id,n)=>act('extend',id,{reach:n},Math.abs(p[id].reach-n)/.8+.15);
 const attach=(id)=>actions.push({type:'attach',id,duration:.7,stage});
 const drop=(id)=>actions.push({type:'drop',id,duration:.7,stage});
 const transfer=(i,from,to,id,seconds=.65,handling=false)=>actions.push({type:'transfer',i,from,to,id,duration:seconds,handling,stage});
 const coupledPose=()=>{const c=p.cart,w=p.worker;w.x=c.x-Math.cos(c.a)*1.2;w.y=c.y-Math.sin(c.a)*1.2;w.a=c.a};
 const couple=()=>{actions.push({type:'couple',duration:0,stage});coupledPose()};
 const uncouple=()=>{coupledPose();actions.push({type:'uncouple',duration:0,stage})};
 // Inbound pallet starts at floor height, exactly on the forks' contact point.
 phase(0);hold(4,'Conferência de entrada · 12 caixas');attach('trans');lift('trans',.18);
 route('trans',[aisle,7.5],2.5);turn('trans',PI/2);lift('trans',0);drop('trans');
 line('trans',[aisle,5],1,true);route('trans',[inbound.x,-77.5],2.5);turn('trans',PI/2);
 // Reach truck collects the same pallet and puts it away in a reserved empty slot.
 phase(1);route('reach',[aisle,10.5],2.5);turn('reach',-PI/2);attach('reach');lift('reach',.18);
 route('reach',[aisle,targetSlot.y],2.2);turn('reach',0);lift('reach',targetSlot.z);extend('reach',targetSlot.x-aisle-1.5);drop('reach');
 extend('reach',0);lift('reach',0);hold(6,'Estoque disponível · '+targetSlot.id);
 // Retrieve from the exact same aerial coordinates. Travel with forks lowered.
 phase(2);lift('reach',targetSlot.z);extend('reach',targetSlot.x-aisle-1.5);attach('reach');extend('reach',0);lift('reach',.18);
 route('reach',[fa,20],2.5);turn('reach',PI/2);lift('reach',0);drop('reach');
 line('reach',[fa,17.5],1,true);route('reach',[fa,9],2.5);route('reach',[68.75,75],2.5);
 // Four batches, each containing 3 cartons, physically handled from pallet to Flow Rack.
 phase(3);
 for(let i=0;i<4;i++){
  // Work entirely within the service aisle, clear of the other equipment.
  line('worker',[fa,22.65],1.5);turn('worker',-PI/2);
  transfer(i,'pallet','hand','worker',.8,true);
  line('worker',[fa,targetFlow.y],1.5);line('worker',[59.12,targetFlow.y],1.0);turn('worker',PI);
  transfer(i,'hand','flow','worker',.7,true);line('worker',[fa,targetFlow.y],1.0,true);
 }
 // Four independent picks to one order cart.
 phase(4);
 for(let i=0;i<4;i++){
  line('worker',[fa,targetFlow.y],1.5);line('worker',[59.12,targetFlow.y],1);turn('worker',PI);
  transfer(i,'flow','hand','worker',.65,true);line('worker',[fa,targetFlow.y],1,true);
  line('worker',[fa,29.9],1.5);turn('worker',PI/2);transfer(i,'hand','cart','worker',.65,true);
 }
 // Cart and operator are coupled for travel. The human is rendered as its driver.
 line('worker',[fa+1.25,29.9],1);line('worker',[fa+1.25,32.2],1);line('worker',[fa,32.2],1);turn('worker',-PI/2);couple();route('cart',cartBench,1.8);uncouple();
 // Independent blind count: cartons cross onto the bench and return as checked freight.
 phase(5);
 for(let i=0;i<4;i++){
  line('checker',[61.65,bench.y],1);line('checker',[63.05,bench.y],1);turn('checker',0);transfer(i,'cart','hand','checker',.6,true);
  line('checker',[61.65,bench.y],1);turn('checker',PI);transfer(i,'hand','bench','checker',.6,true);actions.push({type:'count',i,duration:1.2,stage});
 }
 for(let i=0;i<4;i++){turn('checker',PI);transfer(i,'bench','hand','checker',.6,true);line('checker',[63.05,bench.y],1);turn('checker',0);transfer(i,'hand','cart','checker',.6,true);line('checker',[61.65,bench.y],1)}
 line('checker',[61.5,bench.y+2.2],1);
 actions.push({type:'release',duration:1.4,stage});
 phase(6);couple();route('cart',[outbound.x,-77.5],1.8);uncouple();
 // Loader traverses the actual dock opening at its matching x; four load transfers
 // use a bridge support into the vehicle cargo compartment, not a teleport.
 for(let i=0;i<4;i++){
  line('worker',[outbound.x+1.1,-76.45],1);line('worker',[outbound.x+1.1,-77.5],1);turn('worker',PI);
  transfer(i,'cart','hand','worker',.7,true);line('worker',[outbound.x+1.1,-79.05],1);line('worker',[outbound.x,-79.05],1);turn('worker',-PI/2);
  transfer(i,'hand','truck','worker',1.5,false);line('worker',[outbound.x+1.1,-79.05],1);line('worker',[outbound.x+1.1,-76.45],1);
 }
 line('worker',[outbound.x+1.1,-74.5],1);
 actions.push({type:'dispatch',duration:1.5,stage});
 phase(7);
 for(const q of [[outbound.x,-118],[-66.6,-118],[-66.6,-130],...marketDelivery.route.slice(1).map(q=>local(...q))])line('truck',q,10);
 hold(4,'Recebimento na loja · pedido HZ-001');
 const t=p.truck,side=[-Math.sin(t.a),Math.cos(t.a)],dx=marketFront[0]-t.x,dy=marketFront[1]-t.y,sign=dx*side[0]+dy*side[1]>=0?1:-1;
 const point=(f,l)=>[t.x+Math.cos(t.a)*f+side[0]*l*sign,t.y+Math.sin(t.a)*f+side[1]*l*sign];
 const exit=point(2.9,1.65),rear=point(-4.5,1.65),pickup=point(-4.5,0);
 Object.assign(p.driver,{x:exit[0],y:exit[1],a:t.a,hidden:false});actions.push({type:'driver-exit',pose:{...p.driver},duration:.5,stage});
 const marketApproach=[marketFront[0]-Math.cos(Math.atan2(marketFront[1]-rear[1],marketFront[0]-rear[0]))*.7,marketFront[1]-Math.sin(Math.atan2(marketFront[1]-rear[1],marketFront[0]-rear[0]))*.7];
 for(let i=0;i<4;i++){
  line('driver',rear,1.6);line('driver',pickup,1.3);turn('driver',t.a);
  transfer(i,'truck','hand','driver',.7,true);line('driver',rear,1.3);line('driver',marketApproach,1.6);turn('driver',Math.atan2(marketFront[1]-marketApproach[1],marketFront[0]-marketApproach[0]));
  transfer(i,'hand','market','driver',.7,true);
 }
 actions.push({type:'deliver',duration:1.5,stage});phase(8);
 return actions;
}
const program=buildProgram();
export const operationDuration=program.reduce((n,a)=>n+a.duration,0);
export function createOperation(){
 return {actors:initialActors(),pallet:{carrier:null,position:{x:inbound.x,y:-76,z:0,a:PI/2}},bundles:Array.from({length:4},(_,index)=>({id:'HZ-001-'+(index+1),index,qty:3,support:'pallet',checked:false,position:null,holder:null})),stage:0,time:0,index:0,elapsed:0,started:false,transfer:null,coupled:false,checked:0,released:false,dispatched:false,delivered:false,done:false,log:[],label:'Recebimento'};
}
const record=(s,msg)=>{s.log.push({time:s.time,msg});s.label=msg};
const hand=(s,id)=>front(s.actors[id],.46,1.03);
export function bundlePose(s,b){if(b.support==='hand')return hand(s,b.holder);return supportPose(s,b)}
function start(s,a){
 if(a.type==='driver-exit')Object.assign(s.actors.driver,a.pose);
 if(a.type==='phase'){s.stage=a.stage;record(s,(['Doca '+pilot.inbound.id+' · 12 caixas','Endereço '+pilot.slot.id,'Retirada de '+pilot.slot.id,'Reposição '+pilot.flow.id,'Pedido HZ-001 · separar 12 caixas','Bancada '+pilot.bench.id,'Doca '+pilot.outbound.id,'Mercado · Rialma','Entrega concluída'])[a.stage]);}
 if(a.label)s.label=a.label;
 if(a.type==='attach'){if(s.pallet.carrier)throw Error('Pallet already held');const pp=palletPose(s),t=front(s.actors[a.id],1.5+s.actors[a.id].reach,s.actors[a.id].lift);if(Math.hypot(pp.x-t.x,pp.y-t.y,pp.z-t.z)>.025)throw Error('Pickup outside forks '+JSON.stringify({pp,t}));s.pallet.carrier=a.id;}
 if(a.type==='transfer'){const b=s.bundles[a.i];if(b.support!==a.from)throw Error('Unexpected carton support');const from=bundlePose(s,b),old=b.support;b.support=a.to;b.holder=a.id;const to=bundlePose(s,b);if(Math.hypot(from.x-to.x,from.y-to.y,from.z-to.z)>(a.handling?1.85:2.5))throw Error('Transfer exceeds reach '+JSON.stringify({a,from,to}));b.support='moving';b.position=from;s.transfer={from,to,old,toSupport:a.to,id:a.id,index:a.i};}
 if(a.type==='couple'){const c=s.actors.cart,w=s.actors.worker,p=front(c,-1.2);if(dist(xy(w),xy(p))>.05)throw Error('Worker not at cart handle');s.coupled=true;}
 if(a.type==='uncouple')s.coupled=false;
}
function update(s,a,t){s.moving=a.type==='move'?a.id:null;
 if(['turn','move','lift','extend'].includes(a.type)){const x=s.actors[a.id];for(const k of ['x','y','a','lift','reach'])x[k]=mix(a.from[k],a.to[k],t);}
 if(s.coupled){const c=s.actors.cart,w=s.actors.worker;w.x=c.x-Math.cos(c.a)*1.2;w.y=c.y-Math.sin(c.a)*1.2;w.a=c.a;}
 if(a.type==='transfer'){const {from,to}=s.transfer,b=s.bundles[a.i],arc=a.handling?.10*Math.sin(t*PI):0;b.position={x:mix(from.x,to.x,t),y:mix(from.y,to.y,t),z:mix(from.z,to.z,t)+arc}}
}
function finish(s,a){
 if(a.type==='drop'){s.pallet.position=palletPose(s);s.pallet.carrier=null;if(s.stage===1)record(s,'Palete armazenado · '+pilot.slot.id)}
 if(a.type==='transfer'){const b=s.bundles[a.i];b.support=a.to;b.position=null;b.holder=a.to==='hand'?a.id:null;s.transfer=null}
 if(a.type==='count'){const b=s.bundles[a.i];if(b.support!=='bench'||b.checked)throw Error('Invalid blind count');b.checked=true;s.checked+=b.qty;record(s,'Conferência: '+s.checked+' caixas')}
 if(a.type==='release'){if(s.checked!==pilot.quantity||!s.bundles.every(b=>b.checked&&b.support==='cart'))throw Error('Conference not released');s.released=true;record(s,'12 caixas conferidas · pedido liberado')}
 if(a.type==='dispatch'){if(!s.released||!s.bundles.every(b=>b.support==='truck'))throw Error('Dispatch without physical stock');s.dispatched=true;record(s,'Pedido HZ-001 despachado')}
 if(a.type==='deliver'){if(!s.dispatched||!s.bundles.every(b=>b.support==='market')||dist(xy(s.actors.truck),local(...marketDelivery.destination))>.05)throw Error('Delivery outside destination');s.delivered=true;record(s,'12 caixas recebidas no mercado')}
}
// Mobile-friendly broad-phase index. The interlock rejects body/body and body/structure
// overlap at every 50 ms simulation substep; only the allocated rack can accept the pallet.
const collisionGrid=new Map(),collisionSize=8;
for(const o of [...obstacles,...staging])for(let x=Math.floor((o.x0-1.2)/collisionSize);x<=Math.floor((o.x1+1.2)/collisionSize);x++)for(let y=Math.floor((o.y0-1.2)/collisionSize);y<=Math.floor((o.y1+1.2)/collisionSize);y++){const k=x+','+y;if(!collisionGrid.has(k))collisionGrid.set(k,[]);collisionGrid.get(k).push(o)}
const bodies={trans:.99,reach:1.11,human:.31,cart:.78};
const neighbors=p=>collisionGrid.get(Math.floor(p.x/collisionSize)+','+Math.floor(p.y/collisionSize))||[];
export function validatePose(s){
 const actors=Object.values(s.actors).filter(a=>!a.hidden&&a.kind!=='truck'&&a.id!=='driver');
 for(const a of actors){for(const o of neighbors(a))if(inside(o,a.x,a.y,bodies[a.kind]))return a.id+' / '+o.id}
 for(let i=0;i<actors.length;i++)for(let j=i+1;j<actors.length;j++){const a=actors[i],b=actors[j];if(dist(xy(a),xy(b))<bodies[a.kind]+bodies[b.kind]-1e-7)return a.id+' / '+b.id}
 const p=palletPose(s);for(const o of neighbors(p))if(o.id!==pilot.slot.rackId&&inside(o,p.x,p.y,.60))return 'palete / '+o.id;
 return null;
}
export function advance(s,dt){
 if(!Number.isFinite(dt)||dt<0)throw Error('Invalid timestep');if(s.blocked)return s;
 while(!s.done){const a=program[s.index];if(!a){s.done=true;s.moving=null;break}
 if(!s.started){start(s,a);s.started=true}
 const left=a.duration-s.elapsed,step=Math.min(left,dt,.05);s.elapsed+=step;s.time+=step;dt-=step;update(s,a,a.duration?Math.min(1,s.elapsed/a.duration):1);const collision=validatePose(s);if(collision){s.elapsed-=step;s.time-=step;update(s,a,a.duration?Math.max(0,s.elapsed/a.duration):0);s.blocked=collision;s.label='Intertravamento: '+collision;return s}
 if(s.elapsed+1e-8>=a.duration){finish(s,a);s.index++;s.elapsed=0;s.started=false;continue}if(dt>1e-8)continue;break}
 return s
}
export function operationSnapshot(s){const stock={pallet:0,flow:0,cart:0,bench:0,hand:0,moving:0,truck:0,market:0};for(const b of s.bundles)stock[b.support]+=b.qty;return {stage:s.stage,stageName:stages[s.stage][1],operator:stages[s.stage][2],time:s.time,duration:operationDuration,stock,checked:s.checked,released:s.released,dispatched:s.dispatched,delivered:s.delivered,done:s.done,blocked:s.blocked||null,pallet:palletPose(s),palletCarrier:s.pallet.carrier,label:s.label,actors:s.actors,log:s.log.slice(-8),quantity:pilot.quantity}}
export function focusActor(s){return s.stage===7&&!s.actors.driver.hidden?s.actors.driver:s.actors[(['trans','reach','reach','worker','worker','checker','cart','truck','truck'])[s.stage]]}
