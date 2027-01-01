import {plot,access,roads,river,roadDistance,riverDistance,clamp,hash,nearbyRoadSegments,distanceToSegment} from './geography.js';
import {city} from './city-art.js';
import {projection,shortest} from './cd-route.js';
import {ipeDrive,ipeHouse} from './ipe-house.js';
import {routePose,stores} from './distribution.js';
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),length=p=>p.slice(1).reduce((s,b,i)=>s+dist(b,p[i]),0);
const edges=roads.filter(r=>r.kind>=1).flatMap(r=>r.points.slice(1).map((b,i)=>[r.points[i],b]));
const snap=p=>edges.map(e=>projection(p,...e).p).reduce((a,b)=>dist(a,p)<dist(b,p)?a:b);
const start=snap(access[0]),driverLot=city.lots.find(l=>l.id===6842);
const homeRoad=snap(ipeDrive[1]),driverRoad=snap([driverLot.roadX,driverLot.roadY]);
const carPark=[plot.x-66.6,plot.y-119];
export const commutes=[
 {id:'paulo',name:'Paulo',color:'#be6988',path:[[ipeHouse.x+6,ipeHouse.y-9],[ipeHouse.x+6,ipeHouse.y-12],[ipeHouse.x-8,ipeHouse.y-12],ipeDrive[0],homeRoad,...shortest(edges,homeRoad,start).slice(1),access[1],carPark]},
 {id:'leandro',name:'Leandro',color:'#5f9ca8',path:[[driverLot.roadX,driverLot.roadY],driverRoad,...shortest(edges,driverRoad,start).slice(1),access[1],[carPark[0]+5,carPark[1]+3]]}
].map(c=>({...c,len:length(c.path)}));
export function createRoutine(){return {people:commutes.map(c=>({id:c.id,distance:0,target:0,status:'Em casa'})),flightTime:0,boatTime:0}}
export function advanceRoutine(s,dt,hour,dispatch,weather){
 const work=hour>=6.3&&hour<18;
 for(const st of s.people){const c=commutes.find(c=>c.id===st.id),busy=st.id==='leandro'&&dispatch.phase!=='aguardando'&&!dispatch.finished;
  // A driver already on duty completes the loading/trip/return before leaving.
  const target=work||busy?c.len:0;st.target=target;const delta=target-st.distance;st.distance+=Math.sign(delta)*Math.min(Math.abs(delta),dt*7.5);
  st.status=st.distance<=.001?'Em casa':st.distance>=c.len-.001?'No CD':delta>0?'Indo ao CD':'Voltando para casa';
 }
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
export function paintAirport(g,scale){g.save();g.translate(airport.x,airport.y);g.fillStyle='#779151';g.fillRect(-200,-90,400,180);g.fillStyle='#9c9b81';g.fillRect(-188,-23,376,46);g.fillStyle='#515a59';g.fillRect(-180,-18,360,36);g.fillStyle='#dfdfce';for(let x=-165;x<165;x+=24)g.fillRect(x,-.6,12,1.2);for(const x of [-171,165])for(let y=-13;y<=13;y+=4)g.fillRect(x,y,6,1.4);
 g.fillStyle='#747b73';g.fillRect(-76,-76,152,34);g.fillRect(-37,-43,74,25);g.fillStyle='#b5b6a0';for(let x=-60;x<=60;x+=24)g.fillRect(x,-70,1,24);
 g.fillStyle='#8d927d';g.fillRect(-8,-90,16,18);g.restore();
 if(nearest){g.strokeStyle='#a7a38a';g.lineWidth=7;g.beginPath();g.moveTo(...apGate);g.lineTo(...nearest);g.stroke()}
}
export function drawAirportBuildings(g,screen,scale){
 if(scale<.12)return;
 const face=(ps,color)=>{g.beginPath();ps.forEach(([x,y,z],i)=>{const [a,b]=screen(airport.x+x,airport.y+y);if(i)g.lineTo(a,b-z*scale*.866);else g.moveTo(a,b-z*scale*.866)});g.closePath();g.fillStyle=color;g.fill()};
 const box=(x,y,w,d,z,h,c)=>{face([[x,y,z],[x+w,y,z],[x+w,y,z+h],[x,y,z+h]],c[0]);face([[x+w,y,z],[x+w,y+d,z],[x+w,y+d,z+h],[x+w,y,z+h]],c[1]);face([[x,y,z+h],[x+w,y,z+h],[x+w,y+d,z+h],[x,y+d,z+h]],c[2])};
 box(-72,-83,38,13,0,7,['#d6c9a8','#acb3ac','#e0e0d0']);box(34,-84,35,14,0,9,['#aebfc1','#74888c','#d4dcda']);box(73,-72,6,6,0,13,['#d0c4ac','#979d94','#dcddd1']);box(72,-73,8,8,13,3,['#6f969f','#44636e','#d7dfd5']);
 if(scale>.3){for(let x=-67;x<-37;x+=5)box(x,-83.1,3,.3,2,2,['#527e86','#45656d','#92b7b7']);}
}
export const fishingSegment=[river[33],river[34]];
export function boatPose(s){const t=.13+.74*(.5+.5*Math.sin(s.boatTime*.015)),a=fishingSegment[0],b=fishingSegment[1];return {x:a[0]+(b[0]-a[0])*t,y:a[1]+(b[1]-a[1])*t,a:Math.atan2(b[1]-a[1],b[0]-a[0])+(Math.cos(s.boatTime*.015)<0?Math.PI:0)}}
export function flightPose(s){const t=s.flightTime%360;if(t>190)return null;
 if(t<30)return{x:airport.x-155+t*10,y:airport.y,z:Math.max(0,t-15)*3,a:0};
 if(t<55)return{x:airport.x+145+(t-30)*19,y:airport.y,z:45+(t-30)*3,a:0};
 if(t<95){const angle=(t-55)/40*Math.PI;return{x:airport.x+620+260*Math.sin(angle),y:airport.y-260*(1-Math.cos(angle)),z:120+(t-55)*1.75,a:-angle}}
 // Return leg is an illustrative overflight, continuous from the climbing turn.
 return{x:airport.x+620-(t-95)*45,y:airport.y-520,z:190,a:Math.PI}
}
function obj(g,screen,scale,p,points,color){const c=Math.cos(p.a),s=Math.sin(p.a);g.beginPath();points.forEach(([u,v,z=0],i)=>{const [x,y]=screen(p.x+u*c-v*s,p.y+u*s+v*c);const yy=y-(z+(p.z||0))*scale*.866;i?g.lineTo(x,yy):g.moveTo(x,yy)});g.closePath();g.fillStyle=color;g.fill()}
export function drawBoat(g,screen,scale,s,day,weather){if(scale<.3||day<.18||weather.storm>.5)return;const p=boatPose(s);obj(g,screen,scale,p,[[-2.8,-.9],[2,-.9],[3,0],[2,.9],[-2.8,.9]],'#e0e8cc');obj(g,screen,scale,p,[[-2.1,-.65],[1.5,-.65],[2.1,0],[1.5,.65],[-2.1,.65]],'#846343');obj(g,screen,scale,p,[[-.8,-.35,.12],[0,-.35,.12],[0,.35,1.1],[-.8,.35,1.1]],'#d5a16a');obj(g,screen,scale,p,[[-.6,-.3,1.1],[-.15,-.3,1.1],[-.15,.2,1.5],[-.6,.2,1.5]],'#c99a71');obj(g,screen,scale,p,[[1,-.35,.15],[1.8,-.35,.15],[1.6,.35,.65],[1,.25,.65]],'#b68652');const [x,y]=screen(p.x,p.y);g.strokeStyle='#b5e4d7';g.lineWidth=1;g.beginPath();g.moveTo(x-7*scale,y+2*scale);g.lineTo(x-3*scale,y);g.stroke();g.strokeStyle='#544d3c';g.beginPath();g.moveTo(x,y-scale*.7);g.lineTo(x+4*scale,y-scale*2.2);g.lineTo(x+4*scale,y+scale*.4);g.stroke()}
export function drawFlight(g,w,h,screen,scale,s,weather){const p=flightPose(s);if(!p||weather.storm>.5||scale<.08)return;const [x,y]=screen(p.x,p.y);if(x<-100||x>w+100||y-p.z*scale*.866<-100||y-p.z*scale*.866>h+100)return;
 const k=Math.max(1,Math.min(1.8,.55/scale));const shape=pts=>pts.map(([x,y])=>[x*k,y*k,0]);obj(g,screen,scale,p,shape([[-7,-.7],[5,-.7],[7,0],[5,.7],[-7,.7]]),'#eee8d5');obj(g,screen,scale,p,shape([[-2,-.5],[-4,-6],[0,-6],[2,-.5],[1,6],[-3,6]]),'#b5d0d5');obj(g,screen,scale,p,shape([[-5,-.8],[-7,-2.5],[-4,-2.5],[-3,-.5],[-4,2.5],[-7,2.5]]),'#c08361');obj(g,screen,scale,p,shape([[3,-.6],[4.8,-.6],[5,.6],[3,.6]]),'#3a6978');
}
export function economyLedger(d,w){
 const delivered=d.stores.reduce((n,m)=>n+m.received,0),sold=d.stores.reduce((n,m)=>n+m.sold,0),unmet=d.stores.reduce((n,m)=>n+Object.values(m.demand).reduce((a,b)=>a+b,0),0);
 const km=d.ships.reduce((n,s)=>n+(s.received===null?0:(stores.find(m=>m.id===s.store)?.distance||0)*2/1000),0),revenue=sold*35,transport=km*4.5,handling=delivered*1.2;
 return {delivered,sold,unmet,km,revenue,transport,handling,net:revenue-transport-handling,fillRate:sold+unmet?sold/(sold+unmet):0,waiting:w.orders.filter(o=>o.status==='fila').length};
}
