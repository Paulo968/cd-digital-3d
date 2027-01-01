import {rack,station,pallet,personMesh,desk,chair} from './tech-detail.js';
import {mesh} from './scenic-art.js';
import {techPlot,techAccess,lanes,techPose,techManagerPose,techLoadPose,bufferPoint,cartonOffset} from './tech-cd.js';
const X=techPlot.x,Y=techPlot.y;
export function paintTechGround(g){g.fillStyle='#8b967e';g.fillRect(X-155,Y-110,310,220);g.strokeStyle='#535c56';g.lineWidth=10;g.beginPath();techAccess.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke();g.fillStyle='#424e52';g.fillRect(X-145,Y-100,290,200);g.fillStyle='#63747a';g.fillRect(X-125,Y-80,250,160);g.fillStyle='#627b8b';g.fillRect(X-123,Y-78,246,156);
 for(const {y} of lanes){g.fillStyle='#435b6b';g.fillRect(X-120,Y+y-8,240,16);g.strokeStyle='#e2b85c';g.lineWidth=.32;g.strokeRect(X-118,Y+y-7.7,236,15.4);g.setLineDash([2,3]);g.strokeStyle='#b4c5bb';g.beginPath();g.moveTo(X-118,Y+y-3);g.lineTo(X+115,Y+y-3);g.stroke();g.setLineDash([])}
 for(let x=-112;x<=112;x+=14){g.strokeStyle='#d2bf85';g.lineWidth=.35;g.strokeRect(X+x-5,Y-99,10,18)}
 g.fillStyle='#a09482';g.fillRect(X-120,Y+63,240,15);g.strokeStyle='#728689';g.lineWidth=.13;for(let x=-120;x<125;x+=10){g.beginPath();g.moveTo(X+x,Y-78);g.lineTo(X+x,Y+78);g.stroke()}for(let y=-75;y<80;y+=10){g.beginPath();g.moveTo(X-123,Y+y);g.lineTo(X+123,Y+y);g.stroke()}
 // Light pools and baked contact shadows: floor-only, no global bloom or washout.
 g.save();g.beginPath();g.rect(X-123,Y-78,246,156);g.clip();
 for(const {y} of lanes){for(let x=-108;x<120;x+=21){const grad=g.createRadialGradient(X+x,Y+y,0,X+x,Y+y,12);grad.addColorStop(0,'#cae9ff72');grad.addColorStop(.45,'#9ed8f52b');grad.addColorStop(1,'#9ed8f500');g.fillStyle=grad;g.fillRect(X+x-12,Y+y-12,24,24)}
 for(let x=-100;x<=-40;x+=10){g.fillStyle='#152b3c65';g.fillRect(X+x-4.5,Y+y+4.1,9.5,5.7)}
 for(let x=-28;x<57;x+=10){g.fillStyle='#20364766';g.fillRect(X+x-.5,Y+y-1.65,10.3,3.2)}
 for(let x=-17;x<=46;x+=16){g.fillStyle='#19334455';g.fillRect(X+x-3,Y+y+4.2,6.4,3.0)}
 g.fillStyle='#35566c';g.fillRect(X-120,Y+y-7.3,15,13.9);g.strokeStyle='#e7b844';g.lineWidth=.24;g.strokeRect(X-120,Y+y-7.3,15,13.9);g.fillStyle='#f2cd6c';for(let z=0;z<5;z++)g.fillRect(X-119+z*2.8,Y+y-7.2,1.2,.45);
 }g.restore();
 // External truck circulation and roofed docks.
 g.strokeStyle='#e7c66d';g.lineWidth=.38;g.setLineDash([4,4]);g.strokeRect(X-140,Y-96,280,192);g.setLineDash([]);for(let y=-67;y<64;y+=11){g.strokeStyle='#d7d8cb';g.lineWidth=.25;g.strokeRect(X+126,Y+y,18,4.8)}

}
function carton(m,x,y,z){m.box(x-.41,y-.41,z,.82,.82,1.05,'#cfab72');m.box(x-.13,y-.43,z+.45,.34,.03,.26,'#eee8cd');m.box(x-.05,y-.41,z+1.05,.10,.82,.025,'#9e835c')}
function assembled(m,count,z){for(let j=0;j<3;j++)m.box(-1.05,-.92+j*.75,z,2.1,.14,.09,'#906c48');for(let j=0;j<5;j++)m.box(-1.05+j*.42,-.92,z+.09,.30,1.84,.09,'#cda574');for(let i=0;i<count;i++){const [x,y]=cartonOffset(i);carton(m,x,y,z+.18)}}
function belt(m,length,s){const b=m.box,h=length/2,n=Math.ceil(length/.45),pitch=length/n;for(let j=0;j<n;j++){const x=-h+j*pitch;b(x,-1.2,.48,pitch,2.4,.22,'#526c79');b(x,-1.32,.45,pitch,.12,.43,'#303d46');b(x,1.2,.45,pitch,.12,.43,'#303d46');b(x+.025,-1.08,.71,pitch-.045,2.16,.14,j%2?'#a1bac5':'#c1d4d9')}for(const v of [-h+.25,h-.4])for(const t of [-.9,.9])b(v,t,0,.16,.16,.48,'#40545c')}
let spriteScale=0,spriteBytes=0;const sprites=new Map();
function cachedMesh(g,screen,s,o){if(!o.key||typeof document==='undefined'){const m=mesh(g,screen,s,{x:X+o.x,y:Y+o.y,a:o.a||0});o.fn(m);m.flush();return}
 if(spriteScale!==s){spriteScale=s;sprites.clear();spriteBytes=0}let a=sprites.get(o.key);
 if(!a){const r=Math.ceil(o.r*s+8),c=document.createElement('canvas');c.width=r*2;c.height=r*2;const ctx=c.getContext('2d'),m=mesh(ctx,(x,y)=>[r+(x+y)*Math.SQRT1_2*s,r+(x-y)*Math.SQRT1_2*.5*s],s,{x:0,y:0});o.fn(m);m.flush();a={c,r};if(sprites.size<280&&spriteBytes+c.width*c.height*4<22*1024*1024){sprites.set(o.key,a);spriteBytes+=c.width*c.height*4}}const [x,y]=screen(X+o.x,Y+o.y);g.drawImage(a.c,Math.round(x-a.r),Math.round(y-a.r))}
export function drawTech(g,screen,s,state,open,viewW,viewH){const objects=[];const push=(x,y,z,fn,r=15,key=null,a=0)=>{const q=screen(X+x,Y+y);if(q[0]<-r*s||q[0]>viewW+r*s||q[1]<-r*s||q[1]>viewH+r*s+25)return;objects.push({x,y,z,fn,r,key,a})};
 const add=(x,y,z,w,d,h,c)=>push(x+w/2,y+d/2,z,m=>m.box(-w/2,-d/2,z,w,d,h,c),Math.max(w,d,h)+5);
 if(!open||s<.21){const m=mesh(g,screen,s,{x:X,y:Y});m.box(-125,-80,0,250,160,11,'#aebcc4');m.roof(-126,-81,11,252,162,4,'#607a89');for(let x=-112;x<122;x+=24)m.box(x,-20,13.1,13,40,.25,'#b5dbe0');m.flush();return}
 // Structural shell with the roof removed; back walls leave the floor unobscured.
 add(-125,78,0,250,1,10,'#b5c6c9');add(-125,-80,0,1,158,10,'#a4b6bf');
 for(let x=-120;x<=120;x+=12){add(x,76,0,.55,.55,10,'#34576d');add(x,-80,0,.7,.7,2.6,'#39596a');if(x<120){add(x+1,77.3,6.8,10,.35,2.15,'#446b80');add(x+1.25,77.0,7.05,9.5,.20,1.65,'#a0d7e6');add(x+5.4,76.9,7.0,.20,.25,1.7,'#4c7081')}}
 for(let y=-75;y<77;y+=12){add(-124,y,0,.50,.50,10,'#365971');add(-123.85,y+1,6.9,.12,9,2.0,'#8bbecd')}
 for(let x=-100;x<=100;x+=25)for(const y of [-69,-25,19,62])push(x,y,0,m=>{m.box(-.33,-.33,0,.66,.66,10.4,'#537d91');m.box(-.55,-.55,0,1.1,1.1,.18,'#e0b44a');m.box(-.42,-.42,1.0,.84,.84,.25,'#e7b94c');m.box(-.65,-.5,9.7,1.3,1,.22,'#b7ddea');m.box(-.9,-.34,9.6,1.8,.68,.16,'#89cde7')},16,'column-'+x+'-'+y);

 for(const c of state.cells){const y=c.y,p=techPose(c);
  // Elevated ASRS shelving, with shelf beams, depth, labels, and varied totes.
  for(let x=-99;x<=-39;x+=10)push(x,y+6,0,m=>rack(m,c.id*19+x+110,s),17,'rack-'+c.id+'-'+x);
  for(const x of [-96,-79,-59,-42])push(x,y-6.4,0,m=>{const b=m.box;b(-3.5,-.9,0,7,1.8,.16,'#516b78');for(let j=-3;j<3;j+=2){pallet(m,j,-.78,.16,c.id+j+12,s)}},7,'reserve-'+c.id+'-'+x);
  // Active inspection stations and lower-density buffer storage alongside the protected lane.
  for(let x=-18;x<=46;x+=16){push(x,y+5.6,0,m=>station(m,c.id+x+20,s),8,'station-'+c.id+'-'+x);push(x+6,y+5.6,0,m=>pallet(m,-1,-.8,0,c.id+x+21,s),5,'pallet-'+c.id+'-'+x)}
  for(const x of [-118,-112])push(x,y+4,0,m=>{pallet(m,-1,-.8,0,c.id+5,s);pallet(m,-1,-.8,.94,c.id+6,s)},5,'inbound-'+c.id+'-'+x);
  for(const x of [4,32])push(x+3,y+3.4,0,m=>personMesh(m,{gesture:state.time*2+c.id,color:c.id%2?'#427891':'#5b8a81',helmet:true}),4);
  // Charging cabinet and powered control enclosure, out of AMR travel envelope.
  push(-109,y-5.7,0,m=>{m.box(-2,-.75,0,4,1.5,2.3,'#294759');m.box(-1.6,-.79,1.2,1.3,.05,.65,'#5ed0c9');m.box(.95,-.81,1.45,.25,.05,.25,c.charge?'#e7b445':'#6edb94');m.box(-2.2,-.95,0,.15,.15,1.1,'#e9b13b')},5);
  push(-65,y,0,m=>{const b=m.box;for(const k of [-1,1])b(-.3,k*1.5,0,.55,.55,10.7,'#405969');b(-1.5,-1.6,0,3,3.2,.35,'#b4c3c5');b(-1.5,-1.6,p.liftZ-.16,3,3.2,.16,'#e5b652');b(-.7,-1.5,10.5,1.4,3.5,.3,'#7898a4')});
  // Roller transport and scanner portal.
  for(let x=-28;x<56;x+=7){const len=Math.min(7,56-x);push(x+len/2,y,0,m=>belt(m,len,s),8,'belt-'+len)}

  push(12,y,0,m=>{const b=m.box;for(const j of [-1.5,1.5])b(-.32,j,0,.65,.38,3.6,'#265c71');b(-.35,-1.5,3.45,.7,3.4,.48,'#316f82');b(-.15,-1.1,3.42,.3,2.3,.08,'#71e0df');if(p.box&&Math.abs(p.box.x-12)<1.25){b(-.04,-1.1,1.92,.08,2.2,.04,'#72fff4');b(.3,-1.6,2.9,.2,.2,.2,'#8affd3')}});
  for(let x=72;x<100;x+=7){push(x+3.5,y,0,m=>belt(m,7,s),8,'belt-7')}
  // Guarded robot cell. Open ends are physical infeed/outfeed; side screens stay outside the active transfer.
  for(const yoff of [-5.6,7.0])push(65,y+yoff,0,m=>{const b=m.box;for(let j=-9;j<=9;j+=3){b(j,-.10,0,.16,.20,2.25,'#e8b640');b(j-.25,-.30,0,.5,.60,.16,'#455968')}b(-9,-.08,.15,18,.16,.12,'#d6ab46');b(-9,-.08,2.15,18,.16,.12,'#d6ab46');if(s>.8)for(let j=-9;j<=9;j+=.65)b(j,-.045,.24,.045,.08,1.90,'#647d85')},13,'guard-'+c.id+'-'+yoff);
  for(const x of [83,96])push(x,y+5.2,0,m=>{station(m,c.id+3,s);m.box(-.95,.32,0,1.9,1.4,.87,'#42687b')},8,'dispatch-'+c.id+'-'+x);
  // articulated robot, gripper follows the same material motion.
  push(64,y+3,0,m=>{const b=m.box;b(-1.6,-1.6,0,3.2,3.2,.4,'#424f56');b(-.95,-.95,.4,1.9,1.9,.8,'#db922e');const u=p.armT||0,a=[0,0,1.2],el=[-3+u*6,-1,4.8],tip=[-8+16*u,-3,1.90+Math.sin(u*Math.PI)*3.2];m.limb(a,el,.85,'#e6a038');m.limb(el,tip,.65,'#d88c28');b(el[0]-.48,el[1]-.52,el[2]-.45,.96,1.04,.9,'#b87e27');b(el[0]-.28,el[1]-.62,el[2]-.26,.56,.18,.52,'#526776');m.limb([a[0]+.33,a[1],a[2]+.4],[el[0]+.25,el[1],el[2]+.3],.19,'#b5c4ca');b(tip[0]-.5,tip[1]-.7,tip[2]-.1,1,1.4,.25,'#43535d');for(const j of [-.55,.40])b(tip[0]-.45,tip[1]+j,tip[2]-.52,.9,.15,.52,'#4e5d60')},13);
  push(p.amrX,p.amrY,0,m=>{const b=m.box;b(-1.5,-.9,.12,3,1.8,.48,'#e7a334');b(-1.56,-.95,.1,.4,1.9,.22,'#3c4a50');b(1.1,-.9,.23,.45,1.8,.35,'#d5922a');for(const a of [-1,1])for(const j of [-.94,.94])b(a-.25,j-.1,.04,.5,.2,.34,'#30383d');b(-1.57,-.45,.42,.07,.9,.09,'#75dfd8');b(-.5,-.75,.6,1,.15,.08,'#526570');b(-1.28,-.82,.63,2.56,1.64,.22,'#8a9b9c');b(-.22,.54,.86,.44,.25,.10,'#72e0df')},5,null,p.amrA);
  if(p.box){const q=p.box;push(q.x,q.y,q.z,m=>carton(m,0,0,q.z),5)}
  // A human handles cartons at the end of the roller line. The stacking
  // coordinates and the worker's wrists are driven by the same material state.
  const worker=p.worker,as=p.assembly;
  add(99.5,y-1.15,.53,1.3,2.3,.32,'#a4b7bc');add(102.6,y-1.4,.46,3.0,2.8,.21,'#79949d');
  add(105.6,y-1.2,.46,6.0,2.4,.21,'#8098a0');for(let k=0;k<7;k++)add(109.2,y-7+k*2,.46,5.2,2,.21,'#7797a6');
  for(let k=0;k<4;k++)push(114,y-6+k*4,0,m=>{m.box(-1.4,-1.4,0,2.8,2.8,.12,'#b38d65');m.box(-1.2,-1.2,.12,2.4,2.4,.55,'#526b78');const stored=state.shipments.find(p=>p.lane===c.id&&p.slot===k);if(stored)assembled(m,stored.cartons.length,.67)},5);
  push(as.x,as.y,as.z,m=>assembled(m,as.count,as.z),5);
  push(worker.x,worker.y,0,m=>personMesh(m,{moving:!!worker.carrying,phase:state.time*8,gesture:state.time*2,color:c.id%2?'#b85c42':'#c47e39',helmet:true,handTargets:worker.carrying?[[.72,-.43,worker.boxZ+.48],[.72,.43,worker.boxZ+.48]]:null}),4,null,worker.a);
  push(122,y,0,m=>{const b=m.box;for(const d of [-3.3,3.3]){b(-.6,d-.35,0,1.2,.7,4.4,'#3e5869');b(.65,d-.45,.12,.5,.9,1.1,'#ecb945');b(.67,d-.27,1.25,.12,.54,.2,'#69d5b1')}b(-.65,-3.6,4.2,1.3,7.2,.62,'#557c93');b(.68,-1.5,4.42,.10,3,.30,'#8de0e8');b(-.8,-3.1,0,2.5,6.2,.22,'#6c8490')},8,'dock-'+c.id);
  push(132,y,0,m=>{const b=m.box;b(-9,-1.6,.7,13,3.2,3.0,'#d1dbe0');b(4,-1.6,.7,3.6,3.2,2.9,'#357a89');b(7.3,-1.35,2.3,.25,2.7,.8,'#79b2bd');for(const x of [-7,-4,6])for(const j of [-1.4,1.4])b(x-.5,j-.22,0,1,.44,.85,'#343b40')},15)
 }
 const load=techLoadPose(state);if(load)push(load.x,load.y,0,m=>{const b=m.box;b(-1.1,-.85,.12,2.2,1.7,.55,'#d89e31');b(-1.05,-.78,.56,2.1,1.56,.11,'#7a9eae');for(const a of [-.72,.72])for(const y of [-.86,.86])b(a-.2,y-.11,.08,.4,.22,.42,'#252f38');b(-1.15,-.45,.46,.06,.9,.09,'#8beddf');if(load.carrying)assembled(m,load.cartons.length,load.z)},6,null,load.a);
 // Administrative wing: meeting room, control centre, glass partitions and furnished offices.
 for(const x of [-42,-3,40])push(x,69,0,m=>{for(const v of [-5,2]){m.box(-.12,v,0,.24,3,.92,'#647e86');m.box(-.10,v,.92,.20,3,1.45,'#7ea9b4');for(const j of [v,v+3])m.box(-.17,j,0,.34,.10,2.35,'#395765')}},12,'partition-'+x);
 for(const x of [-25,18]){push(x,71.65,0,m=>desk(m,0,x===-25),7,'desk-'+x);for(const dx of (x===-25?[-2,0,2]:[0]))push(x+dx,69.9,0,m=>chair(m),3,'chair-'+x+'-'+dx)}
 for(const x of [-28,-25,-22])push(x,73.4,0,m=>chair(m),3,'meetingchair-'+x);
 for(const x of [-65,56,67,81])push(x,73,0,m=>{desk(m,1,false);m.box(-2.1,-.62,0,.45,1.24,1.65,'#496c77');m.box(-2.13,-.60,.75,.04,1.13,.1,'#d0d9d1')},8,'workdesk-'+x);
 for(const x of [-32,10,30,50,90])push(x,66,0,m=>{m.box(-.6,-.6,0,1.2,1.2,.6,'#93785a');for(const j of [-.25,.18])m.box(j,-.3,.58,.45,.65,1.2,'#4a8160');m.box(-.38,-.33,1.15,.8,.65,.42,'#79a36b')},4,'plant-'+x);
 const pm=techManagerPose(state);
 if(state.managerOnSite!==false&&pm.activity==='Reunião de desempenho')for(const x of [-28,-25,-22])push(x,73.4,0,m=>personMesh(m,{seated:true,gesture:state.time*2+x,color:x===-25?'#536e79':'#426484'}),4,null,-Math.PI/2);
 if(state.managerOnSite!==false)push(pm.x,pm.y,0,m=>personMesh(m,{seated:pm.seated,moving:!pm.seated,phase:state.time*7,gesture:state.time*2,color:'#2c7690'}),4,null,pm.seated?Math.PI/2:pm.a||0);
 objects.sort((a,b)=>(a.x-a.y)-(b.x-b.y));for(const o of objects)cachedMesh(g,screen,s,o)
}
