const houses=[], halls=[], shops=[], trees=[];
function houseProfile(x,y,seed){
 const modern=x>1000,old=x<650&&y<650,flat=modern&&(seed%4===0||seed%7===0);
 return{flat,h:flat?24:12+seed%4*3,roof:flat?6:7+seed%5,
 wall:old?['#f9d788','#ee9277','#9ac99a','#fae7b2','#bc9bd3'][seed%5]:modern?['#e1eadb','#c4d9e6','#f4d0a1','#ccb8dc','#e5a992','#a9cbb9'][seed%6]:null,
 color:old?['#bd503c','#d48849','#a34b4b','#527e85','#9a6d47'][seed%5]:null,lawn:modern?'#a6c59b':old?'#a7c37f':'#a5c982'};
}
const civicSites=[
 {type:'municipal',name:'Prefeitura',x:289,y:130,w:56,d:41,h:32},
 {type:'church',name:'Capela da Matriz',x:383,y:128,w:37,d:47,h:54},
 {type:'school',name:'Escola das Acácias',x:294,y:1065,w:131,d:44,h:17},
 {type:'hospital',name:'Hospital Municipal',x:1105,y:884,w:136,d:63,h:31},
 {type:'fuel',name:'Posto Cerrado',x:1640,y:701,w:82,d:43,h:14}
];
const civicLots=[{x:276,y:117,w:160,d:144},{x:279,y:1054,w:165,d:113},{x:1091,y:862,w:163,d:111},{x:1628,y:685,w:110,d:88}];
const commercialRow=[
 {name:'Padaria do Largo',x:280,y:509,w:48,d:48,h:23,c:'#f0c487',a:'#b85c4e',level:true},
 {name:'Café das Acácias',x:335,y:507,w:42,d:50,h:21,c:'#b9d3b6',a:'#428b80',level:true},
 {name:'Correios da Vila',x:384,y:511,w:53,d:46,h:18,c:'#eac784',a:'#527a91'},
 {name:'Farmácia São Lucas',x:1100,y:859,w:54,d:22,h:17,c:'#e2d9c5',a:'#4b9b8e'},
 {name:'Supermercado das Flores',x:1351,y:1064,w:148,d:63,h:24,c:'#efd6a3',a:'#b66c61'}
];

function residential(x0,y0,x1,y1,seed){for(let y=y0;y+48<y1;y+=65)for(let x=x0;x+40<x1;x+=53){const i=houses.length+seed;houses.push({x:x+graphicHash(i*7)*6,y:y+graphicHash(i*11)*5,w:28+graphicHash(i*31)*8,d:29+graphicHash(i*19)*7,seed:i});}}
for(const b of [[48,55,205,265],[284,115,434,260],[50,315,215,450],[282,347,442,450],[510,315,605,451],[50,507,210,625],[273,501,437,610],[50,690,200,802],[270,690,460,805],[50,865,215,1000],[285,905,445,1003],[55,1070,194,1305],[286,1065,465,1170],[282,1230,485,1310],[1100,860,1260,985],[1100,1070,1260,1169],[1350,920,1535,985],[1355,1050,1550,1170],[1110,1234,1280,1310],[1350,1234,1550,1310],[1625,700,1750,980],[1630,1050,1750,1300]])residential(...b,houses.length+17);
for(const [x,y,w,d,h,c] of [[1037,120,100,115,26,'#c0d2d0'],[1160,125,80,105,23,'#d9c6a2'],[1325,120,210,100,29,'#a9bccb'],[1605,126,145,100,23,'#c6d1c0'],[1030,292,195,135,31,'#c1d0c6'],[1600,292,151,128,32,'#bad0d2'],[1055,490,173,100,26,'#cbd0bc'],[1300,494,227,90,28,'#b8c7ca'],[1605,487,150,130,24,'#c7bfae']])halls.push({x,y,w,d,h,c});
shops.push({x:310,y:335,w:104,d:48,h:21,c:'#e4c893',a:'#639c82',name:'Mercado Aurora'},{x:310,y:875,w:103,d:42,h:22,c:'#e6c19a',a:'#ba6d60',name:'Comércio Central'},{x:1375,y:867,w:131,d:48,h:25,c:'#c3d2ca',a:'#588b96',name:'Terminal Horizonte'},{x:530,y:140,w:71,d:64,h:24,c:'#d8bda6',a:'#b77c69'},{x:65,y:705,w:90,d:46,h:20,c:'#e2c19b',a:'#a96c50'},{x:1150,y:710,w:100,d:67,h:23,c:'#bccabb',a:'#6b9b87'});
// A winding river and broad floodplain replace the old enclosed miniature park.
const RIVER_ANCHORS=[[340,-4500],[520,-2500],[610,-1200],[640,-800],[660,-430],[695,-170],[742,15],[780,120],[755,235],[810,340],[790,475],[832,590],[845,720],[805,830],[856,965],[825,1100],[870,1230],[848,1340],[910,1560],[880,1770],[960,2070],[1035,2400],[1000,2750],[1200,4200],[940,6500]];
const RIVER=RIVER_ANCHORS.flatMap(([x,y],i)=>{
 if(i===RIVER_ANCHORS.length-1)return [[x,y]];
 const a=RIVER_ANCHORS[Math.max(0,i-1)],b=RIVER_ANCHORS[i],c=RIVER_ANCHORS[i+1],d=RIVER_ANCHORS[Math.min(i+2,RIVER_ANCHORS.length-1)];
 return Array.from({length:Math.max(4,Math.ceil((c[1]-b[1])/35))},(_,j,arr)=>{
  const t=j/Math.max(4,Math.ceil((c[1]-b[1])/35)),t2=t*t,t3=t2*t;
  return [.5*((2*b[0])+(-a[0]+c[0])*t+(2*a[0]-5*b[0]+4*c[0]-d[0])*t2+(-a[0]+3*b[0]-3*c[0]+d[0])*t3),lerp(b[1],c[1],t)];
 });
});
function riverX(y){for(let i=1;i<RIVER.length;i++)if(y<=RIVER[i][1]){const a=RIVER[i-1],b=RIVER[i];return lerp(a[0],b[0],clamp((y-a[1])/(b[1]-a[1]),0,1));}return RIVER.at(-1)[0];}
function riverPoly(width,z=.1){const w=y=>width*(.93+.11*Math.sin(y/107)+.09*Math.cos(y/173));return [...RIVER.map(([x,y])=>[x-w(y),y,z]),...RIVER.slice().reverse().map(([x,y])=>[x+w(y),y,z])];}
function roadDistance(x,y,e){const a=TN[e.a],b=TN[e.b],dx=b[0]-a[0],dy=b[1]-a[1],t=clamp(((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy),0,1);return Math.hypot(x-a[0]-dx*t,y-a[1]-dy*t);}
// Fill the large urban blocks with individually shaped lots, leaving the natural corridor untouched.
const occupied=[...halls,...shops,...civicLots,...commercialRow,{x:272,y:499,w:173,d:100},{x:1280,y:270,w:260,d:180},{x:532,y:875,w:108,d:95},{x:1625,y:866,w:105,d:105}];
function clearLot(b,others){return !others.some(o=>b.x<o.x+o.w+10&&b.x+b.w+10>o.x&&b.y<o.y+o.d+15&&b.y+b.d+15>o.y);}
for(let i=houses.length-1;i>=0;i--){const b=houses[i];if(!clearLot(b,occupied)||TE.some(e=>roadDistance(b.x+b.w/2,b.y+b.d/2,e)<e.width/2+Math.hypot(b.w,b.d)*.48+7))houses.splice(i,1);}
for(const [x0,y0,x1,y1] of [[42,45,620,625],[40,680,605,1308],[1040,685,1755,1308]]){
 for(let y=y0;y+43<y1;y+=48)for(let x=x0;x+34<x1;x+=42){const n=Math.round(x*31+y*17),b={x:x+graphicHash(n)*4,y:y+graphicHash(n+3)*3,w:24+graphicHash(n+6)*6,d:24+graphicHash(n+9)*7,seed:n};
 if(Math.abs(b.x-riverX(b.y))<178||!clearLot(b,[...houses,...occupied])||TE.some(e=>roadDistance(b.x+b.w/2,b.y+b.d/2,e)<e.width/2+Math.hypot(b.w,b.d)*.48+8))continue;
 houses.push(b);}
}
// Infill existing developed blocks with small homes, not a new rectangular grid.
const smallLots=[];
for(const [x0,y0,x1,y1] of [[40,45,615,625],[40,680,605,1308],[1040,685,1755,1308]]){
 for(let yc=y0+20;yc<y1-20;yc+=31)for(let xc=x0+15;xc<x1-20;xc+=31){
  const seed=Math.round(330001+xc*31+yc*17),w=20+graphicHash(seed)*5,d=22+graphicHash(seed+4)*5,x=xc-w/2+graphicHash(seed+9)*4,y=yc-d/2+graphicHash(seed+13)*4;
  const b={x,y,w,d,seed},cx=x+w/2,cy=y+d/2,r=Math.hypot(w,d)*.5;
  if(Math.abs(cx-riverX(cy))<165||!clearLot(b,[...houses,...occupied])||TE.some(e=>roadDistance(cx,cy,e)<e.width*.5+r+7))continue;
  if(!TE.some(e=>roadDistance(cx,cy,e)<e.width*.5+62))continue;
  smallLots.push({b,rank:graphicHash(seed+17)});
 }}
smallLots.sort((a,b)=>a.rank-b.rank);
let infillCount=0;for(const {b} of smallLots){if(infillCount>=72)break;if(clearLot(b,[...houses,...occupied])){houses.push(b);infillCount++;}}
// New lots sit inside irregular rotated blocks. Reject any plot close to an actual road.
function lotPoint(b,x,y){const a=b.rot||0,c=Math.cos(a),d=Math.sin(a);return[b.x+x*c-y*d,b.y+x*d+y*c];}
for(const b of districtLots){const [x,y]=lotPoint(b,b.w/2,b.d/2);if(!TE.some(e=>roadDistance(x,y,e)<e.width/2+Math.hypot(b.w,b.d)*.47+3))houses.push(b);}
for(const b of districtHalls)halls.push(b);halls.push({x:4205,y:480,w:110,d:58,h:23,c:'#a9bccb',rot:.02,name:'Terminal Goiânia'});
const centerOf=b=>lotPoint(b,b.w/2,b.d/2);
const fitsRibbon=(b)=>{
 const [x,y]=centerOf(b),r=Math.hypot(b.w,b.d)/2;
 return Math.abs(x-riverX(y))>175&&!TE.some(e=>roadDistance(x,y,e)<e.width/2+r+8)&&
  ![...houses,...halls,...occupied].some(o=>{const c=centerOf(o);return Math.hypot(c[0]-x,c[1]-y)<r+Math.hypot(o.w,o.d)/2+8;});
};
for(const e of TE.filter(e=>e.width>=23&&e.width<40)){
 const a=TN[e.a],b=TN[e.b],dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy);
 if(len<170||!([e.a,e.b].some(id=>/^(jo[ABC]|cb[AB]|northLink|southLink|westOut)/.test(id))))continue;
 const angle=Math.atan2(dy,dx);
 for(let k=45;k<len-40;k+=48)for(const side of [-1,1]){
  const seed=Math.round(90000+a[0]*19+a[1]*27+k*113+side*101),w=25+graphicHash(seed)*8,d=27+graphicHash(seed+9)*6;
  if(graphicHash(seed+3)<.16)continue;
  const x=a[0]+dx*k/len-Math.sin(angle)*side*(e.width/2+22+graphicHash(seed+6)*8),y=a[1]+dy*k/len+Math.cos(angle)*side*(e.width/2+22+graphicHash(seed+6)*8);
  const rot=angle+(side===1?0:Math.PI),lot={x:x-Math.cos(rot)*w/2,y:y-Math.sin(rot)*w/2,w,d,rot,seed,zone:'ribbon'};
  if(fitsRibbon(lot))houses.push(lot);
 }
}
// Riparian vegetation and native groves, with road clearances and no building placement conflicts.
const groveCenters=[[-1040,-410],[-1270,1420],[-630,1760],[370,-360],[610,1550],[1100,-600],[1970,1170],[2000,2140],[2600,1120]];
function addLandscapeTree(x,y,i,r){
 if(Math.abs(x-riverX(y))<48||TE.some(e=>roadDistance(x,y,e)<e.width/2+14)||[...houses,...halls,...occupied].some(b=>{const q=centerOf(b);return Math.hypot(q[0]-x,q[1]-y)<Math.hypot(b.w,b.d)/2+11;}))return;
 trees.push({x,y,r,seed:i});
}
for(let i=0;i<240;i++){const y=-760+graphicHash(i*37+301)*3050,side=i%2?1:-1,x=riverX(y)+side*(61+graphicHash(i*43+999)*98);addLandscapeTree(x,y,700+i,7+graphicHash(i*171+23)*10);}
for(let j=0;j<groveCenters.length;j++)for(let i=0;i<42;i++){
 const [cx,cy]=groveCenters[j],a=TAU*graphicHash(j*221+i*17+12),r=Math.sqrt(graphicHash(j*331+i*71+51))*165;
 addLandscapeTree(cx+r*Math.cos(a),cy+r*.68*Math.sin(a),1000+j*100+i,8+graphicHash(i*133+j)*9);
}
for(let i=0;i<410;i++){const y=25+graphicHash(i*37+3)*1300,x=riverX(y)+(graphicHash(i*43+9)-.5)*300;if(Math.abs(x-riverX(y))<45||TE.some(e=>roadDistance(x,y,e)<e.width/2+15))continue;trees.push({x,y,r:5+graphicHash(i*23)*7,seed:i});}
for(let i=0;i<160;i++){const x=35+graphicHash(i*67)*1730,y=35+graphicHash(i*97+7)*1280;if(TE.some(e=>roadDistance(x,y,e)<e.width*.5+10)||[...houses,...occupied].some(b=>x>b.x-15&&x<b.x+b.w+15&&y>b.y-15&&y<b.y+b.d+17)||Math.abs(x-riverX(y))<50)continue;trees.push({x,y,r:4+graphicHash(i*19)*5,seed:i+10});}
for(const z of DISTRICTS)for(const block of z.blocks)if(z.metro){const [i,j]=[block.i,block.j];for(const [dx,dy] of [[17,z.dy-28],[z.dx-25,z.dy-28]]){const [x,y]=zonePoint(z,(i-z.cols/2)*z.dx+dx,(j-z.rows/2)*z.dy+dy);trees.push({x,y,r:6+graphicHash(z.seed+i*9+j*5)*5,seed:z.seed+i*13+j});}}
for(const z of DISTRICTS)for(const block of z.blocks)if(block.park){const q=block.pts.reduce((a,p)=>[a[0]+p[0]/4,a[1]+p[1]/4],[0,0]);for(let i=0;i<6;i++){const a=i*TAU/6;trees.push({x:q[0]+Math.cos(a)*36,y:q[1]+Math.sin(a)*30,r:7+graphicHash(z.seed+i)*4,seed:z.seed+i});}}
// Site furniture and small vegetation are immutable world assets, independent of routes.
const vergeTrees=[],townLamps=[];
for(const e of TE){const a=TN[e.a],b=TN[e.b],dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy);if(len<40)continue;
 const seed=Math.round(a[0]*19+a[1]*31+b[0]*7);
 const side=graphicHash(seed)>.5?1:-1;
 for(let k=25;k<len-20;k+=e.width>=28?70:86){
  const x=a[0]+dx*k/len-dy/len*side*(e.width*.5+5),y=a[1]+dy*k/len+dx/len*side*(e.width*.5+5);
  if(Math.abs(x-riverX(y))<35||TE.some(q=>q!==e&&roadDistance(x,y,q)<q.width/2+3))continue;
  townLamps.push({x,y,a:Math.atan2(dy,dx),side,seed:seed+k});
 }
 for(let k=38;k<len-25;k+=67){if(graphicHash(seed+k)<.32)continue;
  const x=a[0]+dx*k/len-dy/len*(-side)*(e.width*.5+11),y=a[1]+dy*k/len+dx/len*(-side)*(e.width*.5+11);
  if(Math.abs(x-riverX(y))<55||TE.some(q=>roadDistance(x,y,q)<q.width/2+6)||[...houses,...halls,...occupied,...metroTowers].some(b=>{const c=centerOf(b);return Math.hypot(x-c[0],y-c[1])<Math.hypot(b.w,b.d)/2+9;}))continue;
  vergeTrees.push({x,y,r:4.7+graphicHash(seed+k+3)*3,seed:Math.abs(seed+k)});
 }}
const TOWN_BUILDINGS=()=>[...houses.map(b=>({...b,...houseProfile(b.x,b.y,b.seed)})),...halls,...shops,...civicSites,...commercialRow,...metroTowers,{x:1290,y:277,w:236,d:121,h:34}];
let townMaskKey='',townMasks=[];
function convexHull(points){
 const pts=points.slice().sort((a,b)=>a.x-b.x||a.y-b.y),cross=(o,a,b)=>(a.x-o.x)*(b.y-o.y)-(a.y-o.y)*(b.x-o.x);
 const lower=[],upper=[];for(const p of pts){while(lower.length>=2&&cross(lower.at(-2),lower.at(-1),p)<=0)lower.pop();lower.push(p);}
 for(const p of pts.slice().reverse()){while(upper.length>=2&&cross(upper.at(-2),upper.at(-1),p)<=0)upper.pop();upper.push(p);}return lower.slice(0,-1).concat(upper.slice(0,-1));
}
function ensureTownMasks(p,key){
 if(townMaskKey===key)return;townMaskKey=key;
 townMasks=TOWN_BUILDINGS().map(b=>{
  const points=[];for(const x of [0,b.w])for(const y of [0,b.d])for(const z of [0,b.h]){const q=lotPoint(b,x,y);points.push(p.p(q[0],q[1],z));}
  if(b.roof)for(const y of [-2,b.d+2]){const q=lotPoint(b,b.w/2,y);points.push(p.p(q[0],q[1],b.h+b.roof));}
  const hull=convexHull(points);return{hull,depth:Math.max(...[lotPoint(b,0,0),lotPoint(b,b.w,0),lotPoint(b,0,b.d),lotPoint(b,b.w,b.d)].map(q=>townDepth(...q))),left:Math.min(...hull.map(v=>v.x)),right:Math.max(...hull.map(v=>v.x)),top:Math.min(...hull.map(v=>v.y)),bottom:Math.max(...hull.map(v=>v.y))};
 }).filter(b=>b.right>-40&&b.left<W+40&&b.bottom>-40&&b.top<H+40);
}
function withTownDepth(p,x,y,span,height,draw){
 const q=p.p(x,y),margin=span*p.s,top=q.y-height*p.s-margin,bottom=q.y+margin,left=q.x-margin,right=q.x+margin,depth=townDepth(x,y),g=p.g;
 const masks=townMasks.filter(b=>depth<b.depth-.1&&left<b.right&&right>b.left&&top<b.bottom&&bottom>b.top);if(!masks.length){draw();return;}
 g.save();for(const b of masks){g.beginPath();g.rect(-1,-1,W+2,H+2);b.hull.forEach((q,i)=>i?g.lineTo(q.x,q.y):g.moveTo(q.x,q.y));g.closePath();g.clip('evenodd');}
 draw();g.restore();
}
function roadStrip(p,a,b,w,c,z=.2){const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy),x=-dy/l*w/2,y=dx/l*w/2;p.face([[a[0]+x,a[1]+y,z],[b[0]+x,b[1]+y,z],[b[0]-x,b[1]-y,z],[a[0]-x,a[1]-y,z]],c);}
function roadDisk(p,x,y,r,c,z){p.face(Array.from({length:16},(_,i)=>[x+Math.cos(i*TAU/16)*r,y+Math.sin(i*TAU/16)*r,z]),c);}
const scenicTrees=[];
for(let i=0;i<170;i++){const x=-1410+graphicHash(i*71+9)*6420,y=-770+graphicHash(i*53+17)*3060;if((x>-40&&x<1820&&y>-40&&y<1350)||DISTRICTS.some(z=>Math.hypot(x-z.cx,y-z.cy)<Math.max(z.cols*z.dx,z.rows*z.dy)*.66)||TE.some(e=>roadDistance(x,y,e)<e.width/2+18)||Math.abs(x-riverX(y))<150)continue;scenicTrees.push({x,y,r:8+graphicHash(i*11)*12,seed:i});}
const roadCorners=Object.entries(TN).filter(([id])=>adjacency[id].length>=2).map(([id,[x,y]])=>({x,y,r:Math.max(...TE.filter(e=>e.a===id||e.b===id).map(e=>e.width))/2}));
function visibleRoad(p,a,b,width){return p.visible(Math.min(a[0],b[0])-width,Math.min(a[1],b[1])-width,Math.abs(a[0]-b[0])+2*width,Math.abs(a[1]-b[1])+2*width);}
function drawTownBase(g){const p=new TownPainter(g);g.setTransform(DPR,0,0,DPR,0,0);const bg=g.createLinearGradient(0,0,W,H);bg.addColorStop(0,'#e6ead5');bg.addColorStop(1,'#a9c5a4');g.fillStyle=bg;g.fillRect(0,0,W,H);
 // Broad countryside continues around the built-up areas. Terrain has no square city border.
 p.plate(-6200,-5700,14000,13000,'#b7c99a',-.2);
 const fields=[
  [[-1420,-830],[-530,-830],[-450,-340],[-1240,-190]], [[-280,-830],[680,-830],[690,-300],[80,-135]], [[-1450,830],[-1070,940],[-920,1700],[-1450,1940]],
  [[-1100,1570],[-480,1480],[-270,2130],[-960,2350]], [[-150,2190],[590,2165],[830,2410],[-130,2500]], [[1060,2200],[1540,2160],[1930,2400],[1170,2560]],
  [[2160,-800],[2730,-830],[2750,-200],[2310,-60]], [[2370,200],[2840,190],[2910,850],[2450,1000]], [[2480,1160],[2860,1090],[2920,2110],[2440,2230]],
  [[-95,-620],[540,-450],[490,-40],[10,-120]], [[-1380,540],[-1230,525],[-1110,855],[-1360,890]], [[900,-800],[1190,-780],[1210,-330],[940,-330]]
 ];
 for(let i=0;i<fields.length;i++){const f=fields[i],c=['#a7bc86','#c8c48a','#9eb77b','#c1c58b'][i%4];p.face(f.map(a=>[...a,-.12]),c);if(i%2&&p.s>.14){const a=f[0],b=f[1],d=f[3],e=f[2];for(let t=.1;t<.96;t+=.13)p.line([[lerp(a[0],b[0],t),lerp(a[1],b[1],t),-.09],[lerp(d[0],e[0],t),lerp(d[1],e[1],t),-.09]],'#acb77d',Math.max(.55,p.s*.9));}}
 // Former core is only one district; its neighborhoods now have irregular urban edges.
 for(const [pts,c] of [[[[35,55],[605,34],[660,490],[565,655],[45,622]],'#b7ca88'],[[[38,689],[495,669],[645,855],[586,1120],[504,1310],[55,1318],[24,978]],'#b2c989'],[[[1015,45],[1708,30],[1790,235],[1755,620],[1060,606],[982,270]],'#c4c8b4'],[[[1050,703],[1735,664],[1770,1010],[1715,1310],[1080,1320],[1005,1030]],'#b8cc91']])p.face(pts.map(q=>[...q,.09]),c);
 // Each generated block has a non-square footprint and its own orientation / pavement.
 for(const b of districtBlocks){const q=b.pts.reduce((a,v)=>[a[0]+v[0]/4,a[1]+v[1]/4],[0,0]),c=b.park?'#a2bf87':b.z.industrial?'#c8cabe':['#c5d0a2','#c6ce9b','#bcd09c'][(b.i+b.j)%3];p.face(b.pts.map(v=>[lerp(v[0],q[0],.05),lerp(v[1],q[1],.05),.1]),c);if(b.park){roadDisk(p,q[0],q[1],25,'#e0d2ac',.17);roadDisk(p,q[0],q[1],18,'#a7b998',.19);}}
 // Scenic roadside vegetation was generated once during world assembly.
 for(const t of scenicTrees)p.tree(t.x,t.y,t.r,t.seed);
 p.face(riverPoly(154,.12),'#8eb578');p.face(riverPoly(87,.13),'#a9c68a');const q=p.p(740,200),v=p.p(905,1100),water=g.createLinearGradient(q.x,q.y,v.x,v.y);water.addColorStop(0,'#76bec2');water.addColorStop(.5,'#5ba8b4');water.addColorStop(1,'#79c0bd');p.face(POND,water,'#b9d1ad',.7);
 if(p.s>.22&&graphicsMode!=='light'){for(let i=0;i<110;i++){const yy=-750+graphicHash(i*83+11)*3050,xx=riverX(yy)+(graphicHash(i*123+19)-.5)*48;if(!p.visible(xx-5,yy-5,10,10))continue;p.line([[xx-3,yy,.19],[xx+4,yy+1.1,.19]],i%2?'#def7e15d':'#3e889e44',Math.max(.6,p.s*.8));}}

 for(let i=0;i<160;i++){const x=28+graphicHash(i*7+9)*1740,y=28+graphicHash(i*9+23)*1290;if(Math.abs(x-riverX(y))>40)p.plate(x,y,5+graphicHash(i+8)*13,2+graphicHash(i+11)*5,i%2?'#9db77975':'#dbe2ad7a',.15);}
 // Civic square, distinctive stone pattern and formal gardens from imaginary interior towns.
 p.plate(276,117,160,144,'#d8cba8',.18);
 p.plate(286,188,140,67,'#e6d7b6',.19);
 p.plate(293,193,126,54,'#b5c69a',.21);
 p.plate(351,188,12,67,'#f1e2c0',.24);p.plate(286,215,140,10,'#f1e2c0',.24);
 p.plate(298,198,31,14,'#8cb17a',.25);p.plate(385,198,27,14,'#8cb17a',.25);
 p.plate(298,230,31,12,'#8cb17a',.25);p.plate(385,230,27,12,'#8cb17a',.25);
 roadDisk(p,357,220,14,'#bac4b6',.29);roadDisk(p,357,220,11,'#6eafba',.32);p.circle(357,220,.34,7,4,'#9bd3cf','#e6ebc8');
 p.plate(272,499,173,100,'#d4ccb3',.2);p.plate(278,565,160,23,'#e8d8b4',.22);
 p.plate(279,1054,165,113,'#d4c8a6',.21);p.plate(294,1125,131,31,'#82ad85',.23);p.line([[296,1127,.3],[423,1127,.3],[423,1154,.3],[296,1154,.3],[296,1127,.3]],'#ffefd1',.9);p.line([[359,1127,.3],[359,1154,.3]],'#ffefd1',.8);
 p.plate(1091,862,163,111,'#c6d0c1',.2);p.plate(1110,950,130,19,'#a6b5ae',.22);for(let x=1112;x<1238;x+=14)p.line([[x,952,.3],[x,967,.3]],'#f7edcf',.6);
 p.plate(1628,685,110,88,'#a7b4ab',.21);p.plate(1634,752,94,14,'#c9c8b3',.23);
 p.plate(1340,1055,171,91,'#bac3b3',.21);p.plate(1353,1130,145,13,'#a6b2ad',.24);
 // Footpaths along the west bank and the new civic/commercial pedestrian-only lanes.
 for(const [i,j] of PED_EDGES)roadStrip(p,PED_NODES[i],PED_NODES[j],8,'#e8d8ab',.17);
 // Municipal recreation areas: distinct urban landmarks, not cloned map features.
 p.plate(532,875,108,95,'#83b171',.18);p.plate(541,886,90,67,'#668f77',.19);
 p.line([[544,889,.23],[628,889,.23],[628,950,.23],[544,950,.23],[544,889,.23]],'#f5f1d9',1.2);p.line([[586,889,.23],[586,950,.23]],'#f5f1d9',.9);roadDisk(p,586,919,10,'#83ad80',.23);
 p.plate(1625,866,105,105,'#97b982',.18);p.plate(1633,874,89,88,'#ddd1ad',.2);p.plate(1640,881,75,74,'#a9c889',.22);p.plate(1672,874,10,88,'#e6d8b4',.24);p.plate(1633,912,89,9,'#e6d8b4',.24);
 // Beyond the simulation boundary, the highway continues into the wider region visually.
 for(const [id,next] of [['hwyN',[1380,-3200]],['hwyS',[2650,4550]]]){const a=TN[id],w=id==='hwyE'?30:42;roadStrip(p,a,next,w+9,'#dad9c2',.18);roadStrip(p,a,next,w,'#647d82',.22);const len=Math.hypot(next[0]-a[0],next[1]-a[1]);for(let k=8;k<len-10;k+=36){const f=k/len,t=(k+12)/len;p.line([[lerp(a[0],next[0],f),lerp(a[1],next[1],f),.25],[lerp(a[0],next[0],t),lerp(a[1],next[1],t),.25]],'#f1e7ba',Math.max(.55,p.s*.9));}}
 for(const e of TE){const a=TN[e.a],b=TN[e.b];if(visibleRoad(p,a,b,e.width+9))roadStrip(p,a,b,e.width+9,'#e0d3b0',.18);}
 for(const e of TE){const a=TN[e.a],b=TN[e.b];if(visibleRoad(p,a,b,e.width+9))roadStrip(p,a,b,e.width,weatherMode==='rain'?(e.width>=28?'#536b78':'#627987'):(e.width>=40?'#435b67':e.width>=28?'#526a75':'#607681'),.22);}
 for(const e of TE){const a=TN[e.a],b=TN[e.b],dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy);if(p.s<.19||!p.visible(Math.min(a[0],b[0])-20,Math.min(a[1],b[1])-20,Math.abs(dx)+40,Math.abs(dy)+40))continue;
  if(p.s>.3&&graphicsMode!=='light'){for(const side of [-1,1]){const off=side*(e.width*.5+1.2),xx=-dy/len*off,yy=dx/len*off;p.line([[a[0]+xx,a[1]+yy,.225],[b[0]+xx,b[1]+yy,.225]],'#f4e8cb',Math.max(.55,p.s*.7));}}
  // Deterministic asphalt seams and broad wet sheen, confined to the road itself.
  const wet=weatherMode==='rain',off=e.width*.29,r=Math.atan2(dy,dx);
  for(let k=14;k<len-14;k+=wet?31:58){const t=k/len,x=a[0]+dx*t,y=a[1]+dy*t;const mark=graphicHash(Math.round(x*17+y*29));
   if(wet){const q=p.p(x,y,.23),v=p.p(x+Math.cos(r)*16,y+Math.sin(r)*16,.23),g=p.g.createLinearGradient(q.x,q.y,v.x,v.y);g.addColorStop(0,'#c0dfff00');g.addColorStop(.5,mark>.5?'#c6e7ff39':'#e7f0eb22');g.addColorStop(1,'#c0dfff00');roadStrip(p,[x-Math.cos(r)*12,y-Math.sin(r)*12],[x+Math.cos(r)*12,y+Math.sin(r)*12],e.width*.60,g,.235);}
   else if(mark>.53&&p.s>.38)p.line([[x-Math.sin(r)*off,y+Math.cos(r)*off,.235],[x+Math.sin(r)*off,y-Math.cos(r)*off,.235]],'#3c586219',Math.max(.4,p.s*.38));
  }
 }

 for(const e of TE){const a=TN[e.a],b=TN[e.b],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy);if(!visibleRoad(p,a,b,e.width+9))continue;for(let d=18;d<l-18;d+=24){const f=d/l,k=Math.min(10,l-d-10)/l;p.line([[a[0]+dx*f,a[1]+dy*f,.25],[a[0]+dx*(f+k),a[1]+dy*(f+k),.25]],'#f1e7ba',Math.max(.55,p.s*.9));}}
 for(const {x,y,r} of roadCorners)if(p.visible(x-r,y-r,2*r,2*r))roadDisk(p,x,y,r,weatherMode==='rain'?'#657c88':'#7a8d90',.26);
 // Distinct highway shoulder lines and lane markings follow the actual road graph.
 for(const e of TE.filter(e=>e.width>=40)){const a=TN[e.a],b=TN[e.b],dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy);for(const side of [-1,1]){const off=side*(e.width/2-3),ox=-dy/len*off,oy=dx/len*off;p.line([[a[0]+ox,a[1]+oy,.27],[b[0]+ox,b[1]+oy,.27]],'#f2ead4',Math.max(.65,p.s*1.1));}}
 // Painted crossings before the main public spaces, plus arterial lane markings.
 for(const [x,y] of [[260,270],[490,270],[245,500],[470,500],[1080,801],[1310,801],[1450,1011]])for(let i=0;i<6;i++)p.plate(x-7+i*2.8,y-2,1.5,4,'#f8f2d8',.31);
 // Marked bus stops share the same route distances as the dwell logic.
 for(const i of [2,7])for(const d of busStops(ambientRoutes[i])){const q=townAlong(ambientRoutes[i],d),dx=Math.cos(q.a),dy=Math.sin(q.a),x=q.x-dy*7,y=q.y+dx*7;p.line([[x-dx*7,y-dy*7,.32],[x+dx*7,y+dy*7,.32]],'#edcd6e',Math.max(.9,p.s*1.1));const bx=q.x-dy*19,by=q.y+dx*19;if(p.visible(bx-4,by-4,8,8,9)){p.box(bx,by,0,.8,.8,8,'#526d72');p.box(bx-1.4,by-.5,6,3.5,1.3,3,'#4d9c8f');p.circle(bx+.2,by,7.5,.8,.8,'#f4e8bc');}}
 // Bridge rails are attached to the two cross-river links; vehicles stay on their graph.
 for(const [id1,id2] of [['r1','r2'],['r2','east1'],['swd','swe']]){const a=TN[id1],b=TN[id2],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy);for(const side of [-1,1]){const off=side*16,x=-dy/l*off,y=dx/l*off;p.line([[a[0]+x,a[1]+y,5],[b[0]+x,b[1]+y,5]],'#c5b99a',Math.max(1,p.s*1.8));}}
 // Freight yard and parking lots, independent from the simulated CD floorplan.
 p.plate(1282,268,252,181,'#c5c9bd',.28);p.plate(1290,399,240,49,'#9caeaa',.29);
 for(let i=0;i<12;i++){const x=1300+i*18;p.line([[x,417,.3],[x,443,.3]],'#e8e0bb',.8);}
 p.plate(1033,505,170,88,'#b7bdb1',.28);p.plate(1612,432,135,19,'#b7bdb1',.28);
 for(let i=0;i<8;i++){const x=1618+i*15;p.line([[x,433,.31],[x,450,.31]],'#eee4c7',.7);}
 const objs=[];const buildingDepth=b=>Math.max(...[lotPoint(b,0,0),lotPoint(b,b.w,0),lotPoint(b,0,b.d),lotPoint(b,b.w,b.d)].map(q=>townDepth(...q)));for(const h of houses){p.rotated(h,()=>p.cast(h.x,h.y,h.w,h.d,houseProfile(h.x,h.y,h.seed).h+houseProfile(h.x,h.y,h.seed).roof));objs.push({order:buildingDepth(h),fn:()=>p.rotated(h,()=>p.house(h.x,h.y,h.w,h.d,h.seed))});}
 for(const b of halls){p.rotated(b,()=>p.cast(b.x,b.y,b.w,b.d,b.h));objs.push({order:buildingDepth(b),fn:()=>p.rotated(b,()=>{if(!p.visible(b.x,b.y,b.w,b.d,b.h))return;p.box(b.x,b.y,0,b.w,b.d,b.h,b.c);p.box(b.x-2,b.y-2,b.h,b.w+4,b.d+4,3,b.c==='#d9c6a2'?'#b18a72':b.c==='#a9bccb'?'#718ea6':'#799ca6');for(let x=b.x+10;x<b.x+b.w-9;x+=23){p.plate(x,b.y+9,9,b.d-18,'#c2d8d7',b.h+3.1);if(p.s>.32)p.windowY(x,b.y+b.d+.1,3,13,9);}})});}
 for(const b of metroTowers){p.rotated(b,()=>p.cast(b.x,b.y,b.w,b.d,b.h));objs.push({order:buildingDepth(b),fn:()=>p.rotated(b,()=>{if(!p.visible(b.x,b.y,b.w,b.d,b.h))return;
   p.box(b.x-3,b.y-3,0,b.w+6,b.d+6,5,'#81979b');p.box(b.x,b.y,5,b.w,b.d,b.h-5,b.c);
   p.box(b.x-1,b.y-1,b.h,b.w+2,b.d+2,3,'#f2e3c4');
   p.box(b.x+7,b.y+8,b.h+3,b.w-14,b.d-16,4,'#769393');
   if(p.s>.22){p.box(b.x+8,b.y+9,b.h+7,11,10,3,'#a3b7b9');p.plate(b.x+b.w*.49,b.y+10,b.w*.33,b.d*.45,'#587c89',b.h+7.2);p.line([[b.x+3,b.y+b.d+.2,9],[b.x+b.w-3,b.y+b.d+.2,9]],'#efdfb9',Math.max(.65,p.s));}
   if(p.s>.42){for(let x=b.x+3;x<b.x+b.w;x+=11)p.line([[x,b.y+b.d+.18,5],[x,b.y+b.d+.18,b.h-4]],'#dce7dd88',Math.max(.50,p.s*.6));for(let z=15;z<b.h-4;z+=20)p.line([[b.x+b.w+.2,b.y+4,z],[b.x+b.w+.2,b.y+b.d-3,z]],'#4c717d88',Math.max(.55,p.s*.65));}
   if(p.s>.25){for(let z=11;z<b.h-8;z+=10){for(let x=b.x+5;x<b.x+b.w-5;x+=12)p.windowY(x,b.y+b.d+.1,z,7,4);}}
   else{for(let z=18;z<b.h-6;z+=18)p.line([[b.x+2,b.y+b.d+.2,z],[b.x+b.w-2,b.y+b.d+.2,z]],'#6b929e',.65);}
  })});}
 for(const b of civicSites){p.cast(b.x,b.y,b.w,b.d,b.h);objs.push({order:townDepth(b.x+b.w,b.y+b.d),fn:()=>{if(p.visible(b.x,b.y,b.w,b.d,b.h))p[b.type](b);}});}
 for(const b of commercialRow){p.cast(b.x,b.y,b.w,b.d,b.h);objs.push({order:townDepth(b.x+b.w,b.y+b.d),fn:()=>{if(p.visible(b.x,b.y,b.w,b.d,b.h))p.commerce(b);}});}
 for(const [x,y] of [[291,193],[423,193],[291,246],[423,246],[272,576],[443,576],[1120,977],[1240,977]])objs.push({order:townDepth(x,y),fn:()=>p.palm(x,y,18)});
 objs.push({order:townDepth(401,237),fn:()=>{if(p.visible(388,224,26,26,17))p.pavilion(401,237);}});
 for(const [x,y] of [[304,212],[410,212],[340,239],[373,239]])objs.push({order:townDepth(x,y),fn:()=>{p.box(x-4,y,0,8,2,2,'#bc946b');p.box(x-4,y+1.4,2,8,.6,2,'#a48364');}});
 for(const [x,y,c] of [[300,581,'#c66c5e'],[327,581,'#e9b960'],[354,581,'#679b89'],[381,581,'#8e92b1']])objs.push({order:townDepth(x,y),fn:()=>{if(!p.visible(x,y,12,7,9))return;p.box(x,y,0,11,5,3,'#b68d67');for(const xx of [x,x+10])p.box(xx,y,3,.65,.65,5,'#eee2c6');p.face([[x-1,y-1,8],[x+12,y-1,8],[x+12,y+6,6],[x-1,y+6,6]],c,'#9a7f67');}});
 for(const b of shops){p.cast(b.x,b.y,b.w,b.d,b.h);objs.push({order:townDepth(b.x+b.w,b.y+b.d),fn:()=>p.store(b.x,b.y,b.w,b.d,b.h,b.c,b.a)});}
 
 p.plate(1409,418,12,29,'#728b90',.31);p.line([[1405,444,.32],[1425,444,.32]],'#f3e1a3',1.2);
 for(const [x,y] of [[677,789],[680,856],[725,955]]){p.plate(x-8,y-7,16,14,'#dfd1a4',.2);p.box(x-5,y,.21,10,3,2,'#b08758');p.box(x-5,y+2.5,2,10,.8,3,'#b08758');}
 p.cast(1293,280,230,115,32);objs.push({order:townDepth(1523,395),fn:()=>{if(p.visible(1290,277,236,170,35))p.warehouse();}});
 for(const t of vergeTrees)if(p.visible(t.x-8,t.y-8,16,16,26))objs.push({order:townDepth(t.x,t.y),fn:()=>p.tree(t.x,t.y,t.r,t.seed)});
 if(p.s>.25&&graphicsMode!=='light')for(const t of townLamps){if(!p.visible(t.x-8,t.y-8,16,16,12))continue;
  const nx=Math.sin(t.a)*t.side,ny=-Math.cos(t.a)*t.side;objs.push({order:townDepth(t.x,t.y),fn:()=>{p.soft(t.x,t.y,2.4,1.6,.25);p.box(t.x-.45,t.y-.45,0,.9,.9,11,'#6e8384','#51686c');
  p.line([[t.x,t.y,10.4],[t.x+nx*4,t.y+ny*4,11]],'#647b80',Math.max(.7,p.s*.8));
  p.box(t.x+nx*4-1,t.y+ny*4-.6,10.8,2,1.2,.55,'#d3ded2');}});
 }
 for(const t of trees)objs.push({order:townDepth(t.x,t.y),fn:()=>p.tree(t.x,t.y,t.r,t.seed)});
 objs.sort((a,b)=>a.order-b.order);for(const o of objs){p.objectDepth=o.order;o.fn();}p.objectDepth=null;
 for(const [x,y,c] of [[1120,959,'#e8dfc0'],[1148,960,'#c77f6a'],[1190,958,'#63838d'],[1220,958,'#f0e7cd'],[1652,758,'#d58c60'],[1696,760,'#748798'],[1380,1137,'#dfb970'],[1406,1137,'#78929d'],[1474,1137,'#b47670']])if(p.visible(x-8,y-6,16,12,6))p.vehicle(x,y,Math.PI/2,'car',c);
 for(const [x,y,c] of [[1318,410,'#d08354'],[1355,410,'#3d8b92'],[1464,410,'#7b9a82'],[1500,410,'#d8ad69']])if(p.visible(x-15,y-15,30,30,10))p.vehicle(x,y,Math.PI/2,'truck',c);
 return p.emissive;
}
const POND=riverPoly(32,.16);
const TOWN_COLORS=['#db8269','#4d939e','#e8bd62','#ebe1c7','#798caf','#6caa86','#b680a0'];
// Small pedestrian graph over the park's paths; Dijkstra picks node route, not a decorative teleport.
const PED_NODES=[[675,755],[675,815],[675,875],[700,920],[700,770],[740,920],[752,965],[708,980],[665,950],[289,215],[337,204],[425,204],[357,190],[337,250],[282,570],[335,570],[385,570],[436,570]];
const PED_EDGES=[[0,1],[1,2],[2,3],[2,4],[3,5],[5,6],[6,7],[6,8],[9,10],[10,11],[10,12],[10,13],[14,15],[15,16],[16,17]];
function pedestrianRoute(start,end){
 const d=PED_NODES.map(()=>Infinity),prev=PED_NODES.map(()=>-1),seen=new Set();d[start]=0;
 for(let k=0;k<PED_NODES.length;k++){let u=-1;for(let i=0;i<d.length;i++)if(!seen.has(i)&&(u===-1||d[i]<d[u]))u=i;if(u<0||!Number.isFinite(d[u]))break;if(u===end)break;seen.add(u);
  for(const [a,b] of PED_EDGES){const v=a===u?b:b===u?a:-1;if(v<0)continue;const len=Math.hypot(PED_NODES[v][0]-PED_NODES[u][0],PED_NODES[v][1]-PED_NODES[u][1]);if(d[u]+len<d[v]){d[v]=d[u]+len;prev[v]=u;}}
 }
 if(!Number.isFinite(d[end]))return null;const path=[];for(let v=end;v!==-1;v=prev[v]){path.push(PED_NODES[v]);if(v===start)break;}return townRoute(path.reverse());
}
const WALKERS=Array.from({length:20},(_,i)=>{const pairs=[[0,7],[3,6],[8,4],[9,11],[12,13],[9,13],[14,17],[15,17]],pair=i<8?pairs[i%3]:pairs[3+(i-8)%5],route=pedestrianRoute(...pair);return{route,color:TOWN_COLORS[i%7],skin:['#b7805c','#e5b38c','#9a674c','#dca781'][i%4],hair:['#684d45','#3f454a','#7e604b'][i%3],offset:i*37,speed:1.8+i*.06};});
function walkerPose(w,t=S.t){const phase=(t*w.speed+w.offset)%(w.route.length*2+12),back=phase>w.route.length+6;
 const distance=back?clamp(2*w.route.length+6-phase,0,w.route.length):Math.min(phase,w.route.length),p=townAlong(w.route,distance);
 return {...w,...p,a:p.a+(back?Math.PI:0),distance:phase<w.route.length||back&&distance>0?distance:0};
}
function drawTownSignals(p,l){if(p.s<.30)return;
 for(const j of townJunctions){
  if(!p.visible(j.x-15,j.y-15,30,30,8))continue;const green=townSignal(j);
  for(const [x,y,axis] of [[j.x-12,j.y+11,'x'],[j.x+11,j.y-12,'y']]){
   withTownDepth(p,x,y,7,10,()=>{
    p.box(x,y,0,.8,.8,6.8,'#506765','#455d59');p.box(x-.8,y-.8,6.3,2.4,1.8,2.7,'#344d55','#314b50');
    p.circle(x+.35,y+.35,8.2,.72,.72,green===axis?'#77e0a0':green==='clear'?'#ffd56b':'#f36c62');
    if(l.dark>.35&&graphicsMode!=='light')p.pool(x,y,5,l.dark*.13,green===axis?'106,239,159':'244,123,105');
   });
  }
 }
}
function pondReflections(p,l){
 if(graphicsMode==='light'||artMode==='pixel')return;const g=p.g;
 // Clip all reflected shapes to the planar pond. Artistic projected silhouettes + moving ripples.
 g.save();g.beginPath();POND.forEach((v,i)=>{const q=p.p(...v);i?g.lineTo(q.x,q.y):g.moveTo(q.x,q.y);});g.closePath();g.clip();
 for(const [x,y] of [[775,340],[810,475],[822,590],[835,830],[840,965]]){const q=p.p(x,y,0),v=p.p(x,y+25,0),r=5*p.s;g.fillStyle='rgba(43,95,86,'+(.12+l.dark*.13)+')';g.beginPath();g.ellipse(v.x,v.y,r*1.3,r*.52,0,0,TAU);g.fill();}
 for(let i=0;i<(highFx()?11:5);i++){const y=40+graphicHash(i*17+14)*1250,x=riverX(y)+(graphicHash(i*11+71)-.5)*35,shift=Math.sin(S.t*.38+i)*2.4,alpha=.08+.11*(1+Math.sin(S.t*.45+i))/2;
  p.line([[x+shift,y,.43],[x+4+shift,y+.4,.43],[x+10+shift,y,.43]],'rgba(235,249,218,'+alpha+')',Math.max(.6,p.s*.85));}
 g.restore();
}
function rainAtmosphere(p,l){
 if(weatherMode!=='rain')return;
 const g=p.g;g.fillStyle=l.dark>.4?'rgba(25,47,81,.07)':'rgba(39,66,91,.10)';g.fillRect(0,0,W,H);
 if(graphicsMode==='light'||artMode==='pixel')return;
 // Limited, procedural particles in screen space. No physical weather model.
 const count=highFx()?85:32;
 for(let i=0;i<count;i++){const x=(graphicHash(i*19+72)*W+S.t*23)%W,y=(graphicHash(i*51+7)*H+S.t*(145+graphicHash(i+5)*80))%H;g.strokeStyle=l.dark>.4?'#b9dff94d':'#e0efff56';g.lineWidth=.6;g.beginPath();g.moveTo(x,y);g.lineTo(x-3,y+10+graphicHash(i*7)*9);g.stroke();}
 const haze=g.createLinearGradient(0,0,0,H);haze.addColorStop(0,l.dark>.4?'#6483b22c':'#9db5d14b');haze.addColorStop(.65,'#b0c2cc0b');haze.addColorStop(1,'#b0c2cc00');g.fillStyle=haze;g.fillRect(0,0,W,H);
}
function buildTownEmission(p,emissions){
 if(p.light.dark<=.5||graphicsMode==='light'||p.s<.24)return null;
 const c=document.createElement('canvas'),g=c.getContext('2d');if(!g)return null;c.width=Math.round(W*DPR);c.height=Math.round(H*DPR);g.setTransform(DPR,0,0,DPR,0,0);
 const path=pts=>{g.beginPath();pts.forEach((q,i)=>i?g.lineTo(q.x,q.y):g.moveTo(q.x,q.y));g.closePath();};
 for(const w of emissions||[]){const xs=w.hull.map(v=>v.x),ys=w.hull.map(v=>v.y),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);
  const masks=townMasks.filter(b=>b.depth>w.depth+.1&&b.left<x1+2&&b.right>x0-2&&b.top<y1+2&&b.bottom>y0-2);
  g.save();for(const b of masks){g.beginPath();g.rect(-1,-1,W+2,H+2);b.hull.forEach((q,i)=>i?g.lineTo(q.x,q.y):g.moveTo(q.x,q.y));g.closePath();g.clip('evenodd');}
  path(w.hull);g.fillStyle='#ffd889';g.fill();
  if(highFx()&&p.s>.45){const x=(x0+x1)/2,y=(y0+y1)/2,r=Math.max(3,Math.min(12,(x1-x0)*1.5));const glow=g.createRadialGradient(x,y,0,x,y,r);glow.addColorStop(0,'#ffd68c75');glow.addColorStop(1,'#ffd68c00');g.fillStyle=glow;g.fillRect(x-r,y-r,r*2,r*2);}
  g.restore();
 }
 // Secondary static light layer, rebuilt only when the view/quality/light bucket changes.
 const lamps=new TownPainter(g,p.light);
 for(const t of townLamps){if(!lamps.visible(t.x-9,t.y-9,18,18,13))continue;
  const nx=Math.sin(t.a)*t.side,ny=-Math.cos(t.a)*t.side,x=t.x+nx*4,y=t.y+ny*4;
  withTownDepth(lamps,x,y,14,12,()=>{lamps.pool(x+nx*2,y+ny*2,12,.48);const q=lamps.p(x,y,10.9),r=Math.max(2,lamps.s*6),glow=g.createRadialGradient(q.x,q.y,0,q.x,q.y,r);glow.addColorStop(0,'#ffe289c7');glow.addColorStop(1,'#ffe28700');g.fillStyle=glow;g.fillRect(q.x-r,q.y-r,r*2,r*2);lamps.circle(x,y,11,1.0,.46,'#fff1ba');});
 }
 return c;
}
function townAtmosphere(p,l){
 if(p.s>.35&&p.visible(341,204,32,32,7)){const t=S.t*.9;for(let i=0;i<4;i++){const a=i*TAU/4+t;p.line([[357,220,1],[357+Math.cos(a)*3,220+Math.sin(a)*3,5],[357+Math.cos(a)*7,220+Math.sin(a)*7,.7]],'#d4eeea',.65);}}
 colorGrade(l,p.g,false);
 if(townCache?.emission&&l.dark>.5){p.g.save();p.g.globalAlpha=l.dark*.88;p.g.drawImage(townCache.emission,0,0,W,H);p.g.restore();}
 if(l.dark>.16){
  const a=l.dark;
  for(const {x,y} of townJunctions){if(!p.visible(x,y-6,24,12,12))continue;withTownDepth(p,x+12,y,14,10,()=>{if(graphicsMode!=='light'){p.pool(x+12,y,13,a*.34);if(highFx()){const q=p.p(x+12,y,8.6),g=p.g,r=Math.max(3,p.s*13),glow=g.createRadialGradient(q.x,q.y,0,q.x,q.y,r);glow.addColorStop(0,'rgba(255,227,161,'+(a*.4)+')');glow.addColorStop(1,'#ffca7800');g.fillStyle=glow;g.fillRect(q.x-r,q.y-r,r*2,r*2);}}p.circle(x+12,y,8.6,1.1,.75,'rgba(255,229,161,'+a+')');});}


 }
 if(highFx()&&l.warm>.2&&artMode!=='pixel'){
  // Low-count pollen accents only in the park; no simulated smoke or weather.
  for(let i=0;i<18;i++){const y=100+graphicHash(i*11+4)*1150,x=riverX(y)-75+graphicHash(i*23+4)*30+Math.sin(S.t*.3+i)*2,z=5+graphicHash(i)*21;p.circle(x,y,z,.34,.34,'rgba(255,238,188,'+(l.warm*.58)+')');}
 }
}
function roadTrail(p,a){
 if(!highFx()||artMode==='pixel'||a.velocity<2||a.pos<2||townCam.zoom<1.35)return;
 const p0=roadPose(a,Math.max(0,a.pos-a.velocity*.2)),p1=roadPose(a,Math.max(0,a.pos-a.velocity*.38));
 p.line([[p0.x,p0.y,1.1],[p1.x,p1.y,1.1]],'#516e6e38',Math.max(.6,p.s*.9));
}

function drawTown(){if(!W||!H)return;const active=S.town.trips.filter(t=>t.finished===null);const followed=active.find(t=>t.id===townFollow);
 if(followed){const q=roadRenderPose(followed);townCam.x=q.x;townCam.y=q.y;}else if(townFollow){townFollow=null;}
 townScale=Math.min(W/(.94*TOWN_BOUNDS.w+.342*TOWN_BOUNDS.h+140),H/(.72*(.342*TOWN_BOUNDS.w+.94*TOWN_BOUNDS.h)+140))*townCam.zoom;
 const key=[W,H,DPR,graphicsMode,townCam.x.toFixed(2),townCam.y.toFixed(2),townCam.zoom,artMode,weatherMode,lightNow().dark>.5,Math.round(lightNow().warm*2)].join('|');ctx.setTransform(DPR,0,0,DPR,0,0);
 if(!townCache){const c=document.createElement('canvas');if(c.getContext){const g=c.getContext('2d');if(g)townCache={c,g};}}
 if(townCache){if(key!==townCacheKey){townCache.c.width=Math.round(W*DPR);townCache.c.height=Math.round(H*DPR);townCache.emissions=drawTownBase(townCache.g);townCache.emission=null;townCacheKey=key;}ctx.drawImage(townCache.c,0,0,W,H);}else drawTownBase(ctx);
 const p=new TownPainter(ctx),moving=[],light=lightNow();ensureTownMasks(p,key);if(townCache&&townCache.emission===null){townCache.emission=buildTownEmission(p,townCache.emissions)||false;townCache.emissions=null;}
 pondReflections(p,light);
 for(const a of [...S.town.cars,...active])if(a.onRoad){const v=roadRenderPose(a);moving.push({...v,actor:a,kind:a.kind,color:a.kind==='truck'?'#e8a85d':a.kind==='bus'?'#3b9b89':TOWN_COLORS[Number(a.id.slice(5))%TOWN_COLORS.length],trip:a.kind==='truck'?a:null});}
 // Pedestrian animation uses path distance; its walk stops at graph endpoints.
 for(const w of WALKERS){const v=walkerPose(w);moving.push({...v,kind:'pedestrian'});}
 moving.sort((a,b)=>townDepth(a.x,a.y)-townDepth(b.x,b.y));
 for(const v of moving){withTownDepth(p,v.x,v.y,v.kind==='truck'||v.kind==='bus'?14:7,v.kind==='truck'||v.kind==='bus'?8:6,()=>{
   if(v.kind==='pedestrian'){if(p.s>.23)p.pedestrian(v);return;}if(p.s<.30){const q=p.p(v.x,v.y,2),g=p.g;g.save();g.translate(q.x,q.y);g.rotate(Math.atan2((.342*Math.cos(v.a)+.94*Math.sin(v.a))*.72,.94*Math.cos(v.a)-.342*Math.sin(v.a)));g.fillStyle=v.kind==='truck'?'#f2d7a4':v.color;g.strokeStyle='#405b61';g.lineWidth=.65;const len=v.kind==='truck'||v.kind==='bus'?5:3.5;g.fillRect(-len/2,-1.25,len,2.5);g.strokeRect(-len/2,-1.25,len,2.5);g.restore();return;}roadTrail(p,v.actor);p.vehicle(v.x,v.y,v.a,v.kind,v.color);
  });}
 townAtmosphere(p,light);drawTownSignals(p,light);rainAtmosphere(p,light);
 for(const v of moving){if(v.kind==='pedestrian')continue;
  if(light.dark>.2&&graphicsMode!=='light'){const f=Math.cos(v.a),g=Math.sin(v.a),front=v.kind==='truck'?7:v.kind==='bus'?6.2:3.6;withTownDepth(p,v.x+f*(front+7),v.y+g*(front+7),10,1,()=>{p.pool(v.x+f*(front+7),v.y+g*(front+7),8,light.dark*.33);if(weatherMode==='rain'&&p.s>.22){
 const a=p.p(v.x+f*front,v.y+g*front,.25),b=p.p(v.x+f*(front+19),v.y+g*(front+19),.25),beam=p.g.createLinearGradient(a.x,a.y,b.x,b.y);beam.addColorStop(0,'#fff2b999');beam.addColorStop(1,'#fff2b900');roadStrip(p,[v.x+f*front,v.y+g*front],[v.x+f*(front+19),v.y+g*(front+19)],4,beam,.26);
 }});}
  if(v.trip&&(v.trip.id===townFollow||townCam.zoom>=4.5))p.tag(v.trip.id,v.x,v.y,9,'#915b35');
 }
 // Tiny original silhouettes of birds, wing beat and drift, with bounded count.
 if(graphicsMode!=='light'){for(let i=0;i<7;i++){const t=S.t*.26+i*.83,x=805+Math.cos(t*.18)*95+i*2,y=790+Math.sin(t*.16)*80+i*4,z=40+Math.sin(t)*5,q=p.p(x,y,z),rr=Math.max(1.6,p.s*3),wing=Math.sin(S.t*5+i)*rr*.5;ctx.strokeStyle=light.dark>.6?'#e5dfbb':'#435b62';ctx.lineWidth=.9;ctx.beginPath();ctx.moveTo(q.x-rr,q.y-wing);ctx.lineTo(q.x,q.y+rr*.10);ctx.lineTo(q.x+rr,q.y-wing);ctx.stroke();}}

 // Labels are sparse, legible and actionable.
 p.tag('CD · Distrito Horizonte',1408,337,38,'#285b5e');
 if(townCam.zoom<1.8){p.tag('NOVA HORIZONTE',420,560,70,'#35665d');p.tag('GOIÂNIA · ILUSTRADA',3490,500,145,'#35665d');p.tag('Rodovia do Cerrado',2220,490,6);}
 else if(townCam.zoom<5.5){p.tag('Terminal Goiânia',4260,510,29);for(const z of DISTRICTS)p.tag(z.name,z.cx,z.cy,22);p.tag('Rodovia do Cerrado',2220,490,6);p.tag('Centro histórico',355,205,24);p.tag('Polo Industrial',1170,170,25);p.tag('Parque das Águas',780,810,8);p.tag('Vila Ipê',310,1100,20);p.tag('Jardim das Flores',1450,1120,20);}
 else{p.tag('Parque das Águas',728,888,8);if(townCam.zoom>5.5){p.tag('Praça das Acácias',357,244,4);p.tag('Rua do Comércio',360,595,4);}for(const b of [...civicSites,...shops,...commercialRow.slice(3)])if(b.name&&p.visible(b.x,b.y,b.w,b.d,b.h))p.tag(b.name,b.x+b.w/2,b.y+b.d/2,b.h+5);}
 const cd=p.p(1408,337,25);hit=[{id:'town-cd',x:cd.x,y:cd.y,ground:cd,side:Math.max(15,townScale*78)}];for(const t of active){if(!t.onRoad)continue;const v=roadRenderPose(t),q=p.p(v.x,v.y,4);hit.push({id:'town-trip:'+t.id,x:q.x,y:q.y,ground:p.p(v.x,v.y,0),side:Math.max(13,townScale*9)});}
 // A compact map key lives outside the canvas, supporting screen readers.
}
