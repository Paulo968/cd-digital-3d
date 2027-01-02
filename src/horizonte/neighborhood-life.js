// Local, original daily scenes. They use the existing plaza/court and validated
// residential lots; no economic transactions or new fictional streets.
import {city,plazaPlans} from './city-art.js';
import {civicSpaces,lotPlan} from './city-detail.js';
import {local} from './urban.js';
import {plot,towns,roadDistance,riverDistance,halfRiver,distanceToSegment,roads,widthOf,hash} from './geography.js';
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const roles={
 walk:{name:'Caminhada',color:'#b07761',hours:[[6,10],[16,19.2]],speed:1.12},
 dog:{name:'Passeando com o cachorro',color:'#6799a6',hours:[[6,9],[16.5,19.5]],speed:1.12},
 read:{name:'Lendo no banco',color:'#d2a865',hours:[[8,14.5]],speed:.9,seated:true},
 talk:{name:'Conversando na praça',color:'#9d769c',hours:[[10,13.5],[15.2,19]],speed:.9,seated:true},
 sport:{name:'Jogando basquete',color:'#e2a35d',hours:[[7,10],[15,19.1]],speed:1.45},
 garden:{name:'Cuidando do quintal',color:'#6c9c72',hours:[[6,9.5],[16,18.6]],speed:.85},
 sweep:{name:'Varrendo a entrada',color:'#bc8a69',hours:[[6,8.6],[16.2,18.2]],speed:.8},
 street:{name:'Caminhando pelo bairro',color:'#6c9da3',hours:[[6,20]],speed:1.12},
 errand:{name:'Fazendo compras no bairro',color:'#c1a56a',hours:[[7,19.5]],speed:1.12},
 evening:{name:'Passeando pela cidade',color:'#a47994',hours:[[6,10],[15.5,20.2]],speed:1.12},
 visitor:{name:'Passeando de limusine',color:'#f4eee4',hours:[[9,20]],speed:5.2}
};
function route(points){let len=0;const legs=[];for(let i=1;i<points.length;i++){const a=points[i-1],b=points[i],d=dist(a,b);if(d>.001){legs.push({a,b,start:len,end:len+d,length:d});len+=d}}return{points,legs,len}}
export function routePose(r,d){d=Math.max(0,Math.min(r.len,d));const v=r.legs.find(l=>d<=l.end)||r.legs.at(-1),t=(d-v.start)/v.length;return{x:v.a[0]+(v.b[0]-v.a[0])*t,y:v.a[1]+(v.b[1]-v.a[1])*t,a:Math.atan2(v.b[1]-v.a[1],v.b[0]-v.a[0])}}
const translate=(p,points)=>points.map(([x,y])=>[p.x+x,p.y+y]);
const make=(scene,id,name,role,points,loop=false,offset=0)=>({...roles[role],id:scene.id+'-'+id,scene:scene.id,name,role,route:route(points),loop,offset});
const scenes=[];
function addScene(id,name,town,x,y,type){const s={id,name,town,x,y,type,featured:true,actors:[]};scenes.push(s);return s}
const plaza=civicSpaces.find(p=>p.kind==='garden'),court=civicSpaces.find(p=>p.kind==='court');
if(plaza){
 const s=addScene('ceres-praca','Praça de Ceres','Ceres',plaza.x,plaza.y,'plaza');
 const loop=[[-5,-5],[-5,5],[5,5],[5,-5],[-5,-5]];
 s.actors.push(make(s,'walk','Dona Lúcia','walk',translate(plaza,loop),true,.15),make(s,'dog','Rafael','dog',translate(plaza,[...loop.slice(2,-1),...loop.slice(0,3)]),true,.15),
 make(s,'read','Seu Antônio','read',translate(plaza,[[-5,-11],[-5,-7]])),
 make(s,'talk-a','Helena','talk',translate(plaza,[[4,-11],[4,-7]])),
 make(s,'talk-b','Rosa','talk',translate(plaza,[[6,-11],[6,-7]])),
 make(s,'read-b','Dona Cida','read',translate(plaza,[[5,11],[5,7]])),
 make(s,'talk-c','Carlos','talk',translate(plaza,[[-4,11],[-4,7]])),make(s,'talk-d','Marta','talk',translate(plaza,[[-6,11],[-6,7]])),
 make(s,'stroll','Júlia','street',translate(plaza,loop),true,.4),make(s,'stroll-b','Fernando','evening',translate(plaza,loop),true,.85));
}
if(court){
 const s=addScene('ceres-quadra','Quadra de Ceres','Ceres',court.x,court.y,'court');
 s.actors.push(make(s,'sport-a','Caio','sport',translate(court,[[-6,-3],[-3,-.9],[-5,2],[-6,-3]]),true,.12),
 make(s,'sport-b','Davi','sport',translate(court,[[6,3],[3,.9],[5,-2],[6,3]]),true,.6),
 make(s,'watch-a','Bruno','talk',translate(court,[[-5,11],[-5,7]])),make(s,'watch-b','Lara','talk',translate(court,[[5,-11],[5,-7]])));
}
function inside(poly,x,y){let b=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const [a,c]=poly[i],[d,e]=poly[j];if((c>y)!=(e>y)&&x<(d-a)*(y-c)/(e-c)+a)b=!b}return b}
function safePark(p,path){for(let i=1;i<path.length;i++){const a=path[i-1],b=path[i];for(let t=0;t<=1;t+=.125){const x=a[0]+(b[0]-a[0])*t,y=a[1]+(b[1]-a[1])*t;if(!inside(p.p,x,y)||roadDistance(x,y)<1.5||riverDistance(x,y,100)<halfRiver+2||city.at(x,y,.65)||p.trees.some(v=>Math.hypot(x-v.x,y-v.y)<v.size*.22+1.1))return false}}return true}
for(const p of plazaPlans.filter(p=>dist([p.x,p.y],towns.Rialma)<dist([p.x,p.y],towns.Ceres)).sort((a,b)=>dist([a.x,a.y],towns.Rialma)-dist([b.x,b.y],towns.Rialma))){
 const r=Math.min(4.5,p.radius*.74);if(r<2.5)continue;
 const loop=translate(p,Array.from({length:13},(_,i)=>[Math.cos(i*Math.PI/6)*r,Math.sin(i*Math.PI/6)*r]));
 if(!safePark(p,loop))continue;const s=addScene('rialma-praca','Praça de Rialma','Rialma',p.x,p.y,'plaza');
 s.actors.push(make(s,'walk','Marina','walk',loop,true,.1),make(s,'dog','Eduardo','dog',[...loop.slice(6,-1),...loop.slice(0,7)],true,.1),make(s,'walk-b','Nádia','street',loop,true,.35),make(s,'walk-c','Marcelo','evening',loop,true,.85));break;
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

// Neighborhood street circuits follow both sides of the existing road network.
// A two-lane pedestrian loop keeps opposing walkers apart, anchored on valid
// verges. Test every metre against lots, water, road edges and civic furniture.
const given=['Ana','Bia','Cecília','Daniel','Elisa','Fábio','Gabi','Hugo','Iara','Jorge','Karen','Lucas','Mônica','Neto','Olga','Pietro','Rita','Sérgio','Tânia','Vítor','Wesley','Yasmin','Zeca','Alana','Breno','Cíntia','Diego','Eva','Fátima','Gil','Heloísa','Igor','Jana','Kauã','Lívia','Márcio','Nélio','Odete','Paula','Raul','Sara','Téo','Vera','Will','Yuri','Zélia'];
const surnames=['Silva','Alves','Ribeiro','Costa','Moura','Santos','Oliveira','Lima','Fernandes','Pereira','Gomes','Machado'];
const palette=['#a86e62','#55849c','#d6ad64','#769365','#8c77a9','#c47e91','#54736b','#ad8d6f'];
const centers={Ceres:[-1490,-280],Rialma:[1198.1,-258]};
function streetClear(path){
 for(let i=1;i<path.length;i++){
  const a=path[i-1],b=path[i],steps=Math.ceil(dist(a,b)/.8);
  for(let j=0;j<=steps;j++){const t=j/steps,x=a[0]+(b[0]-a[0])*t,y=a[1]+(b[1]-a[1])*t;
   if(roadDistance(x,y,24)<.55||riverDistance(x,y,100)<halfRiver+2||city.at(x,y,.35))return false;
  }
 }return true
}
let serial=0;
for(const town of ['Ceres','Rialma']){
 const center=centers[town],candidates=[];
 for(const road of roads){if(road.bridge||road.kind<1)continue;for(let i=1;i<road.points.length;i++){
  const a=road.points[i-1],b=road.points[i],length=dist(a,b);if(length<27)continue;
  const ux=(b[0]-a[0])/length,uy=(b[1]-a[1])/length,nx=-uy,ny=ux,half=widthOf(road.kind)/2;
  const pieces=Math.max(1,Math.floor((length-10)/32)),l=Math.min(32,(length-10)/pieces-2);
  if(l<14)continue;
  for(let q=0;q<pieces;q++)for(const side of [-1,1]){
   const middle=5+(q+.5)*(length-10)/pieces,along=middle-l/2;
   const pt=(d,off)=>[a[0]+ux*d+nx*side*(half+off),a[1]+uy*d+ny*side*(half+off)];
   const path=[pt(along,.9),pt(along+l,.9),pt(along+l,2.15),pt(along,2.15),pt(along,.9)],c=pt(middle,1.5);
   const dc=dist(c,center),dt=dist(c,towns[town]);if(Math.min(dc,dt)>820)continue;
   candidates.push({path,c,dc,dt,road:road.id,len:l,side});
  }
 }}
 // First populate the starting viewport, then spread the rest around town.
 const used=[];let n=0;
 function take(list,limit,spacing){for(const c of list){if(n>=limit)break;if(used.some(v=>dist(v.c,c.c)<spacing)||!streetClear(c.path))continue;
  const scene=addScene(town.toLowerCase()+'-rua-'+(n+1),'Rua '+(n+1)+' · '+town,town,c.c[0],c.c[1],'street');
  scene.featured=n===0;scene.road=c.road;used.push(c);
  const count=c.len>=22?5:4;
  for(let i=0;i<count;i++){const id=serial++,role=['street','errand','evening','street','errand'][i],name=given[id%given.length]+' '+surnames[Math.floor(id/given.length)%surnames.length],a=make(scene,'ped-'+i,name,role,c.path,true,(i+.3)/count);a.color=palette[(id*5)%palette.length];scene.actors.push(a)}
  n++;
 }}
 take(candidates.slice().sort((a,b)=>a.dc-b.dc),10,27);
 take(candidates.slice().sort((a,b)=>a.dt-b.dt),26,65);
}
// A fictional visitor cameo in an original white stretch car. The loop uses
// actual mapped streets; rounded corners avoid an impossible 180-degree turn.
const corners=[[-1433,-390],[-1434,-214],[-1434,-111],[-1413,-111],[-1411,-213],[-1411,-305],[-1412,-390]];
function roundLoop(points,radius){const out=[];for(let i=0;i<points.length;i++){const prev=points[(i+points.length-1)%points.length],p=points[i],next=points[(i+1)%points.length],da=dist(prev,p),db=dist(next,p),r=Math.min(radius,da/3,db/3),a=[p[0]+(prev[0]-p[0])*r/da,p[1]+(prev[1]-p[1])*r/da],b=[p[0]+(next[0]-p[0])*r/db,p[1]+(next[1]-p[1])*r/db];for(let j=0;j<=4;j++){const t=j/4,u=1-t;out.push([u*u*a[0]+2*u*t*p[0]+t*t*b[0],u*u*a[1]+2*u*t*p[1]+t*t*b[1]])}}out.push(out[0]);return out}
const visitorPath=roundLoop(corners,5),visitorRoute=route(visitorPath);
const visitorSafe=visitorRoute.legs.every(l=>Array.from({length:Math.ceil(l.length)+1},(_,i)=>routePose(visitorRoute,Math.min(l.end,l.start+i))).every(p=>roadDistance(p.x,p.y,20)<-1.05&&riverDistance(p.x,p.y,100)>halfRiver+5));
if(visitorSafe){const scene=addScene('ceres-visitor','Limusine misteriosa','Ceres',-1434,-250,'visitor');scene.actors.push(make(scene,'limo','Visitante misterioso','visitor',visitorPath,true,.18))}

export const neighborhoodScenes=scenes;
const roster=scenes.flatMap(s=>s.actors),byId=new Map(roster.map((a,i)=>[a.id,i])),sceneIndices=new Map(scenes.map(s=>[s.id,s.actors.map(a=>byId.get(a.id))]));
export function createNeighborhood(){return {time:0,wet:false,hour:6,actors:roster.map(a=>({id:a.id,d:0,phase:'away',status:'Em casa',moving:false}))}}
export function scheduled(a,hour){return a.hours.some(([a,b])=>hour>=a&&hour<b)}
export function advanceNeighborhood(s,dt,{hour=6,rain=0,storm=0,traffic=[],onlyVisitor=false}={}){
 if(!Number.isFinite(dt)||dt<0)return s;
 s.time+=dt;s.hour=((hour%24)+24)%24;if(rain>.25||storm>.45)s.wet=true;else if(rain<.1&&storm<.15)s.wet=false;
 for(let i=0;i<roster.length;i++){const a=roster[i],v=s.actors[i];if(onlyVisitor&&a.role!=='visitor')continue;const want=!s.wet&&scheduled(a,s.hour),step=a.speed*dt*(a.role==='visitor'&&s.wet?.55:1);
  v.moving=false;
  const oldD=v.d,oldPhase=v.phase,blocked=d=>{const p=routePose(a.route,d);return sceneIndices.get(a.scene).some(j=>{if(j===i||s.actors[j].phase==='away')return false;const q=routePose(roster[j].route,s.actors[j].d);return Math.hypot(p.x-q.x,p.y-q.y)<.85})};
  if(want){
   if(v.phase==='away'){if(blocked(0))continue;v.passengerGone=false;v.d=0;v.phase='arriving'}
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
  if(a.role==='visitor'&&v.phase!=='away'&&v.moving){const p=routePose(a.route,v.d),old=routePose(a.route,oldD);if(traffic.some(t=>{const x=t.x+plot.x,y=t.y+plot.y;return Math.hypot(x-p.x,y-p.y)<10&&Math.hypot(x-p.x,y-p.y)<Math.hypot(x-old.x,y-old.y)})){v.d=oldD;v.moving=false;v.status='Aguardando o trânsito'}}
  if(v.phase!=='away'&&v.moving&&blocked(v.d)&&!blocked(oldD)){v.d=oldD;v.phase=oldPhase==='away'?'arriving':oldPhase;v.moving=false}
  if(v.phase==='away'){v.status=s.wet?'Fora da praça · chuva':'Em casa';v.moving=false}
 }
 return s;
}
// Start looping actors at distinct positions on one path, including after a
// preview initialization. This only runs at initial creation, not every frame.
export function seedNeighborhood(s,hour=6){s.hour=hour;for(let i=0;i<roster.length;i++){const a=roster[i],v=s.actors[i];if(!scheduled(a,hour))continue;v.phase='active';v.d=a.loop?a.route.len*a.offset:a.route.len;v.status=roles[a.role].name;v.moving=a.loop}return s}
export function resumeVisitorRoute(s,d){const i=byId.get('ceres-visitor-limo');if(i==null)return false;const a=roster[i],v=s.actors[i];v.d=((d%a.route.len)+a.route.len)%a.route.len;v.phase='active';v.status='Motorista seguindo pela cidade';v.moving=true;v.passengerGone=true;return true}
export function visitorObject(s,onlyActive=true){const i=byId.get('ceres-visitor-limo');if(i==null||onlyActive&&s.actors[i].phase==='away')return null;const a=roster[i],v=s.actors[i],p=routePose(a.route,v.d);return {id:a.id,x:p.x,y:p.y,a:p.a,status:v.status,passengerGone:!!v.passengerGone}}
export function neighborhoodObjects(s){
 const out=[];
 for(let i=0;i<roster.length;i++){const a=roster[i],v=s.actors[i];if(v.phase==='away')continue;const p=routePose(a.route,v.d),active=v.phase==='active',time=s.time,face=p.a+(v.phase==='leaving'&&!a.loop?Math.PI:0);
  if(a.role==='visitor'){out.push({id:a.id,name:a.name,scene:a.scene,status:v.status,x:p.x-plot.x,y:p.y-plot.y,z:0,a:face,kind:'limousine',layer:'actor',indoor:false,color:a.color,time,moving:v.moving,roofOpen:!s.wet&&active&&!v.passengerGone,hidePassenger:!!v.passengerGone});continue}
  const o={id:a.id,name:a.name,scene:a.scene,status:v.status,x:p.x-plot.x,y:p.y-plot.y,z:0,a:face,kind:'human',layer:'actor',indoor:false,civilian:true,color:a.color,time,moving:v.moving,carrying:a.role==='errand',seated:active&&!!a.seated,noChair:true,gesture:time*(a.role==='talk'?2.2:1.15),tool:active&&a.role==='sweep'?'broom':active&&a.role==='garden'?'watering':active&&a.role==='read'?'book':null};out.push(o);
  if(a.role==='dog'){const d=a.loop?((v.d-1.15+a.route.len)%a.route.len):Math.max(0,v.d-1.15),q=routePose(a.route,d);out.push({id:a.id+'-dog',name:'Tico',scene:a.scene,x:q.x-plot.x,y:q.y-plot.y,z:0,a:q.a,kind:'dog',color:'#b78c59',layer:'actor',indoor:false,time,moving:v.moving})}
  if(a.role==='sport'&&active){const bounce=Math.abs(Math.sin(time*4.4));out.push({id:a.id+'-ball',scene:a.scene,x:o.x+Math.cos(face)*.65,y:o.y+Math.sin(face)*.65,z:.10+bounce*.86,a:0,kind:'ball',color:'#c88042',layer:'actor',indoor:false})}
 }
 return out;
}
export function neighborhoodSnapshot(s){return{hour:s.hour,wet:s.wet,total:roster.length,visible:s.actors.filter(v=>v.phase!=='away').length,scenes:scenes.map(scene=>({id:scene.id,name:scene.name,town:scene.town,count:scene.actors.length,people:scene.actors.map(a=>{const v=s.actors[byId.get(a.id)];return{id:a.id,name:a.name,role:a.role,status:v.status,phase:v.phase}})}))}}

