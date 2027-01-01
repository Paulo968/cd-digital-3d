// Original hidden location, separate from the logistics simulation.
import {hash} from './geography.js';
import {mesh} from './scenic-art.js';
export const secret={x:2050,y:1100};
export const secretContains=(x,y,pad=0)=>Math.hypot(x-secret.x,y-secret.y)<15+pad;
export const secretVisible=r=>r.x1>secret.x-30&&r.x0<secret.x+30&&r.y1>secret.y-30&&r.y0<secret.y+30;
export function paintSecret(g){g.save();g.translate(secret.x,secret.y);for(let i=0;i<42;i++){const a=hash(i,2,70)*Math.PI*2,r=Math.sqrt(hash(i,3,70))*13;g.fillStyle=i%3?'#89916b77':'#696d4c55';g.beginPath();g.ellipse(Math.cos(a)*r,Math.sin(a)*r,2.6,1.7,a,0,Math.PI*2);g.fill()}for(let i=0;i<13;i++){g.fillStyle='#a6a182';g.fillRect(-8-i*1.13,5+Math.sin(i*.65)*2,.7,.55)}g.restore()}
export function drawSecret(g,screen,s,time,light){if(s<.22)return;const m=mesh(g,screen,s,secret),b=m.box,pulse=time%8<2.4&&Math.floor(time%8*2.5)%2===0;const cabin='#8e8671';
 b(-5,-4,0,10,8,.4,'#464d4a');b(-4.8,-3.8,.4,9.6,7.6,3.1,cabin);m.roof(-5.2,-4.2,3.5,10.4,8.4,1.5,'#4e6354');
 for(let i=0;i<7;i++)b(-4.6+i*1.4,-3.83,.55,.12,.05,2.7,'#666e60');b(-.8,-3.89,.4,1.6,.10,2.55,'#463d33');b(-3.75,-3.91,1.65,1.9,.10,1.1,'#395654');b(-2.94,-3.97,1.65,.13,.08,1.1,'#726f55');b(1.8,-3.92,1.55,1.9,.10,1.1,'#395654');b(2.64,-3.97,1.55,.12,.07,1.1,'#726f55');b(-.8,-4.35,0,1.8,.8,.18,'#a09c89');
 for(let i=0;i<13;i++){const x=-4.5+hash(i,1,12)*9,y=-3.9+hash(i,2,12)*1.2;b(x,y,3.53+Math.max(0,1-Math.abs(y)/4)*1.5,.55,.4,.13,'#698047')}
 b(7,-2,0,3,3,.25,'#717765');b(8,-1,0,.34,.34,10,'#8b9ba0');for(let z=1;z<9;z+=1.7)m.limb([7.15,-1,z],[9.15,-1,z+1.65],.13,'#748180');m.limb([8.15,-1,10],[8.15,-1,12],.12,'#b7beba');m.limb([6.4,-1,10.8],[9.9,-1,10.8],.15,'#8d999c');b(7.85,-1.25,10.1,.62,.62,.3,pulse?'#f7b450':'#784e35');
 b(-7,-5,.4,.16,.16,1.25,'#687c77');b(-8.6,-6.2,1.5,3.3,2.4,.15,'#304e64');for(let j=0;j<5;j++)b(-8.5+j*.64,-6.15,1.66,.035,2.3,.025,'#879aa1');b(-6,5,0,.8,.8,.6,'#69634d');b(-6.15,4.9,.6,1,.95,.07,'#a19b7c');m.flush();
 if(light<.5&&pulse){const [x,y]=screen(secret.x+8,secret.y-1);const z=y-10.4*s*.866,rad=Math.max(2,1.5*s);const gr=g.createRadialGradient(x,z,0,x,z,rad);gr.addColorStop(0,'#ffd66cbb');gr.addColorStop(1,'#ffd66c00');g.fillStyle=gr;g.fillRect(x-rad,z-rad,rad*2,rad*2)}
}
