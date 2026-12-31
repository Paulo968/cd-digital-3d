// Original high-detail, scale-aware isometric world; all layers share geographic metres.
import {CAMPUS,ROADWAYS,RIVER,PARKS,MARKETS,BUILDINGS,TREES,REGION_BOUNDS,nearbySegments,nearbyBuildings,roadWidth,roadDistance,riverDistance,ACCESS,GEO_TOWNS} from './regional-layout.js';
import {worldRect} from './pixel-world.js';
import {createUrbanAtlas,personArt,treeArt} from './urban-atlas.js';
import {CITIZENS} from './city-life.js';
const rand=(x,z)=>{let h=Math.imul(x+67,1597334677)^Math.imul(z+91,3812015801);return ((h^(h>>>16))>>>0)/4294967296};
const roofColors=['#c77954','#bb6652','#7e918f','#caa46d','#779b74','#a66f77'];
const tops=['#f2dec1','#e5c8b0','#d7dfd4','#e7d5b0','#e8e3c1','#ead4c7'];
const side=['#b99778','#b68e7b','#9aaea8','#b4aa8d','#a3b298','#b68e87'];
const inside=(p,r,pad=0)=>p[0]>=r.x0-pad&&p[0]<=r.x1+pad&&p[1]>=r.z0-pad&&p[1]<=r.z1+pad;
const hit=(a,b,r,pad=0)=>Math.min(a[0],b[0])<=r.x1+pad&&Math.max(a[0],b[0])>=r.x0-pad&&Math.min(a[1],b[1])<=r.z1+pad&&Math.max(a[1],b[1])>=r.z0-pad;
const overlaps=(a,b,r,pad=0)=>a<=r.x1+pad&&a+b>=r.x0-pad;
export const EXTRA_RACKS=[];
for(let x=-116;x<=116;x+=8.6)for(let z=-.2;z<=143;z+=3.9){
 if(x>-77&&x<-6&&z<59||z>52&&z<65||z>99&&z<110||x>3&&x<20&&z<55||x>89&&z<25||x<-98&&z<18)continue;
 EXTRA_RACKS.push({x,z});
}
EXTRA_RACKS.sort((a,b)=>b.x+b.z-a.x-a.z);
export const DOCKS=Array.from({length:50},(_,i)=>-120+i*4.8).filter(x=>x< -68||x> -17);
export function createRegionalArt(api){
 const atlas=createUrbanAtlas();
 const {project,unproject,ground,mark,box,at,poly,line,tree,label,color,ctx:context,building,car,person,truck,carton,pallet}=api;
 const concrete=color('#bcc7bc','#7f9290','#9aaba4'),navy=color('#527e92','#31596a','#3d677e'),orange=color('#e8a34f','#a5652c','#c48239'),steel=color('#d7e1dc','#849c9e','#a4b7b7'),white=color('#e3e9dd','#a4b6b4','#c1ceca'),dark=color('#435c61','#273e44','#354d54'),glass=color('#a0c9ce','#4c778a','#709ba9'),timber=color('#d9b07c','#a47c4c','#bd9567'),yellow=color('#f2cf69','#a87938','#c9a04d');
 const toPath=p=>p.map(q=>project(...q));
 const fill=(pts,ink)=>poly(toPath(pts),ink);
 function ribbon(a,b,width,ink){const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1,px=dz/l*width/2,pz=-dx/l*width/2;fill([[a[0]+px,a[1]+pz],[b[0]+px,b[1]+pz],[b[0]-px,b[1]-pz],[a[0]-px,a[1]-pz]],ink);}
 function disc(p,r,ink){fill(Array.from({length:10},(_,i)=>[p[0]+Math.cos(i*Math.PI/5)*r,p[1]+Math.sin(i*Math.PI/5)*r]),ink)}
 function pathStroke(points,ink,width){const c=context();c.beginPath();for(let i=0;i<points.length;i++){const p=project(...points[i]);if(!i)c.moveTo(...p);else c.lineTo(...p)}c.strokeStyle=ink;c.lineWidth=width;c.lineJoin='round';c.lineCap='round';c.stroke()}
 function shortLabel(text,x,z,y=0){label(text,x,z,y,25);}
 function simplifiedBuilding(b,zoom){const x=b.x-b.w/2,z=b.z-b.d/2,p=b.tone%6,h=b.h;
  ground(x-1,z-1,b.w+2,b.d+2,'#a9a985');box(x,z,0,b.w,b.d,h,color(tops[p],side[p],tops[(p+1)%6]));
  if(b.type==='house'){const a=project(x,z,h),bb=project(x+b.w,z,h),c=project(x+b.w,z+b.d,h),d=project(x,z+b.d,h),e=project(x+b.w/2,z,h+1.7),f=project(x+b.w/2,z+b.d,h+1.7);poly([a,e,f,d],roofColors[p]);poly([e,bb,c,f],['#df9a70','#d4876c','#a8b8ae','#e3c490','#abd0a5','#d99eaa'][p]);}
  else{box(x+.24,z+.24,h,b.w-.48,b.d-.48,.28,color(roofColors[p],side[p],side[p]));if(zoom>.035)box(x+b.w*.18,z+b.d*.18,h+.28,b.w*.20,b.d*.28,.55,glass)}
 }
 const plotColor=['#a5b679','#b9c18a','#99ac75','#b9ba91','#a9b781'];
 const frontCache=new Map(),gardenCache=new Map();
 function streetFront(b){
  if(frontCache.has(b))return frontCache.get(b);
  let best=null;for(const s of nearbySegments({x0:b.x-55,x1:b.x+55,z0:b.z-55,z1:b.z+55})){const dx=s.b[0]-s.a[0],dz=s.b[1]-s.a[1],l=Math.hypot(dx,dz)||1,f=Math.max(0,Math.min(1,((b.x-s.a[0])*dx+(b.z-s.a[1])*dz)/(l*l))),a=[s.a[0]+f*dx,s.a[1]+f*dz],d=Math.hypot(b.x-a[0],b.z-a[1]);if(!best||d<best.d){const vx=(a[0]-b.x)/(d||1),vz=(a[1]-b.z)/(d||1),f=Math.max(Math.abs(vx)/(b.w/2+.08),Math.abs(vz)/(b.d/2+.08));best={d,door:[b.x+vx/f,b.z+vz/f],pavement:[a[0]-vx*(roadWidth(s.klass)/2+1),a[1]-vz*(roadWidth(s.klass)/2+1)],vx,vz};}}
  frontCache.set(b,best);return best;
 }
 function lot(b,zoom){
  const x=b.x-b.w/2,z=b.z-b.d/2,p=b.seed||0,grass=plotColor[p%5],f=streetFront(b);
  const m=Math.min(2.1, Math.max(.75,(f?.d||12)-Math.max(b.w,b.d)/2-4));
  ground(x-m,z-m,b.w+m*2,b.d+m*2,grass);
  if(f&&Math.hypot(f.door[0]-f.pavement[0],f.door[1]-f.pavement[1])<23)ribbon(f.door,f.pavement,b.type==='market'?2.5:1.35,'#d0c5a7');
  if(zoom>.075){
   // Pixel paving squares and small garden borders. Roads remain part of the same geographic model.
   ground(x-m,z-m,b.w+2*m,.37,'#c6c4a4');ground(x-m,z-m,.37,b.d+2*m,'#b4b89e');
   for(let i=.1;i<Math.min(20,b.w+m);i+=.92)mark(x-m+i,z-m+.03,.40,.30,p%2?'#e0d6b7':'#9aa48b');
   for(let i=0;i<4;i++){const a=x-m+.55+(i%2)*.6,q=z-m+.55+Math.floor(i/2)*.55;ground(a,q,.43,.43,i%2?'#6e9956':'#8cb35c');}
  }
 }
 function house(b,zoom,foreground=false){
  const x=b.x-b.w/2,z=b.z-b.d/2,p=b.seed||0;
  if(zoom>.025&&atlas.ready()){
   if(!foreground)lot(b,zoom);const f=streetFront(b);
   const treeCandidates=[[x-1.1,z+b.d+.9],[x+b.w+1.1,z-.8],[x+b.w+.9,z+b.d+.9],[x-.9,z-.9]];
   let trees=gardenCache.get(b);if(!trees){trees=treeCandidates.filter(([xx,zz])=>roadDistance([xx,zz])>2.6&&riverDistance([xx,zz])>31&&!inside([xx,zz],{x0:-158,x1:143,z0:-65,z1:169})&&(!f||Math.abs((xx-f.door[0])*f.vz-(zz-f.door[1])*f.vx)>1.7)&&!nearbyBuildings({x0:xx-8,x1:xx+8,z0:zz-8,z1:zz+8}).some(o=>o!==b&&Math.abs(o.x-xx)<o.w/2+1&&Math.abs(o.z-zz)<o.d/2+1));gardenCache.set(b,trees);}
   const foliage=trees.length&&p%5!==0&&b.type!=='market'?trees[p%trees.length]:null;
   if(foliage&&foliage[0]+foliage[1]>b.x+b.z)treeArt(context(),project,...foliage,p,1.9+p%4*.31);
   atlas.draw(context(),project,b);
   if(foliage&&foliage[0]+foliage[1]<=b.x+b.z)treeArt(context(),project,...foliage,p,1.9+p%4*.31);
   if(!foreground&&b.type==='market'&&zoom>.08){
    const dx=b.x-b.front[0],dz=b.z-b.front[1],l=Math.hypot(dx,dz)||1,tx=dx/l,tz=dz/l;
    for(const side of [-1,1]){const px=(b.front[0]+b.x)/2+tz*side*13,pz=(b.front[1]+b.z)/2-tx*side*13;
     if(roadDistance([px,pz])>1.3)car({x:px,z:pz,yaw:Math.atan2(tx,tz),color:side===1?'#80a3b0':'#c05e43',type:'car'});
     treeArt(context(),project,b.x+tx*5+tz*side*13,b.z+tz*5-tx*side*13,side+7,1.7);
    }
   }
   return;
  }
  simplifiedBuilding(b,zoom);
 }
 function canopy(t,zoom){
  if(zoom>.045)treeArt(context(),project,t.x,t.z,t.seed,t.scale);
  else{const [u,v]=project(t.x,t.z,t.scale*2.5),c=context(),r=16*t.scale; c.fillStyle='#365d3b';c.fillRect(u-r,v-r*.55,r*2,r*1.07);c.fillStyle='#56894b';c.fillRect(u-r*.74,v-r*.9,r*1.52,r*1.3);c.fillStyle='#8dae62';c.fillRect(u-r*.53,v-r*.90,r*.80,r*.62);}
 }
 const terrainRas=document.createElement('canvas');
 function valueNoise(x,z,scale,seed){let a=x/scale,b=z/scale,i=Math.floor(a),j=Math.floor(b),u=a-i,v=b-j;u=u*u*(3-2*u);v=v*v*(3-2*v);const f=(m,n)=>rand(m+seed*131,n+seed*719);return (f(i,j)*(1-u)+f(i+1,j)*u)*(1-v)+(f(i,j+1)*(1-u)+f(i+1,j+1)*u)*v}
 function renderGround(rect,zoom){
  const c=context(),tr=c.getTransform(),w=c.canvas.width,h=c.canvas.height,step=zoom>.10?3:5,tw=Math.ceil(w/step),th=Math.ceil(h/step);
  terrainRas.width=tw;terrainRas.height=th;const tc=terrainRas.getContext('2d'),img=tc.createImageData(tw,th),out=img.data;
  for(let j=0;j<th;j++)for(let i=0;i<tw;i++){
   const u=(i*w/tw-tr.e)/zoom,v=(j*h/th-tr.f)/zoom,[x,z]=unproject(u,v),n=valueNoise(x,z,780,9)*.58+valueNoise(x,z,190,17)*.27+valueNoise(x,z,37,3)*.15,k=(j*tw+i)*4;
   const grit=rand(Math.floor(x*1.2),Math.floor(z*1.2))-.5;out[k]=101+n*42+grit*9;out[k+1]=136+n*34+grit*9;out[k+2]=75+n*27+grit*6;out[k+3]=255;
  }
  tc.putImageData(img,0,0);c.setTransform(1,0,0,1,0,0);c.imageSmoothingEnabled=false;c.drawImage(terrainRas,0,0,w,h);c.imageSmoothingEnabled=false;c.setTransform(tr);
  for(const p of PARKS)if(p.some(q=>inside(q,rect,150)))fill(p,'#7fa165');
  // Water banks and mapped roads. Widths are illustrative, centerlines are OSM-derived.
  const river=RIVER.filter((p,i)=>inside(p,rect,300)||inside(RIVER[Math.max(0,i-1)],rect,300)||inside(RIVER[Math.min(RIVER.length-1,i+1)],rect,300));
  // Preserve original continuity even when a long segment straddles viewport.
  const rseg=[];for(let i=1;i<RIVER.length;i++)if(hit(RIVER[i-1],RIVER[i],rect,120))rseg.push([RIVER[i-1],RIVER[i]]);
  for(const [a,b] of rseg)ribbon(a,b,65,'#61874e');
  for(const [a,b] of rseg)ribbon(a,b,52,'#a3b98a');
  // rounded centreline connects consecutive segments without patchwork seams
  let chain=[];const drawRiver=p=>{if(p.length>1){pathStroke(p,'#347d87',15*31);pathStroke(p,'#5fa9af',15*26);pathStroke(p,'#90c8c2',15*2)}};for(const [a,b] of rseg){if(chain.length&&chain.at(-1)!==a){drawRiver(chain);chain=[]}if(!chain.length)chain.push(a);chain.push(b)}drawRiver(chain);
  const visible=nearbySegments({x0:Math.max(rect.x0-40,REGION_BOUNDS.x0-50),x1:Math.min(rect.x1+40,REGION_BOUNDS.x1+50),z0:Math.max(rect.z0-40,REGION_BOUNDS.z0-50),z1:Math.min(rect.z1+40,REGION_BOUNDS.z1+50)}).filter(s=>hit(s.a,s.b,rect,30));
  const pave=['#9e9f8b','#707e7c','#657677','#53676d','#495f66'];
  for(let k=0;k<=4;k++){const seg=visible.filter(s=>s.klass===k&&!s.bridge);for(const s of seg){ribbon(s.a,s.b,roadWidth(k)+3.8,'#c3c3aa');disc(s.a,(roadWidth(k)+3.8)/2,'#c3c3aa');disc(s.b,(roadWidth(k)+3.8)/2,'#c3c3aa')}for(const s of seg){ribbon(s.a,s.b,roadWidth(k),pave[k]);disc(s.a,roadWidth(k)/2,pave[k]);disc(s.b,roadWidth(k)/2,pave[k])}
   if(zoom>.055&&k>=2)for(const s of seg){const len=Math.hypot(s.b[0]-s.a[0],s.b[1]-s.a[1]),dx=(s.b[0]-s.a[0])/len,dz=(s.b[1]-s.a[1])/len;for(let q=1;q<len-1;q+=8){line(project(s.a[0]+dx*q,s.a[1]+dz*q,.015),project(s.a[0]+dx*Math.min(q+3,len),s.a[1]+dz*Math.min(q+3,len),.015),'#dad1a8',2.2)}}}
  for(const s of visible.filter(s=>s.bridge)){ribbon(s.a,s.b,roadWidth(s.klass)+5,'#384e55');ribbon(s.a,s.b,roadWidth(s.klass)+2,'#ddd9c3');ribbon(s.a,s.b,roadWidth(s.klass),pave[s.klass]);}
  if(hit(ACCESS.at(-1),ACCESS[0],rect,250)){for(let i=1;i<ACCESS.length;i++){ribbon(ACCESS[i-1],ACCESS[i],15,'#a9b4a5');ribbon(ACCESS[i-1],ACCESS[i],11,'#647477')}}
  for(const m of MARKETS){if(!inside([m.x,m.z],rect,60))continue;ground(m.x-m.w/2-3,m.z-m.d/2-3,m.w+6,m.d+6,'#c8c9b6');ribbon(m.curb,m.front,7.6,'#687879');ribbon(m.front,[m.x,m.z],6.4,'#adb9ad');
   const [fx,fz]=m.front;ground(fx-4.8,fz-3.3,9.6,6.6,'#8a9890');if(zoom>.04){for(let j=0;j<3;j++)mark(fx-4.6+j*3,fz-3.2,.08,6.4,'#e2d6a2');
    const dx=m.x-fx,dz=m.z-fz,l=Math.hypot(dx,dz),tx=dx/l,tz=dz/l;
    for(const side of [-1,1]){const px=(fx+m.x)/2+tz*side*13,pz=(fz+m.z)/2-tx*side*13;ground(px-3,pz-4.8,6,9.6,'#84948b');for(let j=0;j<3;j++)mark(px-2.9,pz-4.6+j*3.2,5.8,.10,'#e6dfbe');ground(px-4.5,pz-5.4,1.25,10.8,'#a4bc83');}}
}
 }
 function landscaped(rect,zoom,list){
  if(zoom<.056)return;
  const step=15;
  for(let gx=Math.ceil(rect.x0/step);gx<=Math.floor(rect.x1/step);gx++)for(let gz=Math.ceil(rect.z0/step);gz<=Math.floor(rect.z1/step);gz++){
   const r=rand(gx,gz);if(r<.53)continue;
   const x=gx*step+rand(gx+7,gz+11)*7,z=gz*step+rand(gx+13,gz+19)*7;
   if(inside([x,z],{x0:-163,x1:148,z0:-67,z1:173})||MARKETS.some(m=>Math.hypot(m.x-x,m.z-z)<35))continue;
   const d=roadDistance([x,z]);if(d<5.2||d>46||riverDistance([x,z])<34)continue;
   const nearby=nearbyBuildings({x0:x-25,x1:x+25,z0:z-25,z1:z+25});if(!nearby.length||nearby.some(b=>Math.abs(b.x-x)<b.w/2+3.4&&Math.abs(b.z-z)<b.d/2+3.4))continue;
   // Leave the paths of actual named residents unobstructed.
   if(CITIZENS.some(c=>c.path.points.some((p,i)=>{if(!i)return false;const q=c.path.points[i-1];if(x<Math.min(p[0],q[0])-2||x>Math.max(p[0],q[0])+2||z<Math.min(p[1],q[1])-2||z>Math.max(p[1],q[1])+2)return false;const dx=p[0]-q[0],dz=p[1]-q[1],f=Math.max(0,Math.min(1,((x-q[0])*dx+(z-q[1])*dz)/(dx*dx+dz*dz||1)));return Math.hypot(x-q[0]-dx*f,z-q[1]-dz*f)<2;})))continue;
   const seed=Math.abs(gx*47+gz*79),scale=1.7+r*1.9;
   list.push({x,z,draw:()=>treeArt(context(),project,x,z,seed,scale)});
  }
 }
 function drawBuildings(rect,zoom){
  const rr={x0:Math.max(rect.x0-45,REGION_BOUNDS.x0-60),x1:Math.min(rect.x1+45,REGION_BOUNDS.x1+60),z0:Math.max(rect.z0-45,REGION_BOUNDS.z0-60),z1:Math.min(rect.z1+45,REGION_BOUNDS.z1+60)};
  const list=nearbyBuildings(rr).filter(b=>inside([b.x,b.z],rect,45)).map(b=>({x:b.x,z:b.z,draw:()=>house(b,zoom)}));
  for(const t of TREES)if(inside([t.x,t.z],rect,20))list.push({...t,draw:()=>canopy(t,zoom)});
  for(const m of MARKETS)if(inside([m.x,m.z],rect,45))list.push({...m,draw:()=>house(m,Math.max(.02,zoom))});
  landscaped(rect,zoom,list);list.sort((a,b)=>b.x+b.z-a.x-a.z);for(const o of list)o.draw();return list.length;
 }
 function rackSimple(x,z,zoom,i){const w=3.2,d=3.5,h=8.6;const xx=x-w/2,zz=z-d/2;
  // Original five-tier rack motif; each visible bay is meter-sized.
  if(zoom<.075){box(xx,zz,0,w,d,h,color('#e5ab63','#3d667b','#b7834d'));return;}
  for(const dx of [0,w-.14])for(const dz of [0,d-.14])box(xx+dx,zz+dz,0,.23,.23,h,navy);
  for(let l=0;l<5;l++){const y=.22+l*1.7;box(xx,zz,y,w,d,.13,steel);box(xx,zz-.04,y,w,.22,.23,orange);box(xx-.04,zz,y,.22,d,.23,orange);
   const load=rand(i,l)>.12; if(load){box(xx+.21,zz+.18,y+.14,1.26,1.43,1.18,timber);box(xx+1.64,zz+.18,y+.14,1.26,1.43,1.18,timber);box(xx+.21,zz+1.82,y+.14,1.26,1.43,1.18,timber);if(rand(i,l+13)>.16)box(xx+1.64,zz+1.82,y+.14,1.26,1.43,1.18,timber)}}
 }
 function campusGround(rect,zoom){if(!hit([-160,-70],[151,170],rect,30))return false;
  ground(-145,-62,286,228,'#8b9c90');ground(-140,-52,280,42,'#65777b');
  ground(CAMPUS.x,CAMPUS.z,CAMPUS.w,CAMPUS.d,'#bec9bf');
  if(zoom>.04){
   for(let x=-125;x<125;x+=10)mark(x,-9.5,.065,160,'#aebeb3');for(let z=-9.5;z<151;z+=10)mark(-125,z,250,.065,'#aebeb3');
   for(const z of [55,105,144]){mark(-124,z,248,.16,'#deba60');mark(-124,z+3.9,248,.16,'#deba60');for(let x=-122;x<125;x+=3)mark(x,z+.7,1,2.5,'#dee3d6')}
   for(const x of DOCKS){mark(x-2.15,-32,.10,22,'#e7d7a5');mark(x-2.15,-32,4.3,.09,'#e7d7a5')}
   for(const x of [-121,-105,-88,28,48,68,88,108]){ground(x,-59,11,5.5,'#97a7a2');for(let i=0;i<4;i++)mark(x+2.5*i,-59,.09,5.5,'#d9dccc')}
   mark(-139,-51,277,.16,'#dfd0a2');mark(-139,-39,277,.12,'#dfd0a2');
  }
  return true;
 }
 function campusObjects(rect,zoom,closed){
  if(!hit([-150,-65],[143,166],rect,30))return;
  const visible=(x,z,p=14)=>inside([x,z],rect,p);
  if(closed){
   box(-125,-9.5,0,250,160,10.5,white);box(-125.2,-9.7,10.5,250.4,160.4,.4,navy);
   // Industrial sawtooth roof in ten independent spans, skylights, vents.
   for(let x=-125;x<125;x+=25){const e=x+12.5,a=project(x,-9.5,10.9),b=project(x+25,-9.5,10.9),c=project(x+25,150.5,10.9),d=project(x,150.5,10.9),f=project(e,-9.5,13.3),g=project(e,150.5,13.3);poly([a,f,g,d],'#98afb5');poly([f,b,c,g],'#c6d4d3');poly([a,b,f],'#7d949e');
    if(zoom>.035)for(let z=0;z<150;z+=9){line(project(x,z,10.9),project(e,z,13.3),'#879fa6',1);line(project(e,z,13.3),project(x+25,z,10.9),'#a3b9be',1)}
    for(let z=3;z<145;z+=24)box(e+1,z,12.75,4.5,11,.08,glass);
   }
  }else{
   for(let x=-125;x<125;x+=8.5){if(visible(x,150.5,18))box(x,150.3,0,8.5,.22,5,white)}
   for(let z=-9.5;z<150.5;z+=8){if(visible(125,z,18))box(124.8,z,0,.22,8,5,white)}
   // Static full-height storage and functional pilot are explicitly distinct.
   for(let i=0;i<EXTRA_RACKS.length;i++){const r=EXTRA_RACKS[i];if(visible(r.x,r.z,15))rackSimple(r.x,r.z,zoom,i)}
   // Cross-dock and packing lines in the 40k hall.
   for(const x of [8,14,21,28,35,42,49,56,63,70,77,84,91,98,105])if(visible(x,18,28)){for(let j=0;j<4;j++){const z=1+j*5;box(x-1.1,z,0,2.2,1,.92,steel);if(zoom>.08){box(x-.8,z+.18,.95,.58,.63,.56,timber);box(x+.2,z+.18,.95,.65,.62,.55,timber)}}}
   for(const x of [-122,-92,5,42,80,120])for(const z of [28,61,108,145])if(visible(x,z)){box(x-.2,z-.2,0,.4,.4,5.4,steel);box(x-.45,z-.45,0,.9,.9,.68,yellow)}
  }
  for(const x of DOCKS)if(visible(x,-9.5,12)){box(x-1.8,-9.7,0,3.6,.25,3.65,dark);box(x-1.55,-9.98,.15,3.1,.14,3.1,steel);if(zoom>.08)for(let j=0;j<9;j++)box(x-1.54,-10.10,.34+j*.32,3.08,.05,.04,dark);}
  for(const x of [-120,-108,-93,-82,-73,10,23,35,49,64,78,91,104,116])if(visible(x,-21,15)&&zoom>.027)truck({x,z:-21,yaw:0},x%3?navy:orange);
  if(visible(-139,-49,20)){box(-141,-51,0,9,6,3,white);box(-141.4,-51.4,3,9.8,6.8,.30,navy);box(-141.03,-51.08,1.1,5.2,.1,1.25,glass)}
 }
 function renderStatic(viewport,zoom,closed){const rect=worldRect(viewport,unproject,45);renderGround(rect,zoom);const count=drawBuildings(rect,zoom);const campus=campusGround(rect,zoom);return{rect,count,campus};}
 function water(frame,rect,zoom){if(zoom<.012)return;const c=context();for(let i=1;i<RIVER.length;i++){const a=RIVER[i-1],b=RIVER[i];if(!hit(a,b,rect,50))continue;const f=(frame.t*.045+i*.243)%1,x=a[0]+(b[0]-a[0])*f,z=a[1]+(b[1]-a[1])*f;const p=project(x,z);c.fillStyle='#c3d9c6';c.fillRect(p[0]-9,p[1],18,2.4);}}
 function vehicle(v,zoom){if(zoom>=.12){if(v.type==='truck')truck(v,v.color?color(v.color,'#365966','#53818b'):navy);else car(v);return}
 const sizes=v.type==='truck'?[2.6,12,3.5]:v.type==='bus'?[2.25,8,2.6]:[1.7,4.4,1.4];if(zoom>.027){at(v.x,v.z,0,...sizes,color(v.color,'#485c64','#6c8b88'),v.yaw);if(v.type==='truck')at(v.x,v.z,.8,2.55,7.9,3.1,white,v.yaw)}
 else{const [u,p]=project(v.x,v.z,2),c=context(),sz=Math.max(2.0/zoom,v.type==='truck'?54:18);c.fillStyle=v.type==='truck'?'#f1c96d':'#e6e9d8';c.fillRect(u-sz*.5,p-sz*.25,sz,sz*.5);}
 }
 function walkers(frame,rect,zoom){if(zoom<.08)return;for(const [i,v] of frame.region.pedestrians.entries())if(inside([v.x,v.z],rect,5))person({...v,seed:i},frame.t);}
 const stats={buildings:BUILDINGS.length,trees:TREES.length,markets:MARKETS.length,streets:ROADWAYS.length,area:CAMPUS.area,racks:EXTRA_RACKS.length,docks:DOCKS.length+10};
 return {renderStatic,campusObjects,water,vehicle,walkers,stats,inside,shortLabel,house,atlasReady:atlas.ready,person:(v,t)=>personArt(context(),project,v,t)};
}
