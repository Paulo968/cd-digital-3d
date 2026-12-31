// Original pedestrian journeys on the same metric geography as the trucks.
// Residents have persistent identities, homes and jobs; no decorative walk loops.
import {BUILDINGS,MARKETS,nearbyBuildings,nearbySegments,roadWidth,roadDistance,roadRoute,routePath,routePose,reachable,graph,ACCESS_NODE,riverDistance,inCampus} from './regional-layout.js';
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const key=p=>p.join(',');
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const names=['Rafael','Camila','João','Beatriz','Miguel','Lúcia','Caio','Marina','André','Isabela','Pedro','Júlia','Carlos','Sofia','Bruno','Alice','Davi','Lara'];
const surnames=['Almeida','Costa','Santos','Ferreira','Oliveira','Lima','Rocha','Souza','Ribeiro','Gomes','Silva','Nunes'];
const colors=['#cd774a','#88a5c8','#40928c','#b26d91','#d3a645','#6a8160','#b36551','#5378a2'];
const roles=['Repositor','Caixa','Estoquista','Atendente','Auxiliar de mercado','Cliente'];
const field=(a,b,p)=>{const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1,t=clamp(((p[0]-a[0])*dx+(p[1]-a[1])*dz)/(l*l),0,1);return {point:[a[0]+dx*t,a[1]+dz*t],normal:[dz/l,-dx/l],t,l};};
const inside=(x,z,b,p=.32)=>Math.abs(x-b.x)<b.w/2+p&&Math.abs(z-b.z)<b.d/2+p;
function clear(a,b,ignore=null){
 const near=nearbyBuildings({x0:Math.min(a[0],b[0])-20,x1:Math.max(a[0],b[0])+20,z0:Math.min(a[1],b[1])-20,z1:Math.max(a[1],b[1])+20});
 const n=Math.max(1,Math.ceil(dist(a,b)/1));
 for(let i=0;i<=n;i++){const x=a[0]+(b[0]-a[0])*i/n,z=a[1]+(b[1]-a[1])*i/n;
  if(near.some(o=>o!==ignore&&inside(x,z,o))||MARKETS.some(o=>o!==ignore&&inside(x,z,o))||riverDistance([x,z])<24&&!nearbySegments({x0:x-8,x1:x+8,z0:z-8,z1:z+8}).some(s=>s.bridge&&dist(field(s.a,s.b,[x,z]).point,[x,z])<roadWidth(s.klass)/2+2))return false;
 }return true;
}
function verge(s,p,side){const f=field(s.a,s.b,p),offset=roadWidth(s.klass)/2+1.15;return [f.point[0]+f.normal[0]*offset*side,f.point[1]+f.normal[1]*offset*side];}
function frontDoor(b,p){const dx=p[0]-b.x,dz=p[1]-b.z,d=Math.max(Math.abs(dx)/(b.w/2+.48),Math.abs(dz)/(b.d/2+.48))||1;return [b.x+dx/d,b.z+dz/d];}
function frontage(b){
 const p=[b.x,b.z],near=nearbySegments({x0:b.x-45,x1:b.x+45,z0:b.z-45,z1:b.z+45}).filter(s=>s.klass>=1&&!s.bridge&&reachable.has(key(s.a))&&dist(s.a,s.b)>8);
 const ordered=near.map(s=>({s,f:field(s.a,s.b,p)})).sort((a,b)=>dist(a.f.point,p)-dist(b.f.point,p));
 for(const {s,f} of ordered.slice(0,8)){const side=(p[0]-f.point[0])*f.normal[0]+(p[1]-f.point[1])*f.normal[1]>0?1:-1,v=verge(s,p,side),door=frontDoor(b,v);
  if(dist(v,door)>24||!clear(door,v))continue;return{s,side,v,door};}return null;
}
function walkRoute(home,dest){
 const a=frontage(home),b=frontage(dest);if(!a||!b)return null;
 const result=[];
 // Connect directly where a shared sidewalk exists, otherwise follow the connected mapped roads.
 if(a.s.id===b.s.id&&a.side===b.side&&clear(a.v,b.v))return routePath([a.door,a.v,b.v,b.door]);
 for(const start of [a.s.a,a.s.b])for(const end of [b.s.a,b.s.b]){
  const road=roadRoute(key(start),key(end));if(!road)continue;
  for(const direction of [1,-1]){const p=[a.door,a.v,verge(a.s,start,a.side)];let ok=true;
   for(let i=1;i<road.length;i++){const q=road[i-1],r=road[i],e=graph.get(key(q))?.edges.get(key(r));if(!e){ok=false;break}
    const s={a:q,b:r,klass:e.klass},v0=verge(s,q,direction),v1=verge(s,r,direction);p.push(v0,v1);}
   if(!ok)continue;p.push(verge(b.s,end,b.side),b.v,b.door);
   const path=routePath(p);if(path.length>950||path.points.some((v,i)=>i&&!clear(path.points[i-1],v)))continue;result.push(path);
  }
 }return result.sort((a,b)=>a.length-b.length)[0]||null;
}
function buildProfiles(){
 const profiles=[],used=new Set();
 for(const [mi,m] of MARKETS.entries()){
  const options=nearbyBuildings({x0:m.x-210,x1:m.x+210,z0:m.z-210,z1:m.z+210}).filter(b=>b.type==='house'&&!used.has(b)&&b.w<24&&b.d<24).sort((a,b)=>dist([a.x,a.z],[m.x,m.z])-dist([b.x,b.z],[m.x,m.z]));
  let count=0;
  for(const home of options.slice(0,90)){const path=walkRoute(home,m);if(!path||path.length<18)continue;
   const i=profiles.length,role=roles[count%roles.length],customer=role==='Cliente'||count>=6,depart=10+count*40+mi*19;
   profiles.push({id:'P'+String(i+1).padStart(3,'0'),name:names[i%names.length]+' '+surnames[Math.floor(i/names.length+i*7)%surnames.length],color:colors[i%colors.length],skin:i%4,role:customer?'Morador · compras':role,job:customer?'Compras em '+m.name:m.name,home:'Casa '+home.seed+' · '+m.town,homePoint:[home.x,home.z],homeDoor:path.points[0],workPoint:path.points.at(-1),market:m.id,town:m.town,path,back:routePath([...path.points].reverse()),customer,depart,shiftEnd:(customer?8:14)*3600-6*3600+mi*180,seed:i});
   used.add(home);if(++count>=9)break;
  }
 }
 // Night/early shift CD support staff use the same approach road (outside the active physical pilot).
 const gate={x:-200,z:138,w:2,d:2};
 const options=nearbyBuildings({x0:-450,x1:-155,z0:0,z1:330}).filter(b=>b.type==='house'&&!used.has(b)&&b.w<24&&b.d<24).sort((a,b)=>dist([a.x,a.z],[gate.x,gate.z])-dist([b.x,b.z],[gate.x,gate.z]));
 let count=0;
 for(const home of options.slice(0,95)){
  const approach=walkRoute(home,gate);if(!approach||approach.length<15)continue;
  const extension=[[-200,135],[-158,135],[-158,-54],[-143,-54]];
  const points=[...approach.points,...extension];
  if(points.some((v,i)=>i&&i>=approach.points.length&&!clear(points[i-1],v)))continue;
  const path=routePath(points),i=profiles.length,role=['Porteiro','Assistente de recebimento','Auxiliar de pátio','Assistente de expedição','Auxiliar administrativo','Fiscal de pátio'][count];
  profiles.push({id:'P'+String(i+1).padStart(3,'0'),name:names[i%names.length]+' '+surnames[i%surnames.length],color:colors[i%colors.length],skin:i%4,role,job:'CD Horizonte · portaria',home:'Casa '+home.seed+' · entorno do CD',homePoint:[home.x,home.z],homeDoor:path.points[0],workPoint:path.points.at(-1),market:null,town:'Entorno do CD',path,back:routePath([...path.points].reverse()),customer:false,depart:20+count*50,shiftEnd:8*3600,seed:i});
  used.add(home);if(++count>=6)break;
 }
 return profiles;
}
export const CITIZENS=buildProfiles();
export function createLife(){return CITIZENS.map(p=>({profile:p,state:'home',path:null,distance:0,pose:null,depart:p.depart,until:0,journeys:0,wait:0,done:0,day:0}));}
export const pedestrianVehicleOverlap=(p,v)=>{const dx=p.x-v.x,dz=p.z-v.z,c=Math.cos(v.yaw),s=Math.sin(v.yaw),u=dx*c-dz*s,w=dx*s+dz*c;
 return Math.abs(u)<(v.type==='truck'?1.65:1.25)&&Math.abs(w)<(v.type==='truck'?6.6:v.type==='bus'?4.6:2.6);};
export function advanceLife(life,time,dt,vehicles=[]){
 const sales=[];
 for(const c of life){const p=c.profile,day=Math.floor(time/86400),t=time-day*86400;
  if(day!==c.day&&c.state==='home'){c.day=day;c.depart=day*86400+p.depart;c.done=0;}
  if(c.state==='home'&&time>=c.depart&&c.done===0){c.state='out';c.path=p.path;c.distance=0;c.pose=routePose(c.path,0);c.wait=0;}
  if(c.state==='work'&&time>=c.until){c.state='return';c.path=p.back;c.distance=0;c.pose=routePose(c.path,0);c.wait=0;}
  if(c.state!=='out'&&c.state!=='return')continue;
  const step=dt*(1.12+(p.seed%4)*.10),d=Math.min(c.path.length,c.distance+step),goal=routePose(c.path,d);
  const dx=goal.x-c.pose.x,dz=goal.z-c.pose.z,len=Math.hypot(dx,dz)||.00001,f=Math.min(1,step/len);
  const next={x:c.pose.x+dx*f,z:c.pose.z+dz*f,yaw:goal.yaw};
  const blocked=q=>vehicles.some(v=>Math.abs(v.x-q.x)<8&&Math.abs(v.z-q.z)<8&&pedestrianVehicleOverlap(q,v))||
    life.some(o=>o!==c&&o.pose&&Math.hypot(o.pose.x-q.x,o.pose.z-q.z)<.48&&Math.hypot(o.pose.x-q.x,o.pose.z-q.z)<Math.hypot(o.pose.x-c.pose.x,o.pose.z-c.pose.z)-.001);
  if(blocked(next)){
   c.wait+=dt;
   // Walk around a blocking pedestrian using a small swept lateral step on the
   // sidewalk, without relocating through a wall or advancing the route cursor.
   if(c.wait>.7&&life.some(o=>o!==c&&o.pose&&Math.hypot(o.pose.x-c.pose.x,o.pose.z-c.pose.z)<1.15)){
    const heading=Math.atan2(dz,dx);
    for(const offset of [Math.PI/2,-Math.PI/2,Math.PI*.75,-Math.PI*.75]){
     const a=heading+offset,q={x:c.pose.x+Math.cos(a)*step*.75,z:c.pose.z+Math.sin(a)*step*.75,yaw:Math.atan2(Math.cos(a),Math.sin(a))};
     if(Math.hypot(q.x-goal.x,q.z-goal.z)>1.55||blocked(q)||!clear([c.pose.x,c.pose.z],[q.x,q.z]))continue;c.pose=q;c.wait=.6;break;
    }
   }
   continue;
  }
  c.wait=0;c.pose=next;if(f>=.999)c.distance=d;
  if(c.distance>=c.path.length-.001){
   c.journeys++;c.pose=null;c.path=null;
   if(c.state==='out'){c.state='work';c.until=p.customer?Math.max(time+80,c.day*86400+p.shiftEnd):Math.max(time+900,c.day*86400+p.shiftEnd);if(p.customer)sales.push(p.market);}
   else{c.state='home';c.done=1;}
  }
 }
 return sales;
}
export function lifeSnapshot(life,markets){
 return life.map(c=>{const p=c.profile,m=markets.find(o=>o.id===p.market),task=c.state==='home'?'Em casa':c.state==='out'?(c.wait>.15?'Aguardando passagem':p.customer?'Indo fazer compras':'A caminho do trabalho'):c.state==='return'?(c.wait>.15?'Aguardando passagem':'Voltando para casa'):p.customer?'Fazendo compras':!p.market?'No turno do CD':p.role==='Repositor'&&m?.stock<=26?'Aguardando reposição':p.role==='Estoquista'?'Organizando estoque':p.role==='Caixa'?'Atendendo no caixa':'Trabalhando no mercado';
 return {id:p.id,name:p.name,color:p.color,skin:p.skin,role:p.role,home:p.home,homePoint:p.homePoint,workPoint:p.workPoint,job:p.job,market:p.market,town:p.town,task,state:c.state,journeys:c.journeys,visible:!!c.pose,...(c.pose||{x:c.state==='home'?p.homeDoor[0]:p.workPoint[0],z:c.state==='home'?p.homeDoor[1]:p.workPoint[1],yaw:0}),walking:!!c.pose&&c.wait<.15,seed:p.seed,progress:c.path?.length?c.distance/c.path.length:0,route:c.path?.points||[]};
 });
}
