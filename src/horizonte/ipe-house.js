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
 g.fillStyle='#c8bfae';g.fillRect(-10,-13,5.5,15);g.fillStyle='#ded2b5';g.fillRect(-1.5,-13,2.6,13);g.fillRect(-6,-5.8,12,3.3);
 g.fillStyle='#536d4d44';g.fillRect(-6.5,-4.7,15,13);g.fillStyle='#78964e';for(const x of [-11,10.5]){g.fillRect(x,-11,1,21);g.fillRect(x,-11,2,1)}
 if(scale>.8){g.fillStyle='#5e884b';for(let x=5;x<11;x+=1.5)for(let y=-10;y<-7;y+=1.5)g.fillRect(x,y,.9,.95);g.fillStyle='#dfb55e';for(let x=5;x<11;x+=1.5)g.fillRect(x,-8,.6,.6)}
 g.restore();
}
export function drawIpeHouse(g,screen,scale,day=1){
 const P=(x,y,z=0)=>{let p=screen(ipeHouse.x+x,ipeHouse.y+y);return p.map((v,i)=>Math.round(v-(i?z*scale*.866:0)))};
 const face=(p,c)=>{g.beginPath();p.map(v=>P(...v)).forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fillStyle=c;g.fill()};
 const line=(p,c,w=.13)=>{g.beginPath();p.map(v=>P(...v)).forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.strokeStyle=c;g.lineWidth=Math.max(1,w*scale);g.stroke()};
 const cube=(x,y,w,d,z,h,p)=>{face([[x,y,z],[x+w,y,z],[x+w,y,z+h],[x,y,z+h]],p[0]);face([[x+w,y,z],[x+w,y+d,z],[x+w,y+d,z+h],[x+w,y,z+h]],p[1]);face([[x,y,z+h],[x+w,y,z+h],[x+w,y+d,z+h],[x,y+d,z+h]],p[2])};
 // Single-storey ochre bungalow, asymmetrical teal veranda, red-brown hip roof.
 cube(-5.5,-3.8,12,10.5,0,3.25,['#e2b77e','#bc905c','#f5d9a1']);
 const roof=[[-6,-4.4,3.2],[7,-4.4,3.2],[7,7.25,3.2],[-6,7.25,3.2]],ridge=[[-3,1.4,5.2],[4,1.4,5.2]];
 face([roof[0],roof[1],ridge[1],ridge[0]],'#b05e43');face([roof[1],roof[2],ridge[1]],'#813c36');face([roof[2],roof[3],ridge[0],ridge[1]],'#cb7752');face([roof[3],roof[0],ridge[0]],'#c68b56');
 if(scale>2){for(let j=1;j<=5;j++){const u=j/6;line([[-6+3*u,-4.4+5.8*u,3.2+2*u],[7-3*u,-4.4+5.8*u,3.2+2*u]],'#833d374a',.08)}line(ridge,'#e1a46e',.15)}
 cube(-.85,-4.02,1.7,.12,0,2.35,['#356665','#234e50','#82a795']);
 const glass=day<.48?'#f6c77d':'#577e83';
 for(const x of [-4.5,2.65]){cube(x,-4.04,2.5,.14,1.05,1.4,['#f5e1ba','#d6c29b','#fff5d3']);cube(x+.18,-4.12,2.13,.08,1.23,1.02,[glass,'#3f6469','#8eb0b5']);line([[x+1.25,-4.15,1.23],[x+1.25,-4.15,2.25]],'#e7e4c6',.12)}
 cube(6.52,-.5,.12,3,1.05,1.35,['#c7b087',glass,'#e1cda4']);
 cube(-2,-6.1,4.2,2.2,2.7,.23,['#406e70','#36595d','#7a9d8c']);for(const x of [-1.8,1.9])cube(x,-6.0,.17,.17,0,2.7,['#547f78','#3a5a5a','#a4c7ad']);
 cube(4.6,3.2,1.05,1.04,4.4,1.2,['#9c6d52','#7c5143','#ddbd8f']);
 // Original petrol-blue compact estate car, no branded or television-specific design.
 cube(-9.5,-9,4.5,2.2,.35,.65,['#377b87','#275d69','#72afad']);
 cube(-8.65,-8.85,2.7,1.88,1,.55,['#45646e','#304c58','#a7d3cf']);
 face([[-8.65,-8.88,1.08],[-6,-8.88,1.08],[-6,-8.88,1.47],[-8.65,-8.88,1.47]],'#b4d8d4');
 for(const x of [-8.9,-5.95])cube(x,-9.14,.58,.25,.12,.58,['#30383b','#222a2d','#74847e']);
 cube(-5,-8.8,.12,.44,.51,.22,['#f3db94','#d9bb75','#fff1c1']);
 // Four original neighbours outside, posed at their physical feet. Pixel clusters at close zoom.
 for(const o of [...family].sort((a,b)=>P(a.x,a.y)[1]-P(b.x,b.y)[1])){
  const h=o.h,k=h/1.7,x=o.x,y=o.y;cube(x-.24*k,y-.17*k,.48*k,.34*k,0,.12*k,['#293a3b','#1d292b','#667574']);cube(x-.20*k,y-.15*k,.40*k,.30*k,.12*k,.55*k,[o.pants,'#34444b',o.pants]);cube(x-.29*k,y-.19*k,.58*k,.38*k,.67*k,.56*k,[o.shirt,'#44545b',o.shirt]);cube(x-.22*k,y-.17*k,.44*k,.34*k,1.23*k,.36*k,[o.skin,'#a97250',o.skin]);cube(x-.24*k,y-.19*k,.48*k,.38*k,1.51*k,.19*k,[o.hair,o.hair,o.hair]);if(scale>4){cube(x-.39*k,y-.12*k,.13*k,.24*k,.72*k,.41*k,[o.skin,'#a97250',o.skin]);cube(x+.29*k,y-.12*k,.13*k,.24*k,.72*k,.41*k,[o.skin,'#a97250',o.skin])}
 }
 cube(6.6,-8.3,.8,.39,.14,.37,['#a8744e','#80553a','#c69a70']);cube(7.25,-8.35,.35,.42,.40,.35,['#ad7a50','#80553a','#cba577']);for(const x of [6.7,7.2])cube(x,-8.28,.12,.12,0,.23,['#79513b','#553e33','#9a6b4c']);
 if(scale>1.5){line([[-12,-11,0],[-12,-5,0]],'#507143',.2);for(const x of [-12,11])for(let y=-11;y<=11;y+=2)cube(x,y,.13,.13,0,.9,['#a7a18b','#797760','#d7cbb0'])}
}
export const ipeLabel='Casa dos Ipês';
