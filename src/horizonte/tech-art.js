import {mesh} from './scenic-art.js';
import {techPlot,techAccess,lanes,techPose,techManagerPose} from './tech-cd.js';
const X=techPlot.x,Y=techPlot.y;
export function paintTechGround(g){g.fillStyle='#8b967e';g.fillRect(X-155,Y-110,310,220);g.strokeStyle='#535c56';g.lineWidth=10;g.beginPath();techAccess.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke();g.fillStyle='#424e52';g.fillRect(X-145,Y-100,290,200);g.fillStyle='#63747a';g.fillRect(X-125,Y-80,250,160);g.fillStyle='#899a9c';g.fillRect(X-123,Y-78,246,156);
 for(const {y} of lanes){g.fillStyle='#52666a';g.fillRect(X-120,Y+y-8,240,16);g.strokeStyle='#e2b85c';g.lineWidth=.32;g.strokeRect(X-118,Y+y-7.7,236,15.4);g.setLineDash([2,3]);g.strokeStyle='#b4c5bb';g.beginPath();g.moveTo(X-118,Y+y-3);g.lineTo(X+115,Y+y-3);g.stroke();g.setLineDash([])}
 for(let x=-112;x<=112;x+=14){g.strokeStyle='#d2bf85';g.lineWidth=.35;g.strokeRect(X+x-5,Y-99,10,18)}
 g.fillStyle='#718b83';g.fillRect(X-120,Y+63,240,15);g.strokeStyle='#728689';g.lineWidth=.13;for(let x=-120;x<125;x+=10){g.beginPath();g.moveTo(X+x,Y-78);g.lineTo(X+x,Y+78);g.stroke()}for(let y=-75;y<80;y+=10){g.beginPath();g.moveTo(X-123,Y+y);g.lineTo(X+123,Y+y);g.stroke()}
}
const boxColors=['#bda16e','#d9b27a','#aeb9b2','#b6a18b','#c5c5a3'];
export function drawTech(g,screen,s,state,open,viewW,viewH){const objects=[];const push=(x,y,z,fn,r=15)=>{const q=screen(X+x,Y+y);if(q[0]<-r*s||q[0]>viewW+r*s||q[1]<-r*s||q[1]>viewH+r*s+25)return;objects.push({x,y,z,fn})};
 const add=(x,y,z,w,d,h,c)=>push(x+w/2,y+d/2,z,m=>m.box(-w/2,-d/2,z,w,d,h,c),Math.max(w,d,h)+5);
 if(!open||s<.21){const m=mesh(g,screen,s,{x:X,y:Y});m.box(-125,-80,0,250,160,11,'#aebcc4');m.roof(-126,-81,11,252,162,4,'#607a89');for(let x=-112;x<122;x+=24)m.box(x,-20,13.1,13,40,.25,'#b5dbe0');m.flush();return}
 // Structural shell with the roof removed; back walls leave the floor unobscured.
 add(-125,78,0,250,1,10,'#b5c6c9');add(-125,-80,0,1,158,10,'#a4b6bf');
 for(let x=-120;x<=120;x+=24){add(x,76,0,.8,.8,10,'#39596a');add(x,-80,0,.7,.7,2.6,'#39596a')}
 for(const c of state.cells){const y=c.y,p=techPose(c);
  // Elevated ASRS shelving, with shelf beams, depth, labels, and varied totes.
  for(let x=-88;x<=-45;x+=10){push(x,y+5,0,m=>{const b=m.box;for(const a of [-4,4])for(const v of [-2,2])b(a,v,0,.28,.28,10.7,'#315b75');for(let k=0;k<5;k++){const z=.48+k*2.1;b(-4,-2,z,8,.25,.22,'#d38b3b');b(-4,1.8,z,8,.25,.22,'#d38b3b');b(-4,-1.8,z,8,3.6,.12,'#738b92');for(let j=0;j<3;j++){const xx=-3.75+j*2.5;if((j+k+c.id)%5!==1){b(xx,-1.7,z+.15,2.15,3.15,1.65,boxColors[(j+k+c.id)%5]);if(s>.8){b(xx+.2,-1.72,z+.65,.5,.03,.32,'#e4e6cb');b(xx+.9,-1.73,z+.15,.12,.03,1.6,'#a58a63')}}}}},18)}
  push(-65,y,0,m=>{const b=m.box;for(const k of [-1,1])b(-.3,k*1.5,0,.55,.55,10.7,'#405969');b(-1.5,-1.6,0,3,3.2,.35,'#b4c3c5');b(-1.5,-1.6,p.liftZ-.16,3,3.2,.16,'#e5b652');b(-.7,-1.5,10.5,1.4,3.5,.3,'#7898a4')});
  // Roller transport and scanner portal.
  for(let x=-28;x<57;x+=10){push(x+5,y,0,m=>{const b=m.box;b(-5,-1.2,.55,10,2.4,.30,'#789194');b(-5,-1.35,.45,10,.12,.60,'#303d46');b(-5,1.22,.45,10,.12,.60,'#303d46');for(const v of [-4,4])for(const t of [-.9,.9])b(v,t,0,.15,.15,.55,'#40545c');if(s>.45)for(let j=0;j<15;j++)b(-4.85+j*.66,-1.08,.85,.36,2.16,.08,'#a5b7bb')})}
  push(12,y,0,m=>{const b=m.box;for(const j of [-1.5,1.5])b(-.32,j,0,.65,.38,3.6,'#265c71');b(-.35,-1.5,3.45,.7,3.4,.48,'#316f82');b(-.15,-1.1,3.42,.3,2.3,.08,'#71e0df')});
  for(let x=72;x<109;x+=9)add(x,y-1.2,.52,9,2.4,.33,'#91a4a6');
  // articulated robot, gripper follows the same material motion.
  push(64,y+3,0,m=>{const b=m.box;b(-1.6,-1.6,0,3.2,3.2,.4,'#424f56');b(-.95,-.95,.4,1.9,1.9,.8,'#db922e');const u=p.armT||0,a=[0,0,1.2],el=[-3+u*6,-1,4.8],tip=[-8+16*u,-3,1.90+Math.sin(u*Math.PI)*3.2];m.limb(a,el,.85,'#e6a038');m.limb(el,tip,.65,'#d88c28');b(tip[0]-.5,tip[1]-.7,tip[2]-.1,1,1.4,.25,'#43535d');for(const j of [-.6,.6])b(tip[0]-.45,tip[1]+j,tip[2]-.52,.9,.15,.52,'#4e5d60')},13);
  push(p.amrX,p.amrY,0,m=>{const b=m.box;b(-1.5,-.9,.12,3,1.8,.48,'#e7a334');b(-1.56,-.95,.1,.4,1.9,.22,'#3c4a50');b(1.1,-.9,.23,.45,1.8,.35,'#d5922a');for(const a of [-1,1])for(const j of [-.94,.94])b(a-.25,j-.1,.04,.5,.2,.34,'#30383d');b(-1.57,-.45,.42,.07,.9,.09,'#75dfd8');b(-.5,-.75,.6,1,.15,.08,'#526570');b(-1.28,-.82,.63,2.56,1.64,.22,'#8a9b9c')});
  if(p.box){const q=p.box;push(q.x,q.y,q.z,m=>{m.box(-.65,-.65,q.z,1.3,1.3,1.05,'#cfab72');m.box(-.08,-.67,q.z+.45,.46,.04,.33,'#eee8cd');m.box(-.06,-.65,q.z+1.05,.12,1.3,.025,'#9e835c')})}
  // Ready pallet buffers and dock tractor trailers.
  for(let k=0;k<4;k++)push(114,y-6+k*4,0,m=>{m.box(-1.4,-1.4,0,2.8,2.8,.18,'#b38d65');if(state.shipments.filter(p=>p.lane===c.id).length>k){m.box(-.65,-.65,.18,1.3,1.3,1.05,'#cfab72');m.box(-.1,-.67,.7,.46,.04,.3,'#eee8cd')}});
  push(132,y,0,m=>{const b=m.box;b(-9,-1.6,.7,13,3.2,3.0,'#d1dbe0');b(4,-1.6,.7,3.6,3.2,2.9,'#357a89');b(7.3,-1.35,2.3,.25,2.7,.8,'#79b2bd');for(const x of [-7,-4,6])for(const j of [-1.4,1.4])b(x-.5,j-.22,0,1,.44,.85,'#343b40')},15)
 }
 for(const x of [-25,18])push(x,73,0,m=>{m.box(-5,-2,.75,10,4,.18,'#b29b78');for(const a of [-4,4])for(const j of [-1.6,1.6])m.box(a,j,0,.16,.16,.75,'#425a62');m.box(-1,0,.93,2,.1,1,'#365463');m.box(-.8,-.04,1.05,1.6,.05,.65,'#6fc4c7')});
 for(const x of [-25,18])for(const a of [-3,0,3])push(x+a,70,0,m=>{m.box(-.45,-.45,.1,.9,.9,.44,'#435c65');m.box(-.45,-.4,.5,.9,.15,.7,'#527681')});
 const pm=techManagerPose(state);if(pm.activity==='Reunião de desempenho')for(const x of [-29,-21])push(x,76,0,m=>{m.box(-.45,-.3,0,.9,.6,.42,'#344a58');m.box(-.45,-.36,.42,.9,.72,.74,'#647e88');m.box(-.26,-.27,1.16,.52,.54,.5,'#cfa77f')});
 push(pm.x,pm.y,0,m=>{const b=m.box,z=pm.seated?.42:.85;b(-.45,-.25,0,.3,.5,z,'#303f52');b(.15,-.25,0,.3,.5,z,'#303f52');b(-.45,-.38,z,.9,.76,.75,'#397b86');b(-.26,-.27,z+.75,.52,.54,.51,'#d5a480');b(-.27,-.28,z+1.15,.54,.56,.18,'#514039')});
 objects.sort((a,b)=>(a.x-a.y)-(b.x-b.y));for(const o of objects){const m=mesh(g,screen,s,{x:X+o.x,y:Y+o.y});o.fn(m);m.flush()}
}
