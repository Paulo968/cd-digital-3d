// Original cartoon-family Easter egg, deliberately not a replica of a TV house or characters.
import {plot,project,nearbyRoadSegments,distanceToSegment,clamp} from './geography.js';
export const ipeHouse=Object.freeze({x:plot.x-200,y:plot.y-95,w:26,d:26});
export const ipeContains=(x,y,pad=0)=>Math.abs(x-ipeHouse.x)<=13+pad&&Math.abs(y-ipeHouse.y)<=13+pad;
const gate=[ipeHouse.x-8,ipeHouse.y-13];
const segment=nearbyRoadSegments({x0:gate[0]-65,x1:gate[0]+65,y0:gate[1]-65,y1:gate[1]+65}).filter(s=>!s.bridge).sort((a,b)=>distanceToSegment(...gate,...a.points)-distanceToSegment(...gate,...b.points))[0];
const [a,b]=segment.points,dx=b[0]-a[0],dy=b[1]-a[1],t=clamp(((gate[0]-a[0])*dx+(gate[1]-a[1])*dy)/(dx*dx+dy*dy),0,1);
export const ipeDrive=[gate,[a[0]+dx*t,a[1]+dy*t]];
const family=[{x:-3,y:-7,skin:'#b97c52',hair:'#47352d',shirt:'#457f84',pants:'#33434c',h:1.76},{x:-.8,y:-7.7,skin:'#e4ad79',hair:'#704131',shirt:'#b15563',pants:'#4d5776',h:1.64},{x:1.6,y:-7,skin:'#c18c61',hair:'#4f392e',shirt:'#d3a443',pants:'#3b7370',h:1.20},{x:3.3,y:-6.4,skin:'#e3b084',hair:'#795436',shirt:'#8175b1',pants:'#4b5e75',h:1.0}];
export function paintIpeGround(g,scale){
 g.save();g.lineWidth=3.3;g.strokeStyle='#c6b69b';g.beginPath();g.moveTo(...ipeDrive[0]);g.lineTo(...ipeDrive[1]);g.stroke();g.translate(ipeHouse.x,ipeHouse.y);
 g.fillStyle='#92ad70';g.fillRect(-13,-13,26,26);g.strokeStyle='#627c50';g.lineWidth=.19;g.strokeRect(-13,-13,26,26);
 g.fillStyle='#c8bfae';g.fillRect(4,-13,7,11);g.fillRect(-9.5,-13,17.3,2.2);g.fillStyle='#ded2b5';g.fillRect(-2.6,-13,2.6,9);g.fillRect(-6,-5.8,12,3.3);
 g.fillStyle='#536d4d44';g.fillRect(-6.5,-4.7,15,13);g.fillStyle='#78964e';for(const x of [-11,10.5]){g.fillRect(x,-11,1,21);g.fillRect(x,-11,2,1)}
 if(scale>.8){for(const x of [-5.7,-4.5,.8,2]){g.fillStyle='#477a4f';g.fillRect(x,-5.2,1,.9);g.fillStyle='#e9ac80';g.fillRect(x+.15,-5.05,.2,.2);g.fillStyle='#f6dab3';g.fillRect(x+.65,-4.85,.2,.2)}g.fillStyle='#5e884b';for(let x=5;x<11;x+=1.5)for(let y=-10;y<-7;y+=1.5)g.fillRect(x,y,.9,.95);g.fillStyle='#dfb55e';for(let x=5;x<11;x+=1.5)g.fillRect(x,-8,.6,.6)}
 g.restore();
}
export function drawIpeHouse(g,screen,scale,day=1,carAtHome=true){
 const P=(x,y,z=0)=>{let p=screen(ipeHouse.x+x,ipeHouse.y+y);return p.map((v,i)=>Math.round(v-(i?z*scale*.866:0)))};
 const face=(p,c)=>{g.beginPath();p.map(v=>P(...v)).forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fillStyle=c;g.fill()};
 const line=(p,c,w=.13)=>{g.beginPath();p.map(v=>P(...v)).forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.strokeStyle=c;g.lineWidth=Math.max(1,w*scale);g.stroke()};
 const cube=(x,y,w,d,z,h,p)=>{face([[x,y,z],[x+w,y,z],[x+w,y,z+h],[x,y,z+h]],p[0]);face([[x+w,y,z],[x+w,y+d,z],[x+w,y+d,z+h],[x+w,y,z+h]],p[1]);face([[x,y,z+h],[x+w,y,z+h],[x+w,y+d,z+h],[x,y+d,z+h]],p[2])};
 // Two-storey original family residence, with a separate garage and a tiled gable.
 const wall=['#e6ad83','#bb805f','#f8d2a6'];
 cube(-6,-3.8,10,10.5,0,5.6,wall);
 for(let z=.45;z<5.6;z+=.42){line([[-6,-3.82,z],[4,-3.82,z]],'#b9795a70',.055);line([[4.02,-3.8,z],[4.02,6.7,z]],'#95644970',.055)}
 function gable(x,y,w,d,z,r){face([[x,y,z],[x+w,y,z],[x+w,y+d/2,z+r],[x,y+d/2,z+r]],'#b56b3c');face([[x+w,y,z],[x+w,y+d,z],[x+w,y+d/2,z+r]],'#9b6342');face([[x,y+d/2,z+r],[x+w,y+d/2,z+r],[x+w,y+d,z],[x,y+d,z]],'#cb884c');
 for(let k=1;k<8;k++){const t=k/8;line([[x,y+d/2*t,z+r*t],[x+w,y+d/2*t,z+r*t]],'#79452d85',.065);if(scale>3)for(let j=.35+(k%2)*.38;j<w;j+=.85)line([[x+j,y+d/2*t,z+r*t],[x+j,y+d/2*(t+1/8),z+r*(t+1/8)]],'#8e542d65',.055)}line([[x,y,z],[x+w,y,z]],'#523e31',.16)}
 gable(-6.5,-4.2,11,11.4,5.6,2.5);
 cube(1.15,2.2,.9,.9,7.3,1.35,['#a65b4b','#784439','#e7c8a3']);
 for(let z=7.5;z<8.6;z+=.25)line([[1.15,2.19,z],[2.05,2.19,z]],'#e8ad89',.06);
 cube(4,-2.65,6.6,7.8,0,3.3,wall);gable(3.8,-2.95,7.2,8.4,3.3,1.85);
 cube(4.45,-2.68,5.55,.12,0,2.65,['#473c35','#362e2b','#594c40']);for(let z=.35;z<2.6;z+=.32)line([[4.55,-2.77,z],[9.9,-2.77,z]],'#7c6e60',.055);
 cube(-2.1,-4.03,1.55,.22,0,2.5,['#a85c43','#854a39','#e1a27a']);
 cube(-2.7,-4.5,2.7,.7,0,.19,['#a69b88','#796e66','#ded1bc']);
 gable(-2.8,-5.1,2.9,1.6,2.7,.45);
 const glass=day<.48?'#ffd697':'#6197a4';
 for(const [x,z,w] of [[-5,1,2.1],[.35,1,2.4],[-4.8,3.65,1.7],[-1.1,3.65,3.3]]){
 cube(x,-3.88,w,.18,z,1.45,['#f6dec1','#ba9878','#fff0d5']);cube(x+.15,-4,w-.3,.1,z+.13,1.16,[glass,'#406875','#b2d5d4']);line([[x+w/2,-4.11,z+.12],[x+w/2,-4.11,z+1.31]],'#eee2c8',.09);
 if(scale>2)line([[x+.24,-4.11,z+.3],[x+w-.37,-4.11,z+1.15]],'#bde0df88',.06);
 }
 cube(4.02,.4,.16,2.8,3.7,1.5,['#d6b08d',glass,'#efcb9d']);
 for(const x of [-2.9,.1]){cube(x,-4.2,.24,.24,1.9,.48,['#b47c41','#8d542d',day<.48?'#ffe399':'#eed8a3']);}
 // A generic rose-coloured compact sedan, with independent wheels and cabin.
 if(carAtHome){
 cube(5.05,-10,2.35,4.5,.35,.65,['#b95975','#a94b65','#e997ac']);
 cube(5.24,-9.07,1.97,2.45,1,.55,['#93465c','#783f54','#e9a1b4']);
 face([[5.24,-9.09,1.08],[7.21,-9.09,1.08],[7.21,-9.09,1.48],[5.24,-9.09,1.48]],'#83b9c7');
 face([[7.25,-8.94,1.08],[7.25,-6.77,1.08],[7.25,-6.77,1.48],[7.25,-8.94,1.48]],'#749fac');
 for(const y of [-9.2,-6.3])cube(7.32,y,.23,.58,.12,.58,['#2d3036','#252931','#78828b']);
 cube(5.18,-10.06,.45,.12,.55,.26,['#f2e1b4','#b7a378','#ffefc9']);cube(6.79,-10.06,.45,.12,.55,.26,['#f2e1b4','#b7a378','#ffefc9']);
 }
 // Four original neighbours outside, posed at their physical feet. Pixel clusters at close zoom.
 for(const o of (day<.48?[]:[...family]).sort((a,b)=>P(a.x,a.y)[1]-P(b.x,b.y)[1])){
  const h=o.h,k=h/1.7,x=o.x,y=o.y;cube(x-.24*k,y-.17*k,.48*k,.34*k,0,.12*k,['#293a3b','#1d292b','#667574']);cube(x-.20*k,y-.15*k,.40*k,.30*k,.12*k,.55*k,[o.pants,'#34444b',o.pants]);cube(x-.29*k,y-.19*k,.58*k,.38*k,.67*k,.56*k,[o.shirt,'#44545b',o.shirt]);cube(x-.22*k,y-.17*k,.44*k,.34*k,1.23*k,.36*k,[o.skin,'#a97250',o.skin]);cube(x-.24*k,y-.19*k,.48*k,.38*k,1.51*k,.19*k,[o.hair,o.hair,o.hair]);if(scale>4){cube(x-.39*k,y-.12*k,.13*k,.24*k,.72*k,.41*k,[o.skin,'#a97250',o.skin]);cube(x+.29*k,y-.12*k,.13*k,.24*k,.72*k,.41*k,[o.skin,'#a97250',o.skin])}
 }
 cube(-7.4,-8.3,.8,.39,.14,.37,['#a8744e','#80553a','#c69a70']);cube(-6.75,-8.35,.35,.42,.40,.35,['#ad7a50','#80553a','#cba577']);for(const x of [-7.3,-6.8])cube(x,-8.28,.12,.12,0,.23,['#79513b','#553e33','#9a6b4c']);
 if(scale>1.5){line([[-12,-11,0],[-12,-5,0]],'#507143',.2);for(const x of [-12,11])for(let y=-11;y<=11;y+=2)cube(x,y,.13,.13,0,.9,['#a7a18b','#797760','#d7cbb0'])}
}
export const ipeLabel='Casa do Saulov';
