// Warehouse visual modules share the same metre-space geometry and 2:1 camera.
import {plot,hash} from './geography.js';
import {building,parcel,sectors,docks,racks,flows,benches,staging,corridors,world,box,inside} from './cd-layout.js';
import {cdAtlas as A} from './cd-atlas.js';
import {pilot} from './cd-operation.js';
import {emptyRacks,emptyFlows,emptyBenches} from './workforce.js';
import {integratedRackIds} from './putaway-integrated.js';
import {receivingClearDocks,receivingLanes} from './receiving.js';
import {drawOperationObject} from './cd-live-art.js';
import {warehouseLights} from './lighting.js';
const colors={concrete:'#b3c3c7',yard:'#777e7d',wall:'#6f8b89',line:'#f1d38a',roof:'#a6b7b2',green:'#6e8b58'};
const south=-80, north=80, west=-125,east=125;
export const parkedTrucks=docks.filter((d,i)=>[1,5,9,14,19,22].includes(i)).map((d,i)=>box('TR'+(i+1),'truck',d.x,-89.3,2.6,16.4,{frame:10+i%3,dock:d.id}));
const yardCabin=box('gate','cabin',-77,-122,5.4,3.6,{frame:13});
const paintedPallets=staging.filter(p=>!receivingClearDocks.has(p.dock)&&hash(p.x*10,p.y*10,78)<.27).map(p=>({...p,frame:7+Math.floor(hash(p.x,p.y,31)*3)}));
const rackObjects=racks.map(a=>({...a,frame:a.id===pilot.slot.rackId||emptyRacks.has(a.id)||integratedRackIds.has(a.id)?0:hash(a.x*10,a.y*10,13)<.08?0:1+Math.floor(hash(a.x*10,a.y*10,38)*3)}));
const flowObjects=flows.map(a=>({...a,frame:a.id===pilot.flow.id||emptyFlows.has(a.id)?15:4+(hash(a.x*10,a.y*10,12)>.45?1:0)}));
const benchObjects=benches.map(a=>({...a,frame:a.id===pilot.bench.id||emptyBenches.has(a.id)?14:6}));
const interiorObjects=[...rackObjects,...flowObjects,...benchObjects,...paintedPallets];
const shape=(g,p,c)=>{g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fillStyle=c;g.fill()};
const line=(g,p,c,w=.15,dash=[])=>{g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.strokeStyle=c;g.lineWidth=w;g.setLineDash(dash);g.stroke();g.setLineDash([])};
function gr(g,x0,y0,x1,y1,c,stroke=null){g.fillStyle=c;g.fillRect(x0,y0,x1-x0,y1-y0);if(stroke){g.strokeStyle=stroke;g.lineWidth=.22;g.strokeRect(x0,y0,x1-x0,y1-y0)}}
export function visibleCD(r){return r.x1>=plot.x+parcel.x0-20&&r.x0<=plot.x+parcel.x1+20&&r.y1>=plot.y+parcel.y0-20&&r.y0<=plot.y+parcel.y1+20}
export function paintCDGround(g,scale,open,showRoutes){
 g.save();g.translate(plot.x,plot.y);
 // Plot boundary, paved truck aprons and connected entrance. No alternate map.
 gr(g,-175,-130,175,130,'#658450');
 gr(g,-168,-126,168,124,'#838c7e');
 gr(g,-164,-122,164,120,colors.yard);
 gr(g,-160,86,160,116,'#8d9688');
 gr(g,-161,-126,161,-80,'#8c9388');
 gr(g,-168,-126,-161,124,'#93a16d');gr(g,161,-126,168,124,'#93a16d');
 gr(g,-166,120,166,127,'#93a16d');
 gr(g,-74,-130,-59,-118,'#626e67');
 // Entrance, truck-way markings and visitor parking.
 line(g,[[-66.6,-130],[-66.6,-119],[-149,-119]],'#e3d4a6',.48,[5,4]);
 line(g,[[-149,-119],[149,-119],[149,106],[-149,106],[-149,-119]],'#e2d5aa',.32,[6,5]);
 for(let i=0;i<13;i++){const x=-120+i*9;gr(g,x,96,x+6,108,'#8d9688','#d8dac9');if(scale>.55)line(g,[[x,98],[x+6,98]],'#c4c8bb',.23)}
 for(const d of docks){
   const x=d.x;gr(g,x-2.15,-112,x+2.15,-80,'#91998d');
   line(g,[[x-2.55,-111],[x-2.55,-81]],'#d8d7bd',.18);
   line(g,[[x+2.55,-111],[x+2.55,-81]],'#d8d7bd',.18);
   line(g,[[x,-111],[x,-84]],'#b7bcac',.17,[1.3,2.3]);
   gr(g,x-1.72,-82.2,x+1.72,-80,'#546764');
   gr(g,x-2.04,-81.7,x-1.76,-80,'#d4ad55');gr(g,x+1.76,-81.7,x+2.04,-80,'#d4ad55');
 }
 // Perimeter road is kept outside the exact building.
 gr(g,west+.9,south+.9,east-.9,north-.9,colors.concrete);
 if(open){
   // Concrete slab and marked operational zones, all derived from layout geometry.
   for(const s of sectors){gr(g,s.x0,s.y0,s.x1,s.y1,s.color,'#e3e4d4');gr(g,s.x0,s.y0,s.x1,s.y1,'#f7f3df38')}
   // Overhead industrial light pools are cached beneath the racks and workers.
   g.save();g.beginPath();g.rect(west+.9,south+.9,east-west-1.8,north-south-1.8);g.clip();for(const l of warehouseLights){const r=l.radius;const glow=g.createRadialGradient(l.x,l.y,0,l.x,l.y,r);glow.addColorStop(0,'#def6ffac');glow.addColorStop(.45,'#c8e5ff49');glow.addColorStop(1,'#d3ecff00');g.fillStyle=glow;g.fillRect(l.x-r,l.y-r,r*2,r*2)}g.restore();
   for(const y of [-50,-42,5,13,71,78])line(g,[[-123,y],[123,y]],'#ece5c9',.25);
   for(const x of [-123,-112,43,53,113,123])line(g,[[x,-42],[x,78]],'#f4d58b',.30);
   // Building contraction joints subtly visible at close zoom.
   if(scale>1.2){for(let x=-120;x<125;x+=10)line(g,[[x,-78],[x,78]],'#677a6b22',.085);for(let y=-70;y<80;y+=10)line(g,[[-123,y],[123,y]],'#677a6b22',.085)}
   // Physical rack feet contact shadows and service lanes.
   for(const o of [...racks,...flows,...benches])gr(g,o.x0+.12,o.y0-.13,o.x1+.40,o.y1+.14,'#21394555');
   if(scale>.3)for(const p of staging)gr(g,p.x0-.14,p.y0-.16,p.x1+.14,p.y1+.16,p.zone==='qualidade'?'#e5bd69':'#d3d4bc','#f4e0a3');
   for(const l of receivingLanes){const x=l.x;gr(g,x-1.22,-78,x+1.22,-61,'#718f91','#c7d8c9');line(g,[[x,-77.3],[x,-61.5]],'#d9e5c6',.17,[1.0,1.4]);for(const [j,p] of l.targets.entries()){const q=l.index===1&&j===0||l.index===2&&j===1;gr(g,p.x0-.18,p.y0-.18,p.x1+.18,p.y1+.18,q?'#d3a77d':'#a6b6ac',q?'#f8bd77':'#f0dc9c');if(q)for(let k=0;k<3;k++)line(g,[[p.x0-.13+k*.48,p.y0-.13],[p.x0+.2+k*.48,p.y0+.2]],'#a66c4b',.12)}line(g,[[x+2.95,-61],[x+2.95,-71]],'#d9e5c6',.18,[.5,.9]);}
   // Charging slots are marked, no equipment or people animated here.
   for(let i=0;i<6;i++){const x=-14+i*4.6;gr(g,x,-74,x+3.7,-64,'#87968a','#f0d18a');line(g,[[x,-63.8],[x+3.7,-63.8]],'#ede4c0',.28)}
   gr(g,8,-61,16,-51.5,'#9ba8a6','#dce5d5');gr(g,-12,-72,-4,-62,'#b2a18d','#e4d3b5');for(let x=-12;x<-4;x+=.8)line(g,[[x,-72],[x,-62]],'#756b5e28',.08);line(g,[[8,-61],[16,-61]],'#f4d58b',.28);
   if(showRoutes){for(const e of corridors)line(g,[e.a,e.b],e.kind==='dock'?'#f8d888':'#f0f6e1',.45,[2.5,2]);}
   // Direction markings in the three transverse aisles.
   if(scale>.5)for(const y of [-46,9,75])for(let x=-106;x<110;x+=24){shape(g,[[x-2,y-.42],[x+1.3,y-.42],[x+1.3,y-1.05],[x+3,y],[x+1.3,y+1.05],[x+1.3,y+.42],[x-2,y+.42]],'#e7ead6')}
 }
 g.restore();
}
function projection(screen,scale){return (x,y,z=0)=>{const p=screen(...world(x,y));return [p[0],p[1]-z*scale*Math.sqrt(3)/2]}}
function face(g,P,pts,c){shape(g,pts.map(v=>P(...v)),c)}
const faceLine=(g,P,pts,c,w=.5)=>line(g,pts.map(v=>P(...v)),c,w);
function prism(g,P,x0,y0,x1,y1,z0,z1,pal){
 face(g,P,[[x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1]],pal[0]);
 face(g,P,[[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],[x1,y0,z1]],pal[1]);
 face(g,P,[[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]],pal[2]);
}
function southWall(g,P,h,scale,closed){
 // Gate openings are actual gaps between the wall segments at floor height.
 let at=west;
 for(const d of docks){const a=d.x-d.width/2,b=d.x+d.width/2;
  face(g,P,[[at,south,0],[a,south,0],[a,south,h],[at,south,h]],'#788d8a');
  if(closed){
   face(g,P,[[a,south,.01],[b,south,.01],[b,south,4.6],[a,south,4.6]],'#374c4d');
   face(g,P,[[a,south-.02,4.6],[b,south-.02,4.6],[b,south-.02,h],[a,south-.02,h]],'#788d8a');
   if(scale>.45)for(let z=.35;z<4.5;z+=.5)faceLine(g,P,[[a+.12,south-.03,z],[b-.12,south-.03,z]],'#607170',Math.max(.25,scale*.07));
  }
  for(const x of [a-.14,b+.14])prism(g,P,x-.10,south-.36,x+.10,south-.08,0,closed?1.25:.78,['#4a5150','#333d3c','#d2af63']);
  at=b;
 }
 face(g,P,[[at,south,0],[east,south,0],[east,south,h],[at,south,h]],'#788d8a');
 if(closed){
   face(g,P,[[west,south-.04,6.2],[east,south-.04,6.2],[east,south-.04,7.15],[west,south-.04,7.15]],'#46716e');
   for(let x=-119;x<120;x+=8)face(g,P,[[x,south-.05,8.2],[x+4.7,south-.05,8.2],[x+4.7,south-.05,9.45],[x,south-.05,9.45]],'#87a9aa');
 }else{
   // visual cutaway cap, leaving dock portals open; not a separate building.
   for(let x=-121;x<125;x+=10)faceLine(g,P,[[x,south,.02],[x,south,h]],'#4c6260',Math.max(.26,scale*.12));
 }
}
function roof(g,P,scale){
 const roofColors=['#a8b9b4','#bdcbc3','#9aada9','#b8c8c0','#9fb4ad'];
 for(let span=0;span<5;span++){
  const a=west+span*50,b=a+50,m=(a+b)/2;
  const L=[[a,south,building.eave],[m,south,building.ridge],[m,north,building.ridge],[a,north,building.eave]];
  const R=[[m,south,building.ridge],[b,south,building.eave],[b,north,building.eave],[m,north,building.ridge]];
  face(g,P,L,roofColors[(span+1)%5]);face(g,P,R,roofColors[span]);
  face(g,P,[[a,south,building.eave],[m,south,building.ridge],[b,south,building.eave]],'#819693');
  faceLine(g,P,[[m,south,building.ridge],[m,north,building.ridge]],'#6d8580',Math.max(.4,scale*.18));
  if(scale>.12){
   for(let x=a+2;x<b;x+=2.2){const z=building.eave+(building.ridge-building.eave)*(1-Math.abs(x-m)/25);faceLine(g,P,[[x,south,z],[x,north,z]],'#647e792d',Math.max(.22,scale*.07))}
   for(const y of [-61,-30,1,32,63]){for(const dx of [-12,9]){
    const x=m+dx,z1=building.eave+(building.ridge-building.eave)*(1-Math.abs(x-m)/25)+.025,x2=x+5,z2=building.eave+(building.ridge-building.eave)*(1-Math.abs(x2-m)/25)+.025;
    face(g,P,[[x,y-7,z1],[x2,y-7,z2],[x2,y+7,z2],[x,y+7,z1]],'#d7dcd0');
    if(scale>.6)faceLine(g,P,[[x+2.5,y-7,(z1+z2)/2],[x+2.5,y+7,(z1+z2)/2]],'#8eb0b0',scale*.09)
   }}
  }
 }
 faceLine(g,P,[[west,south,building.eave],[east,south,building.eave]],'#4d706d',Math.max(.5,scale*.45));
}
function drawModule(g,img,P,scale,obj,vw,vh,focus=null){
 if(!img?.complete||!img.naturalWidth)return false;
 const [sx,sy]=P(obj.x,obj.y,0),b=A.bounds[obj.frame],f=scale/A.ppm,[x0,y0,x1,y1]=b;
 const x=sx+(x0-A.pivot[0])*f,y=sy+(y0-A.pivot[1])*f,w=(x1-x0)*f,h=(y1-y0)*f;
 if(x+w<0||x>vw||y+h<0||y>vh)return false;
 let fade=1;if(focus&&obj.type==='rack'){const [fx,fy]=P(focus.x,focus.y);if(sy>fy&&x<fx+scale*1.2&&x+w>fx-scale*1.2&&y<fy&&y+h>fy-scale*3)fade=.19}
 g.globalAlpha=fade*Math.min(1,Math.max(.06,w*h*.6));g.drawImage(img,obj.frame%4*A.tile+x0,Math.floor(obj.frame/4)*A.tile+y0,x1-x0,y1-y0,Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)));g.globalAlpha=1;return true
}
export function drawCD(g,screen,scale,open,img,vw,vh,live=[],focus=null){
 const P=projection(screen,scale);
 // Under-building contact shadow, explicit wall geometry, and one single model.
 if(open){
  face(g,P,[[west,north,0],[east,north,0],[east,north,4],[west,north,4]],'#829795');
  face(g,P,[[west,south,0],[west,north,0],[west,north,4],[west,south,4]],'#6e8783');
  for(let x=-120;x<125;x+=10)prism(g,P,x-.16,north-.35,x+.16,north,0,4,['#546d6a','#405956','#8e9d94']);
  for(let y=-75;y<80;y+=10)prism(g,P,west,y-.16,west+.35,y+.16,0,4,['#546d6a','#405956','#8e9d94']);
  for(let x=-115;x<120;x+=12){face(g,P,[[x,north-.04,1.9],[x+8,north-.04,1.9],[x+8,north-.04,3.15],[x,north-.04,3.15]],'#9ec9d4');faceLine(g,P,[[x+4,north-.06,1.9],[x+4,north-.06,3.15]],'#476d7b',Math.max(.5,scale*.12))}
  for(let y=-70;y<74;y+=12)face(g,P,[[west+.04,y,1.9],[west+.04,y+8,1.9],[west+.04,y+8,3.15],[west+.04,y,3.15]],'#79a6b5');

  const ordered=[...interiorObjects,...live.filter(o=>o.indoor)].map(o=>({o,sy:P(o.x,o.y)[1]})).sort((a,b)=>a.sy-b.sy);
  for(const {o} of ordered){if(o.layer)drawOperationObject(g,screen,scale,o,vw,vh);else drawModule(g,img,P,scale,o,vw,vh,focus)}
  southWall(g,P,.70,scale,false);
  face(g,P,[[east,south,0],[east,north,0],[east,north,.70],[east,south,.70]],'#536f6c');
 }else{
  face(g,P,[[east,south,0],[east,north,0],[east,north,building.eave],[east,south,building.eave]],'#657f7c');
  if(scale>.25){
   for(let y=-75;y<80;y+=10)face(g,P,[[east+.025,y,0],[east+.025,y+.28,0],[east+.025,y+.28,11.5],[east+.025,y,11.5]],'#526d69');
   face(g,P,[[east+.025,south,6.2],[east+.025,north,6.2],[east+.025,north,7.15],[east+.025,south,7.15]],'#466b68');
  }
  southWall(g,P,building.eave,scale,true);roof(g,P,scale);
 }
 // Trucks are stationary scenery, independently anchored and parked outside the shed.
 for(const o of [...parkedTrucks,yardCabin].sort((a,b)=>P(a.x,a.y)[1]-P(b.x,b.y)[1]))drawModule(g,img,P,scale,o,vw,vh);
 // Real exterior light-pole geometry, aligned with the night light emitters.
 if(scale>.35)for(const x of [-155,-80,0,80,155])for(const y of [-119,107]){prism(g,P,x-.28,y-.28,x+.28,y+.28,0,.20,['#929a92','#727e77','#c1c7b7']);prism(g,P,x-.09,y-.09,x+.09,y+.09,.2,4.9,['#758481','#526561','#b9c3bc']);prism(g,P,x-.44,y-.16,x+.44,y+.16,4.8,5.04,['#a5b4ab','#6e8178','#e9e5cc'])}
 // Entrance barrier and perimeter fencing, shown at useful scales.
 if(scale>.35){
  prism(g,P,-72.2,-126.4,-71.8,-126,0,1.32,['#d0ac66','#9b7b43','#f6ce80']);
  prism(g,P,-72.2,-126.4,-62,-126.1,1.08,1.28,['#d0b16c','#977b4a','#f4d68f']);
  for(const [a,b] of [[[-172,-129],[-75,-129]],[[-58,-129],[172,-129]],[[172,-129],[172,129]],[[172,129],[-172,129]],[[-172,129],[-172,-129]]]){
   faceLine(g,P,[[...a,1.8],[...b,1.8]],'#50645f',Math.max(.28,scale*.12));
   const length=Math.hypot(b[0]-a[0],b[1]-a[1]);for(let t=0;t<=length;t+=7){const k=t/length,x=a[0]+(b[0]-a[0])*k,y=a[1]+(b[1]-a[1])*k;faceLine(g,P,[[x,y,0],[x,y,1.9]],'#61736b',Math.max(.28,scale*.11))}
  }
 }
}
