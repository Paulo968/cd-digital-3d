// Real OSM geometry, original stylized artwork and a fictional logistics campus.
// OSM-derived data: ODbL 1.0, attribution in UI and docs.
import {GEO} from './city-geo.js';
const SX=.185,SY=.091,RH=.32;
export const cityProject=(e,n,h=0)=>[(e-n)*SX,-(e+n)*SY-h*RH];
const W=2900,H=1800,OX=1450,OY=900;
let ctx;
const random=(a,b=0)=>{let k=Math.imul(a+457,1597334677)^Math.imul(b+17,3812015801);return((k^(k>>>16))>>>0)/4294967296;};
const pairs=a=>Array.from({length:a.length/2},(_,i)=>[a[i*2],a[i*2+1]]);
const river=pairs(GEO.river),roads=GEO.roads.map(([klass,bridge,p])=>({klass,bridge,points:pairs(p)}));
const [x0,y0,x1,y1]=GEO.bounds;
function path(points,close=false){ctx.beginPath();for(let i=0;i<points.length;i++){const [x,y]=points[i];i?ctx.lineTo(Math.round(x),Math.round(y)):ctx.moveTo(Math.round(x),Math.round(y));}if(close)ctx.closePath();}
function fill(points,color){path(points,true);ctx.fillStyle=color;ctx.fill();}
function stroke(points,color,width){path(points);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineCap='round';ctx.lineJoin='round';ctx.stroke();}
const ppath=pts=>pts.map(p=>cityProject(...p));
const ground=(e,n,w,d,color)=>fill(ppath([[e,n],[e+w,n],[e+w,n+d],[e,n+d]]),color);
function cube(e,n,w,d,h,top,left,right,y=0){
 const b=[[e,n],[e+w,n],[e+w,n+d],[e,n+d]].map(p=>cityProject(...p,y)),t=[[e,n],[e+w,n],[e+w,n+d],[e,n+d]].map(p=>cityProject(...p,y+h));
 fill([b[0],b[1],t[1],t[0]],right);fill([b[0],b[3],t[3],t[0]],left);fill(t,top);
}
function distanceSegment(p,a,b){const dx=b[0]-a[0],dy=b[1]-a[1],f=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/(dx*dx+dy*dy||1)));return Math.hypot(p[0]-a[0]-f*dx,p[1]-a[1]-f*dy);}
const inside=(e,n)=>e>x0+3&&e<x1-3&&n>y0+3&&n<y1-3;
const segs=[];for(const r of roads)for(let i=1;i<r.points.length;i++)segs.push({a:r.points[i-1],b:r.points[i],klass:r.klass,bridge:r.bridge});
const IDX=80,grid=new Map();
for(const s of segs){const loX=Math.floor(Math.min(s.a[0],s.b[0])/IDX),hiX=Math.floor(Math.max(s.a[0],s.b[0])/IDX),loY=Math.floor(Math.min(s.a[1],s.b[1])/IDX),hiY=Math.floor(Math.max(s.a[1],s.b[1])/IDX);for(let i=loX;i<=hiX;i++)for(let j=loY;j<=hiY;j++){const k=i+','+j;if(!grid.has(k))grid.set(k,[]);grid.get(k).push(s);}}
function roadDistance(p){let best=Infinity;const x=Math.floor(p[0]/IDX),y=Math.floor(p[1]/IDX);for(let i=x-1;i<=x+1;i++)for(let j=y-1;j<=y+1;j++)for(const s of grid.get(i+','+j)||[])best=Math.min(best,distanceSegment(p,s.a,s.b));return best;}
function riverDistance(p){let d=Infinity;for(let i=1;i<river.length;i++)d=Math.min(d,distanceSegment(p,river[i-1],river[i]));return d;}
function nearSite(e,n){return Math.abs(e-GEO.site[0])<180&&Math.abs(n-GEO.site[1])<155;}
const palettes=[
 ['#c96e4e','#e09b72','#b8bcaa','#f0d7b6'],['#b44d43','#dc8d70','#bcb9a0','#dddcca'],['#84969c','#a5b4b7','#c0c5bd','#eff0dc'],
 ['#d3a467','#e7c487','#c3b59a','#eee0be'],['#849a70','#b0ba90','#afbcae','#e0e3cb'],['#ad7659','#cb9b79','#b3b4a2','#e1dbbd']
];
function house(e,n,w,d,h,seed){
 const pal=palettes[seed%palettes.length],x=e-w/2,z=n-d/2;
 ground(x-3,z-3,w+6,d+6,'#8c9b75');cube(x,z,w,d,h,pal[3],pal[2],'#b6b4a0');
 // Distinct original two-sided tile roofs, ridge running north-south.
 const a=cityProject(x,z,h),b=cityProject(x+w,z,h),c=cityProject(x+w,z+d,h),d0=cityProject(x,z+d,h);
 const f=cityProject(x+w/2,z,h+4.5),g=cityProject(x+w/2,z+d,h+4.5);
 fill([a,f,g,d0],pal[0]);fill([f,b,c,g],pal[1]);stroke([f,g],'#6e6d60',.7);
 const [u,v]=cityProject(x+w*.55,z-.5,h*.43);ctx.fillStyle='#385b61';ctx.fillRect(Math.round(u),Math.round(v),2,2);
 if(seed%4===0){const [xx,yy]=cityProject(x+w*.20,z+d*.4,h+4.5);ctx.fillStyle='#747c73';ctx.fillRect(Math.round(xx),Math.round(yy),2,3);}
}
function tree(e,n,seed){
 const [x,y]=cityProject(e,n,1);ctx.fillStyle='#51653e88';ctx.fillRect(Math.round(x-3),Math.round(y-1),7,3);
 ctx.fillStyle='#5c6543';ctx.fillRect(Math.round(x),Math.round(y-4),1,5);
 const colors=['#345e3f','#4c7645','#6c914f','#8da95b'];
 for(let yy=-4;yy<=4;yy+=2)for(let xx=-5;xx<=5;xx+=2){if((xx/5)**2+(yy/4.5)**2>1.05)continue;
 const i=Math.min(3,Math.max(0,1+Math.floor((xx-yy)/4+random(seed+xx,yy)*1.5)));ctx.fillStyle=colors[i];ctx.fillRect(Math.round(x+xx),Math.round(y-6+yy),2,2);}
}
function site(){
 const [e,n]=GEO.site, x=e-126,z=n-72;
 // Fictional CD, connected by a clearly labelled fictional access road.
 ground(x-15,z-40,285,195,'#87968d');cube(x,z,252,143,16,'#8babba','#a5b6b9','#c9d3ce');
 for(let j=0;j<252;j+=13)cube(x+j,z,1.2,143,0.5,'#c5d5d6','#859ea5','#91a7ac',16);
 for(let i=0;i<8;i++){cube(x+8+i*30,z-9,15,8,4.7,'#2c4859','#405564','#314553');cube(x+8+i*30,z-38,11,27,4.8,'#e2e6dc','#aab8b7','#d5dcd6');}
 const [u,v]=cityProject(e,n,21);ctx.textAlign='center';ctx.font='bold 11px monospace';ctx.fillStyle='#173e45';ctx.fillRect(u-52,v-10,104,19);ctx.fillStyle='#d4efc0';ctx.fillText('HORIZONTE CD',u,v+3);
}
const occupancy=new Set(),structures=[];
const cell=(e,n)=>Math.round(e/26)+':'+Math.round(n/26);
function putHouse(e,n,seed,actual=false,w=15,d=18){
 if(!inside(e,n)||nearSite(e,n)||riverDistance([e,n])<58||(!actual&&roadDistance([e,n])<13))return;
 const k=cell(e,n);if(occupancy.has(k))return;occupancy.add(k);
 const h=5+random(seed,5)*4;
 structures.push({e,n,d:-(e+n),paint:()=>house(e,n,w,d,h,seed)});
}
// Actual mapped building centroids first, with approximate artistic dimensions.
let seq=0;
for(const polygon of GEO.buildings){const p=pairs(polygon),e=p.reduce((s,q)=>s+q[0],0)/p.length,n=p.reduce((s,q)=>s+q[1],0)/p.length;const w=Math.max(10,Math.min(75,Math.max(...p.map(q=>q[0]))-Math.min(...p.map(q=>q[0])))),d=Math.max(12,Math.min(75,Math.max(...p.map(q=>q[1]))-Math.min(...p.map(q=>q[1]))));putHouse(e,n,seq++,true,w,d);}
// Fictional houses along real streets, set back from the road and outside the river.
for(const [i,s] of segs.entries()){
 if(s.klass<1||s.klass>2||s.bridge)continue;const dx=s.b[0]-s.a[0],dy=s.b[1]-s.a[1],len=Math.hypot(dx,dy);if(len<16)continue;
 for(let q=12;q<len-6;q+=27+random(i,12)*8)for(const side of [-1,1]){
  const k=seq++,f=q/len,off=22+random(k,7)*7, e=s.a[0]+dx*f-dy/len*off*side,n=s.a[1]+dy*f+dx/len*off*side;
  const urban=Math.min(...Object.values(GEO.towns).map(p=>Math.hypot(e-p[0],n-p[1])));
  if(random(k,11)<(urban<1400?.83:urban<2200?.53:.045))putHouse(e,n,k,false,13+random(k,3)*9,14+random(k,4)*12);
 }
}
// Roadside and riparian vegetation sampled from original geography, not live street trees.
for(let i=0;i<3100;i++){
 const e=x0+random(i,14)*(x1-x0),n=y0+random(i,15)*(y1-y0),rd=riverDistance([e,n]),dr=roadDistance([e,n]);
 if(nearSite(e,n)||rd<40||dr<13||occupancy.has(cell(e,n)))continue;
 const dense=rd<150||dr>105;
 if(random(i,16)>(dense?.68:.13))continue;structures.push({e,n,d:-(e+n),paint:()=>tree(e,n,i)});
}
structures.sort((a,b)=>a.d-b.d);
function renderBase(){
 fill(ppath([[x0,y0],[x1,y0],[x1,y1],[x0,y1]]),'#789358');
 // Distinct agricultural fields and terrain mottling beyond the built-up streets.
 for(let i=0;i<2100;i++){const e=x0+random(i,21)*(x1-x0),n=y0+random(i,22)*(y1-y0);const f=random(i,23),rd=roadDistance([e,n]);if(rd>95&&riverDistance([e,n])>90&&!nearSite(e,n))ground(e,n,35+f*37,25+f*48,['#8ba56b','#6e8b51','#88a060','#a0a96a'][i%4]);}
 for(const p of GEO.parks){const a=ppath(pairs(p));fill(a,'#659254');}
 // Set the populated blocks to warmer ground before the building footprints.
 for(const s of segs){if(s.klass>0&&s.klass<3&&!s.bridge)stroke(ppath([s.a,s.b]),'#a6aa87',15);}
 const water=ppath(river);stroke(water,'#50794a',30);stroke(water,'#8eaa76',24);stroke(water,'#376e75',18);stroke(water,'#559da1',14);stroke(water,'#70b2af',2);
 // Roads retain their true mapped geometry; pavement widths exaggerated for readability.
 const roadColors=['#8d9789','#818a86','#67787a','#506066','#475b63'],widths=[1.2,2.8,4.2,6.9,9];
 for(let k=0;k<=4;k++)for(const r of roads.filter(q=>q.klass===k&&!q.bridge)){const points=ppath(r.points);stroke(points,'#d1c9a5',widths[k]+2);stroke(points,roadColors[k],widths[k]);if(k>=3){ctx.setLineDash([6,5]);stroke(points,'#d9d4b0',.8);ctx.setLineDash([]);}}
 for(const r of roads.filter(q=>q.bridge)){const p=ppath(r.points);stroke(p,'#33494e',widths[r.klass]+6);stroke(p,'#bfc7b3',widths[r.klass]+3);stroke(p,roadColors[r.klass],widths[r.klass]);}
 const access=ppath([GEO.exit,GEO.site]);stroke(access,'#b9bba3',8);stroke(access,'#6c7876',5);
 for(const q of structures)q.paint();site();
}
const route=GEO.traffic;
const cumulative=[0];for(let i=1;i<route.length;i++)cumulative.push(cumulative.at(-1)+Math.hypot(route[i][0]-route[i-1][0],route[i][1]-route[i-1][1]));
export const CITY_ROUTE_LENGTH=cumulative.at(-1);
function routePoint(q){
 const d=Math.max(0,Math.min(CITY_ROUTE_LENGTH,q));let j=1;
 while(j<cumulative.length-1&&cumulative[j]<d)j++;
 const a=route[j-1],b=route[j],f=(d-cumulative[j-1])/Math.max(.001,cumulative[j]-cumulative[j-1]);
 return [a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f];
}
function tangent(q){
 const a=routePoint(q-8),b=routePoint(q+8),dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy)||1;
 return[dx/len,dy/len];
}
export function cityTrafficAt(t){
 const out=[],L=CITY_ROUTE_LENGTH,r=7,arc=Math.PI*r,loop=2*(L+arc);
 // Continuous two-lane circuit; turnaround arcs avoid teleporting at the endpoints.
 for(let i=0;i<10;i++){
  const d=((t*15+i*loop/10)%loop+loop)%loop;
  const dir=d<L?1:d<L+arc?1:d<2*L+arc?-1:-1;
  let e,n,heading;
  if(d<L||d>=L+arc&&d<2*L+arc){
   const q=dir>0?d:2*L+arc-d,[x,y]=routePoint(q),[tx,ty]=tangent(q);
   e=x-ty*r*dir;n=y+tx*r*dir;heading=Math.atan2(tx*dir,ty*dir);
  }else{
   const end=d<L+arc,q=end?L:0,theta=(d-(end?L:2*L+arc))/r,[x,y]=routePoint(q),[tx,ty]=tangent(q),sign=end?1:-1;
   e=x+sign*r*(-ty*Math.cos(theta)+tx*Math.sin(theta));n=y+sign*r*(tx*Math.cos(theta)+ty*Math.sin(theta));
   heading=Math.atan2(sign*(ty*Math.sin(theta)+tx*Math.cos(theta)),sign*(-tx*Math.sin(theta)+ty*Math.cos(theta)));
  }
  out.push({e,n,dir,d,heading,truck:i%5===0});
 }return out;
}
function car(v,i){
 const [u,y]=cityProject(v.e,v.n,2);const s=v.truck?1.6:1;
 // Tiny raster sprites aligned to their local map tangent, painted in vehicle colours.
 const [u2,y2]=cityProject(v.e+Math.sin(v.heading)*12,v.n+Math.cos(v.heading)*12,2),dx=u2-u,dy=y2-y,ang=Math.atan2(dy,dx);
 ctx.save();ctx.translate(Math.round(u),Math.round(y));ctx.rotate(ang);ctx.fillStyle='#283a40';ctx.fillRect(-5*s,-2.7*s,10*s,5.4*s);
 ctx.fillStyle=v.truck?'#e6e9dd':['#cb7252','#bed7d7','#d5ad5f','#537e9a'][i%4];ctx.fillRect(-4.5*s,-2.3*s,8.8*s,4.0*s);ctx.fillStyle='#3e6673';ctx.fillRect(1.5*s,-2.2*s,2*s,4*s);ctx.fillStyle='#ece0ba';ctx.fillRect(4*s,-1.8*s,1*s,1);ctx.restore();
}
function label(text,x,y,size=16,sub=''){
 ctx.textAlign='center';ctx.font='800 '+size+'px system-ui';const w=ctx.measureText(text).width;ctx.fillStyle='#193a3be8';ctx.fillRect(Math.round(x-w/2-8),Math.round(y-size*.67-6),Math.round(w+16),size+13);ctx.fillStyle='#edf2d7';ctx.fillText(text,x,y+size*.32);if(sub){ctx.font='600 10px system-ui';const sw=ctx.measureText(sub).width;ctx.fillStyle='#234549e8';ctx.fillRect(x-sw/2-5,y+size*.6+5,sw+10,15);ctx.fillStyle='#d1dec7';ctx.fillText(sub,x,y+size*.6+16);}
}
export function createCityArt(canvas){
 const base=document.createElement('canvas');base.width=W;base.height=H;
 ctx=base.getContext('2d');ctx.translate(OX,OY);renderBase();
 const main=canvas.getContext('2d',{alpha:false});
 return {render(frame,camera,showLabels){
  ctx=main;const w=canvas.width,h=canvas.height;ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='#648558';ctx.fillRect(0,0,w,h);ctx.imageSmoothingEnabled=false;
  ctx.setTransform(camera.zoom,0,0,camera.zoom,w/2+camera.x,h/2+camera.y);ctx.drawImage(base,-OX,-OY);
  // Animate ripples following the physical direction of the river centreline.
  for(let i=0;i<river.length-1;i++){const a=river[i],b=river[i+1],f=(frame.t*.065+i*.137)%1,xx=a[0]+(b[0]-a[0])*f,nn=a[1]+(b[1]-a[1])*f,p=cityProject(xx,nn);
   ctx.fillStyle=i%3?'#b2d4be':'#76b6b3';ctx.fillRect(Math.round(p[0])-1,Math.round(p[1]),i%3?4:7,1);}
  for(const [i,v] of cityTrafficAt(frame.t).entries())car(v,i);
  if(showLabels){
   for(const [name,p] of Object.entries(GEO.towns)){const [x,y]=cityProject(...p,80);label(name.toUpperCase(),x,y,20,name==='Ceres'?'Margem oeste':'Margem leste');}
   const [rx,ry]=cityProject(-170,-620);label('RIO DAS ALMAS',rx+14,ry-6,13);
   const [bx,by]=cityProject(1950,360,0);label('BR-153',bx,by,12);
   const [sx,sy]=cityProject(...GEO.site,30);label('CD HORIZONTE',sx,sy-30,15,'Local fictício · clique para entrar');
  }
  ctx.setTransform(1,0,0,1,0,0);
 },sitePoint:cityProject(...GEO.site,12),stats:{roads:roads.length,artObjects:structures.length,mappedBuildings:GEO.buildings.length,routeKm:Math.round(CITY_ROUTE_LENGTH/100)/10}};
}
