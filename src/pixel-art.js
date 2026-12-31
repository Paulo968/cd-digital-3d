// Original procedural 2D isometric artwork. All positions and palettes are original.
// Pixelated canvas sprites, no WebGL and no remote asset requests.
import {PUTAWAY_MANIFEST as MANIFEST} from './putaway-layout.js';
import {createWorldArt} from './pixel-world.js';
import {createDistrictArt} from './pixel-district.js';
import {createRegionalArt} from './regional-art.js';
import {MARKETS,GEO_TOWNS,nearbyBuildings,nearbySegments,RIVER} from './regional-layout.js';
import {LIVE_RACKS,FLOOR_STACKS,RECEIVING_STACKS,POSTS} from './pixel-layout.js';
export const ISO=15, RISE=16;
const CENTER_X=-42,CENTER_Z=12;
export function project(x,z,y=0){return [(x-CENTER_X-z+CENTER_Z)*ISO,-(x-CENTER_X+z-CENTER_Z)*ISO/2-y*RISE];}
export function unproject(u,v){const d=u/ISO+ CENTER_X-CENTER_Z,s=-2*v/ISO+ CENTER_X+CENTER_Z;return[(s+d)/2,(s-d)/2];}
const color=(top,left,right)=>({top,left,right});
const C={
 concrete:color('#b2b9b3','#838e88','#949f99'), foundation:color('#aeb8ae','#6d8180','#82928e'),
 navy:color('#5b8fa6','#2e5168','#416d83'), steel:color('#becbd0','#707d85','#93a2a9'),
 dark:color('#43545a','#202d37','#34444d'), orange:color('#ffb74d','#c47727','#e09234'), yellow:color('#f9d16a','#b58d32','#d7ad43'),
 wood:color('#be9462','#815d3d','#a1784f'), card:color('#e0b780','#ba8855','#ca9e66'), card2:color('#cfa876','#a77b4e','#be925f'),
 white:color('#e5e9df','#a8b6b4','#c5d0cc'), glass:color('#a1d6d5','#487b8b','#6d9fa6'),
 rubber:color('#40484c','#21282c','#30383b'), skin:color('#eec39b','#ad775b','#d8a582'),
 grass:color('#789758','#526b3b','#60854a'), leaf:color('#6c9e4d','#345c3b','#4b7e42'),
 asphalt:color('#626a6b','#444c50','#555e60'), blue:color('#4d91ac','#25556f','#327b94'),
 teal:color('#568e81','#346355','#42786b')
};
const palettes=[C.card,C.card2,color('#dcbf8d','#b99c6c','#ccab77')];
const rand=(a,b=0)=>{let k=Math.imul(a+733,1597334677)^Math.imul(b+19,3812015801);return ((k^(k>>>16))>>>0)/4294967296};
let ctx;
function poly(points,fill,stroke=null){ctx.beginPath();for(let i=0;i<points.length;i++){const [x,y]=points[i];i?ctx.lineTo(Math.round(x),Math.round(y)):ctx.moveTo(Math.round(x),Math.round(y));}ctx.closePath();ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=.7;ctx.stroke();}}
function line(a,b,fill,width=1){ctx.beginPath();ctx.moveTo(Math.round(a[0]),Math.round(a[1]));ctx.lineTo(Math.round(b[0]),Math.round(b[1]));ctx.strokeStyle=fill;ctx.lineWidth=width;ctx.stroke();}
function ground(x,z,w,d,fill,y=0){poly([project(x,z,y),project(x+w,z,y),project(x+w,z+d,y),project(x,z+d,y)],fill);}
function at(x,z,y,w,d,h,m,yaw=0,edge=false){
 const sin=Math.sin(yaw),cos=Math.cos(yaw),uv=[[-w/2,-d/2],[w/2,-d/2],[w/2,d/2],[-w/2,d/2]];
 const world=uv.map(([a,b])=>[x+a*cos+b*sin,z-a*sin+b*cos]);
 const bottom=world.map(([xx,zz])=>project(xx,zz,y)),top=world.map(([xx,zz])=>project(xx,zz,y+h));
 const vis=[];for(let i=0;i<4;i++){let j=(i+1)%4;const a=world[i],b=world[j],out=[b[1]-a[1],a[0]-b[0]];if(-out[0]-out[1]>1e-7)vis.push([i,j,Math.abs(out[0])>Math.abs(out[1])?m.left:m.right]);}
 for(const [i,j,fill] of vis)poly([bottom[i],bottom[j],top[j],top[i]],fill,edge?'#38464b':null);
 poly(top,m.top,edge?'#506064':null);
}
const box=(x,z,y,w,d,h,c,edge=false)=>at(x+w/2,z+d/2,y,w,d,h,c,0,edge);
function shadow(x,z,w,d,opacity=.18){ground(x-.03,z-.03,w+.16,d+.16,'rgba(29,43,40,'+opacity+')');}
function mark(x,z,w,d,fill='#e8bf5b'){ground(x,z,w,d,fill,.008);}
function label(text,x,z,y=0,fontSize=12,fill='#f0ead3'){
 const [u,v]=project(x,z,y);ctx.font='700 '+fontSize+'px monospace';ctx.textAlign='center';ctx.textBaseline='middle';
 const w=ctx.measureText(text).width;ctx.fillStyle='#263e41e8';ctx.fillRect(Math.round(u-w/2-5),Math.round(v-fontSize/2-3),Math.ceil(w+10),fontSize+6);
 ctx.fillStyle=fill;ctx.fillText(text,Math.round(u),Math.round(v));}
function pill(text,x,z,y=0,selected=false){
 const [u,v]=project(x,z,y);ctx.font='bold 10px monospace';ctx.textAlign='center';ctx.textBaseline='middle';const w=ctx.measureText(text).width;
 ctx.fillStyle=selected?'#b9e5a0':'#182f36e5';ctx.fillRect(Math.round(u-w/2-4),Math.round(v-7),Math.ceil(w+8),14);ctx.fillStyle=selected?'#1b382b':'#f1eee1';ctx.fillText(text,u,v);
}
function carton(x,z,y,w=.62,d=.52,h=.58,seed=0){
 const m=palettes[((seed%palettes.length)+palettes.length)%palettes.length];box(x-w/2,z-d/2,y,w,d,h,m);box(x-.035,z-d/2+.015,y+h,.07,d-.03,.012,color('#f2d4a6','#d7ad76','#cf9f6e'));
 // Small white shipping label on visible front plane.
 box(x-w*.31,z-d*.5-.013,y+h*.45,w*.26,.028,h*.23,C.white);
 line(project(x-w*.29,z-d*.5-.027,y+h*.56),project(x-w*.11,z-d*.5-.027,y+h*.56),'#697b77',1);
}
function pallet(x,z,y=0,full=true,seed=0){
 box(x-.56,z-.55,y,1.12,1.1,.12,C.wood);for(const z0 of [-.38,.02,.38])box(x-.53,z+z0-.07,y+.12,1.06,.14,.035,C.wood);
 if(full){for(let l=0;l<2;l++)for(const [dx,dz] of [[.265,.265],[-.265,.265],[.265,-.265],[-.265,-.265]])carton(x+dx,z+dz,y+.155+l*.55,.515,.515,.54,seed+l);for(const dx of [-.31,.31]){box(x+dx-.02,z-.555,y+.155,.04,.025,1.1,C.teal);box(x+dx-.02,z-.54,y+1.255,.04,1.08,.015,C.teal);} }
}
function palletSlot(x,z,y,id){pallet(x,z,y,true,1);if(id){const [u,v]=project(x,z-.60,y+.83);ctx.fillStyle='#e9efdc';ctx.fillRect(Math.round(u-6),Math.round(v-3),12,6);ctx.fillStyle='#28524f';ctx.fillRect(Math.round(u-4),Math.round(v-1),8,2);}}
function rack(x,z,seed,live,stored){
 const w=3.05,d=3.55,h=8.76;const xx=x-w/2,zz=z-d/2;shadow(xx,zz,w,d,.26);
 // Rear upright pair and longitudinal bracing, then five shelf decks.
 for(const p of [[xx+w-.10,zz],[xx+w-.10,zz+d-.10],[xx,zz+d-.10]])box(p[0],p[1],0,.10,.10,h,C.navy,true);
 for(let l=0;l<5;l++){
  const sy=.23+l*1.76;
  box(xx,zz,sy,w,d,.13,C.steel);
  for(const dx of [.71,-.71])for(const dz of [.82,-.82]){
   const target=live&&dx<0&&dz>0&&l===live.level;
   if(target){if(stored)palletSlot(x+dx,z+dz,live.levelY,live.id);continue;}
   if(rand(seed*21+l,Math.round(dx*50+dz*33))<.13)continue;
   palletSlot(x+dx,z+dz,sy+.14);
  }
  // Orange front beams and darker undersides, on both visible rack faces.
  box(xx-.025,zz-.02,sy, .14,d+.04,.18,C.orange,true);box(xx,zz-.03,sy,w,.14,.18,C.orange,true);
  box(xx-.015,zz+.05,sy+.18,.055,.15,.08,C.white);
 }
 for(const p of [[xx,zz],[xx+w-.10,zz],[xx,zz+d-.10]]){
  box(p[0],p[1],0,.12,.12,h,C.navy,true);box(p[0]-.045,p[1]-.045,0,.22,.22,.58,C.yellow);
 }
 // Cross-bracing on exposed end is visible above the pallet loads.
 for(let l=0;l<4;l++){const y=.4+l*1.76;line(project(xx,zz,y),project(xx+w,zz,y+1.65),'#436a7c',1.2);}
}
function shelf(x,z){
 const w=1.05,d=3.3;shadow(x,z,w,d);for(let l=0;l<3;l++){
  const y=.23+l*.8;box(x,z,y,w,d,.12,C.steel);
  for(let i=0;i<5;i++){box(x+.10,z+.12+i*.62,y+.13,.76,.54,.48,C.blue);carton(x+.45,z+.33+i*.62,y+.16,.54,.39,.32,i);}
  box(x-.02,z,y,.12,d,.13,C.orange);
 }for(const x0 of [x,x+w-.12])for(const z0 of [z,z+d-.12])box(x0,z0,0,.12,.12,2.45,C.navy);
}
function table(x,z,confer=false){
 shadow(x,z,2.2,1.15);
 for(const dx of [.12,1.96])for(const dz of [.12,.92])box(x+dx,z+dz,0,.11,.11,.90,C.dark);
 box(x,z,.86,2.2,1.15,.12,C.steel,true);
 box(x+.19,z+.24,.99,.55,.44,.38,C.card);
 if(confer){box(x+1.47,z+.67,.98,.28,.18,.13,C.dark);box(x+1.38,z+.69,1.11,.48,.13,.34,C.dark);box(x+1.40,z+.675,1.15,.44,.025,.26,C.glass);}
 else carton(x+1.62,z+.68,.99,.55,.44,.45,1);
}
function conveyor(x,z,w=3.5){
 shadow(x,z,w,.78);for(let i=0;i<4;i++){const xx=x+.13+i*(w-.26)/3;for(const dz of [0,.66])box(xx,z+dz,0,.09,.09,.84,C.dark);}
 box(x,z,.77,w,.78,.15,C.dark);for(let i=0;i<Math.floor(w/.14);i++)box(x+.04+i*.14,z+.06,.92,.09,.66,.035,C.steel);box(x,z,.94,w,.07,.11,C.navy);box(x,z+.71,.94,w,.07,.11,C.navy);
}
function wheel(x,z,y,w,d,yaw){at(x,z,y,w,d,.31,C.rubber,yaw);at(x,z,y+.08,w*1.05,d*.55,.13,C.steel,yaw);}
const local=(v,a,b)=>[v.x+Math.cos(v.yaw)*a+Math.sin(v.yaw)*b,v.z-Math.sin(v.yaw)*a+Math.cos(v.yaw)*b];
function part(v,a,b,y,w,d,h,m){const [x,z]=local(v,a,b);at(x,z,y,w,d,h,m,v.yaw);}
function worker(v,t,platform=0,uniform='#508a77'){
 const wave=v.walking?Math.sin(t*8+v.x):0;const u=color(uniform,'#294e58','#41656c'),pants=color('#526d79','#314650','#405968');
 const leg=(side,phase)=>{const [x,z]=local(v,side,.10*phase);at(x,z,platform,.12,.27,.12,C.dark,v.yaw);at(x,z,platform+.12,.15,.19,.58,pants,v.yaw);};
 leg(.11,wave);leg(-.11,-wave);part(v,0,0,platform+.68,.40,.24,.55,u);part(v,0,.005,platform+.90,.42,.26,.16,C.yellow);
 for(const side of [-1,1]){let [x,z]=local(v,side*.25,v.carrying?.32:.09+side*wave*.10);at(x,z,platform+.80,.13,v.carrying?.38:.15,v.carrying?.17:.42,u,v.yaw);at(x,z,platform+(v.carrying?.91:.67),.13,.15,.12,C.skin,v.yaw);}
 part(v,0,0,platform+1.23,.28,.27,.27,C.skin);part(v,0,0,platform+1.47,.32,.31,.15,C.yellow);part(v,0,.06,platform+1.43,.38,.36,.05,C.yellow);
 if(v.scanning){const bob=Math.sin(t*5)*.045;part(v,.23,.17,platform+.92+bob,.16,.08,.17,C.dark);part(v,.23,.19,platform+.98+bob,.12,.04,.10,Math.sin(t*6)>0?C.glass:C.teal);}
}
function machine(v,t,reach=false){
 const lift=v.lift||0;shadow(v.x-.6,v.z-.7,1.2,1.55,.23);
 for(const a of [-.38,.38])for(const b of [-.68,.10]){const [x,z]=local(v,a,b);wheel(x,z,.02,.16,.35,v.yaw);}
 part(v,0,-.42,.16,reach?1.15:.87,1.30,.24,C.dark);
 part(v,0,.02,.36,reach?1.14:.90,.63,.61,reach?C.blue:C.orange);
 part(v,0,.03,.97,.64,.31,.05,C.dark);part(v,0,-.65,.39,.65,.56,.05,C.dark);
 if(reach){
  for(const a of [-.48,.48])for(const b of [-.99,.15])part(v,a,b,.38,.065,.065,1.97,C.dark);
  part(v,0,-.43,2.36,1.12,1.14,.075,C.dark);
  for(const a of [-.30,.30]){part(v,a,.28,.1,.105,.12,Math.max(3.1,lift+.75),C.steel);part(v,a*.78,.36,.15,.06,.09,Math.max(3.0,lift+1.02),C.dark);}
  part(v,0,.29,Math.max(3.10,lift+1.0),.73,.17,.14,C.dark);
  part(v,0,(v.offset-1.25)/2+.35,lift+.04,.61,Math.max(.24,v.offset-1.25),.10,C.steel);
  for(const a of [-.28,.28])part(v,a,v.offset-.03,lift+.07,.14,1.25,.09,C.dark);
  part(v,0,v.offset-.67,lift+.08,.65,.11,.63,C.steel);
  part(v,.46,-.8,2.46,.15,.15,.14,C.yellow);
 }else{
  for(const a of [-.25,.25])part(v,a,.93,lift+.04,.14,1.62,.08,C.steel);
  part(v,0,-.21,.80,.08,.09,.39,C.steel);part(v,0,-.20,1.15,.43,.11,.06,C.dark);
 }
 const [x,z]=local(v,0,-.73);worker({...v,x,z,walking:false,carrying:false},t,.40,reach?'#428c87':'#367fa6');
}
function truck(v,accent=C.blue){
 const yaw=v.yaw||0,p=(a,b,y,w,d,h,m)=>part({...v,yaw},a,b,y,w,d,h,m);
 // Chassis and trailer (cab points away from receiving dock, toward the yard).
 for(const a of [-1.1,1.1])for(const b of [-4.7,-3.8,2.05,3.85]){const [x,z]=local({...v,yaw},a,b);at(x,z,.01,.40,.72,.71,C.rubber,yaw);}
 p(0,-.4,.63,2.5,11.7,.28,C.dark);p(0,1.25,.92,2.55,8.0,2.93,C.white);
 for(let i=0;i<10;i++)p(-1.282,-2.18+i*.72,1.38,.035,.045,2.1,C.steel);
 p(0,5.28,1.0,2.56,.07,2.80,C.steel);p(0,5.32,1.3,.055,.06,2.20,C.dark);
 p(0,-4.65,.69,2.42,2.55,2.12,accent);p(0,-5.73,1.82,2.12,.10,.62,C.glass);
 p(-1.22,-4.9,1.86,.06,1.03,.58,C.glass);p(1.22,-4.9,1.86,.06,1.03,.58,C.glass);p(0,-5.95,.89,2.42,.15,.28,C.steel);
 for(const a of [-.85,.85])p(a,-6.04,1.13,.46,.08,.19,C.yellow);
}
function tree(x,z,seed,scale=1){
 shadow(x-1.1*scale,z-1.0*scale,2.5*scale,2.4*scale,.22);box(x-.15*scale,z-.15*scale,0,.30*scale,.3*scale,2.0*scale,C.wood);
 const [u,v]=project(x,z,2.65*scale),colors=['#294d37','#395f3c','#4c7a40','#649347','#7aab51','#96b861'];
 // Rasterized foliage: overlapping irregular pixel crowns, dappled from the upper right.
 for(const [dx,dy,rx,ry] of [[-11,5,15,15],[11,4,15,14],[-7,-10,16,16],[7,-12,15,16],[1,11,17,13]]){
  for(let yy=-ry;yy<=ry;yy+=3)for(let xx=-rx;xx<=rx;xx+=3){
   const r=(xx/rx)**2+(yy/ry)**2;if(r>1+rand(seed+xx,yy)*.12)continue;
   const l=Math.min(5,Math.max(0,Math.floor(2.7-yy*.12+xx*.035+rand(seed+xx*11,yy*7)*1.6-(r>.82?1:0))));
   ctx.fillStyle=colors[l];ctx.fillRect(Math.round(u+(dx+xx)*scale),Math.round(v+(dy+yy)*scale),Math.ceil(3*scale),Math.ceil(3*scale));
  }
 }
}
function shed(x,z,w,d){
 shadow(x,z,w,d,.20);box(x,z,0,w,d,3.7,C.white,true);
 box(x-.13,z-.13,3.7,w+.26,d+.26,.24,C.navy);
 for(let i=0;i<w;i+=.50)box(x+i,z-.08,3.94,.08,d+.16,.045,C.steel);
 for(let i=0;i<d-1;i+=1.45)box(x-.03,z+.4+i,1.4,.025,.91,1.10,C.glass);
 box(x+w*.32,z-.035,0,w*.36,.09,2.7,C.dark);
 for(let q=0;q<3;q++){box(x+.55+q*1.65,z+.75,3.97,1.35,2.3,.12,color('#396a82','#264958','#45768e'));ground(x+.55+q*1.65+.64,z+.75,.06,2.3,'#96bdbe',4.10);}
 
}
function receivingDesk(x,z){
 table(x,z,true);box(x-.15,z+.10,0,.25,.75,.85,C.blue);
 for(let i=0;i<2;i++){carton(x+.35+i*.62,z-1.3,0,.57,.49,.52,i);}
}
function staging(x,z){
 pallet(x,z,0,true,1);
}
function bollard(x,z){box(x-.075,z-.075,0,.15,.15,.65,C.yellow);}
function wall(x,z,w,d,h=2.55){box(x,z,0,w,d,h,C.white,true);box(x,z,.6,w,d+.015,.13,C.navy);box(x,z,h-.10,w+.055,d+.055,.10,C.steel);}
function frontDock(x){box(x-1.80,-9.15,0,3.6,.27,3.5,C.dark,true);box(x-1.58,-9.32,.12,3.16,.12,3.06,C.steel);for(let i=0;i<11;i++)box(x-1.5,-9.38,.35+i*.24,3,.035,.045,C.dark);for(const dx of [-1.8,1.8])bollard(x+dx,-8.35);
 const [u,v]=project(x,-9.42,3.37);ctx.fillStyle='#204350';ctx.fillRect(Math.round(u-9),Math.round(v-7),18,13);ctx.fillStyle='#f1e5bc';ctx.font='bold 9px monospace';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(String(Math.round((x+60)/4)+1).padStart(2,'0'),u,v);
}
const bounds={x:-75,z:-45,w:69,d:103};
function floor(){
 // Terrain layer continues under the property. Only actual built surfaces are painted.
 ground(-18,9,9.7,32,'#7c8981');ground(-17.5,9.6,.42,30,'#9eaea0');
 for(let z=10;z<38;z+=3.8){mark(-13.0,z,4.1,.075,'#d2dabe');}
 ground(-75,50.9,69,2.4,'#738478');
 for(let x=-74;x<-8;x+=3.8)mark(x,52.05,1.7,.07,'#c3c9b4');
 ground(-68,-35,52,17,'#687270');ground(-76,-37,70,6.0,'#525d60');
 for(let x=-75;x<-7;x+=4.8)mark(x,-34.1,2.3,.10,'#d7d7ba');
 mark(-75,-36.85,69,.10,'#e6d7ac');mark(-75,-31.2,69,.10,'#e6d7ac');
 for(let x=-68;x<-17;x+=3.3){mark(x,-29.7,.09,3.5,'#d4d6bf');}
 // Elevated exterior apron and warehouse slab.
 ground(-65.7,-9.6,47.4,60.2,'#536a6a');ground(-65,-9,46,59,'#b9bfb6');
 for(let x=-65;x<-19;x+=3.8)for(let z=-9;z<50;z+=3.8){
  let j=Math.floor((x+65)*10+z*12);const v=rand(j);ground(x,z,Math.min(3.78,-19-x),Math.min(3.78,50-z),v>.72?'#b4bcb3':v<.25?'#bdc4bb':'#b9c1b8');
 }
 for(let i=0;i<370;i++){let x=-65+rand(i,8)*46,z=-9+rand(i,9)*59;mark(x,z,.08+rand(i,10)*.22,.045,i%3?'#a8b4ab':'#ced1c6');}
 // Segregation and traffic lanes, no geometry on driving envelopes.
 mark(-60.0,-6.2,17,.11,'#f0e4bd');mark(-60.0,-4.95,17,.11,'#f0e4bd');
 for(const x of [-55,-50,-45]){for(const dx of [-.79,.79])mark(x+dx,-4.79,.075,1.58);for(const dz of [-.79,.79])mark(x-.79,-4+dz,1.58,.075);}
 for(const dx of [-.86,.86])mark(-47.5+dx,20.14,.10,1.72);
 for(const dz of [-.86,.86])mark(-48.36,21+dz,1.72,.10);
 for(const dx of [-1.75,1.75])mark(-47.5+dx,25,.09,25);
 for(let z=26;z<48;z+=3.4){mark(-48.8,z,.11,1.5,'#e4c35e');mark(-46.2,z,.11,1.5,'#e4c35e');}
 for(const z of [2.1,11.6,17.7,23.5]){mark(-36.7,z,16.9,.09,'#e9c66b');}
 for(let x=-36.7;x<-19.9;x+=1.4){mark(x,18.4,.48,1.0,'#e6ece0');}
 for(let x=-64;x<-20;x+=6)mark(x,-15.4,.09,5.3,'#e3ce8a');
 for(const x of [-63.0,-60.6])for(const z of [2.5,5,7.5,15,17.5]){ground(x-.7,z-.75,1.4,1.5,'#aab7ad');mark(x-.7,z-.75,1.4,.075);mark(x-.7,z+.75,1.4,.075);}
 // Dock apron: painted numbered lanes, loading guidance, pedestrian zebra and curb.
 for(let x=-64;x<-20;x+=4){mark(x,-12.8,.12,12,'#d9ce9c');for(let z=-24;z<-14;z+=1.7)mark(x+.4,z,3.2,.075,'#929f95');}
 for(let x=-63;x<-20;x+=1.0)mark(x,-11.2,.55,1.25,'#e2e4d3');
 mark(-65,-10.8,46,.12,'#e8bb5c');mark(-65,-9.45,46,.15,'#e8bb5c');
 // Slightly darker consolidation rectangles in the expediting area.
 for(const x of [-33,-30,-27,-24]){ground(x,-5.8,2.5,3.3,'#a8b6ae');for(const dx of [0,2.5])mark(x+dx,-5.8,.09,3.3);mark(x,-5.8,2.5,.09);mark(x,-2.5,2.5,.09);}
}
const staticEntries=[];
function entry(x,z,draw,depth=x+z){return{x,z,draw,depth};}
function setupEntries(){
 // Full far walls; front and west are open cutaways to expose the operation.
 for(let x=-65;x<-19;x+=5.75)staticEntries.push(entry(x+2.8,50,()=>wall(x,49.7,5.75,.27,3.6)));
 for(let z=-9;z<50;z+=5.9)staticEntries.push(entry(-19,z+2.95,()=>wall(-19.2,z,.25,5.9,3.0)));
 // Facade glazing and parapet/fascia behind the warehouse (cutaway remains open).
 for(let x=-64;x<-20;x+=3.8)staticEntries.push(entry(x,50.16,()=>{box(x,49.64,2.10,2.7,.075,.83,C.glass);box(x+1.29,49.55,2.13,.075,.075,.77,C.steel);box(x-.1,49.56,3.38,3.05,.46,.20,C.navy);}));
 // A row is rendered bay by bay for correct sorting against moving actors.
 for(const [i,{x,z}] of LIVE_RACKS.entries()){
  const live=MANIFEST.find(p=>p.rackX===x&&Math.abs(p.bayZ-z)<.01);
  staticEntries.push({...entry(x,z,frame=>rack(x,z,Math.floor(z*10)+i*99,live,live&&frame.inbound.pallets.find(p=>p.id===live.id)?.stored)),rack:true,live});
 }
 for(const {x,z} of FLOOR_STACKS)staticEntries.push(entry(x,z,()=>{pallet(x,z,0,true,2);pallet(x,z,1.28,true,1);}));
 for(const z of [4.2,8.1,12.0])staticEntries.push(entry(-34.8,z+1.6,()=>shelf(-35.3,z)));
 staticEntries.push(entry(-31.5,8.3,()=>table(-32.6,7.72)),entry(-24,8.3,()=>table(-25.1,7.72,true)),entry(-27.5,8.3,()=>conveyor(-28.9,7.95,3.1)));
 for(const x of [-32,-29,-26,-23])staticEntries.push(entry(x,-4.2,()=>pallet(x,-4.2,0,false)));
 for(const {x,z} of RECEIVING_STACKS)staticEntries.push(entry(x,z,()=>staging(x,z)));
 staticEntries.push(entry(-61.5,-3.4,()=>receivingDesk(-62.6,-3.9)));
 // Original maintenance and annex south/east of the active operation, outside travel routes.
 staticEntries.push(entry(-12.5,16,()=>shed(-16.5,11,8,10)),entry(-12.5,29.7,()=>shed(-16.5,25,8,9.4)));
 for(const z of [7.7,22.8,37.4,43.7])staticEntries.push(entry(-12,z,()=>tree(-12,z,Math.round(z*10))));
 for(const x of [-61,-46,-33])staticEntries.push(entry(x,53.8,()=>tree(x,53.8,Math.round(x*10))));
 for(const x of [-69,-57,-44,-31,-18])staticEntries.push(entry(x,-38.0,()=>tree(x,-38.0,Math.round(x*10))));
 for(const x of [-60,-56,-52,-48,-44,-40,-36,-32,-28,-24])staticEntries.push(entry(x,-9.0,()=>frontDock(x)));
 for(const x of [-58,-52,-40,-34])staticEntries.push(entry(x,-17.8,()=>truck({x,z:-17.8,yaw:0},x<-48?C.blue:C.white)));
 for(const x of [-66,-61,-46,-38,-21,-16])staticEntries.push(entry(x,-29.6,()=>tree(x,-29.6,Math.round(x))));
 for(const x of [-64,-42,-20])staticEntries.push(entry(x,52.5,()=>tree(x,52.5,Math.round(x))));
 for(const z of [10,20,31,42])staticEntries.push(entry(-66.9,z,()=>tree(-66.9,z,Math.round(z))));
 for(const {x,z} of POSTS)staticEntries.push(entry(x,z,()=>{box(x-.14,24.86,0,.28,.28,5.4,C.steel);box(x-.32,24.68,0,.64,.64,.65,C.yellow);box(x-.35,24.66,5.4,.70,.68,.15,C.dark);}));
}
setupEntries();
// One continuous floor, sized for detailed neighbourhood and operating CD.
function warehouseShell(){
 const x=-65,z=-9,w=46,d=59,h=9.0,roof='#a4b8bb';
 // Closed exterior view: corrugated steel, dock band, tall glazed office strip and original roof.
 box(x,z,0,w,d,h,C.white);box(x-.12,z-.12,0,w+.24,d+.24,.76,C.navy);
 box(x-.16,z-.16,h,w+.32,d+.32,.23,C.navy);
 const a=project(x-.30,z-.30,h+.24),b=project(x+w+.30,z-.30,h+.24),c=project(x+w+.30,z+d+.30,h+.24),dd=project(x-.30,z+d+.30,h+.24);
 const e=project(x+w/2,z-.30,h+2.55),f=project(x+w/2,z+d+.30,h+2.55);
 poly([a,e,f,dd],'#9cafb3');poly([e,b,c,f],'#c2ced0');poly([a,b,e],'#81979f');line(e,f,'#758b98',2.2);
 for(let q=z+.5;q<z+d;q+=1.0){line(project(x-.30,q,h+.24),project(x+w/2,q,h+2.55),'#879da4',.9);line(project(x+w/2,q,h+2.55),project(x+w+.30,q,h+.24),'#a8b9bc',.9);}
 // translucent roof strips with segmented skylights.
 for(const q of [z+8,z+24,z+40])for(const dx of [6,30]){const p1=project(x+dx,q,h+.24+(1-Math.abs(dx-w/2)/(w/2))*2.31),p2=project(x+dx+8,q,h+.24+(1-Math.abs(dx+8-w/2)/(w/2))*2.31),p3=project(x+dx+8,q+2,h+.24+(1-Math.abs(dx+8-w/2)/(w/2))*2.31),p4=project(x+dx,q+2,h+.24+(1-Math.abs(dx-w/2)/(w/2))*2.31);poly([p1,p2,p3,p4],'#7395a6');line(p1,p2,'#d3e1df',1.2);}
 for(let j=0;j<10;j++){let xx=-60+j*4;box(xx-1.8,z-.17,.10,3.6,.17,3.5,C.dark);box(xx-1.56,z-.235,.20,3.12,.12,3.15,C.steel);for(let k=0;k<9;k++)box(xx-1.54,z-.28,.35+k*.32,3.08,.05,.045,C.dark);box(xx-1.85,z-.42,3.55,3.7,.42,.2,C.navy);}
 for(let q=x+.9;q<x+w-1;q+=3.8)box(q,z-.10,5.9,2.7,.10,1.3,C.glass);
 for(let q=z+1;q<z+d-2;q+=3.8)box(x-.10,q,5.9,.10,2.7,1.3,C.glass);
 const [u,v]=project(-42,z-.4,7.65);ctx.font='bold 26px monospace';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#234957';ctx.fillRect(u-115,v-17,230,33);ctx.fillStyle='#e9edd1';ctx.fillText('CD HORIZONTE',u,v);
}
const MAP_W=4700,MAP_H=2900,OX=1450,OY=1560;
const district=createDistrictArt({project,ground,mark,box,at,poly,line,shadow,tree,label,entry,color,truck,ctx:()=>ctx});
const terrain=createWorldArt({project,unproject,ground,poly,line,tree,entry,box,color,ctx:()=>ctx});
function spriteBounds(bounds){
 const [x,z,w,d,h]=bounds,p=[[x,z],[x+w,z],[x+w,z+d],[x,z+d]].flatMap(([a,b])=>[project(a,b),project(a,b,h)]);
 return {left:Math.floor(Math.min(...p.map(q=>q[0])))-18,right:Math.ceil(Math.max(...p.map(q=>q[0])))+18,top:Math.floor(Math.min(...p.map(q=>q[1])))-35,bottom:Math.ceil(Math.max(...p.map(q=>q[1])))+15};
}
function urbanSprite(e){const b=spriteBounds(e.bounds),c=document.createElement('canvas');c.width=b.right-b.left;c.height=b.bottom-b.top;const old=ctx;ctx=c.getContext('2d');ctx.translate(-b.left,-b.top);e.draw();ctx=old;return {canvas:c,x:b.left,y:b.top,...b};}
const urbanEntries=[...district.staticObjects,...terrain.groundEntries].map((e,i)=>({...e,urbanId:i,screen:spriteBounds(e.bounds)}));
function cacheCanvas(paint){const c=document.createElement('canvas');c.width=MAP_W;c.height=MAP_H;const prev=ctx;ctx=c.getContext('2d');ctx.translate(OX,OY);paint();ctx=prev;return c;}
function cacheEntry(e,frame){
 // Crop around an object rather than allocating a map-sized sprite per rack.
 const [u,v]=project(e.x,e.z);let c=document.createElement('canvas');c.width=e.rack?220:410;c.height=e.rack?250:340;
 const ox=c.width/2,oy=c.height-62,old=ctx;ctx=c.getContext('2d');ctx.translate(ox-u,oy-v);e.draw(frame);ctx=old;
 return{canvas:c,x:u-ox,y:v-oy};
}
export function createPixelArt(canvas){
 const main=canvas.getContext('2d',{alpha:false});main.imageSmoothingEnabled=false;
 const shellEntry={...entry(-42,20.5,warehouseShell),bounds:[-65.5,-9.5,47,60,12],urbanId:'shell'};shellEntry.screen=spriteBounds(shellEntry.bounds);
 const map=cacheCanvas(()=>{district.base();floor();district.overlay();}),cache=new Map(),urbanCache=new Map(),groundBuffer=document.createElement('canvas');let groundKey='';ctx=main;
 function render(frame,camera,selected,showLabels=true){
  ctx=main;const W=canvas.width,H=canvas.height;
  const {x,y,zoom}=camera,viewport={left:(-W/2-x)/zoom,top:(-H/2-y)/zoom,right:(W/2-x)/zoom,bottom:(H/2-y)/zoom};
  // The terrain and paved ground are rasterized only when the camera changes.
  // Trucks, workers, water ripples and labels remain live every frame.
  const key=[W,H,x.toFixed(1),y.toFixed(1),zoom.toFixed(4)].join('|');
  if(key!==groundKey){
   if(groundBuffer.width!==W||groundBuffer.height!==H){groundBuffer.width=W;groundBuffer.height=H;}
   ctx=groundBuffer.getContext('2d',{alpha:false});ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='#77995c';ctx.fillRect(0,0,W,H);ctx.imageSmoothingEnabled=false;
   ctx.setTransform(zoom,0,0,zoom,W/2+x,H/2+y);terrain.render(viewport,zoom,0);ctx.drawImage(map,-OX,-OY);groundKey=key;
  }
  ctx=main;ctx.setTransform(1,0,0,1,0,0);ctx.imageSmoothingEnabled=false;ctx.drawImage(groundBuffer,0,0);
  ctx.setTransform(zoom,0,0,zoom,W/2+x,H/2+y);
  terrain.ripples(viewport,frame.cityTime??frame.t);district.ripples(frame.cityTime??frame.t);
  const visible=b=>!b||(b.right>=viewport.left&&b.left<=viewport.right&&b.bottom>=viewport.top&&b.top<=viewport.bottom);
  // True depth sorting in ground coordinates; stored pallets become part of their specific rack.
  if(frame.showRoutes&&frame.inbound.routes){for(const route of frame.inbound.routes){if(route.points.length<2)continue;ctx.setLineDash([5,5]);for(let i=1;i<route.points.length;i++)line(project(...route.points[i-1],.035),project(...route.points[i],.035),route.id==='rider'?'#df9237':'#327eae',2.4);ctx.setLineDash([]);}}
  const dynamic=[];
  if(frame.inbound.obstacle){const {x,z}=frame.inbound.obstacle;dynamic.push(entry(x,z,()=>{for(const dx of [-.53,.53]){box(x+dx-.18,z-.18,0,.36,.36,.12,C.dark);box(x+dx-.09,z-.09,.12,.18,.18,1.05,C.orange);box(x+dx-.095,z-.095,.68,.19,.19,.19,C.white);}box(x-.64,z-.09,.7,1.28,.18,.23,C.yellow);label('INTERDITADO',x,z,1.48,10);}));}
  for(const p of frame.inbound.pallets){if(p.stored)continue;const [x,y,z]=p.position;dynamic.push(entry(x,z,()=>pallet(x,z,y,true,0)));}
  // Fulfilled volumes collect in the dispatch lanes. Inventory remains in the shared motor.
  const stagedCount=Math.min(12,frame.n.checked-frame.n.loaded);
  for(let i=0;i<stagedCount;i++){const x=-32+Math.floor(i/3)*3,z=-4.2;dynamic.push(entry(x,z,()=>carton(x+(i%3-1)*.32,z,.14,.3,.48,.44,i%3)));}
  for(const a of frame.actors){dynamic.push(entry(a.x,a.z,()=>{if(a.id==='rider'||a.id==='reach')machine(a,frame.t,a.id==='reach');else{shadow(a.x-.24,a.z-.21,.48,.43);worker(a,frame.t,0,a.color);}},a.x+a.z-.03));}
  for(const p of [frame.parcelA,frame.parcelB])if(p){const [x,y,z]=p.position;dynamic.push(entry(x,z,()=>carton(x,z,y,.5,.46,.42,1)));}
  if(frame.truck.visible)dynamic.push(entry(frame.truck.x,frame.truck.z,()=>truck(frame.truck,C.blue)));
  // City cars, pedestrians and DT deliveries share the SAME depth sort.
  for(const e of district.moving(frame))if(visible(spriteBounds(e.bounds)))dynamic.push(e);
  const insideCd=e=>e.x>=-65.5&&e.x<=-18.5&&e.z>=-9.5&&e.z<=50.6;
  const all=[...staticEntries.map((e,i)=>({...e,cacheId:i})).filter(e=>!frame.roof||!insideCd(e)),...urbanEntries.filter(e=>visible(e.screen)&&(!e.fringeTree||zoom>=.25)),...(frame.roof&&visible(shellEntry.screen)?[shellEntry]:[]),...dynamic.filter(e=>!frame.roof||!insideCd(e))].sort((a,b)=>b.depth-a.depth);
  for(const e of all){
   if(e.urbanId!==undefined){if(!urbanCache.has(e.urbanId)){urbanCache.set(e.urbanId,urbanSprite(e));while(urbanCache.size>300)urbanCache.delete(urbanCache.keys().next().value);}const sp=urbanCache.get(e.urbanId);urbanCache.delete(e.urbanId);urbanCache.set(e.urbanId,sp);ctx.drawImage(sp.canvas,sp.x,sp.y);}
   else if(e.cacheId!==undefined){
    // Trees, trucks and long walls use direct drawing: their dimensions vary too much for a tiny sprite.
    if(!e.rack){e.draw(frame);continue;}
    const has=e.live&&frame.inbound.pallets.find(p=>p.id===e.live.id)?.stored,key=e.cacheId+':'+!!has;
    if(!cache.has(key))cache.set(key,cacheEntry(e,frame));const sp=cache.get(key);ctx.drawImage(sp.canvas,sp.x,sp.y);
   }else e.draw(frame);
  }
  if(showLabels){
   if(frame.districtLabels){district.labels(frame.worldLabels);label('CD HORIZONTE',-43,43,11.5,19);}
   if(!frame.roof){label('RECEBIMENTO',-53,-.4,0,11);label('PULMÃO O-01',-47.5,18.5,0,10);
   label('SEPARAÇÃO',-31.7,11.5,0,11);label('CONFERÊNCIA',-24,11.5,0,11);
   label('EXPEDIÇÃO',-27.7,-.2,0,11);
   for(const a of frame.actors){const selectedActor=selected===a.id;const height=a.id==='reach'?Math.max(2.5,a.lift+1.2):a.id==='rider'?2.2:1.9;const [u,v]=project(a.x,a.z,height+.25);if(selectedActor){ctx.strokeStyle='#b8ee98';ctx.lineWidth=1.5;ctx.beginPath();ctx.ellipse(...project(a.x,a.z,.03),13,7,0,0,2*Math.PI);ctx.stroke();}
    pill(a.name,a.x,a.z,height+.55,selectedActor);}
   for(const p of frame.inbound.pallets)if(!p.stored){const [x,y,z]=p.position;pill(p.id,x,z,y+1.58);}}
  }
  ctx.setTransform(1,0,0,1,0,0);
 }
 return{render,stats:terrain.stats};
}

// V0.5: one regional camera, one projection, one operating warehouse inside the cities.
export function createIntegratedArt(canvas){
 const main=canvas.getContext('2d',{alpha:false}),base=document.createElement('canvas'),cache=new Map();
 const region=createRegionalArt({project,unproject,ground,mark,box,at,poly,line,tree,label,color,ctx:()=>ctx,building:district.building,car:district.parkedCar,person:district.person,truck,carton,pallet});
 const pilotEntries=staticEntries.filter(e=>e.x>=-65&&e.x<=-19&&e.z>=-10&&e.z<=50.2);
 let key='',baseInfo=null,lastRender=0,lastX=0,lastY=0,lastZoom=0,lastClosed=null,lastAtlas=null;const PAD=92;
 function render(frame,camera,selected,showLabels=true){
  const W=canvas.width,H=canvas.height,{x,y,zoom}=camera,viewport={left:(-W/2-x)/zoom,top:(-H/2-y)/zoom,right:(W/2-x)/zoom,bottom:(H/2-y)/zoom},closed=frame.roof||zoom<.027;
  const k=[W,H,x.toFixed(1),y.toFixed(1),zoom.toFixed(5),closed].join('|');
  if(!baseInfo||base.width!==W+PAD*2||base.height!==H+PAD*2||Math.abs(lastZoom-zoom)>1e-8||lastClosed!==closed||lastAtlas!==region.atlasReady()||Math.abs(lastX-x)>PAD-2||Math.abs(lastY-y)>PAD-2){
   if(base.width!==W+PAD*2||base.height!==H+PAD*2){base.width=W+PAD*2;base.height=H+PAD*2;}ctx=base.getContext('2d',{alpha:false});ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='#78975f';ctx.fillRect(0,0,base.width,base.height);ctx.imageSmoothingEnabled=false;
   ctx.setTransform(zoom,0,0,zoom,W/2+PAD+x,H/2+PAD+y);
   baseInfo=region.renderStatic({left:viewport.left-PAD/zoom,top:viewport.top-PAD/zoom,right:viewport.right+PAD/zoom,bottom:viewport.bottom+PAD/zoom},zoom,closed);
   if(baseInfo.campus){if(!closed)floor();region.campusObjects(baseInfo.rect,zoom,closed);}
   lastX=x;lastY=y;lastZoom=zoom;lastClosed=closed;lastAtlas=region.atlasReady();key=k;
  }
  ctx=main;ctx.setTransform(1,0,0,1,0,0);ctx.imageSmoothingEnabled=false;ctx.drawImage(base,-PAD+x-lastX,-PAD+y-lastY);ctx.setTransform(zoom,0,0,zoom,W/2+x,H/2+y);
  const rect=baseInfo.rect,visible=(xx,zz,pad=12)=>region.inside([xx,zz],rect,pad);
  region.water(frame,rect,zoom);
  const currentTrip=frame.region.trucks.find(v=>v.id===frame.followId)||frame.region.trucks.find(v=>v.phase==='outbound');
  if(currentTrip&&frame.showRoutes&&zoom<.085&&currentTrip.routePoints?.length>1){ctx.save();ctx.beginPath();for(const [i,p] of currentTrip.routePoints.entries()){const [u,v]=project(...p,.07);i?ctx.lineTo(u,v):ctx.moveTo(u,v)}ctx.strokeStyle='#eab34bb3';ctx.lineWidth=1.5/zoom;ctx.setLineDash([4/zoom,4/zoom]);ctx.stroke();ctx.restore();}
  const resident=frame.region.citizens?.find(p=>p.id===frame.followCitizen);
  if(resident&&frame.showRoutes&&resident.route.length>1){
   ctx.save();ctx.beginPath();for(const [i,p] of resident.route.entries()){const [u,v]=project(...p,.05);i?ctx.lineTo(u,v):ctx.moveTo(u,v)}ctx.strokeStyle='#fbde73';ctx.lineWidth=2/zoom;ctx.setLineDash([5/zoom,4/zoom]);ctx.stroke();ctx.restore();
  }
  const dynamic=[];

  for(const v of frame.region.vehicles)if(visible(v.x,v.z,15))dynamic.push(entry(v.x,v.z,()=>region.vehicle(v,zoom)));
  if(zoom>.08)for(const [i,v] of frame.region.pedestrians.entries())if(visible(v.x,v.z,5))dynamic.push(entry(v.x,v.z,()=>region.person(v,frame.t)));
  // Bulk loading and market unloading are tied to the inventory job phase.
  // These are illustrative handlers; the original pilot keeps the validated physical solver.
  for(const job of frame.region.trucks){
   if(zoom<.11||!job.pose||!visible(job.pose.x,job.pose.z,25))continue;
   if(job.phase==='loading'||job.phase==='supply-unload'){
    const outbound=job.phase==='loading',duration=outbound?10:18,p=Math.max(0,Math.min(1,1-(job.until-frame.t)/duration));
    const x=outbound?35:-60,z=outbound?-12-p*10:-22+p*10,yaw=outbound?Math.PI:0,v={x,z,yaw,lift:.12,offset:1.30,carrying:true};
    dynamic.push(entry(x,z,()=>{machine(v,frame.t,false);const [px,pz]=local(v,0,v.offset);pallet(px,pz,.12,true,2)}));
   }
   if(job.phase==='unloading'){
    const m=MARKETS.find(q=>q.id===job.market);if(m){const dx=m.x-m.front[0],dz=m.z-m.front[1],len=Math.hypot(dx,dz)||1,f=1-(job.until-frame.t)/14,t=Math.max(0,Math.min(1,f)),u=2.3+6*t,x=m.front[0]+dx/len*u,z=m.front[1]+dz/len*u,yaw=Math.atan2(dx,dz);
     dynamic.push(entry(x,z,()=>{worker({x,z,yaw,walking:true,carrying:true},frame.t,0,'#d6a45b');const [px,pz]=local({x,z,yaw},0,.43);carton(px,pz,.87,.46,.42,.42,2)}));}
   }
  }
  if(!closed&&baseInfo.campus&&zoom>.065){
   // The bulk reserve has actual volume-backed floor positions (12 volumes per illustrative pallet).
   const units=Math.ceil(frame.region.reserve/12);for(let i=0;i<Math.min(30,units);i++){const x=94+(i%6)*4.8,z=2+Math.floor(i/6)*4.5,qty=Math.min(12,Math.max(0,frame.region.reserve-i*12));if(!visible(x,z,5))continue;dynamic.push(entry(x,z,()=>{if(zoom>.30)pallet(x,z,0,qty>5,i);else{box(x-.56,z-.55,0,1.12,1.1,.14,C.wood);box(x-.55,z-.55,.14,1.10,1.1,.25+qty*.075,C.card)}}))}
  }
  // Active operation, actual pallet attachment and rack slots, in the SAME coordinates as the campus.
  if(!closed&&baseInfo.campus){
   if(frame.showRoutes&&frame.inbound.routes){for(const route of frame.inbound.routes){if(route.points.length<2)continue;ctx.setLineDash([5,5]);for(let i=1;i<route.points.length;i++)line(project(...route.points[i-1],.035),project(...route.points[i],.035),route.id==='rider'?'#df9237':'#327eae',2.4);ctx.setLineDash([]);}}
   if(frame.inbound.obstacle){const {x,z}=frame.inbound.obstacle;dynamic.push(entry(x,z,()=>{for(const dx of [-.53,.53]){box(x+dx-.18,z-.18,0,.36,.36,.12,C.dark);box(x+dx-.09,z-.09,.12,.18,.18,1.05,C.orange);}box(x-.64,z-.09,.7,1.28,.18,.23,C.yellow);label('INTERDITADO',x,z,1.48,10);}));}
   for(const p of frame.inbound.pallets)if(!p.stored){const [x,y,z]=p.position;dynamic.push(entry(x,z,()=>pallet(x,z,y,true,0)));}
   const stagedCount=Math.min(12,frame.n.checked-frame.n.loaded);
   for(let i=0;i<stagedCount;i++){const x=-32+Math.floor(i/3)*3,z=-4.2;dynamic.push(entry(x,z,()=>carton(x+(i%3-1)*.32,z,.14,.3,.48,.44,i%3)));}
   for(const a of frame.actors)dynamic.push(entry(a.x,a.z,()=>{if(a.id==='rider'||a.id==='reach')machine(a,frame.pilotTime,a.id==='reach');else{shadow(a.x-.24,a.z-.21,.48,.43);worker(a,frame.pilotTime,0,a.color);}},a.x+a.z-.03));
   for(const p of [frame.parcelA,frame.parcelB])if(p){const [x,y,z]=p.position;dynamic.push(entry(x,z,()=>carton(x,z,y,.5,.46,.42,1)));}
   if(frame.truck.visible&&frame.region.legacy<2)dynamic.push(entry(frame.truck.x,frame.truck.z,()=>truck(frame.truck,C.blue)));
   for(const [i,e] of pilotEntries.entries())if(visible(e.x,e.z,16))dynamic.push({...e,cacheId:i});
  }
  for(const e of dynamic.filter(e=>visible(e.x,e.z,16)).sort((a,b)=>b.depth-a.depth)){
   if(e.rack){const has=e.live&&frame.inbound.pallets.find(p=>p.id===e.live.id)?.stored,k=e.cacheId+':'+!!has;
    if(!cache.has(k))cache.set(k,cacheEntry(e,frame));const sp=cache.get(k);ctx.drawImage(sp.canvas,sp.x,sp.y);
   }else e.draw(frame);
  }
  // Street-side foreground buildings occlude vehicles at close range.
  if(zoom>=.12){
   const seen=new Set();
   for(const v of [...frame.region.vehicles,...frame.region.pedestrians])if(visible(v.x,v.z,30)){
    for(const b of nearbyBuildings({x0:v.x-27,x1:v.x+27,z0:v.z-27,z1:v.z+27}))if(!seen.has(b)&&b.x+b.z<v.x+v.z&&Math.abs(b.x-v.x)<22&&Math.abs(b.z-v.z)<22){seen.add(b);region.house(b,zoom,true)}
   }
  }
  if(showLabels&&zoom>.17&&baseInfo.campus&&!closed){
   label('RECEBIMENTO',-53,-.4,0,11);label('PULMÃO O-01',-47.5,18.5,0,10);label('SEPARAÇÃO',-31.7,11.5,0,11);label('CONFERÊNCIA',-24,11.5,0,11);label('EXPEDIÇÃO',-27.7,-.2,0,11);
   for(const a of frame.actors)if(visible(a.x,a.z)){const h=a.id==='reach'?Math.max(2.5,a.lift+1.2):a.id==='rider'?2.2:1.9;pill(a.name,a.x,a.z,h+.55,selected===a.id);}
   for(const p of frame.inbound.pallets)if(!p.stored){const [x,y,z]=p.position;if(visible(x,z))pill(p.id,x,z,y+1.58);}
  }
  ctx.setTransform(1,0,0,1,0,0);
  // Screen-sized placenames are legible on mobile at every zoom. No second map.
  const hits=[];const tag=(text,p,sub='',ink='#d9ecd3',id=null)=>{
   const u=W/2+x+p[0]*zoom,v=H/2+y+p[1]*zoom;if(u<0||v<64||u>W||v>H-60)return;
   ctx.font='700 11px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';const w=Math.max(ctx.measureText(text).width+(sub?12:12),id==='cd'?102:40),height=sub?32:19;
   let xx=Math.max(w/2+3,Math.min(W-w/2-3,u)),yy=v-13;
   if(hits.some(b=>Math.abs(b.x-xx)<(b.w+w)/2+4&&Math.abs(b.y-yy)<(b.h+height)/2+3)){if(id!=='cd')return;yy-=30;}
   ctx.fillStyle='#17373eea';ctx.fillRect(Math.round(xx-w/2),Math.round(yy-height/2),Math.ceil(w),height);
   ctx.fillStyle=ink;ctx.fillText(text,Math.round(xx),Math.round(yy-(sub?6:0)));
   if(sub){ctx.font='600 9px system-ui';ctx.fillStyle='#d4dfce';ctx.fillText(sub,Math.round(xx),Math.round(yy+8));}hits.push({id,x:xx,y:yy,w,h:height});
  };
  if(showLabels){
   if(resident)tag(resident.name,project(resident.x,resident.z,2.15),resident.task,'#f6da89',resident.id);
   if(zoom<.045)for(const [n,p] of Object.entries(GEO_TOWNS))tag(n.toUpperCase(),project(...p,35),'','#d7e8c7',n.toLowerCase());
   if(!closed&&zoom>=.055){tag('RESERVA',project(107,13,3),frame.region.reserve+' volumes','#d9ebc9');tag('ARMAZENAGEM',project(-3,95,9),'','#d9ebc9');tag('EXPEDIÇÃO',project(40,-24,3),'','#e9dbba');}
   if(zoom<.16||closed)tag('CD HORIZONTE',project(0,70.5,14),'40.000 m²','#f2d287','cd');
   for(const m of MARKETS){const stock=frame.region.markets.find(q=>q.id===m.id)?.stock??0;
    if(zoom>.014)tag(m.name,project(m.x,m.z,9),zoom>.045?stock+' volumes':'','#d5efd2',m.id);
    else{const p=project(m.x,m.z,5),u=W/2+x+p[0]*zoom,v=H/2+y+p[1]*zoom;if(u>0&&u<W&&v>65&&v<H-60){ctx.fillStyle='#203b3f';ctx.fillRect(u-4,v-4,8,8);ctx.fillStyle=stock<=12?'#eab36d':'#d3ebba';ctx.fillRect(u-2,v-2,4,4);hits.push({id:m.id,x:u,y:v,w:12,h:12})}}}
   for(const v of frame.region.vehicles.filter(v=>v.type==='truck')){if(zoom>.025||v.id===currentTrip?.id)tag(v.id,project(v.x,v.z,4.5),'','#f7d291',v.id);
    else{const p=project(v.x,v.z,3),u=W/2+x+p[0]*zoom,vv=H/2+y+p[1]*zoom;if(u>0&&u<W&&vv>65&&vv<H-60){ctx.fillStyle='#274349';ctx.fillRect(u-4,vv-3,8,6);ctx.fillStyle='#f5d080';ctx.fillRect(u-2,vv-1,4,2)}}}
  }
  lastRender++;return hits;
 }
 return {render,stats:()=>({...region.stats,drawn:baseInfo?.count||0,rendered:lastRender}),region};
}
