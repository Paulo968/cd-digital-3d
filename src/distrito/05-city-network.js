// Nova Horizonte: original procedural isometric illustration, independent of outside map imagery.
// Fixed road graph, logistics trips originate from the real outbound completion event.
const LOCAL_DESTINATIONS=['Mercado Aurora','Comércio Central','Terminal Horizonte','Farmácia São Lucas','Supermercado das Flores'];
const TOWN_BOUNDS={minX:-1450,minY:-850,maxX:5050,maxY:2400,w:6500,h:3250},townCam={x:1800,y:775,zoom:1};
let townMode=false,townFollow=null,townCache=null,townCacheKey='',townScale=1;
// Original urban plan, in simulation units; roads and visuals share the same graph.
const TN={},TE=[];
function roadChain(ids,width=20){for(let i=1;i<ids.length;i++)TE.push({a:ids[i-1],b:ids[i],width});}
function nodes(entries){for(const [id,x,y] of entries)TN[id]=[x,y];}
nodes([
 ['west',25,650],['w1',240,650],['w2',480,635],['r1',665,650],['r2',850,660],['east1',1020,630],['east2',1260,620],['east3',1560,650],['east',1775,650],
 ['nw0',25,290],['nw1',260,290],['nwM',370,290],['nw2',490,290],['nw3',625,285],['nwa',240,100],['nwb',460,100],['nwexit',220,25],['nbexit',440,25],
 ['wa',25,480],['wb',245,480],['wc',470,480],['wd',615,475],['market',370,322],
 ['sw0',25,830],['sw1',235,830],['swM',360,830],['sw2',500,830],['commerce',360,862],['swa',25,1030],['swb',260,1030],['swc',470,1030],['swd',700,1010],['swe',920,1045],
 ['s1',220,1195],['s2',510,1195],['swest',220,1325],['swest2',520,1325],
 ['i1',1010,460],['i2',1260,460],['gateJ',1415,460],['i3',1580,460],['gate',1415,419],
 ['ia',1000,260],['ib',1270,260],['ic',1560,260],['in1',1040,100],['in2',1300,100],['in3',1580,100],['north',1040,25],['ne2',1300,25],['ne3',1580,25],
 ['se1',1080,820],['se2',1310,820],['seM',1440,820],['se3',1560,820],['terminal',1440,855],
 ['sea',1060,1010],['seb',1290,1010],['sec',1580,1010],['sen1',1080,1200],['sen2',1320,1200],['sen3',1590,1200],['south',1080,1325],['south2',1330,1325],['south3',1600,1325],['hospitalJ',1165,820],['clinic',1165,854],['flowersJ',1435,1010],['flowers',1435,1048]
]);
for(const [ids,w] of [
 [['west','w1','w2','r1','r2','east1','east2','east3','east'],32],
 [['nwexit','nwa','nw1','wb','w1','sw1','swb','s1','swest'],24],
 [['nbexit','nwb','nw2','wc','w2','sw2','swc','s2','swest2'],20],
 [['nw0','nw1','nwM','nw2','nw3'],19],[['nwa','nwb'],19],[['wa','wb','wc','wd'],18],[['nwM','market'],17],
 [['sw0','sw1','swM','sw2'],20],[['swM','commerce'],17],[['swa','swb','swc','swd','swe','sea','seb','flowersJ','sec'],28],[['s1','s2'],18],
 [['north','in1','ia','i1','east1','se1','sea','sen1','south'],24],
 [['ne2','in2','ib','i2','east2','se2','seb','sen2','south2'],26],
 [['ne3','in3','ic','i3','east3','se3','sec','sen3','south3'],22],
 [['in1','in2','in3'],20],[['ia','ib','ic'],23],[['i1','i2','gateJ','i3'],26],[['gateJ','gate'],18],
 [['se1','hospitalJ','se2','seM','se3'],22],[['seM','terminal'],17],[['sen1','sen2','sen3'],19],[['hospitalJ','clinic'],17],[['flowersJ','flowers'],17]
])roadChain(ids,w);
// Nova Horizonte: a fictional regional plan based on a highway-side urban pattern.
// No satellite tiles, traced Google imagery, real addresses or copied road geometry.
const DISTRICTS=[],districtBlocks=[],districtLots=[],districtHalls=[],metroTowers=[];
function zonePoint(z,x,y){const c=Math.cos(z.a),d=Math.sin(z.a);return[z.cx+x*c-y*d,z.cy+x*d+y*c];}
function district(spec){
 const z={...spec,nodes:new Map(),blocks:[]},seen=new Set();
 function node(i,j){
  const key=i+'_'+j;if(z.nodes.has(key))return z.nodes.get(key);
  const h=graphicHash((i+1)*331+(j+1)*87+z.seed),k=graphicHash((j+4)*109+(i+7)*17+z.seed);
  const id=z.id+'_'+key,[x,y]=zonePoint(z,(i-z.cols/2)*z.dx+(h-.5)*9,(j-z.rows/2)*z.dy+(k-.5)*9);
  TN[id]=[x,y];z.nodes.set(key,id);return id;
 }
 function edge(a,b,width){const key=[a,b].sort().join('|');if(!seen.has(key)){seen.add(key);TE.push({a,b,width});}}
 for(let j=0;j<z.rows;j++){const [start,end]=z.spans[j];for(let i=start;i<end;i++){
  const a=node(i,j),b=node(i+1,j),c=node(i+1,j+1),d=node(i,j+1),pts=[TN[a],TN[b],TN[c],TN[d]];
  edge(a,b,j===2?26:19);edge(b,c,i===1?24:18);edge(c,d,j+1===2?26:19);edge(d,a,i===1?24:18);
  const block={z,i,j,pts};districtBlocks.push(block);z.blocks.push(block);
  const x=(i-z.cols/2)*z.dx,y=(j-z.rows/2)*z.dy;
  if(z.metro&&(i*3+j*7+z.seed)%17===0){block.park=true;continue;}
  if(z.metro&&((i+j)%3===0||i===2&&j===2)){
   // Original skyline: varied heights, podiums and roof gardens; no real buildings copied.
   for(let k=0;k<2;k++){const [hx,hy]=zonePoint(z,x+23+k*72,y+25+(k%2)*12);const h=40+Math.round(graphicHash(z.seed+i*61+j*29+k*17)*95);metroTowers.push({x:hx,y:hy,w:48,d:55,h,c:['#e1cba3','#7ca8ba','#d38f72','#8db697'][(i+j+k)%4],rot:z.a});}
  }else if(z.industrial){
   const [hx,hy]=zonePoint(z,x+22,y+22);districtHalls.push({x:hx,y:hy,w:z.dx-44,d:z.dy-46,h:25+(i+j)%3*6,c:['#afc6c8','#d0c7ad','#b7c4d0'][((i+j)%3)],rot:z.a,zone:z.id});
  }else{
   // Each block has two rows of real lots; a few parks/service lots interrupt the residential pattern.
   if((i*7+j*3+z.seed)%13===0){block.park=true;continue;}
   for(let py=20;py+34<z.dy-15;py+=49)for(let px=20;px+30<z.dx-15;px+=42){
    const seed=z.seed+i*1009+j*101+px*11+py, [hx,hy]=zonePoint(z,x+px+graphicHash(seed)*3,y+py+graphicHash(seed+5)*3);
    districtLots.push({x:hx,y:hy,w:25+graphicHash(seed+7)*6,d:25+graphicHash(seed+13)*5,rot:z.a,seed,zone:z.id});
   }
  }
 }}
 z.n=(i,j)=>{const id=z.nodes.get(i+'_'+j);if(!id)throw Error('Missing district boundary node '+z.id+' '+i+' '+j);return id;};
 DISTRICTS.push(z);return z;
}
const jardimOeste=district({id:'jo',name:'Jardim das Acácias',cx:-730,cy:240,a:-.34,cols:5,rows:4,dx:154,dy:141,spans:[[1,4],[0,5],[0,5],[1,4]],seed:41});
const campoBelo=district({id:'cb',name:'Campo Belo',cx:-610,cy:1110,a:.25,cols:4,rows:4,dx:158,dy:138,spans:[[1,4],[0,4],[0,4],[1,3]],seed:74});
const altoCerrado=district({id:'ac',name:'Alto do Cerrado',cx:300,cy:1790,a:-.19,cols:4,rows:4,dx:158,dy:138,spans:[[1,4],[0,4],[0,4],[1,3]],seed:107});
const santaClara=district({id:'sc',name:'Santa Clara',cx:1580,cy:1800,a:.25,cols:4,rows:4,dx:158,dy:138,spans:[[1,4],[0,4],[0,4],[1,4]],seed:140});
const indNorte=district({id:'in',name:'Parque Empresarial Norte',cx:1540,cy:-360,a:-.13,cols:3,rows:2,dx:214,dy:164,spans:[[0,3],[0,3]],seed:173,industrial:true});
const metroCore=district({id:'gc',name:'Centro · Goiânia',cx:3420,cy:650,a:.05,cols:6,rows:5,dx:170,dy:146,spans:[[1,5],[0,6],[0,6],[0,6],[1,5]],seed:239,metro:true});
const metroNorth=district({id:'gn',name:'Jardim das Palmeiras',cx:3540,cy:-30,a:-.08,cols:4,rows:3,dx:165,dy:147,spans:[[1,4],[0,4],[0,4]],seed:268,metro:true});
const metroSouth=district({id:'gs',name:'Bairro do Sol',cx:4420,cy:1240,a:.18,cols:4,rows:3,dx:155,dy:142,spans:[[0,3],[0,4],[1,4]],seed:297});
// A curved regional highway runs on the eastern edge, not through the center of the old town.
nodes([['hwyN',1900,-800],['hwyA',1990,-350],['hwyB',2090,130],['hwyC',2220,650],['hwyD',2300,1510],['hwyS',2410,2320],['hwyE',2540,650],
 ['joA',-145,180],['joB',-140,455],['joC',-120,638],['cbA',-145,825],['cbB',-120,1080],['westOut',-1390,750],['northLink',-700,698],['southLink',-135,1550],['indLink',1750,-76],['eastLink',1930,650],['southLink2',2065,1600]]);
roadChain(['hwyN','hwyA','hwyB','hwyC','hwyD','hwyS'],42);
roadChain(['east','eastLink','hwyC','hwyE'],30);
roadChain([jardimOeste.n(5,1),'joA','nw0'],25);
roadChain([jardimOeste.n(5,3),'joB','wa'],25);
roadChain([jardimOeste.n(4,4),'joC','west'],26);
roadChain([jardimOeste.n(2,4),'northLink',campoBelo.n(2,0)],26);
roadChain([jardimOeste.n(0,3),'westOut',campoBelo.n(0,2)],26);
roadChain([campoBelo.n(4,1),'cbA','sw0'],25);
roadChain([campoBelo.n(4,3),'cbB','swa'],25);
roadChain([campoBelo.n(3,4),'southLink',altoCerrado.n(0,2)],23);
roadChain(['swest',altoCerrado.n(1,0)],24);
roadChain(['swest2',altoCerrado.n(4,0)],24);
roadChain(['south2',santaClara.n(1,0)],24);
roadChain(['south3',santaClara.n(3,0)],24);
roadChain([santaClara.n(4,3),'southLink2','hwyD'],26);
roadChain(['ne2',indNorte.n(0,2)],26);
roadChain(['ne3','indLink',indNorte.n(2,2)],26);
roadChain([indNorte.n(3,1),'hwyA'],28);
nodes([['metroWest',2770,610],['goianiaTerminal',4270,570],['metroNorthOut',3670,-400],['metroSouthOut',4660,1570]]);
roadChain(['hwyE','metroWest',metroCore.n(0,2)],34);
roadChain([metroCore.n(3,0),metroNorth.n(2,3)],28);
roadChain([metroCore.n(6,3),metroSouth.n(0,1)],26);
roadChain([metroCore.n(6,2),'goianiaTerminal'],28);
roadChain([metroNorth.n(3,0),'metroNorthOut'],25);
roadChain([metroSouth.n(3,3),'metroSouthOut'],25);
// Preserve the established signal phasing when adding new districts.
const priorDegree=Object.fromEntries(Object.keys(TN).map(id=>[id,0]));
for(const e of TE){priorDegree[e.a]++;priorDegree[e.b]++;}
const priorSignalOffsets=new Map(Object.keys(TN).filter(id=>priorDegree[id]>=3).map((id,i)=>[id,(i*7)%26]));
const metroGarden=district({id:'gg',name:'Jardim do Lago',cx:3580,cy:1510,a:-.14,cols:5,rows:4,dx:156,dy:128,spans:[[1,4],[0,5],[0,5],[1,4]],seed:381,metro:true});
const metroWestPark=district({id:'gw',name:'Vila das Orquídeas',cx:2800,cy:-385,a:.12,cols:4,rows:3,dx:132,dy:115,spans:[[1,4],[0,4],[0,3]],seed:453});
roadChain([metroCore.n(3,5),metroGarden.n(2,0)],26);
roadChain([metroWestPark.n(4,1),metroNorth.n(0,1)],25);

 // New local freight terminal lies next to the northern industrial access, independent of the CD.
const adjacency=Object.fromEntries(Object.keys(TN).map(id=>[id,[]]));
for(const e of TE){const a=TN[e.a],b=TN[e.b],d=Math.hypot(a[0]-b[0],a[1]-b[1]);adjacency[e.a].push([e.b,d]);adjacency[e.b].push([e.a,d]);}
function townRoad(start,end){
 const dist={[start]:0},prev={},todo=new Set(Object.keys(TN));
 while(todo.size){let u=null;for(const id of todo)if(u===null||(dist[id]??Infinity)<(dist[u]??Infinity))u=id;if(!Number.isFinite(dist[u]))break;todo.delete(u);if(u===end)break;
 for(const [v,d] of adjacency[u])if(todo.has(v)&&dist[u]+d<(dist[v]??Infinity)){dist[v]=dist[u]+d;prev[v]=u;}}
 if(!Number.isFinite(dist[end]))throw Error('Disconnected road '+start+' / '+end);
 const path=[];for(let u=end;u;u=prev[u]){path.push(TN[u]);if(u===start)break;}return path.reverse();
}
const TOWN_LOCS={'Mercado Aurora':'market','Comércio Central':'commerce','Terminal Horizonte':'terminal','Farmácia São Lucas':'clinic','Supermercado das Flores':'flowers'};
function townPath(dest){const local=TOWN_LOCS[dest];return{local:!!local,p:townRoad('gate',local||(dest==='Goiânia'?'goianiaTerminal':null)||['hwyN','hwyE','hwyS','westOut'][Math.max(0,DESTINATIONS.indexOf(dest)%4)])};}
const townDepth=(x,y)=>.342*x+.94*y;
function townRoute(p){let length=0;const acc=[0];for(let i=1;i<p.length;i++){length+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);acc.push(length);}return {p,acc,length};}
function townAlong(route,distance){const d=clamp(distance,0,route.length);let i=1;while(i<route.acc.length-1&&route.acc[i]<d)i++;const a=route.p[i-1],b=route.p[i],t=(d-route.acc[i-1])/Math.max(1,route.acc[i]-route.acc[i-1]);return {x:lerp(a[0],b[0],t),y:lerp(a[1],b[1],t),a:Math.atan2(b[1]-a[1],b[0]-a[0])};}
const townJunctions=Object.entries(TN).filter(([id])=>adjacency[id].length>=3).map(([id,[x,y]],i)=>({id,x,y,offset:priorSignalOffsets.get(id)??(i*7)%26}));
function townSignal(j,t=S.t){
 const phase=((t+j.offset)%26+26)%26;
 return phase<10?'x':phase<12?'clear':phase<22?'y':'clear';
}
function routeCrossings(route){
 const out=[];
 for(let i=1;i<route.p.length;i++){
  const a=route.p[i-1],b=route.p[i],dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy);
  for(const j of townJunctions){const f=((j.x-a[0])*dx+(j.y-a[1])*dy)/(len*len);
   if(f<0||f>1||Math.hypot(a[0]+dx*f-j.x,a[1]+dy*f-j.y)>.001)continue;
   const d=route.acc[i-1]+len*f;if(out.some(q=>q.id===j.id&&Math.abs(q.d-d)<.01))continue;
   out.push({...j,d,axis:Math.abs(dx)>Math.abs(dy)?'x':'y'});
  }
 }
 return out.sort((a,b)=>a.d-b.d);
}
function roadRoute(points){const r=townRoute(points);r.crossings=routeCrossings(r);return r;}
const ambientRoutes=[['nwexit','swest2'],['swest','nbexit'],['west','east'],['east','west'],['north','south2'],['south3','ne2'],['ne3','south'],['nwexit','east'],['ne2','west'],['swest2','south3'],['south','nwexit'],['east','swest'],['westOut','hwyE'],['hwyN','hwyS'],['hwyS','hwyN'],['hwyE','westOut'],['hwyE',jardimOeste.n(0,2)],[campoBelo.n(1,4),altoCerrado.n(4,3)],[santaClara.n(4,4),'hwyN'],['hwyN',campoBelo.n(1,4)],['metroNorthOut','metroSouthOut'],['metroSouthOut','metroNorthOut'],['goianiaTerminal','metroNorthOut'],['metroNorthOut','goianiaTerminal'],[metroGarden.n(1,0),metroGarden.n(1,4)],[metroGarden.n(4,4),metroGarden.n(4,0)],[metroWestPark.n(1,0),metroWestPark.n(1,3)],[metroWestPark.n(3,3),metroWestPark.n(3,0)]].map(([a,b])=>roadRoute(townRoad(a,b)));
function busStops(route){
 const cand=[];for(let i=1;i<route.acc.length;i++){const len=route.acc[i]-route.acc[i-1];if(len>=140)cand.push((route.acc[i]+route.acc[i-1])/2);}
 return cand.filter((_,i)=>i===1||i===Math.max(2,cand.length-2));
}
function roadActor(id,route,kind,ready){return{id,route,kind,ready,pos:0,velocity:0,onRoad:false,nextCross:0,permit:null,waiting:'',waitSeconds:0,stops:kind==='bus'?busStops(route):[],stopIndex:0,dwellUntil:0,stopEvents:0};}
function initTownState(){
 const cars=Array.from({length:42},(_,i)=>roadActor('AUTO-'+(i+1),ambientRoutes[i<22?i%12:i<34?12+(i-22)%8:20+(i-34)],i===2||i===7?'bus':'car',2+i*4.8));
 return {trips:[],cars,locks:new Map(),launched:0,volumes:0,delivered:0,deliveredVolumes:0,exited:0,exitedVolumes:0,trafficSteps:0,trafficAcc:0};
}
function registerTownTrip(load){
 const q=townPath(load.destination),route=roadRoute(q.p),t={...roadActor(load.id,route,'truck',S.t),destination:load.destination,volumes:load.loaded,local:q.local,started:S.t,arrives:S.t+route.length/8.2,finished:null};
 S.town.trips.push(t);S.town.launched++;S.town.volumes+=t.volumes;
}
function roadPose(a,d=a.pos,smooth=true){
 const r=a.route,p=townAlong(r,d);if(!smooth)return p;
 // Blended incoming and outgoing headings near corners. Lateral offset puts opposite directions in distinct lanes.
 const pre=townAlong(r,d-5),post=townAlong(r,d+5);const h=Math.atan2(post.y-pre.y,post.x-pre.x),angle=Number.isFinite(h)?h:p.a;
 const off=a.kind==='truck'||a.kind==='bus'?3.7:4.4;
 return {x:p.x-Math.sin(angle)*off,y:p.y+Math.cos(angle)*off,a:angle};
}
function roadRenderPose(a){const d=a.pos,behind=Number.isFinite(a.previousPos)?a.previousPos:d,f=clamp(S.town.trafficAcc/.10,0,1);return roadPose(a,lerp(behind,d,f));}
function roadHalf(a){return a.kind==='truck'?7.2:a.kind==='bus'?6.4:3.8;}
function roadRelease(town,a){if(a.permit&&town.locks.get(a.permit)===a.id)town.locks.delete(a.permit);a.permit=null;}
function roadGap(a,others,poses){
 const p=poses.get(a)||roadPose(a);let free=Infinity;
 for(const b of others){if(a===b||!b.onRoad)continue;const q=poses.get(b)||roadPose(b);
  const dx=q.x-p.x,dy=q.y-p.y,along=dx*Math.cos(p.a)+dy*Math.sin(p.a),side=Math.abs(-dx*Math.sin(p.a)+dy*Math.cos(p.a));
  if(along>0&&side<3.4&&Math.cos(q.a-p.a)>.50)free=Math.min(free,along-roadHalf(a)-roadHalf(b)-2.3);
 }
 return Math.max(0,free);
}
function townFinish(town,t){
 t.finished=S.t;t.velocity=0;t.onRoad=false;roadRelease(town,t);
 if(t.local){town.delivered++;town.deliveredVolumes+=t.volumes;log(t.id+' · entregue em '+t.destination+' (cidade fictícia).');}
 else{town.exited++;town.exitedVolumes+=t.volumes;log(t.id+' · concluiu trecho regional rumo a '+t.destination+'.');}
}
function townTick(dt){
 const town=S.town;town.trafficAcc+=dt;if(town.trafficAcc<.10-1e-7)return;dt=town.trafficAcc;town.trafficAcc=0;
 const actors=[...town.trips.filter(a=>a.finished===null),...town.cars],poses=new Map();
 for(const a of actors)if(a.onRoad)poses.set(a,roadPose(a));town.trafficSteps++;
 // Stable order advances vehicles; all are checked against already advanced + not yet advanced neighbours.
 for(const a of actors){
  if(!a.onRoad){
   if(S.t<a.ready){a.waiting='';continue;}
   const p=roadPose(a,0);
   if(actors.some(b=>b!==a&&b.onRoad&&Math.hypot((poses.get(b)||roadPose(b)).x-p.x,(poses.get(b)||roadPose(b)).y-p.y)<roadHalf(a)+roadHalf(b)+4)){a.waiting='Portaria / fila';continue;}
   a.onRoad=true;a.waiting='';a.pos=0;a.previousPos=0;a.velocity=0;a.nextCross=0;a.stopIndex=0;a.dwellUntil=0;poses.set(a,p);
  }
  const crossing=a.route.crossings[a.nextCross];
  // Intersection reservation remains until the rear has left the node.
  if(crossing&&a.permit===crossing.id&&a.pos>crossing.d+roadHalf(a)+6){roadRelease(town,a);a.nextCross++;}
  const j=a.route.crossings[a.nextCross];
  let limit=a.route.length-a.pos,reason='',gap=roadGap(a,actors,poses);
  if(gap<limit){limit=gap;reason='Fila de trânsito';}
  if(j&&a.permit!==j.id){
   const stop=Math.max(0,j.d-roadHalf(a)-8),toStop=Math.max(0,stop-a.pos);
   // Claim only near the stop line, with enough space ahead to keep the junction clear.
   if(toStop<.9&&!town.locks.has(j.id)&&townSignal(j)===j.axis&&gap>roadHalf(a)+14){town.locks.set(j.id,a.id);a.permit=j.id;}
   if(a.permit!==j.id&&toStop<limit){limit=toStop;reason='Aguardando semáforo';}
  }
  // A bus makes short scheduled boarding stops away from intersections.
  if(a.kind==='bus'){
   if(a.dwellUntil>S.t){limit=0;reason='Parada de ônibus';}
   else if(a.stopIndex<a.stops.length){const d=Math.max(0,a.stops[a.stopIndex]-a.pos);if(d<limit){limit=d;reason='Parada de ônibus';}
    if(d<.025&&a.velocity<.3){a.stopIndex++;a.stopEvents++;a.dwellUntil=S.t+4;limit=0;reason='Parada de ônibus';}}
  }
  const vmax=a.kind==='truck'?8.2:a.kind==='bus'?8.8:10.5;
  const target=Math.min(vmax,Math.sqrt(Math.max(0,limit)*2*12));
  a.velocity=target<a.velocity?Math.max(target,a.velocity-14*dt):Math.min(target,a.velocity+4*dt);
  const travel=Math.min(Math.max(0,limit),a.velocity*dt);a.previousPos=a.pos;a.pos=Math.min(a.route.length,a.pos+travel);poses.set(a,roadPose(a));
  if(travel<.00001&&limit<.001){a.velocity=0;a.waiting=reason||'Aguardando passagem';a.waitSeconds+=dt;}else a.waiting='';
  if(a.pos>=a.route.length-.001){
   if(a.kind==='truck')townFinish(town,a);
   else{roadRelease(town,a);a.onRoad=false;a.ready=S.t+5+Number(a.id.slice(5))%6;a.velocity=0;a.pos=0;a.nextCross=0;}
  }
 }
 const finished=town.trips.filter(t=>t.finished!==null);
 if(finished.length>24){const prune=new Set(finished.slice(0,finished.length-24));town.trips=town.trips.filter(t=>!prune.has(t));}
}
function townTripState(t){return t.finished!==null?(t.local?'Entregue':'Saída regional'):t.waiting||(!t.onRoad?'Aguardando saída':'Em trânsito');}
function roadStats(){const t=S.town,active=[...t.cars,...t.trips.filter(a=>a.finished===null)];return {vehicles:active.filter(a=>a.onRoad).length,waiting:t.trips.filter(a=>a.finished===null&&a.waiting).length,locks:t.locks.size,stopped:active.filter(a=>a.onRoad&&a.waiting).length};}
function townSummary(){const a=S.town,active=a.trips.filter(t=>t.finished===null);return{launched:a.launched,delivered:a.delivered,exited:a.exited,inTransit:active.length,volumes:a.volumes,transitVolumes:active.reduce((n,t)=>n+t.volumes,0),deliveredVolumes:a.deliveredVolumes,exitedVolumes:a.exitedVolumes,ok:a.launched===S.departures&&a.volumes*4===S.dispatchedUnits&&a.launched===a.delivered+a.exited+active.length&&a.volumes===a.deliveredVolumes+a.exitedVolumes+active.reduce((n,t)=>n+t.volumes,0)};}
const cityCompact=()=>((W||window.innerWidth||390)<680);
function openTown(fit=false){streetExit();townMode=true;follow=false;townCam.x=fit===true?1800:360;townCam.y=fit===true?775:525;townCam.zoom=fit===true?1:cityCompact()?10.0:5.8;townFollow=null;townCacheKey='';updateUI();}
function townFocus(x,y,zoom){if(!townMode)openTown();townFollow=null;townCam.x=x;townCam.y=y;townCam.zoom=zoom;townCacheKey='';updateUI();}
function exitTown(){townMode=false;townFollow=null;}
function townZoom(k){townFollow=null;townCam.zoom=clamp(townCam.zoom*k,.85,32);townCacheKey='';}
function townPan(dx,dy){townFollow=null;const sx=-dx/townScale,sy=-dy/(townScale*.72);townCam.x=clamp(townCam.x+.94*sx+.342*sy,TOWN_BOUNDS.minX,TOWN_BOUNDS.maxX);townCam.y=clamp(townCam.y-.342*sx+.94*sy,TOWN_BOUNDS.minY,TOWN_BOUNDS.maxY);townCacheKey='';}
function townFollowTrip(id){const t=S.town.trips.find(t=>t.id===id&&t.finished===null);if(!t)return;townFollow=t.id;townCam.zoom=9;townCacheKey='';updateUI();}
function townFollowLatest(){const t=S.town.trips.filter(t=>t.finished===null).at(-1);if(t)townFollowTrip(t.id);}
function townUI(){const s=townSummary();$('townOpen').classList.toggle('active',townMode);$('townOpen').setAttribute('aria-pressed',String(townMode));$('townLive').hidden=!townMode;$('scene').classList.toggle('town-mode',townMode);$('appShell').classList.toggle('city-first',townMode);
 $('light').title='Iluminação: '+lightNow().phase+' · toque para alternar';if(!townMode)return;$('streetOverview').classList.remove('active');$('streetOverview').setAttribute('aria-pressed','false');$('cameraStatus').textContent=townFollow?'Cidade · '+townFollow:townCam.zoom<1.6?'Região · duas cidades':townCam.x>2600?'Goiânia · representação fictícia':'Nova Horizonte';$('townTransit').textContent=s.inTransit;$('townDelivered').textContent=s.delivered;$('townExited').textContent=s.exited;$('townFollow').disabled=!s.inTransit;$('townFollow').textContent=townFollow?'Seguindo '+townFollow:'Seguir última carga';const stats=roadStats();$('townRoadCount').textContent=stats.vehicles;$('townWaiting').textContent=stats.waiting;$('townLighting').textContent=lightNow().phase;$('townDay').textContent='Luz · '+LIGHT_LABELS[lightMode];
 const list=S.town.trips.slice(-5).reverse().map(t=>'<button data-trip="'+t.id+'" '+(t.finished!==null?'disabled':'')+'><b>'+t.id+' · '+t.destination+'</b><span>'+t.volumes+' vol. · '+townTripState(t)+'</span></button>').join('')||'<div><span>As cargas aparecem aqui somente depois de saírem do CD.</span></div>';
 if($('townTrips').dataset.html!==list){$('townTrips').dataset.html=list;$('townTrips').innerHTML=list;}}
$('cityTools').addEventListener('click',()=>{const open=$('cityTools').textContent.includes('▾');$('appShell').classList.toggle('city-tools-open',open);$('cityTools').setAttribute('aria-expanded',String(open));$('cityTools').textContent=open?'Ocultar controles ▴':'Controles do turno ▾';});$('townOpen').addEventListener('click',()=>openTown());$('cdFit').addEventListener('click',resetCam);$('townGoiania').addEventListener('click',()=>townFocus(3490,650,cityCompact()?9.2:5.0));$('townReturn').addEventListener('click',()=>openFlow());$('townFollow').addEventListener('click',townFollowLatest);
$('townTrips').addEventListener('click',e=>{const b=e.target.closest?.('[data-trip]');if(b)townFollowTrip(b.dataset.trip);});
$('townFit').addEventListener('click',()=>openTown(true));
$('townCenter').addEventListener('click',()=>townFocus(360,525,cityCompact()?10.0:5.8));$('townServices').addEventListener('click',()=>townFocus(1250,940,W<680?8:6));$('townHighway').addEventListener('click',()=>townFocus(2090,420,W<680?5.8:3.5));$('townPark').addEventListener('click',()=>townFocus(810,850,W<680?8:5));$('townHomes').addEventListener('click',()=>townFocus(-730,240,W<680?6:4.2));$('townDistrict').addEventListener('click',()=>townFocus(1390,365,W<680?10:6));
