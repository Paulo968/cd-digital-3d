// Original fictional riverfront district, in the CD's SAME metre coordinate system.
// Inspired by the two banks of Ceres and Rialma; not a surveyed city block.
import {OUTER_HOMES,WORLD_NEIGHBORHOODS} from './pixel-world.js';
export const DISTRICT_BOUNDS={x:-78,z:-83,w:144,d:144};
export const DISTRICT_BUILDINGS=[
 // Rialma: mixed-use commercial street, medical centre, market, apartments, civic plaza.
 {x:-4,z:-27,w:13,d:13,h:8.5,type:'market',name:'MERCADO IPÊ',tone:0},
 {x:-4,z:-10,w:13,d:14,h:7,type:'shop',name:'CAFÉ DA PONTE',tone:2},
 {x:25,z:-27,w:20,d:14,h:12,type:'office',name:'CENTRO RIALMA',tone:3},
 {x:25,z:-9,w:20,d:14,h:8,type:'shop',name:'GALERIA ALMAS',tone:1},
 {x:58,z:-27,w:7,d:30,h:6,type:'terminal',name:'TERMINAL',tone:4},
 {x:-4,z:19,w:13,d:17,h:10,type:'hotel',name:'HOTEL IPÊ',tone:5},
 {x:25,z:19,w:20,d:17,h:10.5,type:'clinic',name:'CLÍNICA ALMAS',tone:4},
 {x:58,z:19,w:7,d:17,h:7,type:'shop',name:'OFICINAS',tone:1},
 {x:-4,z:51,w:13,d:8,h:4.5,type:'house',name:'',tone:2},
 {x:25,z:51,w:12,d:8,h:5,type:'house',name:'',tone:0},
 {x:39,z:51,w:8,d:8,h:5,type:'house',name:'',tone:1},
 {x:58,z:51,w:7,d:8,h:5,type:'house',name:'',tone:3},
 // Ceres: riverfront with arcade, low-rise houses and a neighbourhood distribution point.
 {x:-75,z:-80,w:17,d:11,h:6,type:'shop',name:'PADARIA CERES',tone:0},
 {x:-45,z:-80,w:17,d:11,h:9,type:'office',name:'ESTAÇÃO ALMAS',tone:5},
 {x:-24,z:-80,w:16,d:11,h:6,type:'market',name:'ARMAZÉM CERES',tone:2},
 {x:-4,z:-80,w:15,d:11,h:9,type:'hotel',name:'HOTEL CERES',tone:3},
 {x:26,z:-80,w:18,d:11,h:7,type:'shop',name:'PRAÇA COMERCIAL',tone:1},
 {x:57,z:-80,w:8,d:11,h:5,type:'house',name:'',tone:0},
 {x:-75,z:-56.5,w:13,d:2.5,h:2.5,type:'kiosk',name:'QUIOSQUE',tone:5},
 {x:28,z:-56.5,w:10,d:2.5,h:2.5,type:'kiosk',name:'CAFÉ',tone:1}
];
const roadRect=[
 [-78,-37,144,6],[-6,10,72,7],[-6,41,72,7],[-78,-65,144,7],
 [14,-83,9,144],[48,-30,8,91],[-56,-83,7,52]
];
export const DISTRICT_ROADS=roadRect;
export const RIVER={z0:-53,z1:-38.5,bridges:[[-56,-49],[14,23]]};
export const DISTRICT_POI={district:[-5,-6],rialma:[27,7],ceres:[-19,-67],port:[-42,-15],river:[-8,-46]};
const palettes=[
 ['#e4a251','#b36b3a','#e1a35d','#af5139','#f0c891'],
 ['#4eaaa5','#38757c','#6cb6b3','#286775','#d9dfb9'],
 ['#e2aa7c','#a9604b','#d38b66','#9b453c','#f1d2a8'],
 ['#93a7ac','#576a74','#7e939d','#375d72','#bac6c5'],
 ['#b6d7cc','#58968f','#92bdb4','#327d8d','#e4e9d3'],
 ['#d18ba1','#a45474','#c0758d','#873e64','#ead4c7']
];
const glass=['#31586c','#487f96','#79b4bf','#c2d7ce'];
const trafficColors=['#e59449','#5aa3a3','#c96660','#e5d8b7','#557baf','#8fb064','#ba8ebd','#efbf55'];
const clothes=['#b46355','#4b8da5','#e4c368','#695d8b','#699b6e','#d7e0d0','#bc84a4','#37867f'];
const rnd=(a,b=0)=>{let x=Math.imul(a+982,1664525)^Math.imul(b+117,1013904223);return ((x^(x>>>17))>>>0)/4294967296;};
const clamp=t=>Math.max(0,Math.min(1,t));
const mix=(a,b,t)=>a+(b-a)*t;
// Curves are sampled once. All vehicles travel in metres; no endpoint teleport.
function roundPath(points,r=2,closed=false){
 const result=[],n=points.length;
 for(let i=0;i<n;i++){
  const b=points[i];if(!closed&&(i===0||i===n-1)){result.push(b);continue;}
  const a=points[(i+n-1)%n],c=points[(i+1)%n],d1=Math.hypot(a[0]-b[0],a[1]-b[1]),d2=Math.hypot(c[0]-b[0],c[1]-b[1]),d=Math.min(r,d1*.38,d2*.38);
  const s=[mix(b[0],a[0],d/d1),mix(b[1],a[1],d/d1)],e=[mix(b[0],c[0],d/d2),mix(b[1],c[1],d/d2)];
  for(let j=0;j<=8;j++){const t=j/8;result.push([(1-t)**2*s[0]+2*t*(1-t)*b[0]+t*t*e[0],(1-t)**2*s[1]+2*t*(1-t)*b[1]+t*t*e[1]]);}
 }
 if(closed)result.push(result[0]);return result;
}
function path(points,loop=false){const lens=[0];for(let i=1;i<points.length;i++)lens.push(lens.at(-1)+Math.hypot(points[i][0]-points[i-1][0],points[i][1]-points[i-1][1]));return {points,lens,length:lens.at(-1),loop};}
function pose(route,d){
 const {points,lens,length,loop}=route;const s=loop?((d%length)+length)%length:Math.max(0,Math.min(length,d));let i=1;
 while(i<lens.length-1&&lens[i]<s)i++;
 const a=points[i-1],b=points[i],f=(s-lens[i-1])/Math.max(.0001,lens[i]-lens[i-1]);
 return {x:mix(a[0],b[0],f),z:mix(a[1],b[1],f),yaw:Math.atan2(a[0]-b[0],a[1]-b[1])};
}
const URBAN_LOOP=path(roundPath([[20.3,-32.7],[51.4,-32.7],[51.4,44.7],[20.3,44.7]],3,true),true);
const SOUTH_LOOP=path(roundPath([[-48,-60.1],[8,-60.1],[8,-55.7],[-48,-55.7]],1.6,true),true);
// The riverfront loop's north lane sits on the promenade service road, visually marked below.
const pedestrianLoops=[
 [[-5.8,-28],[-5.8,8],[-4.65,8],[-4.65,-28]],
 [[23.3,18],[23.3,39],[24.2,39],[24.2,18]],
 [[-47,-53.9],[-26,-53.9],[-26,-53.3],[-47,-53.3]],
 [[10.2,17],[10.2,39],[11.4,39],[11.4,17]],
 [[46,-29],[46,8],[47.1,8],[47.1,-29]]
].map(p=>path(roundPath(p,.45,true),true));
const routes={
 'DT 071':path(roundPath([[-26.2,-32],[-26.2,-35.5],[16.3,-35.5],[16.3,-63.8],[-18.5,-63.8]],2.2)),
 'DT 072':path(roundPath([[-26.2,-32],[-26.2,-35.5],[61.5,-35.5]],2.2))
};
export function districtTrafficAt(time,trips=[]){
 const vehicles=[],walkers=[];
 for(let i=0;i<9;i++){const v=pose(URBAN_LOOP,time*3.6+i*URBAN_LOOP.length/9);vehicles.push({...v,id:'car'+i,type:i===4?'bus':'car',color:trafficColors[i%trafficColors.length]});}
 // Slow, separated cars on a riverside service lane (all travel in one direction).
 for(let i=0;i<5;i++){const v=pose(SOUTH_LOOP,time*2.55+i*SOUTH_LOOP.length/5);vehicles.push({...v,id:'south'+i,type:'car',color:trafficColors[(i+3)%trafficColors.length]});}
 for(let j=0;j<pedestrianLoops.length;j++){const r=pedestrianLoops[j];for(let i=0;i<5;i++){const n=j*5+i;walkers.push({...pose(r,time*(.87+j*.03)+i*r.length/5),id:'ped'+n,color:clothes[n%clothes.length],seed:n});}}
 const freight=trips.filter(v=>routes[v.id]).map(v=>({...pose(routes[v.id],routes[v.id].length*clamp(v.progress)),id:v.id,delivered:v.phase==='delivered',type:'truck',color:v.id==='DT 071'?'#398493':'#dc9d54'}));
 return{vehicles,walkers,freight};
}
export function createDistrictArt(api){
 const {project,ground,mark,box,at,poly,line,shadow,tree,label,entry,color,ctx:context}=api;
 const col=color, concrete=col('#cbd0bf','#8f9b8c','#abb5a8'), white=col('#f0ecda','#b9bbb0','#d3d3c7'), dark=col('#46565a','#283c45','#374c53'), steel=col('#a4bbc0','#6c858e','#91a7ac');
 const leaf=col('#8ab558','#456e43','#69964c'), soil=col('#a79e82','#7d806d','#918771');
 const rect=(x,z,w,d,fill,y=0)=>ground(x,z,w,d,fill,y);
 const dot=(x,z,y,c,w=2,h=2)=>{const [u,v]=project(x,z,y),ctx=context();ctx.fillStyle=c;ctx.fillRect(Math.round(u),Math.round(v),w,h);};
 function faceX(x,z,y,d,h,fill){poly([project(x,z,y),project(x,z+d,y),project(x,z+d,y+h),project(x,z,y+h)],fill);}
 function faceZ(x,z,y,w,h,fill){poly([project(x,z,y),project(x+w,z,y),project(x+w,z,y+h),project(x,z,y+h)],fill);}
 function textSign(text,x,z,y,size,back='#214650',ink='#f4edcb'){
  const [u,v]=project(x,z,y),ctx=context();ctx.font='bold '+size+'px monospace';ctx.textAlign='center';ctx.textBaseline='middle';const w=ctx.measureText(text).width+10;
  ctx.fillStyle='#263b3b66';ctx.fillRect(Math.round(u-w/2+2),Math.round(v-size/2+2),w,size+6);
  ctx.fillStyle=back;ctx.fillRect(Math.round(u-w/2),Math.round(v-size/2-3),w,size+6);ctx.fillStyle=ink;ctx.fillText(text,Math.round(u),Math.round(v));
 }
 function windowsX(x,z,d,h,seed){
  for(let y=2.9;y<h-.65;y+=2.55){
   for(let q=z+.65;q<z+d-1;q+=1.65){
    const wax=.88,wy=1.24,shade=glass[(Math.floor(q*31+y*19+seed)%4+4)%4];
    faceX(x-.025,q,y-.09,wax+.2,wy+.19,'#52646b');
    faceX(x-.035,q+.1,y,wax,wy,shade);
    faceX(x-.046,q+.14,y+.13,.13,wy-.22,'#dce3d3');
    faceX(x-.050,q+.1,y+.58,wax,.07,'#455c64');
    faceX(x-.055,q+.1,y, wax,.11,'#e3e0cf');
   }
  }
 }
 function windowsZ(x,z,w,h,seed){
  for(let y=2.9;y<h-.65;y+=2.55)for(let q=x+.6;q<x+w-1;q+=1.65){
   const shade=glass[(Math.floor(q*27+y*12+seed)%4+4)%4];
   faceZ(q,z-.025,y-.10,1.08,1.43,'#68777b');faceZ(q+.1,z-.038,y,.88,1.24,shade);
   faceZ(q+.14,z-.049,y+.15,.11,1,'#d4e8de');faceZ(q+.1,z-.055,y+.57,.88,.08,'#56747f');
   faceZ(q+.08,z-.064,y-.02,.94,.10,'#eee9d3');
  }
 }
 function awning(x,z,y,w,hue){
  for(let i=0;i<Math.ceil(w/.9);i++){const a=x+i*.9,b=Math.min(.9,w-i*.9);poly([project(a,z,y),project(a+b,z,y),project(a+b,z-1.0,y-.42),project(a,z-1.0,y-.42)],i%2?hue:'#f3e0b9');
   faceZ(a,z-1.01,y-.65,b,.23,i%2?hue:'#e5cfac');}
 }
 function trimRoof(hue){return col(hue,'#aea99c','#c8c5b9');}
 function umbrella(x,z,y,fill){
  box(x-.04,z-.04,y,.08,.08,1.38,steel);const p=project(x,z,y+1.9),corners=[[x-1.0,z-1.0],[x+1.0,z-1.0],[x+1.0,z+1.0],[x-1.0,z+1.0]].map(q=>project(...q,y+1.43));
  for(let k=0;k<4;k++)poly([p,corners[k],corners[(k+1)%4]],k%2?fill:'#eed9b9');
  box(x-.38,z-.38,y+.45,.76,.76,.08,white);
 }
 function rooftop(x,z,w,d,h,i,type){
  // The roof silhouette and practical fixtures vary by use, rather than identical slabs.

  box(x+.55,z+.65,h,w-1.1,d-1.3,.10,col(type==='hotel'?'#bd9b7e':type==='clinic'?'#adbfab':type==='market'?'#899fa2':'#b2b9af','#8c9d91','#a5b3a5'));
  for(let q=x+.8;q<x+w-1;q+=1.25)rect(q,z+.7,.045,d-1.4,'#8c9c9480',h+.11);
  box(x+.35,z+.35,h,.23,d-.7,.65,white);box(x+w-.58,z+.35,h,.23,d-.7,.65,white);
  box(x+.35,z+.35,h,w-.7,.23,.65,white);box(x+.35,z+d-.58,h,w-.7,.23,.65,white);
  // Designed rooftop variants: public terrace, market skylights, planted clinic courtyard.
  if(type==='hotel'&&w>=10&&d>=10){
   box(x+1,z+1,h+.10,w*.45,d*.35,.23,trimRoof('#eae1cc'));
   rect(x+1.2,z+1.2,w*.45-.4,d*.35-.4,'#4cabbc',h+.34);
   for(let k=0;k<7;k++)rect(x+1.4+k*.7,z+1.8,.36,.045,'#a6dfd7',h+.35);
   for(let j=0;j<3;j++){const px=x+2+j*2.5,pz=z+d*.58;box(px-.9,pz-.9,h+.12,1.8,1.8,.11,col('#a99477','#746953','#95816b'));umbrella(px,pz,h+.2,j%2?'#dbb85b':'#cc735f');}
  }
  if(type==='market'){
   for(let j=0;j<3;j++){const xx=x+.85+j*w*.19;box(xx,z+1.0,h+.1,w*.15,d*.48,.30,col('#507b8c','#2d5365','#79a6ac'));for(let q=z+1.3;q<z+d*.43;q+=.6)rect(xx,q,w*.15,.04,'#bad4cd',h+.42);}
  }
  if(type==='clinic'&&w>10){
   box(x+1,z+1,h+.1,w*.36,d*.39,.25,soil);box(x+1.2,z+1.2,h+.35,w*.36-.4,d*.39-.4,.14,leaf);
   for(let a=0;a<3;a++)for(let b=0;b<2;b++)box(x+1.5+1.45*a,z+1.45+1.5*b,h+.49,.85,.85,.7,leaf);
  }
  if(type==='office'&&w>10){
    box(x+1,z+1,h+.1,w*.44,d*.40,.58,col('#355b72','#234354','#55768b'));
    box(x+1.25,z+1.25,h+.68,w*.44-.5,d*.40-.5,.08,col('#7daeb9','#4e7a8b','#719aa3'));
    for(let q=x+1.4;q<x+w*.44;q+=.95)rect(q,z+1.25,.045,d*.40-.5,'#c1d7d2',h+.78);
  }
  // Service penthouse, air conditioning, solar panels and terrace planters.

  box(x+w*.62,z+d*.55,h+.1,w*.25,d*.29,1.3,white);box(x+w*.61,z+d*.54,h+1.4,w*.27,d*.31,.15,dark);
  for(let q=0;q<3;q++){box(x+w*.15+q*.85,z+d*.70,h+.1,.68,.75,.42,steel);box(x+w*.19+q*.85,z+d*.73,h+.52,.37,.42,.028,dark);}
  if(i%2===0&&type!=='hotel'&&type!=='clinic'&&type!=='market'&&type!=='office'){for(let a=0;a<3;a++)for(let b=0;b<2;b++){const px=x+.8+a*1.45,pz=z+.95+b*1.32;
    if(px+1.3<x+w-.9&&pz+1.1<z+d-.9){box(px,pz,h+.11,1.3,1.13,.12,col('#39647b','#234455','#326075'));rect(px+.62,pz,.06,1.13,'#92b7bf',h+.24);rect(px,pz+.55,1.3,.045,'#92b7bf',h+.24);}}
  }else{for(let j=0;j<Math.floor(w/2);j++){box(x+.7+j*1.65,z+d-1.45,h+.10,1.1,.85,.25,soil);box(x+.78+j*1.65,z+d-1.37,h+.35,.94,.69,.45,leaf);}}
 }
 function building(b,i){
  const {x,z,w,d,h,type,name,tone}=b,p=palettes[tone],base=col(p[0],p[1],p[2]),cap=col(p[3],p[1],p[3]),trim=col(p[4],'#a6ad9d','#c5c7b4');
  shadow(x-.35,z-.45,w+.85,d+.85,.20);
  box(x-.18,z-.18,0,w+.36,d+.36,.25,concrete);
  box(x,z,.25,w,d,h-.25,base);
  if(type==='house'){
   const a=project(x-.22,z-.22,h),b0=project(x+w+.22,z-.22,h),c=project(x+w+.22,z+d+.22,h),d0=project(x-.22,z+d+.22,h),f=project(x+w/2,z-.22,h+1.6),g=project(x+w/2,z+d+.22,h+1.6);
   poly([a,f,g,d0],p[3]);poly([f,b0,c,g],p[1]);poly([a,b0,f],p[2]);line(f,g,'#754d42',2);
   for(let j=.55;j<d;j+=.65){line(project(x-.2,z+j,h),project(x+w/2,z+j,h+1.6),'#ad765c',1);line(project(x+w/2,z+j,h+1.6),project(x+w+.2,z+j,h),'#845d52',1);}
   faceZ(x+w*.4,z-.04,.25,w*.18,2.6,'#674d41');
   for(const q of [x+.65,x+w-2.4]){faceZ(q,z-.04,1.6,1.62,1.18,'#3b6175');faceZ(q+.10,z-.05,1.7,1.42,.98,'#84b5bb');faceZ(q+.75,z-.06,1.7,.06,.98,'#eee2c4');box(q-.07,z-.26,1.44,1.76,.28,.16,trim);}
   for(let q=z+.9;q<z+d-1.8;q+=2.5){faceX(x-.04,q,1.6,1.7,1.25,'#527e8c');faceX(x-.052,q+.78,1.65,.07,1.12,'#eee0c2');}
   box(x+w*.31,z-.7,.05,w*.38,.70,.16,concrete);box(x+w*.33,z-.45,2.62,w*.34,.46,.12,cap);box(x+w*.67,z+d*.64,h+.4,.63,.63,1.9,trim);
   return;
  }
  // Ground-floor glass bays, door canopies and pinstripe facade.
  for(let z0=z+.65;z0<z+d-1;z0+=2.0){faceX(x-.033,z0,.4,1.5,2.05,'#435c67');faceX(x-.045,z0+.08,.53,1.32,1.8,glass[(tone+i)%glass.length]);faceX(x-.057,z0+.66,.53,.07,1.8,'#c5d7cb');}
  for(let x0=x+.65;x0<x+w-1;x0+=2.0){faceZ(x0,z-.033,.4,1.5,2.05,'#4c646b');faceZ(x0+.08,z-.046,.55,1.32,1.8,glass[(tone+2)%glass.length]);faceZ(x0+.66,z-.057,.55,.08,1.8,'#d6e1d3');}
  box(x-.08,z-.08,2.5,w+.16,d+.16,.23,trim);
  if(type==='shop'||type==='market'||type==='kiosk'){
    awning(x+.3,z-.10,2.65,w-.6,p[3]);box(x-.64,z+.4,2.41,.64,d-.8,.13,cap);
  }
  if(type==='terminal'){for(let j=1;j<d-2;j+=4){faceX(x-.065,z+j,.32,2.7,2.8,'#566d75');faceX(x-.07,z+j+.12,.45,2.46,2.52,'#9ba8a6');for(let k=0;k<7;k++)faceX(x-.075,z+j+.12,.57+k*.32,2.46,.07,'#73878a');}}
  windowsX(x,z,d,h,i);windowsZ(x,z,w,h,i);
  if(type==='office'){for(let q=x+1;q<x+w-1;q+=3.3){faceZ(q,z-.071,3.2,1.7,h-4.1,'#365c71');for(let y=3.3;y<h-.5;y+=1.6)faceZ(q+.13,z-.078,y,1.44,1.27,'#72a8b5');}}
  if(type==='hotel'){for(let y=3.0;y<h-1;y+=2.55)for(let q=x+1.1;q<x+w-2;q+=3.35){box(q,z-.72,y-.18,1.75,.72,.13,white);box(q,z-.76,y,1.75,.06,.63,col('#94b2b2','#577c87','#6b939e'));}}
  // Recessed main entrance, columns, signage and brick/siding strips.
  if(type!=='terminal'){faceZ(x+w*.39,z-.075,.28,w*.22,2.18,'#253e4b');faceZ(x+w*.42,z-.09,.45,w*.16,1.82,'#74b4be');faceZ(x+w*.496,z-.10,.42,.07,1.9,'#dce3cf');box(x+w*.37,z-.91,2.38,w*.26,.92,.14,cap);}

  for(let y=5.15;y<h;y+=2.55){box(x-.075,z-.075,y,w+.15,.15,.10,trim);box(x-.075,z,y,.15,d,.10,trim);}
  for(let q=0;q<w;q+=3.75)box(x+q,z-.08,2.72,.095,.12,Math.max(.15,h-2.9),trim);
  box(x-.18,z-.18,h-.10,w+.36,d+.36,.25,cap);
  if(w>=7&&d>=8)rooftop(x,z,w,d,h+.15,i,type);else box(x+.25,z+.3,h+.15,w-.5,d-.6,.14,trim);
  if(type==='clinic'){const u=x+w*.5;faceZ(u-.23,z-.09,3.10,.46,1.45,'#c85859');faceZ(u-.72,z-.095,3.59,1.44,.47,'#c85859');}
  if(name)textSign(name,x+w*.50,z-.25,2.65,Math.min(15,w*1.6),p[3]);
 }
 function road(x,z,w,d,vertical=false){
  rect(x-.50,z-.5,w+1,d+1,'#b9bcaa');rect(x,z,w,d,'#43565e');
  rect(x+.12,z+.12,w-.24,d-.24,'#52646a');
  if(vertical){for(let q=z+.8;q<z+d-.8;q+=3.1)mark(x+w*.5-.055,q,.11,1.6,'#e9ce8b');for(const dx of [.25,w-.36])mark(x+dx,z,.10,d,'#dbe2cf');}
  else {for(let q=x+.8;q<x+w-.8;q+=3.1)mark(q,z+d*.5-.055,1.6,.11,'#e9ce8b');for(const dz of [.25,d-.36])mark(x,z+dz,w,.10,'#dbe2cf');}
 }
 function crossing(x,z,w,d,vertical=false){
  if(vertical){for(let i=0;i<d;i+=.67)mark(x,z+i,w,.29,'#e2e3d5');}
  else for(let i=0;i<w;i+=.7)mark(x+i,z,.32,d,'#e2e3d5');
 }
 function bridge(x,w){
  rect(x,RIVER.z0,w,RIVER.z1-RIVER.z0,'#53656b',.06);
  for(const dx of [0,w-.23]){box(x+dx,RIVER.z0,.04,.23,RIVER.z1-RIVER.z0,.56,white);for(let z=RIVER.z0+.25;z<RIVER.z1;z+=2.7)box(x+dx-.10,z,.55,.43,.20,.28,concrete);}
  for(let z=RIVER.z0+.9;z<RIVER.z1-1;z+=2.7)mark(x+w*.5-.06,z,.12,1.4,'#efcf7c',.07);
 }
 function pathTiles(x,z,w,d){
  rect(x,z,w,d,'#c4c7b5');for(let a=x;a<x+w;a+=1.15)for(let b=z;b<z+d;b+=1.15){if((Math.round(a*3+b*5)%4)===0)rect(a+.045,b+.045,Math.min(1.04,x+w-a),Math.min(1.04,z+d-b),'#b6bbaa');}
 }
 function base(){
  // Entire district has one ground plane. The existing CD floor is painted over this.
  // The open-world terrain already occupies the ground; no rectangular backdrop.
  // Sidewalks are shared between plot fronts; no buildings on vehicle lanes.
  for(const [x,z,w,d] of [[-6,-30,20,40],[23,-30,25,40],[56,-30,10,40],[-6,17,20,24],[23,17,25,24],[56,17,10,24],[-6,48,20,13],[23,48,25,13],[56,48,10,13],[-78,-83,144,18],[-78,-58,144,5]])pathTiles(x,z,w,d);
  for(const [x,z,w,d] of roadRect)road(x,z,w,d,d>w);
  // Riverbanks, continuous water and pedestrian promenade.
  rect(-78,-54.5,144,17.7,'#547966');rect(-78,-53,144,14.5,'#3e929c');
  rect(-78,-52.7,144,.35,'#78b9b5');rect(-78,-38.9,144,.35,'#7abbb4');
  for(let i=0;i<290;i++){const x=-77+rnd(i,4)*142,z=-52.5+rnd(i,7)*13.3;rect(x,z,.25+rnd(i,8)*1.6,.045,i%4?'#66aeb3':'#96d1c5');}
  for(const [x0,x1] of RIVER.bridges)bridge(x0,x1-x0);
  for(const z of [-34,13,44.5])for(const x of [18.5,52])if(z!==-34||x===18.5){crossing(x-4,z-1.25,8,1.85,false);crossing(x-1.25,z-3.2,1.85,6,true);}
  for(const x of [-52.5,18.5]){crossing(x-3.4,-64.7,6.8,1.25);crossing(x-3.4,-59,6.8,1.25);}
  // Ceres riverfront service lane and segmented walking boardwalk.
  road(-50,-61.7,60,3.35,false);road(-50,-57.2,60,3.15,false);road(-49.8,-61.7,3.6,7.65,true);road(6.2,-61.7,3.6,7.65,true);
  pathTiles(-78,-54.3,64,1.25);pathTiles(23,-54.3,43,1.25);
  // Praça central / flower beds and park along Rialma.
  for(const [x,z,w,d] of [[-2,36,12,4],[25,37,20,3],[27,6,16,3],[-2,6,11,3],[27,-58.3,19,4.1]]){
   rect(x,z,w,d,'#839d63');rect(x+.25,z+.25,w-.5,d-.5,'#8fba79');for(let q=x+.7;q<x+w-.7;q+=1.5)rect(q,z+.7,.6,.6,((q*10|0)%2)?'#d7ac70':'#d68382');
  }
 }
 function overlay(){
  // Continue the arterial over the original CD's existing yard approach.
  road(-78,-37,144,6,false);
  rect(-78,-54.5,144,16.1,'#547966');rect(-78,-53,144,14.5,'#3e929c');
  for(let i=0;i<290;i++){let x=-77+rnd(i,4)*142,z=-52.5+rnd(i,7)*13.3;rect(x,z,.25+rnd(i,8)*1.6,.045,i%4?'#6db4b8':'#a1d7cb');}
  for(const [x0,x1] of RIVER.bridges){rect(x0,-58,x1-x0,27,'#53646a');bridge(x0,x1-x0);}
  for(const [a,b] of [[-78,-56],[-49,14],[23,66]]){rect(a,-53,b-a,.35,'#86b4ab');rect(a,-38.9,b-a,.35,'#86b4ab');}
  // Small original river observation decks on the southern bank.
  for(const x of [-70,-25,36]){rect(x,-53.5,6.5,3.4,'#9c805b',.10);for(let q=0;q<3.4;q+=.38)rect(x,-53.5+q,6.5,.045,'#7a654b',.12);for(const dx of [0,6.3])box(x+dx,-53.5,.11,.11,3.4,.50,steel);box(x,-50.2,.11,6.5,.11,.50,steel);}

  for(const x of [-52.5,18.5]){crossing(x-3.4,-36.6,6.8,1.3);crossing(x-3.4,-58.8,6.8,1.3);}
  // CD support courtyard, employee parking, paved path to the urban street.
  rect(-16.4,-25.5,10.4,32,'#aeb9a9');rect(-15.4,-22,8.7,28,'#778a87');
  for(const x of [-14.1,-10.4,-6.7])mark(x,-7.1,.09,9,'#e2dec5');
  for(const z of [-7.1,-3.4,.3])mark(-14.1,z,7.4,.08,'#e2dec5');
  rect(-17,-28,10.7,2.5,'#bbc5b6');rect(-8.4,-26,2.4,31,'#c3cbb9');
  // Road entrance between dispatch and bridge, cross-hatched pedestrian access.
  rect(-28.1,-32,3.8,2.7,'#59666a');for(let i=0;i<4;i++)mark(-28+i*.82,-31.7,.4,2.1,'#e0d8b7');
 }
 function lamp(x,z){
  shadow(x-.12,z-.12,.42,.42,.15);box(x-.10,z-.1,0,.20,.20,.20,steel);box(x-.045,z-.045,.15,.09,.09,3.25,dark);
  box(x-.04,z-.04,3.27,.85,.09,.075,dark);box(x+.68,z-.17,3.19,.42,.34,.16,col('#eedd9b','#9c956d','#c6b877'));
 }
 function bench(x,z){box(x-.7,z-.22,0,.16,.44,.48,dark);box(x+.54,z-.22,0,.16,.44,.48,dark);box(x-.78,z-.27,.46,1.56,.54,.12,col('#b88a58','#7d5c44','#9c744e'));box(x-.78,z+.17,.58,1.56,.09,.43,col('#bb8b59','#7d5c44','#9c744e'));}
 function fountain(x,z){
  box(x-2.5,z-2.5,0,5,5,.17,concrete);box(x-2.15,z-2.15,.17,4.3,4.3,.25,white);rect(x-1.9,z-1.9,3.8,3.8,'#4a9fae',.43);box(x-.34,z-.34,.43,.68,.68,1.1,white);
  for(let i=0;i<6;i++){let a=i*Math.PI/3;line(project(x,z,1.8),project(x+Math.cos(a)*1.45,z+Math.sin(a)*1.45,.47),'#d0e8db',1.6);}
 }
 function busStop(x,z){
   box(x-2,z-.9,0,4,1.8,.12,concrete);for(const dx of [-1.8,1.8])box(x+dx-.06,z+.65,0,.12,.15,2.5,steel);
   box(x-2,z-.6,2.47,4,1.55,.15,col('#357282','#24515f','#5a9296'));faceZ(x-1.8,z+.72,.3,3.6,2.0,'#7ab5b9a8');bench(x,z);
 }
 function gateOffice(x,z){
   box(x,z,0,5.8,4.2,2.7,col('#e8e5ce','#9aa9a2','#c2c9b9'));box(x-.25,z-.25,2.7,6.3,4.7,.22,col('#416c7d','#294c5c','#658899'));
   faceZ(x+.3,z-.06,.85,4.75,1.18,'#4d8192');for(let q=1;q<4.8;q+=1.5)faceZ(x+q,z-.07,.85,.08,1.18,'#d1dbcb');faceX(x-.06,z+.5,.85,2.5,1.2,'#74a9ae');
   textSign('PORTARIA',x+2.9,z-.18,2.35,12,'#285462');box(x+6.0,z+1.0,0,.35,.35,1.25,col('#e6b95c','#9a773e','#c49a49'));box(x+6,z+1,.93,3.6,.16,.15,col('#f1ebd1','#bdbba6','#d6d5bd'));
 }
 function parkedCar(v){
  const {x,z,yaw}=v,c=col(v.color,'#466167','#617376'),p=(a,b,y,w,d,h,m)=>at(x+Math.cos(yaw)*a+Math.sin(yaw)*b,z-Math.sin(yaw)*a+Math.cos(yaw)*b,y,w,d,h,m,yaw);
  const bus=v.type==='bus',length=bus?7:3.7,w=bus?2.0:1.54;shadow(x-.72,z-1.7,w,3.4,.22);
  for(const a of [-w*.48,w*.48])for(const b of [-length*.29,length*.29])p(a,b,.07,.22,.49,.41,dark);
  p(0,0,.35,w,length,.62,c);p(0,bus?0:.10,.97,w*.84,length*(bus?.90:.54),bus?1.02:.49,col('#a9c3bd','#4a7488','#659baa'));
  p(0,bus?0:.10,bus?1.98:1.46,w*.89,length*(bus?.91:.54),.10,c);p(0,-length*.39,.99,w*.82,.35,.08,c);
  for(const a of [-w*.31,w*.31]){p(a,-length*.5,.54,.36,.09,.18,col('#f6e5aa','#bca55d','#dccb87'));p(a,length*.5,.55,.33,.09,.17,col('#ce6a65','#97504d','#b45c56'));}
  if(bus)for(let b=-2.2;b<2.6;b+=.85)p(-w*.44,b,1.18,.08,.63,.63,col('#a4d0d9','#3d6778','#72a3b0'));
 }
 function person(v,t){
  const q=Math.sin(t*7+v.seed),skin=['#efd0a8','#d3a17e','#a57759','#e5b793'][v.seed%4],shirt=col(v.color,'#415963','#65767b'),s=col(skin,'#956448','#bb9474');
  const p=(a,b,y,w,d,h,m)=>at(v.x+Math.cos(v.yaw)*a+Math.sin(v.yaw)*b,v.z-Math.sin(v.yaw)*a+Math.cos(v.yaw)*b,y,w,d,h,m,v.yaw);
  shadow(v.x-.22,v.z-.20,.44,.40,.18);for(const side of [-1,1]){p(side*.105,q*side*.12,0,.12,.23,.15,dark);p(side*.105,q*side*.11,.15,.14,.15,.51,dark);}
  p(0,0,.66,.36,.25,.45,shirt);for(const side of [-1,1]){p(side*.24,q*side*.10,.70,.105,.12,.40,shirt);p(side*.24,q*side*.11,.67,.12,.13,.11,s);}
  p(0,0,1.11,.26,.25,.28,s);p(0,0,1.37,.28,.26,.09,col('#4a4940','#353b38','#65554b'));
 }
 const staticObjects=[];
 for(const [i,b] of DISTRICT_BUILDINGS.entries())staticObjects.push({...entry(b.x+b.w/2,b.z+b.d/2,()=>building(b,i)),urban:true,bounds:[b.x-1.5,b.z-1.5,b.w+3,b.d+3,b.h+3]});
 for(const [i,b] of OUTER_HOMES.entries()){
   const {x,z,w,d,h}=b;
   staticObjects.push({...entry(x+w/2,z+d/2,()=>{rect(x-1.1,z-1.2,w+2.2,d+2.4,'#a0ae76');rect(x-.6,z-.8,w+1.2,.65,'#c1b897');building(b,80+i);}),urban:true,bounds:[x-1.5,z-1.5,w+3,d+3,h+3]});
 }
 const trees=[];
 for(const x of [-4,11,25,46,58])for(const z of [-29,7,18,39,50,59])if(!(x===25&&z===18))trees.push([x,z]);
 for(const x of [-74,-65,-43,-31,-19,-7,4,29,38,46,59])trees.push([x,-54.0]);
 for(const x of [-72,-61,-42,-30,-17,-4,6,30,42,58])trees.push([x,-66.4]);
 for(const [i,[x,z]] of trees.entries())staticObjects.push({...entry(x,z,()=>tree(x,z,122+i*17)),urban:true,bounds:[x-2,z-2,4,4,5.8]});
 for(const z of [-30,7,18,39,49])for(const x of [12.7,24.1,46.7,56.8])staticObjects.push({...entry(x,z,()=>lamp(x,z)),urban:true,bounds:[x-.4,z-.4,1.6,.8,4]});
 for(const x of [-70,-44,-31,-10,2,29,42,55])staticObjects.push({...entry(x,-54.3,()=>lamp(x,-54.3)),urban:true,bounds:[x-.3,-54.65,1.6,.8,4]});
 for(const [x,z] of [[-2,8],[8,8],[29,7],[41,7],[30,38.5],[42,38.5],[-39,-54.3],[-27,-54.3],[-11,-54.3],[5,-54.3],[32,-54.3],[45,-54.3]])staticObjects.push({...entry(x,z,()=>bench(x,z)),urban:true,bounds:[x-.9,z-.4,1.8,.8,1.3]});
 staticObjects.push({...entry(34.5,7.4,()=>fountain(34.5,7.4)),urban:true,bounds:[31.8,4.7,5.4,5.4,2.5]});
 for(const [x,z] of [[-11.5,-23.5],[46.6,7.6],[-36,-66.2]])staticObjects.push({...entry(x,z,()=>busStop(x,z)),urban:true,bounds:[x-2.5,z-1.2,5,2.4,3]});
 staticObjects.push({...entry(-12.2,-14.5,()=>gateOffice(-15.1,-16.6)),urban:true,bounds:[-15.5,-17,10,5,3.6]});
 for(const [x,z] of [[-12.8,-5.2],[-12.8,-1.8],[-9.1,-5.2],[-9.1,-1.8]])staticObjects.push({...entry(x,z,()=>parkedCar({x,z,yaw:0,color:trafficColors[(Math.round(x*7+z*5)%8+8)%8]})),urban:true,bounds:[x-1.1,z-2.1,2.2,4.2,2]});
 for(const x of [-4,4,10])staticObjects.push({...entry(x,-28.8,()=>parkedCar({x,z:-28.8,yaw:Math.PI/2,color:trafficColors[(x+20)%trafficColors.length|0],type:'car'})),urban:true,bounds:[x-2.1,-30,4.2,2.4,2]});
 function moving(frame){
  const t=frame.cityTime??frame.t,{vehicles,walkers,freight}=districtTrafficAt(t,frame.n?.trips||[]);
  return [...vehicles.map(v=>({...entry(v.x,v.z,()=>parkedCar(v)),bounds:[v.x-4,v.z-4,8,8,3]})),
   ...walkers.map(v=>({...entry(v.x,v.z,()=>person(v,t)),bounds:[v.x-.6,v.z-.6,1.2,1.2,1.7]})),
   ...freight.map(v=>({...entry(v.x,v.z,()=>{api.truck(v,color(v.color,'#315660','#537c82'));if(frame.showLabels&& !v.delivered)label(v.id,v.x,v.z,4.3,12);}),bounds:[v.x-7,v.z-7,14,14,4.5]}))];
 }
 function ripples(t){
  for(let i=0;i<100;i++){const x=-77+rnd(i,9)*142,z=-52.6+rnd(i,11)*13.8; if(RIVER.bridges.some(([a,b])=>x>a-.4&&x<b+.4))continue;rect(x+Math.sin(t*.28+i)*.34,z,.28+rnd(i,20)*1.05,.045,'rgba(183,233,221,'+(.2+.23*(1+Math.sin(t*.8+i))/2)+')',.02);}
 }
 function labels(outer=false){label('BAIRRO · RIALMA',30,19,15,18);label('BAIRRO · CERES',-23,-75,9.5,18);label('RIO DAS ALMAS',-13,-46,0,14);if(outer)for(const p of WORLD_NEIGHBORHOODS)label(p.name,p.x,p.z,6,18);}
 return {base,overlay,staticObjects,moving,ripples,labels,building,parkedCar,person};
}
