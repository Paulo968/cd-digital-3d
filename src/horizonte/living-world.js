import {airportGround,airportBuildings,planeArt,boatArt} from './scenic-art.js';
import {plot,access,roads,river,roadDistance,riverDistance,clamp,hash,nearbyRoadSegments,distanceToSegment} from './geography.js';
import {city} from './city-art.js';
import {projection,shortest} from './cd-route.js';
import {ipeDrive,ipeHouse} from './ipe-house.js';
import {routePose,stores} from './distribution.js';
import {techAccess,techPlot} from './tech-cd.js';
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),length=p=>p.slice(1).reduce((s,b,i)=>s+dist(b,p[i]),0);
const edges=roads.filter(r=>r.kind>=1).flatMap(r=>r.points.slice(1).map((b,i)=>[r.points[i],b]));
const snap=p=>edges.map(e=>projection(p,...e).p).reduce((a,b)=>dist(a,p)<dist(b,p)?a:b);
const start=snap(access[0]),driverLot=city.lots.find(l=>l.id===6842);
const homeRoad=snap(ipeDrive[1]),driverRoad=snap([driverLot.roadX,driverLot.roadY]);
const carPark=[plot.x-66.6,plot.y-119];
export const commutes=[
 {id:'paulo',name:'Saulo',color:'#be6988',path:[[ipeHouse.x+6,ipeHouse.y-9],[ipeHouse.x+6,ipeHouse.y-12],[ipeHouse.x-8,ipeHouse.y-12],ipeDrive[0],homeRoad,...shortest(edges,homeRoad,start).slice(1),access[1],carPark]},
 {id:'leandro',name:'Leandro',color:'#5f9ca8',path:[[driverLot.roadX,driverLot.roadY],driverRoad,...shortest(edges,driverRoad,start).slice(1),access[1],[carPark[0]+5,carPark[1]+3]]}
].map(c=>({...c,len:length(c.path)}));
// A separate commute for the Tech manager; keeps the original driver/manager contract.
export const camilaLot=city.lots.find(l=>l.id===853);
const camilaRoad=snap([camilaLot.roadX,camilaLot.roadY]),techRoad=snap(techAccess[0]);
const camilaMapped=shortest(edges,camilaRoad,techRoad);
export const camilaPath=camilaMapped?[ [camilaLot.hx,camilaLot.hy], [camilaLot.roadX,camilaLot.roadY], ...camilaMapped, techAccess[1], [techPlot.x-45,techPlot.y-103]]:null;
export const camilaLength=camilaPath?length(camilaPath):0;
export function camilaAt(x,y,pad=0){return Math.abs(x-camilaLot.hx)<camilaLot.houseW/2+pad&&Math.abs(y-camilaLot.hy)<camilaLot.houseD/2+pad}
export function camilaCommuteObjects(s){const c=s.camila;if(!c||!camilaPath||c.status==='No CD'||c.status==='Em casa')return [];const p=routePose(camilaPath,c.distance);return [{...p,x:p.x-plot.x,y:p.y-plot.y,a:p.a+(c.target<c.distance?Math.PI:0),id:'commute-camila',name:'Camila',kind:'car',color:'#7c98b6',layer:'actor',indoor:false}]}
export function createRoutine(){return {people:commutes.map(c=>({id:c.id,distance:0,target:0,status:'Em casa'})),camila:{distance:0,target:0,status:'Em casa'},flightTime:0,boatTime:0,fishingTime:0}}
export function advanceRoutine(s,dt,hour,dispatch,weather){
 const work=hour>=6.3&&hour<18;
 for(const st of s.people){const c=commutes.find(c=>c.id===st.id),busy=st.id==='leandro'&&dispatch.phase!=='aguardando'&&!dispatch.finished;
  // A driver already on duty completes the loading/trip/return before leaving.
  const target=work||busy?c.len:0;st.target=target;const delta=target-st.distance;st.distance+=Math.sign(delta)*Math.min(Math.abs(delta),dt*7.5);
  st.status=st.distance<=.001?'Em casa':st.distance>=c.len-.001?'No CD':delta>0?'Indo ao CD':'Voltando para casa';
 }
 const c=s.camila;if(c&&camilaPath){c.target=work?camilaLength:0;const delta=c.target-c.distance;c.distance+=Math.sign(delta)*Math.min(Math.abs(delta),dt*7.5);c.status=c.distance<=.001?'Em casa':c.distance>=camilaLength-.001?'No CD':delta>0?'Indo ao CD':'Voltando para casa'}
 if(weather.storm<.5)s.flightTime+=dt;
 if(hour>=6&&hour<19&&weather.rain<.45)s.boatTime+=dt;
 return s;
}
export const driverAvailable=s=>s.people.find(p=>p.id==='leandro')?.status==='No CD';
export const managerAvailable=s=>s.people.find(p=>p.id==='paulo')?.status==='No CD';
export function commuteObjects(s){return s.people.flatMap(st=>{if(st.distance<=.001||st.status==='No CD')return [];const c=commutes.find(c=>c.id===st.id),p=routePose(c.path,st.distance);return [{...p,x:p.x-plot.x,y:p.y-plot.y,a:p.a+(st.target<st.distance?Math.PI:0),id:'commute-'+st.id,name:c.name,kind:'car',color:c.color,layer:'actor',indoor:false}]})}
export const airport={x:1700,y:500,w:400,d:180};
export const airportContains=(x,y,pad=0)=>Math.abs(x-airport.x)<=airport.w/2+pad&&Math.abs(y-airport.y)<=airport.d/2+pad;
const apGate=[airport.x,airport.y-90],apEdges=nearbyRoadSegments({x0:airport.x-400,x1:airport.x+400,y0:airport.y-400,y1:airport.y+400}).filter(e=>!e.bridge);
const nearest=apEdges.flatMap(e=>[projection(apGate,...e.points).p]).sort((a,b)=>dist(a,apGate)-dist(b,apGate))[0];
export function paintAirport(g,scale){airportGround(g,scale,airport,nearest)}
export function drawAirportBuildings(g,screen,scale,day,weather){airportBuildings(g,screen,scale,airport,day,weather)}
export const fishingSegment=[river[33],river[34]];
export function boatPose(s){const t=.5+.045*Math.sin(s.boatTime*.012),a=fishingSegment[0],b=fishingSegment[1];return {x:a[0]+(b[0]-a[0])*t,y:a[1]+(b[1]-a[1])*t,a:Math.atan2(b[1]-a[1],b[0]-a[0])+.15*Math.sin(s.boatTime*.012)}}
// One continuous loop: parked, taxi, ground roll, climb, circuit, approach,
// touchdown, exit and return. Coordinates are metres relative to the airfield.
export const flightLegs=[
 [0,-48,-59,0,0,'Estacionado'],[40,-48,-59,0,0,'Estacionado'],
 [56,-8,-59,0,0,'Taxiando'],[62,0,-51,0,Math.PI/2,'Taxiando'],
 [75,0,-5,0,Math.PI/2,'Taxiando'],[80,-8,0,0,Math.PI,'Taxiando'],
 [105,-158,0,0,Math.PI,'Taxiando'],[112,-173,-5,0,0,'Alinhando'],
 [119,-160,0,0,0,'Decolando'],[126,-125,0,0,0,'Decolando'],
 [136,65,0,0,0,'Decolando'],[145,230,0,39,0,'Subindo'],
 [158,520,0,110,0,'Subindo'],[178,760,180,170,Math.PI/2,'Em voo'],
 [200,600,420,190,2.5,'Em voo'],[229,-500,420,150,Math.PI,'Em voo'],
 [248,-730,160,90,-Math.PI/2,'Em aproximação'],[265,-590,0,53,0,'Em aproximação'],
 [285,-180,0,8,0,'Pousando'],[295,-40,0,0,0,'Pousando'],
 [309,5,-7,0,-Math.PI/2,'Taxiando'],[322,0,-51,0,-Math.PI/2,'Taxiando'],
 [333,-8,-59,0,Math.PI,'Taxiando'],[347,-48,-59,0,Math.PI,'Taxiando'],
 [355,-48,-59,0,0,'Estacionado'],[380,-48,-59,0,0,'Estacionado']
];
export function flightPose(s){const t=((s.flightTime%380)+380)%380;let i=1;while(flightLegs[i][0]<t)i++;const a=flightLegs[i-1],b=flightLegs[i],q=(t-a[0])/(b[0]-a[0]),lerp=j=>a[j]+(b[j]-a[j])*q,turn=Math.atan2(Math.sin(b[4]-a[4]),Math.cos(b[4]-a[4]));return{x:airport.x+lerp(1),y:airport.y+lerp(2),z:lerp(3),a:a[4]+turn*q,phase:a[5]}}
export function drawBoat(g,screen,scale,s,day,weather){if(scale<.3||day<.18||weather.storm>.5)return;boatArt(g,screen,scale,boatPose(s),s.boatTime,day,weather,s.fishingTime||0)}
export function drawFlight(g,w,h,screen,scale,s,weather,day=1){const p=flightPose(s);if(scale<.08)return;const [x,y]=screen(p.x,p.y);if(x<-100||x>w+100||y-p.z*scale*.866<-100||y-p.z*scale*.866>h+100)return;planeArt(g,screen,scale,p,s.flightTime,day)}
export function economyLedger(d,w){
 const delivered=d.stores.reduce((n,m)=>n+m.received,0),sold=d.stores.reduce((n,m)=>n+m.sold,0),unmet=d.stores.reduce((n,m)=>n+Object.values(m.demand).reduce((a,b)=>a+b,0),0);
 const km=d.ships.reduce((n,s)=>n+(s.received===null?0:(stores.find(m=>m.id===s.store)?.distance||0)*2/1000),0),revenue=sold*35,transport=km*4.5,handling=delivered*1.2;
 return {delivered,sold,unmet,km,revenue,transport,handling,net:revenue-transport-handling,fillRate:sold+unmet?sold/(sold+unmet):0,waiting:w.orders.filter(o=>o.status==='fila').length};
}
