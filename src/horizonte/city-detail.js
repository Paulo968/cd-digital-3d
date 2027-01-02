// Original small-scale landscaping, street furniture and stationary cars.
// Everything is anchored to the same lot geometry; no visual tile substitutes the map.
import {local,styles} from './urban.js';
import {districtStyle} from './street-art.js';
import {hash,project,roads,widthOf,roadDistance,riverDistance,halfRiver,cellRange,cellKey,inLot,distanceToSegment} from './geography.js';
const pt=(l,x,y)=>local(l,x,y);
const poly=(g,p,c)=>{g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fillStyle=c;g.fill()};
const line=(g,p,c,w)=>{g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.strokeStyle=c;g.lineWidth=w;g.stroke()};
const rect=(g,l,x0,y0,x1,y1,c)=>poly(g,[pt(l,x0,y0),pt(l,x1,y0),pt(l,x1,y1),pt(l,x0,y1)],c);
const plans=new Map(),paintCache=new Map();
const colors=['#9b5345','#395e77','#d7bb67','#d8d9ca','#516d5f','#8c6281','#658b94'];
export function lotPlan(l){
 if(plans.has(l.id)){const p=plans.get(l.id);plans.delete(l.id);plans.set(l.id,p);return p}
 const w=l.w/2,d=l.d/2,s=styles[l.style],bw=s.w/2,front=-l.rear/2-s.d/2,back=-l.rear/2+s.d/2;
 const props=[],fences=[],rng=(i)=>hash(l.id,i,123);
 const prop=(kind,x,y,extra={})=>{const [wx,wy]=pt(l,x,y),[px,py]=project(wx,wy);props.push({kind,x:wx,y:wy,px,py,a:l.turn*Math.PI/4,...extra})};
 const wall=(x0,y0,x1,y1,style)=>{const len=Math.hypot(x1-x0,y1-y0),n=Math.ceil(len/2.8);for(let i=0;i<n;i++){const a=pt(l,x0+(x1-x0)*i/n,y0+(y1-y0)*i/n),b=pt(l,x0+(x1-x0)*(i+1)/n,y0+(y1-y0)*(i+1)/n);const x=(a[0]+b[0])/2,y=(a[1]+b[1])/2,[px,py]=project(x,y);fences.push({kind:'wall',x,y,px,py,a,b,style,post:i===0})}};
 const home=l.kind==='residencial';
 if(home){
  const border=rng(1)>(districtStyle(l.x,l.y)==='ceres'?.25:.75)?'stucco':'rail';
  // Segment walls so draw ordering follows each physical footing rather than one giant polygon.
  if(rng(2)>.10){wall(-w+.25,-d+.18,-bw*.65-1,-d+.18,border);wall(-bw*.22+.9,-d+.18,w-.25,-d+.18,border)}
  if(rng(3)>.27){wall(-w+.25,-d+.18,-w+.25,d-.25,'stucco');wall(w-.25,-d+.18,w-.25,d-.25,'stucco');wall(-w+.25,d-.25,w-.25,d-.25,'stucco')}
  const x=rng(4)>.5?-w+1.35:w-1.35;
  prop('shrub',x,front-.70,{size:1.4+rng(5)*.45,variant:l.id%3});prop('shrub',x,front+1.35,{size:1.45,variant:(l.id+1)%3});
  if(l.rear>3){prop('shrub',-w+1.3,back+1.5,{size:1.5,variant:2});prop('shrub',w-1.3,back+1.5,{size:1.5,variant:1})}
  if(rng(6)<.32)prop('car',Math.min(w-2.3,bw*.47),-d+1.22,{color:colors[l.id%colors.length],type:l.id%4===0?'pickup':'sedan'});
  if(rng(7)>.45)prop('bin',-w+.82,-d+.92,{color:'#537759'});
  if(l.rear>9&&rng(8)>.66)prop('patio',.5,back+4,{color:'#b3764b'});
 }else{
  for(const x of [-w+1.1,w-1.1]){prop('planter',x,front-.6,{size:1.35,variant:l.id%3})}
  if(rng(6)<.76)prop('car',Math.min(w-2.4,bw*.44),-d+1.22,{color:colors[l.id%colors.length],type:l.id%5===0?'pickup':'sedan'});
  if(l.kind==='mercado')prop('bin',-w+.8,-d+.85,{color:'#456a6b'});
 }
 const plan={props,fences,w,d,bw,front,back,home};plans.set(l.id,plan);if(plans.size>768)plans.delete(plans.keys().next().value);return plan
}
export function paintLotDetails(g,l,level){
 if(level<2)return;
 const {w,d,bw,front,back,home}=lotPlan(l),rng=i=>hash(l.id,i,61);
 if(home){
  // Paving joints and warm stone edges, in local orientation.
  for(let y=-d+.28;y<front-.35;y+=.7)line(g,[pt(l,-bw*.65,y),pt(l,-bw*.26,y)],'#a6a08b',.065);
  const side=l.id%2===0?-w+.43:w-1.65;
  rect(g,l,side,front+1.1,side+1.18,Math.min(d-.6,back-1),'#64824b');
  for(let i=0;i<10;i++){const x=side+.18+rng(i*2)*.80,y=front+1.1+rng(i*2+1)*Math.max(0,back-front-2.3);rect(g,l,x,y,x+.19,y+.20,['#a5b66b','#829f56','#c1b66e'][i%3])}
  if(l.rear>5){
   for(let i=0;i<23;i++){const x=-w+.5+rng(i*2+40)*(2*w-1),y=back+.8+rng(i*2+41)*Math.max(.2,d-back-1.3);rect(g,l,x,y,x+.22+rng(i+99)*.7,y+.17,rng(i+2)>.5?'#9eae65':'#6c914d')}
   if(rng(90)<.37){rect(g,l,-2.6,back+.45,2.6,Math.min(d-.55,back+4.5),'#bcb6a0');for(let x=-2.5;x<2.6;x+=.62)line(g,[pt(l,x,back+.45),pt(l,x,Math.min(d-.55,back+4.5))],'#9f9b84',.04)}
  }
 }else{
  for(let y=-d+.36;y<front+.22;y+=.72)line(g,[pt(l,-w+.4,y),pt(l,w-.4,y)],'#a9a797',.055);
  for(let x=-w+.5;x<w-.4;x+=1.5)line(g,[pt(l,x,-d+.25),pt(l,x,front+.1)],'#a9a797',.04)
 }
}
const shade=(c,f)=>'#'+[1,3,5].map(i=>Math.min(255,Math.round(parseInt(c.slice(i,i+2),16)*f)).toString(16).padStart(2,'0')).join('');
function paintProp(g,screen,scale,o){
 const P=(x,y,z=0)=>{const p=screen(x,y);return [p[0],p[1]-z*scale*Math.sqrt(3)/2]};
 const face=(verts,c)=>poly(g,verts.map(a=>P(...a)),c);
 if(o.kind==='wall'){
  const a=o.a,b=o.b,h=o.style==='rail'?.95:.78,dx=b[0]-a[0],dy=b[1]-a[1],n=Math.hypot(dx,dy),nx=-dy/n*.10,ny=dx/n*.10;
  face([[a[0]+.3,a[1]-.2,0],[b[0]+.3,b[1]-.2,0],[b[0]-.17,b[1]-.15,0],[a[0]-.17,a[1]-.15,0]],'#304c3c38');
  if(o.style==='rail'){
   face([[...a,0],[...b,0],[...b,.32],[...a,.32]],'#a79e83');
   for(let i=0;i<=n;i+=.49){const t=i/n,x=a[0]+dx*t,y=a[1]+dy*t;line(g,[P(x,y,.30),P(x,y,h)],'#526b5b',Math.max(.65,scale*.07))}
   line(g,[P(...a,h),P(...b,h)],'#5e7261',Math.max(.8,scale*.085));
  }else{
   face([[...a,0],[...b,0],[...b,h],[...a,h]],'#c0b9a1');
   face([[a[0]+nx,a[1]+ny,h],[b[0]+nx,b[1]+ny,h],[b[0]-nx,b[1]-ny,h],[a[0]-nx,a[1]-ny,h]],'#e2d8b9');
   line(g,[P(...a,.12),P(...b,.12)],'#8c957c',Math.max(.3,scale*.065))
  }
  return
 }
 const c=Math.cos(o.a||0),s=Math.sin(o.a||0),V=(x,y,z)=>[o.x+x*c-y*s,o.y+x*s+y*c,z],parts=[];
 const box=(x,y,z,l,w,h,col)=>{const v=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>V(x+i*l/2,y+j*w/2,z));const t=v.map(p=>[p[0],p[1],p[2]+h]);for(let i=0;i<4;i++){const j=(i+1)%4,f=[v[i],v[j],t[j],t[i]];parts.push({f,col:shade(col,i%2?.78:.91),d:f.reduce((n,p)=>n+p[0]-p[1]+.816*p[2],0)/4})}parts.push({f:t,col:shade(col,1.12),d:t.reduce((n,p)=>n+p[0]-p[1]+.816*p[2],0)/4})};
 function draw(){parts.sort((a,b)=>a.d-b.d);for(const a of parts)face(a.f,a.col)}
 if(o.kind==='car'){
  face([V(-2.2,-1.05,0),V(2.3,-1.05,0),V(2.3,1.05,0),V(-2.2,1.05,0)],'#253b3b45');
  for(const x of [-1.17,1.19])for(const y of [-.72,.72])box(x,y,.02,.57,.30,.47,'#303638');
  box(0,0,.38,4.05,1.75,.55,o.color);box(.02,0,.92,o.type==='pickup'?1.5:2.12,1.55,.49,o.color);
  box(.83,0,1.04,.10,1.37,.33,'#76999d');box(-.96,0,1.04,.10,1.37,.33,'#76999d');
  for(const y of [-.785,.785]){box(.15,y,1.06,.71,.035,.35,'#446771');box(-.53,y,1.06,.47,.035,.35,'#557b86')}
  if(o.type==='pickup')box(-1.43,0,.91,.86,1.47,.14,'#454f4e');
  for(const y of [-.60,.60]){box(2.04,y,.64,.045,.34,.17,'#f7e1a0');box(-2.04,y,.63,.045,.32,.16,'#ad5146')}
  box(2.06,0,.46,.07,1.70,.12,'#445456');
 }else if(o.kind==='shrub'||o.kind==='planter'){
  const z=o.kind==='planter'?.28:.02,sz=o.size||1.3;face([V(-sz*.5,-sz*.38,0),V(sz*.6,-sz*.38,0),V(sz*.6,sz*.50,0),V(-sz*.5,sz*.50,0)],'#31483445');
  if(o.kind==='planter')box(0,0,0,sz*.9,sz*.9,.28,'#b27d52');
  for(let i=0;i<7;i++){const a=i*Math.PI*2/7;box(Math.cos(a)*sz*.28,Math.sin(a)*sz*.28,z+.05,sz*.55,sz*.55,.32+hash(i,o.variant||0,8)*.35,['#567e47','#6e944c','#86a45b'][i%3])}
  if(o.variant===2)for(let i=0;i<4;i++)box(Math.cos(i*2)*sz*.25,Math.sin(i*2)*sz*.25,z+.58,.23,.23,.10,'#e2a2a6');
 }else if(o.kind==='bin'){box(0,0,.02,.55,.55,.70,o.color||'#657b64');box(0,0,.71,.62,.62,.08,'#405f4e');}
 else if(o.kind==='patio'){box(0,0,.04,1.4,1.4,.09,'#ccb88c');box(0,0,.13,.09,.09,.8,'#626c65');box(0,0,.90,1.35,1.35,.09,'#b17a51');for(const x of [-.9,.9]){box(x,0,.05,.45,.45,.34,'#a48867');box(x,0,.4,.45,.45,.08,'#dfcda2')}}
 else if(o.kind==='parkbench'){for(const x of [-.84,.84])box(x,0,.03,.15,.52,.44,'#586b67');box(0,0,.47,2.05,.54,.10,'#a77547');for(const x of [-.84,.84])box(x,.24,.48,.10,.10,.64,'#5c6e66');box(0,.24,.89,2.05,.13,.29,'#ba8952')}
 else if(o.kind==='hoop'){box(0,0,0,.36,.36,.18,'#657978');box(0,0,.18,.12,.12,2.8,'#607b77');box(.28,0,2.75,.64,.11,.1,'#697b7c');box(.62,0,2.64,.08,1.15,.72,'#e1dfcf');box(.80,0,2.78,.38,.38,.07,'#c17b52')}
 else if(o.kind==='lamp'){box(0,0,.02,.38,.38,.17,'#7e8779');box(0,0,.15,.15,.15,3.8,'#657d78');box(.28,0,3.90,.70,.15,.12,'#657d78');box(.57,0,3.79,.44,.22,.23,'#e0d2a3')}
 draw()
}
// Static indexed street lamps on arterial verges. Actual street geometry is retained.
const lampGrid=new Map(),LAMP_CELL=128;
for(const r of roads){if(r.kind<1||r.bridge)continue;let along=0,next=9+(r.id%5)*2,serial=0;const step=r.kind>=2?26:35;
 for(let i=1;i<r.points.length;i++){const a=r.points[i-1],b=r.points[i],dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy);if(len<.01)continue;
  while(next<along+len){const k=next-along;next+=step;serial++;if(k<1||k>len-1)continue;const side=(serial+r.id)%2?1:-1,off=widthOf(r.kind)/2+1.03,x=a[0]+dx/len*k-dy/len*off*side,y=a[1]+dy/len*k+dx/len*off*side;
   if(roadDistance(x,y,25)<.55||riverDistance(x,y,50)<halfRiver+7||inLot(x,y,5))continue;
   const gx=Math.floor(x/LAMP_CELL),gy=Math.floor(y/LAMP_CELL);
   let near=false;for(let oy=-1;oy<=1;oy++)for(let ox=-1;ox<=1;ox++)if((lampGrid.get(cellKey(gx+ox,gy+oy))||[]).some(o=>Math.hypot(o.x-x,o.y-y)<12))near=true;if(near)continue;
   const [px,py]=project(x,y),o={kind:'lamp',x,y,px,py,a:Math.atan2(dy,dx)-side*Math.PI/2};const key=cellKey(gx,gy);if(!lampGrid.has(key))lampGrid.set(key,[]);lampGrid.get(key).push(o);
  }along+=len;
 }}
export const lampsIn=r=>cellRange(r,LAMP_CELL).flatMap(([x,y])=>lampGrid.get(cellKey(x,y))||[]).filter(o=>o.x>=r.x0&&o.x<=r.x1&&o.y>=r.y0&&o.y<=r.y1);

// Rasterize stationary furniture once, then reuse the pixel sprites. Fence lengths
// remain metric and are drawn directly because their depth anchors vary.
export function drawCityProp(g,screen,scale,o){
 if(o.kind==='wall'){paintProp(g,screen,scale,o);return}
 if(o.kind==='fountain'){
  const P=(x,y,z)=>{const q=screen(x,y);return [q[0],q[1]-z*scale*Math.sqrt(3)/2]},circle=(r,z,c)=>poly(g,Array.from({length:28},(_,i)=>{const a=i*Math.PI*2/28;return P(o.x+Math.cos(a)*r,o.y+Math.sin(a)*r,z)}),c);
  circle(4.0,0,'#485e4849');circle(3.8,.28,'#9f9e8a');circle(3.75,.50,'#dcd0aa');circle(3.25,.44,'#538f9c');circle(2.96,.44,'#6bb4bf');circle(1.0,.55,'#d3c5a0');circle(.65,.92,'#efe0b5');circle(.43,1.25,'#678a8f');circle(.15,1.65,'#b9dce0');
  for(let i=0;i<6;i++){const a=i*Math.PI*2/6;line(g,[P(o.x,o.y,1.58),P(o.x+Math.cos(a)*1.18,o.y+Math.sin(a)*1.18,1.12),P(o.x+Math.cos(a)*2.2,o.y+Math.sin(a)*2.2,.46)],'#b9dde1',Math.max(.5,scale*.075))}return
 }
 const a=Math.round((o.a||0)/(Math.PI/4))*Math.PI/4,size=Math.round((o.size||1.3)*4)/4,key=[o.kind,a.toFixed(2),o.color,o.type,o.variant,size].join(':');
 let img=paintCache.get(key);if(!img){img=document.createElement('canvas');img.width=img.height=96;const c=img.getContext('2d');paintProp(c,(x,y)=>[48+(x+y)*Math.SQRT1_2*10,72+(x-y)*Math.SQRT1_2*5],10,{...o,x:0,y:0,a,size});paintCache.set(key,img);if(paintCache.size>256)paintCache.delete(paintCache.keys().next().value)}
 const [x,y]=screen(o.x,o.y),f=scale/10;g.drawImage(img,Math.round(x-48*f),Math.round(y-72*f),Math.max(1,Math.round(96*f)),Math.max(1,Math.round(96*f)))
}
export const detailCacheStats=()=>({lots:plans.size,sprites:paintCache.size});

// Two original, illustrative civic spaces in a clear Ceres block. Their access
// lines were checked against the fixed city lots and the original road network.
export const civicSpaces=[
 {id:'praca',kind:'garden',x:-1490,y:-298,w:25,d:25,access:[-1551,-298]},
 {id:'quadra',kind:'court',x:-1490,y:-262,w:25,d:25,access:[-1433.47935281333,-261.37889398695967]}
];
const civicProps=[],civicTrees=[];
for(const p of civicSpaces){
 for(const [dx,dy,v,size] of [[-9,-9,4,7.8],[9,-9,1,6.5],[-9,9,0,6.8],[9,9,5,5.2],[-9,0,3,5.8],[9,0,2,5.5]]){
  const x=p.x+dx,y=p.y+dy,[px,py]=project(x,y);civicTrees.push({x,y,px,py,size,variant:v});
 }
 const add=(kind,dx,dy,extra={})=>{const x=p.x+dx,y=p.y+dy,[px,py]=project(x,y);civicProps.push({kind,x,y,px,py,a:0,...extra})};
 for(const [x,y,a] of [[-5,-7,0],[5,7,Math.PI],[-5,7,0],[5,-7,Math.PI]])add('parkbench',x,y,{a});
 for(const [x,y] of [[-6,0],[6,0],[0,-10],[0,10]])add('lamp',x,y,{a:Math.PI/2,civic:true});
 if(p.kind==='garden')add('fountain',0,0,{size:3.9});
 else for(const x of [-7.5,7.5])add('hoop',x,0,{a:x<0?0:Math.PI});
}
export const civicFurniture=civicProps,civicVegetation=civicTrees;
export function paintCivic(g,p,scale){
 const {x,y,w,d,kind,access}=p;
 const r=(x0,y0,x1,y1,col)=>{g.fillStyle=col;g.fillRect(x+x0,y+y0,x1-x0,y1-y0)};
 const path=(a,b,col,width)=>line(g,[a,b],col,width);
 path([x,y],access,'#a6a68a',2.9);path([x,y],access,'#d4c6a1',2.2);
 // Both squares belong to one pedestrian green strip.
 path([x,-298],[x,-262],'#adad8c',3.2);path([x,-298],[x,-262],'#d4c6a1',2.4);
 r(-w/2,-d/2,w/2,d/2,'#9caa74');r(-w/2+.45,-d/2+.45,w/2-.45,d/2-.45,'#729750');
 if(kind==='garden'){
  r(-2.2,-12.5,2.2,12.5,'#d4c8a9');r(-12.5,-2.2,12.5,2.2,'#d4c8a9');r(-6.8,-6.8,6.8,6.8,'#cec3a2');
  // Paving mosaic and raised flower beds.
  if(scale>.8){for(let j=-6;j<7;j++)for(let i=-6;i<7;i++)if((i+j)%2===0)r(i+.08,j+.08,i+.92,j+.92,'#c3b99b')}
  for(const a of [-1,1])for(const b of [-1,1]){const xx=a*8.75,yy=b*8.75;r(xx-2.65,yy-2.65,xx+2.65,yy+2.65,'#bda77e');r(xx-2.3,yy-2.3,xx+2.3,yy+2.3,'#608344');for(let i=0;i<18;i++){const px=xx-2+hash(i,a,b+8)*4,py=yy-2+hash(i,b,a+29)*4;r(px,py,px+.35,py+.31,['#df9fab','#f1d279','#d4c2e6'][i%3])}}
 }else{
  r(-10.2,-6.7,10.2,6.7,'#c6b99a');r(-9.5,-6.0,9.5,6.0,'#6f9f9f');
  r(-9.2,-5.7,9.2,5.7,'#609492');
  g.strokeStyle='#efe0b2';g.lineWidth=.14;g.strokeRect(x-9.0,y-5.5,18,11);g.beginPath();g.moveTo(x,y-5.5);g.lineTo(x,y+5.5);g.stroke();
  g.beginPath();g.arc(x,y,1.6,0,2*Math.PI);g.stroke();for(const a of [-1,1]){g.strokeRect(x+(a<0?-9:5.5),y-2,3.5,4)}
  r(-2,-12.5,2,-6.7,'#d1c5a9');r(-2,6.7,2,12.5,'#d1c5a9')
 }
}

