// Continuous, deterministic logistics + traffic. One shared clock; no real road navigation.
import {createPixelState,advancePixel,pixelAt} from './pixel-model.js';
import {createLife,advanceLife,lifeSnapshot,pedestrianVehicleOverlap} from './city-life.js';
import {MARKETS,TRAFFIC_ROUTES,PEDESTRIAN_PATHS,routePath,routePose,ACCESS} from './regional-layout.js';
const TICK=.20, DISPATCH_DELAY=10, colors=['#d99b47','#5aa8a4','#b8675f','#e3e0ca','#6287b4','#92ad65'];
const reverse=p=>routePath([...p.points].reverse());
const paths=new Map(MARKETS.map(m=>{const bulk=routePath([[35,-32],[35,-48],...m.route.points.slice(2)]);return [m.id,{out:m.route,back:reverse(m.route),bulk,bulkBack:reverse(bulk)}]}));
const supplyIn=routePath([...ACCESS.slice(2)].reverse().concat([[-60,-48],[-60,-32]])),supplyOut=reverse(supplyIn);
const speedOf=a=>a.type==='truck'?20:a.type==='bus'?12:15;
const shape=a=>a.type==='truck'?[1.42,6.25]:a.type==='bus'?[1.24,4.3]:[.92,2.3];
function overlaps(a,b){if(Math.abs(a.x-b.x)>14||Math.abs(a.z-b.z)>14)return false;
 const [aw,al]=shape(a),[bw,bl]=shape(b),axes=v=>[[Math.cos(v.yaw),-Math.sin(v.yaw)],[Math.sin(v.yaw),Math.cos(v.yaw)]],A=axes(a),B=axes(b),dot=(x,y)=>x[0]*y[0]+x[1]*y[1],D=[a.x-b.x,a.z-b.z];
 for(const u of [...A,...B])if(Math.abs(dot(D,u))>=aw*Math.abs(dot(A[0],u))+al*Math.abs(dot(A[1],u))+bw*Math.abs(dot(B[0],u))+bl*Math.abs(dot(B[1],u)))return false;
 return true;
}
export const trafficOverlap=overlaps;
function position(v,d=v.distance){return {...routePose(v.path,d,v.type==='truck'?3.2:2.15),id:v.id,type:v.type,color:v.color}}
const active=v=>v.active&&v.path;
function room(v,pose,all,life=[]){return !all.some(o=>o!==v&&active(o)&&overlaps(pose,o.pose))&&!life.some(c=>c.pose&&Math.abs(c.pose.x-pose.x)<8&&Math.abs(c.pose.z-pose.z)<8&&pedestrianVehicleOverlap(c.pose,pose))}
function spawn(v,path,all,life=[]){v.path=path;v.distance=0;const p=position(v,0);if(!room(v,p,all,life)){v.path=null;return false}v.pose=p;v.active=true;v.wait=0;return true}
export function createRegionalState(){
 const markets=MARKETS.map((m,i)=>({id:m.id,name:m.name,town:m.town,stock:45+i*3,sold:0,received:0,shortage:0,nextDemand:16+i*7,interval:46+i*6}));
 const traffic=TRAFFIC_ROUTES.map((p,i)=>({id:'C'+i,type:i%13===0?'bus':'car',color:colors[i%colors.length],active:false,path:null,distance:0,pathIndex:i,next:2+i*.5,wait:0}));
 return {pilot:createPixelState(),life:createLife(),t:0,remainder:0,markets,traffic,trucks:[],queue:[],seen:new Set(),reserve:180,initial:180+markets.reduce((n,m)=>n+m.stock,0),legacyInput:0,supplyInput:0,delivered:0,shipments:0,received:0,stops:0,seq:0,nextSupply:120,events:[],supplyPending:false,wave:'idle',waveStart:0,waveCount:0};
}
const log=(s,message)=>{s.events.unshift({t:s.t,message});if(s.events.length>15)s.events.pop()};
function market(s,id){return s.markets.find(m=>m.id===id)}
function cargoBalance(s){return s.reserve+s.markets.reduce((n,m)=>n+m.stock+m.sold,0)+s.queue.reduce((n,j)=>n+(j.legacy?j.qty:0),0)+s.trucks.reduce((n,v)=>n+(v.phase==='loading'||v.phase==='outbound'||v.phase==='unloading'||v.phase==='supply-in'||v.phase==='supply-unload'?v.cargo:0),0)}
function updateOrders(s){
 const snapshot=pixelAt(s.pilot);
 for(const trip of snapshot.n.trips)if(!s.seen.has(trip.id)){s.seen.add(trip.id);const idx=trip.id==='DT 071'?0:3;
  s.legacyInput+=trip.volumes;s.queue.push({id:trip.id,market:MARKETS[idx].id,qty:trip.volumes,legacy:true});log(s,trip.id+' expedida para '+MARKETS[idx].name);}
 for(const m of s.markets){
  if(s.t>=m.nextDemand){const q=2+(m.id.charCodeAt(2)%2);const sold=Math.min(q,m.stock);m.stock-=sold;m.sold+=sold;m.shortage+=q-sold;m.nextDemand+=m.interval;}
  const pending=s.queue.some(j=>j.market===m.id)||s.trucks.some(v=>v.market===m.id&&['loading','outbound','unloading'].includes(v.phase));
  if(m.stock<=26&&!pending&&s.seen.size===2){s.queue.push({id:'DT '+String(100+(++s.seq)),market:m.id,qty:45,legacy:false});log(s,'Pedido de reposição: '+m.name);}
 }
 if(s.t>=s.nextSupply&&s.reserve<=70&&!s.supplyPending){s.supplyPending=true;s.nextSupply=s.t+180;log(s,'Fornecedor programado para recebimento');}
}
function schedule(s){
 const all=[...s.trucks,...s.traffic],fleet=s.trucks.filter(v=>!v.supply&&v.phase!=='done'),supplier=s.trucks.some(v=>v.supply&&v.phase!=='done');
 if(s.wave==='return'&&!fleet.length)s.wave='idle';
 if(s.wave==='dispatch'&&(s.waveCount>=4||s.t-s.waveStart>=52)&&fleet.every(v=>v.phase==='waiting-return'))s.wave='return';
 if(s.wave==='return'||supplier)return;
 if(s.wave==='idle'&&s.supplyPending){
  const v={id:'FOR-'+(++s.seq),type:'truck',color:'#d4ac69',supply:true,cargo:180,phase:'supply-in',active:false};if(spawn(v,supplyIn,all,s.life)){s.supplyInput+=v.cargo;s.trucks.push(v);log(s,'Fornecedor em trânsito')}
  return;
 }
 if(s.wave==='dispatch'&&(s.waveCount>=4||s.t-s.waveStart>=52))return;
 const dockBusy=s.trucks.some(v=>v.phase==='loading');
 if(dockBusy)return;
 const ix=s.queue.findIndex(j=>(j.legacy||s.reserve>=j.qty)&&!fleet.some(v=>v.market===j.market));if(ix<0)return;
 const j=s.queue[ix],v={...j,type:'truck',color:j.legacy?'#4b9eac':'#dca353',cargo:j.qty,phase:j.legacy?'outbound':'loading',until:s.t+DISPATCH_DELAY,active:false};
 if(spawn(v,paths.get(j.market)[j.legacy?'out':'bulk'],all,s.life)){if(s.wave==='idle'){s.wave='dispatch';s.waveStart=s.t;s.waveCount=0}s.waveCount++;s.queue.splice(ix,1);if(!j.legacy)s.reserve-=j.qty;s.trucks.push(v);if(j.legacy)s.shipments++;log(s,j.id+(j.legacy?' saiu do CD':' em carregamento'))}
}
function arrive(s,v){
 const m=market(s,v.market);
 if(v.phase==='outbound'){v.phase='unloading';v.until=s.t+14;log(s,v.id+' chegou à doca de '+m.name);}
 else if(v.phase==='return'||v.phase==='supply-return'){v.phase='done';v.active=false;v.path=null;if(v.supply)s.supplyPending=false;}
 else if(v.phase==='supply-in'){v.phase='supply-unload';v.until=s.t+18;}
}
function turnTruck(s,v,path,phase,all){const old=v.pose,oldPath=v.path,oldDistance=v.distance;v.path=path;v.distance=0;v.pose=position(v);if(!room(v,v.pose,all,s.life)){v.pose=old;v.path=oldPath;v.distance=oldDistance;return false}v.phase=phase;return true}
function tick(s){
 s.t+=TICK;advancePixel(s.pilot,TICK);updateOrders(s);schedule(s);
 const all=[...s.trucks,...s.traffic];
 for(const v of s.traffic)if(!v.active&&s.t>=v.next){const p=v.reverse?reverse(TRAFFIC_ROUTES[v.pathIndex]):TRAFFIC_ROUTES[v.pathIndex];if(!spawn(v,p,all,s.life))v.next=s.t+1.5}
 // Each vehicle advances in <=1.1m increments, with oriented-envelope clearance.
 // Trucks get priority in the scheduler, but never move THROUGH an occupied envelope.
 for(const v of all){
  if(!active(v))continue;
  if(v.phase==='loading'){if(s.t<v.until)continue;v.phase='outbound';s.shipments++;log(s,v.id+' saiu do CD')}
  if(v.phase==='unloading'){if(s.t<v.until)continue;const m=market(s,v.market),qty=v.cargo;m.stock+=qty;m.received+=qty;s.delivered++;v.cargo=0;v.phase='waiting-return';log(s,v.id+' entregue · '+qty+' volumes · '+m.name);continue}
  if(v.phase==='waiting-return'){if(s.wave==='return')turnTruck(s,v,paths.get(v.market)[v.legacy?'back':'bulkBack'],'return',all);continue}
  if(v.phase==='supply-unload'){if(s.t<v.until)continue;const qty=v.cargo;if(turnTruck(s,v,supplyOut,'supply-return',all)){s.reserve+=qty;s.received+=qty;v.cargo=0;log(s,'Recebimento: +'+qty+' volumes na reserva')}continue}
  let remain=speedOf(v)*TICK;let blocked=false;
  while(remain>.001){const move=Math.min(1.1,remain),d=Math.min(v.path.length,v.distance+move),p=position(v,d);if(!room(v,p,all,s.life)){blocked=true;break}v.pose=p;v.distance=d;remain-=move;if(d>=v.path.length-.001)break}
  if(blocked){v.wait+=TICK;s.stops++;
   const priority=q=>q.type==='truck'?0:1;
   const ahead=position(v,Math.min(v.path.length,v.distance+1.2)),blocker=all.find(o=>o!==v&&active(o)&&overlaps(ahead,o.pose));
   if(v.wait>3&&blocker&&(priority(v)>priority(blocker)||(priority(v)===priority(blocker)&&v.id>blocker.id))&&v.distance>1){
    const d=Math.max(0,v.distance-.75),p=position(v,d);if(room(v,p,all,s.life)){v.distance=d;v.pose=p;}
   }
  }else v.wait=0;
  if(v.distance>=v.path.length-.001){if(v.type==='truck')arrive(s,v);else{v.active=false;v.path=null;v.next=s.t+8;v.reverse=!v.reverse}}
 }
 s.trucks=s.trucks.filter(v=>v.phase!=='done');
 for(const id of advanceLife(s.life,s.t,TICK,all.filter(active).map(v=>v.pose))){const m=market(s,id);if(m){if(m.stock>0){m.stock--;m.sold++;}else m.shortage++;}}
}
export function advanceRegional(s,dt){if(!Number.isFinite(dt)||dt<0)throw Error('Tempo inválido');s.remainder+=dt;while(s.remainder+1e-8>=TICK){s.remainder-=TICK;tick(s)}return s}
export function regionalAt(s){
 const pilot=pixelAt(s.pilot),vehicles=[...s.traffic,...s.trucks].filter(active).map(v=>({...v.pose,phase:v.phase,cargo:v.cargo,market:v.market,wait:v.wait,progress:v.path?.length?v.distance/v.path.length:0}));
 const citizens=lifeSnapshot(s.life,s.markets),pedestrians=citizens.filter(p=>p.visible);
 const total=s.initial+s.legacyInput+s.supplyInput;
 return {...pilot,t:s.t,pilotTime:pilot.t,done:false,pilotDone:pilot.done,region:{markets:s.markets.map(m=>({...m})),vehicles,pedestrians,citizens,deliveries:s.delivered,shipments:s.shipments,reserve:s.reserve,received:s.received,queued:s.queue.length,sold:s.markets.reduce((n,m)=>n+m.sold,0),stockouts:s.markets.reduce((n,m)=>n+m.shortage,0),stops:s.stops,balance:cargoBalance(s),total,balanced:cargoBalance(s)===total,events:s.events.map(e=>({...e})),trucks:s.trucks.map(v=>({id:v.id,market:v.market,phase:v.phase,cargo:v.cargo,distance:v.distance,length:v.path?.length||0,wait:v.wait,pose:v.pose,until:v.until,legacy:v.legacy,supply:v.supply,routePoints:v.path?.points})),legacy:s.seen.size}};
}
