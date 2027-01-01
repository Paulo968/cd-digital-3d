// Local, original daily scenes. They use the existing plaza/court and validated
// residential lots; no economic transactions or new fictional streets.
import {city,plazaPlans} from './city-art.js';
import {civicSpaces,lotPlan} from './city-detail.js';
import {local} from './urban.js';
import {plot,towns,roadDistance,riverDistance,halfRiver,distanceToSegment} from './geography.js';
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const roles={
 walk:{name:'Caminhada',color:'#b07761',hours:[[6,10],[16,19.2]],speed:1.12},
 dog:{name:'Passeando com o cachorro',color:'#6799a6',hours:[[6,9],[16.5,19.5]],speed:1.12},
 read:{name:'Lendo no banco',color:'#d2a865',hours:[[8,14.5]],speed:.9,seated:true},
 talk:{name:'Conversando na praça',color:'#9d769c',hours:[[10,13.5],[15.2,19]],speed:.9,seated:true},
 sport:{name:'Jogando basquete',color:'#e2a35d',hours:[[7,10],[15,19.1]],speed:1.45},
 garden:{name:'Cuidando do quintal',color:'#6c9c72',hours:[[6,9.5],[16,18.6]],speed:.85},
 sweep:{name:'Varrendo a entrada',color:'#bc8a69',hours:[[6,8.6],[16.2,18.2]],speed:.8}
};
function route(points){let len=0;const legs=[];for(let i=1;i<points.length;i++){const a=points[i-1],b=points[i],d=dist(a,b);if(d>.001){legs.push({a,b,start:len,end:len+d,length:d});len+=d}}return{points,legs,len}}
export function routePose(r,d){d=Math.max(0,Math.min(r.len,d));const v=r.legs.find(l=>d<=l.end)||r.legs.at(-1),t=(d-v.start)/v.length;return{x:v.a[0]+(v.b[0]-v.a[0])*t,y:v.a[1]+(v.b[1]-v.a[1])*t,a:Math.atan2(v.b[1]-v.a[1],v.b[0]-v.a[0])}}
const translate=(p,points)=>points.map(([x,y])=>[p.x+x,p.y+y]);
const make=(scene,id,name,role,points,loop=false,offset=0)=>({...roles[role],id:scene.id+'-'+id,scene:scene.id,name,role,route:route(points),loop,offset});
const scenes=[];
function addScene(id,name,town,x,y,type){const s={id,name,town,x,y,type,actors:[]};scenes.push(s);return s}
const plaza=civicSpaces.find(p=>p.kind==='garden'),court=civicSpaces.find(p=>p.kind==='court');
if(plaza){
 const s=addScene('ceres-praca','Praça de Ceres','Ceres',plaza.x,plaza.y,'plaza');
 const loop=[[-5,-5],[-5,5],[5,5],[5,-5],[-5,-5]];
 s.actors.push(make(s,'walk','Dona Lúcia','walk',translate(plaza,loop),true,.15),make(s,'dog','Rafael','dog',translate(plaza,[...loop.slice(2,-1),...loop.slice(0,3)]),true,.15),
 make(s,'read','Seu Antônio','read',translate(plaza,[[-5,-11],[-5,-7]])),
 make(s,'talk-a','Helena','talk',translate(plaza,[[4,-11],[4,-7]])),
 make(s,'talk-b','Rosa','talk',translate(plaza,[[6,-11],[6,-7]])));
}
if(court){
 const s=addScene('ceres-quadra','Quadra de Ceres','Ceres',court.x,court.y,'court');
 s.actors.push(make(s,'sport-a','Caio','sport',translate(court,[[-6,-3],[-3,-.9],[-5,2],[-6,-3]]),true,.12),
 make(s,'sport-b','Davi','sport',translate(court,[[6,3],[3,.9],[5,-2],[6,3]]),true,.6));
}
function inside(poly,x,y){let b=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const [a,c]=poly[i],[d,e]=poly[j];if((c>y)!=(e>y)&&x<(d-a)*(y-c)/(e-c)+a)b=!b}return b}
function safePark(p,path){for(let i=1;i<path.length;i++){const a=path[i-1],b=path[i];for(let t=0;t<=1;t+=.125){const x=a[0]+(b[0]-a[0])*t,y=a[1]+(b[1]-a[1])*t;if(!inside(p.p,x,y)||roadDistance(x,y)<1.5||riverDistance(x,y,100)<halfRiver+2||city.at(x,y,.65)||p.trees.some(v=>Math.hypot(x-v.x,y-v.y)<v.size*.22+1.1))return false}}return true}
for(const p of plazaPlans.filter(p=>dist([p.x,p.y],towns.Rialma)<dist([p.x,p.y],towns.Ceres)).sort((a,b)=>dist([a.x,a.y],towns.Rialma)-dist([b.x,b.y],towns.Rialma))){
 const r=Math.min(4.5,p.radius*.74);if(r<2.5)continue;
 const loop=translate(p,Array.from({length:13},(_,i)=>[Math.cos(i*Math.PI/6)*r,Math.sin(i*Math.PI/6)*r]));
 if(!safePark(p,loop))continue;const s=addScene('rialma-praca','Praça de Rialma','Rialma',p.x,p.y,'plaza');
 s.actors.push(make(s,'walk','Marina','walk',loop,true,.1),make(s,'dog','Eduardo','dog',[...loop.slice(6,-1),...loop.slice(0,7)],true,.1));break;
}
// Select the real illustrative front yard and reuse its door/driveway geometry.
// Avoid parked cars, shrubs, fence segments and the house footprint.
for(const town of ['Ceres','Rialma']){
 const candidates=city.lots.filter(l=>l.kind==='residencial'&&l.style<4).sort((a,b)=>dist([a.hx,a.hy],towns[town])-dist([b.hx,b.hy],towns[town]));
 let n=0;
 for(const l of candidates.slice(0,150)){
  const p=lotPlan(l),x=-p.bw*.44,y=p.front-.75,outer=-p.d+1.0;
  if(y-outer<1)continue;const path=[local(l,x,y),local(l,x,outer),local(l,x-.7,outer+.4)];
  if(path.slice(1).some((b,i)=>p.props.some(o=>distanceToSegment(o.x,o.y,path[i],b)<(o.kind==='car'?2.5:1.15))||p.fences.some(o=>distanceToSegment(o.x,o.y,path[i],b)<.75)))continue;
  const id=town.toLowerCase()+'-quintal-'+n,s=addScene(id,'Quintal '+(n+1)+' · '+town,town,path[1][0],path[1][1],'yard');s.lot=l.id;
  s.actors.push(make(s,'owner',town==='Ceres'?(n?'Dona Bete':'Joana'):(n?'Isabel':'Pedro'),n?'garden':'sweep',path,false));if(++n===2)break;
 }
}
export const neighborhoodScenes=scenes;
const roster=scenes.flatMap(s=>s.actors);
export function createNeighborhood(){return {time:0,wet:false,hour:6,actors:roster.map(a=>({id:a.id,d:0,phase:'away',status:'Em casa',moving:false}))}}
export function scheduled(a,hour){return a.hours.some(([a,b])=>hour>=a&&hour<b)}
export function advanceNeighborhood(s,dt,{hour=6,rain=0,storm=0}={}){
 if(!Number.isFinite(dt)||dt<0)return s;
 s.time+=dt;s.hour=((hour%24)+24)%24;if(rain>.25||storm>.45)s.wet=true;else if(rain<.1&&storm<.15)s.wet=false;
 for(let i=0;i<roster.length;i++){const a=roster[i],v=s.actors[i],want=!s.wet&&scheduled(a,s.hour),step=a.speed*dt;
  v.moving=false;
  const oldD=v.d,oldPhase=v.phase,blocked=d=>{const p=routePose(a.route,d);return roster.some((b,j)=>j!==i&&b.scene===a.scene&&s.actors[j].phase!=='away'&&dist([p.x,p.y],Object.values(routePose(b.route,s.actors[j].d)).slice(0,2))<.85)};
  if(want){
   if(v.phase==='away'){if(blocked(0))continue;v.d=0;v.phase='arriving'}
   if(v.phase==='leaving')v.phase='arriving';
   if(a.loop){v.phase='active';v.d=(v.d+step)%a.route.len;v.moving=step>0}
   else if(v.d<a.route.len){v.d=Math.min(a.route.len,v.d+step);v.phase=v.d===a.route.len?'active':'arriving';v.moving=step>0}
   else v.phase='active';
   v.status=v.phase==='arriving'?'Chegando ao local':a.role==='talk'?'Conversando na praça':a.role==='read'?'Lendo no banco':a.role==='garden'?'Cuidando do quintal':a.role==='sweep'?'Varrendo a entrada':roles[a.role].name;
  }else if(v.phase!=='away'){
   v.phase='leaving';v.status=s.wet?'Saindo por causa da chuva':'Encerrando atividade';v.moving=step>0;
   if(a.loop){v.d=Math.min(a.route.len,v.d+step);if(v.d>=a.route.len){v.phase='away';v.d=0}}
   else{v.d=Math.max(0,v.d-step);if(v.d===0)v.phase='away'}
  }
  if(v.phase!=='away'&&v.moving&&blocked(v.d)&&!blocked(oldD)){v.d=oldD;v.phase=oldPhase==='away'?'arriving':oldPhase;v.moving=false}
  if(v.phase==='away'){v.status=s.wet?'Fora da praça · chuva':'Em casa';v.moving=false}
 }
 return s;
}
// Start looping actors at distinct positions on one path, including after a
// preview initialization. This only runs at initial creation, not every frame.
export function seedNeighborhood(s,hour=6){advanceNeighborhood(s,0,{hour});for(let i=0;i<roster.length;i++){const a=roster[i],v=s.actors[i];if(a.loop&&v.phase==='active')v.d=a.route.len*a.offset;else if(v.phase==='arriving'){v.d=a.route.len;v.phase='active';v.status=roles[a.role].name}}return s}
export function neighborhoodObjects(s){
 const out=[];
 for(let i=0;i<roster.length;i++){const a=roster[i],v=s.actors[i];if(v.phase==='away')continue;const p=routePose(a.route,v.d),active=v.phase==='active',time=s.time,face=p.a+(v.phase==='leaving'&&!a.loop?Math.PI:0);
  const o={id:a.id,name:a.name,scene:a.scene,status:v.status,x:p.x-plot.x,y:p.y-plot.y,z:0,a:face,kind:'human',layer:'actor',indoor:false,civilian:true,color:a.color,time,moving:v.moving,seated:active&&!!a.seated,noChair:true,gesture:time*(a.role==='talk'?2.2:1.15),tool:active&&a.role==='sweep'?'broom':active&&a.role==='garden'?'watering':active&&a.role==='read'?'book':null};out.push(o);
  if(a.role==='dog'){const d=a.loop?((v.d-1.15+a.route.len)%a.route.len):Math.max(0,v.d-1.15),q=routePose(a.route,d);out.push({id:a.id+'-dog',name:'Tico',scene:a.scene,x:q.x-plot.x,y:q.y-plot.y,z:0,a:q.a,kind:'dog',color:'#b78c59',layer:'actor',indoor:false,time,moving:v.moving})}
  if(a.role==='sport'&&active){const bounce=Math.abs(Math.sin(time*4.4));out.push({id:a.id+'-ball',scene:a.scene,x:o.x+Math.cos(face)*.65,y:o.y+Math.sin(face)*.65,z:.10+bounce*.86,a:0,kind:'ball',color:'#c88042',layer:'actor',indoor:false})}
 }
 return out;
}
export function neighborhoodSnapshot(s){return{hour:s.hour,wet:s.wet,visible:s.actors.filter(v=>v.phase!=='away').length,scenes:scenes.map(scene=>({id:scene.id,name:scene.name,town:scene.town,count:scene.actors.length,people:scene.actors.map(a=>{const v=s.actors.find(v=>v.id===a.id);return{id:a.id,name:a.name,role:a.role,status:v.status,phase:v.phase}})}))}}
