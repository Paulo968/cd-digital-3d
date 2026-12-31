// World scenery is deterministic and independent of the logistics simulation.
// All coordinates are metres. Terrain chunks are prepared only near the camera.
export const CHUNK=64;
export const CORE={x0:-78,x1:66,z0:-83,z1:61};
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const smooth=t=>t*t*(3-2*t);
function hash(x,z,s=0){let h=Math.imul(x|0,374761393)+Math.imul(z|0,668265263)+Math.imul(s+371,1274126177)|0;h=Math.imul(h^(h>>>13),1274126177);return ((h^(h>>>16))>>>0)/4294967296;}
function noise(x,z,scale,seed=0){const a=x/scale,b=z/scale,ix=Math.floor(a),iz=Math.floor(b),u=smooth(a-ix),v=smooth(b-iz);const mix=(p,q,t)=>p+(q-p)*t;return mix(mix(hash(ix,iz,seed),hash(ix+1,iz,seed),u),mix(hash(ix,iz+1,seed),hash(ix+1,iz+1,seed),u),v);}
export function riverAxis(x){
 const off=x<CORE.x0?x-CORE.x0:x>CORE.x1?x-CORE.x1:0,d=Math.abs(off),blend=smooth(clamp(d/55));
 return -45.75+blend*(18*Math.sin(off/78)+12*Math.sin(off/153)+9*(Math.cos(off/37)-1));
}
export function riverHalf(x){
 const d=Math.max(CORE.x0-x,x-CORE.x1,0),a=smooth(clamp(d/50));
 return 7.25+a*(1.1+1.7*noise(x,0,135,8));
}
export function bankRoad(x,side){return riverAxis(x)+side*(riverHalf(x)+(side>0?4.5:8.5));}
export function coreContains(x,z,pad=0){return x>=CORE.x0-pad&&x<=CORE.x1+pad&&z>=CORE.z0-pad&&z<=CORE.z1+pad;}
// Original side streets outside the detailed map, connected to actual in-game roads.
const N=[
 [[18.5,61],[18.5,162],[14,186],[3,215]],
 [[52,61],[52,114],[48,146],[35,170]],
 [[-36,81],[-19,80],[18.5,81],[52,81],[78,83],[100,89]],
 [[-21,111],[18.5,112],[52,112],[75,109]],
 [[-13,142],[18.5,142],[48,146]],
 [[-20,80],[-20,112],[-13,142]],
 [[78,83],[76,109]]
];
const S=[
 [[-52.5,-83],[-52.5,-158],[-60,-182],[-73,-216]],
 [[18.5,-83],[18.5,-157],[26,-181],[39,-213]],
 [[-88,-100],[-52.5,-100],[-18,-99],[18.5,-101],[58,-105],[75,-109]],
 [[-76,-128],[-52.5,-128],[-18,-127],[18.5,-130],[51,-131]],
 [[-52.5,-158],[-23,-159],[18.5,-157],[40,-151]],
 [[-18,-99],[-18,-127],[-23,-159]],
 [[51,-104],[51,-131]]
];
const SIDE=[...N,...S];
function distSeg(x,z,a,b){const dx=b[0]-a[0],dz=b[1]-a[1],t=clamp(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1));return Math.hypot(x-a[0]-t*dx,z-a[1]-t*dz);}
export function roadDistance(x,z){
 let d=Infinity;for(const r of SIDE)for(let i=1;i<r.length;i++)d=Math.min(d,distSeg(x,z,r[i-1],r[i]));
 if(x<CORE.x0||x>CORE.x1)d=Math.min(d,Math.abs(z-bankRoad(x,1)),Math.abs(z-bankRoad(x,-1)));
 return d;
}
export const OUTER_HOMES=[];
function home(x,z,i){
 const w=5.9+hash(i,3,8)*3.1,d=6.2+hash(i,8,8)*3.0,h=3.1+hash(i,13,8)*1.7,b={x:x-w/2,z:z-d/2,w,d,h,type:'house',name:'',tone:Math.floor(hash(i,7,9)*6)};
 const pts=[[b.x,b.z],[b.x+w,b.z],[b.x,b.z+d],[b.x+w,b.z+d],[x,z]];
 if(pts.some(([xx,zz])=>coreContains(xx,zz,1)||Math.abs(zz-riverAxis(xx))<riverHalf(xx)+3.0||roadDistance(xx,zz)<3.5))return;
 if(OUTER_HOMES.some(a=>b.x<a.x+a.w+2&&b.x+b.w+2>a.x&&b.z<a.z+a.d+2&&b.z+b.d+2>a.z))return;
 OUTER_HOMES.push(b);
}
let serial=0;
// Build residential lots along existing arterials instead of covering the rectangle.
for(const [rows,x0,x1] of [[[90,102,121,133,151],-32,88],[[-91,-109,-118,-138,-148,-166],-79,63]]){
 for(const z of rows)for(let x=x0;x<x1;x+=11.5){const i=serial++;const taper=1-Math.max(0,(Math.abs(x-10)-45)/80);if(hash(i,8,2)<.78*taper)home(x+(hash(i,3,2)-.5)*1.5,z+(hash(i,4,2)-.5)*1.6,i);}
}
for(const side of [-1,1])for(let q=7;q<112;q+=11.0){const x=(side<0?CORE.x0:CORE.x1)+q*side;for(const bank of [-1,1]){
 const i=serial++;if(hash(i,2,2)<.82)home(x,bankRoad(x,bank)+bank*(8.5+hash(i,9,2)*2),i);
 const j=serial++;if(q<66&&hash(j,2,2)<.64)home(x,bankRoad(x,bank)+bank*(19+hash(j,9,2)*3),j);
}}
export const WORLD_NEIGHBORHOODS=[
 {name:'VILA DO CERRADO',x:15,z:119},
 {name:'JARDIM DAS PALMEIRAS',x:-32,z:-137},
 {name:'SETOR RIBEIRINHO',x:106,z:4}
];
export function terrainColor(x,z){
 const broad=noise(x,z,150,9)*.57+noise(x,z,43,4)*.28+noise(x,z,12,11)*.15;
 const nearRiver=Math.abs(z-riverAxis(x))<riverHalf(x)+22;
 const a=nearRiver?0.075:0,t=clamp(broad-a);
 const colors=['#648951','#6c9156','#719658','#77995c','#7e9f61','#87a565','#92a66b'];
 return colors[Math.min(colors.length-1,Math.floor(t*colors.length))];
}
export function canopyAt(x,z){
 if(coreContains(x,z,2)||roadDistance(x,z)<4.2||Math.abs(z-riverAxis(x))<riverHalf(x)+.75)return false;
 if(OUTER_HOMES.some(b=>x>b.x-2.1&&x<b.x+b.w+2.1&&z>b.z-2.1&&z<b.z+b.d+2.1))return false;
 const riparian=Math.abs(z-riverAxis(x))<riverHalf(x)+19;
 const value=noise(x,z,52,6)*.8+noise(x,z,15,12)*.2;
 return hash(Math.round(x*2),Math.round(z*2),17)<(riparian?.60:value>.63?.43:value>.52?.17:.035);
}
// The isometric projection is linear. Inverting the four viewport corners yields
// the visible ground rectangle, with generous margin for tall foreground objects.
export function worldRect(viewport,unproject,margin=10){
 const p=[[viewport.left,viewport.top],[viewport.right,viewport.top],[viewport.right,viewport.bottom],[viewport.left,viewport.bottom]].map(([x,z])=>unproject(x,z));
 return{x0:Math.min(...p.map(q=>q[0]))-margin,x1:Math.max(...p.map(q=>q[0]))+margin,z0:Math.min(...p.map(q=>q[1]))-margin,z1:Math.max(...p.map(q=>q[1]))+margin};
}
export function visibleChunkKeys(r){const keys=[];for(let ix=Math.floor(r.x0/CHUNK);ix<=Math.floor(r.x1/CHUNK);ix++)for(let iz=Math.floor(r.z0/CHUNK);iz<=Math.floor(r.z1/CHUNK);iz++)keys.push([ix,iz]);return keys;}
export function createWorldArt({project,unproject,ctx:context,poly,line,ground,tree,entry,box,color}){
 const cache=new Map(),MAX=128,RES=.25,groundEntries=[];
 function shape(c,points,fill,ox,oy){
  c.beginPath();for(let i=0;i<points.length;i++){const p=project(...points[i]);const x=Math.round((p[0]-ox)*RES),y=Math.round((p[1]-oy)*RES);i?c.lineTo(x,y):c.moveTo(x,y);}c.closePath();c.fillStyle=fill;c.fill();
 }
 function chunk(ix,iz){
  const k=ix+':'+iz;if(cache.has(k)){const v=cache.get(k);cache.delete(k);cache.set(k,v);return v;}
  const x=ix*CHUNK,z=iz*CHUNK,a=[project(x,z),project(x+CHUNK,z),project(x+CHUNK,z+CHUNK),project(x,z+CHUNK)];
  const left=Math.floor(Math.min(...a.map(p=>p[0]))),top=Math.floor(Math.min(...a.map(p=>p[1]))),right=Math.ceil(Math.max(...a.map(p=>p[0]))),bottom=Math.ceil(Math.max(...a.map(p=>p[1])));
  const canvas=document.createElement('canvas');canvas.width=Math.ceil((right-left)*RES)+1;canvas.height=Math.ceil((bottom-top)*RES)+1;const c=canvas.getContext('2d');
  shape(c,[[x,z],[x+CHUNK,z],[x+CHUNK,z+CHUNK],[x,z+CHUNK]],terrainColor(x+32,z+32),left,top);
  // A coherent noise field changes gradually across independently generated chunks.
  for(let a=x;a<x+CHUNK;a+=4)for(let b=z;b<z+CHUNK;b+=4){
   shape(c,[[a,b],[a+4,b],[a+4,b+4],[a,b+4]],terrainColor(a+2,b+2),left,top);
   const f=hash(a,b,31);if(f>.52){const [u,v]=project(a+hash(a,b,33)*3,b+hash(a,b,34)*3);c.fillStyle=f>.87?'#a8b77b88':'#4f794960';c.fillRect(Math.round((u-left)*RES),Math.round((v-top)*RES),1+Math.floor(f*2),1);}
  }
  // A scattering of tiny low-detail plant crowns in the terrain layer. Real detailed
  // trees close to the neighbourhood have separate depth-sorted sprites.
  for(let a=Math.ceil(x/6)*6;a<x+CHUNK;a+=6)for(let b=Math.ceil(z/6)*6;b<z+CHUNK;b+=6){
   const cx=a+(hash(a,b,35)-.5)*3,cz=b+(hash(a,b,36)-.5)*3;
   if(!canopyAt(cx,cz))continue;
   const [u,v]=project(cx,cz);const px=Math.round((u-left)*RES),py=Math.round((v-top)*RES);const r=hash(a,b,32)>.65?3:2;
   c.fillStyle='#436f46';c.fillRect(px-r-1,py-1,r*2+3,3);c.fillStyle='#527d49';c.fillRect(px-r,py-r,r*2+1,r*2);c.fillStyle='#719c56';c.fillRect(px-r+1,py-r,r+1,r);
  }
  const v={canvas,left,top,right,bottom};cache.set(k,v);while(cache.size>MAX){const first=cache.keys().next().value;cache.delete(first);}return v;
 }
 function ribbon(points,half,fill){
  if(points.length<2)return;const lo=[],hi=[];
  for(let i=0;i<points.length;i++){
   const a=points[Math.max(0,i-1)],b=points[Math.min(points.length-1,i+1)],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1,r=typeof half==='function'?half(points[i][0]):half;
   const [x,z]=points[i];lo.push(project(x-dz/l*r,z+dx/l*r));hi.push(project(x+dz/l*r,z-dx/l*r));
  }poly([...lo,...hi.reverse()],fill);
 }
 function roadPath(p,w=5,roundEnds=false){
  if(roundEnds){for(const [x,z] of [p[0],p.at(-1)]){const ring=(r)=>Array.from({length:16},(_,i)=>project(x+Math.cos(i*Math.PI/8)*r,z+Math.sin(i*Math.PI/8)*r));poly(ring(w/2+.55),'#abb6a2');poly(ring(w/2),'#52646a');}}
  ribbon(p,w/2+.55,'#abb6a2');ribbon(p,w/2,'#52646a');
  const c=context();c.setLineDash([18,24]);for(let i=1;i<p.length;i++)line(project(...p[i-1]),project(...p[i]),'#e0cca0',1.0);c.setLineDash([]);
 }
 // Static detailed natural scenery in the fringe, but never in the active CD.
 for(let a=-192;a<=192;a+=6)for(let b=-192;b<=180;b+=6){
  const x=a+(hash(a,b,35)-.5)*3,z=b+(hash(a,b,36)-.5)*3;
  if(!canopyAt(x,z)||Math.abs(x)>180||z< -195||z>180)continue;
  const scale=.72+hash(a,b,38)*.60;groundEntries.push({...entry(x,z,()=>tree(x,z,Math.floor(hash(a,b,37)*100000),scale)),urban:true,fringeTree:true,bounds:[x-2.8,z-2.8,5.6,5.6,7.6]});
 }
 function render(viewport,zoom,t){
  const r=worldRect(viewport,unproject,12),c=context();
  // Only chunks overlapping the projected viewport are requested.
  for(const [ix,iz] of visibleChunkKeys(r)){
   const x=ix*CHUNK,z=iz*CHUNK,p=[project(x,z),project(x+CHUNK,z),project(x+CHUNK,z+CHUNK),project(x,z+CHUNK)];
   const l=Math.min(...p.map(q=>q[0])),rr=Math.max(...p.map(q=>q[0])),tt=Math.min(...p.map(q=>q[1])),bb=Math.max(...p.map(q=>q[1]));
   if(rr<viewport.left||l>viewport.right||bb<viewport.top||tt>viewport.bottom)continue;
   const ch=chunk(ix,iz);c.drawImage(ch.canvas,ch.left,ch.top,ch.canvas.width/RES,ch.canvas.height/RES);
  }
  // The river is a continuous spline-like band, not a clip of the city rectangle.
  const xmin=Math.floor((r.x0-16)/6)*6,xmax=Math.ceil((r.x1+16)/6)*6,points=[];
  for(let x=xmin;x<=xmax;x+=6)points.push([x,riverAxis(x)]);
  ribbon(points,x=>riverHalf(x)+2,'#547966');
  ribbon(points,x=>riverHalf(x)+.35,'#78b9b5');
  ribbon(points,riverHalf,'#3e929c');
  for(const side of [-1,1]){
   const p=points.map(a=>[a[0],bankRoad(a[0],side)]);roadPath(p,side===1?6:7);
  }
  for(const p of SIDE)if(p.some(([x,z])=>x>r.x0-80&&x<r.x1+80&&z>r.z0-80&&z<r.z1+80))roadPath(p,p===N[0]||p===S[1]?7:5.5,true);
  // Dirt paths and agricultural clearings continue beyond the built-up area.
  // The terrain cache, not simulation state, is evicted as the camera moves.
 }
 function ripples(viewport,t){
  const r=worldRect(viewport,unproject,12),xmin=Math.floor((r.x0-16)/6)*6,xmax=Math.ceil((r.x1+16)/6)*6;
  for(let x=xmin;x<xmax;x+=4){if(x>=CORE.x0&&x<=CORE.x1)continue;for(let i=0;i<2;i++){const p=x+hash(x,i,18)*3,z=riverAxis(p)+(hash(x,i,19)*2-1)*(riverHalf(p)-1),f=.24+.16*Math.sin(t*.6+x*.2+i);ground(p,z,.65+hash(x,i,20)*1.45,.06,'rgba(172,221,207,'+f+')');}}
 }
 return{render,ripples,groundEntries,stats:()=>({chunks:cache.size,maxChunks:MAX,homes:OUTER_HOMES.length,trees:groundEntries.length})};
}
