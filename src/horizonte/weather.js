// Original procedural weather. Independent from the logistics clock.
// Smooth, bounded changes and rare single lightning events; no external assets.
import {hash,clamp,project,plot,towns} from './geography.js';
export const modes=['auto','clear','rain','storm'];
const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
export function targets(seconds,mode='auto'){
 if(mode==='clear')return {rain:0,cloud:.04,wind:.18,storm:0};
 if(mode==='rain')return {rain:.56,cloud:.66,wind:.43,storm:0};
 if(mode==='storm')return {rain:.96,cloud:.89,wind:.85,storm:1};
 const t=seconds%180;
 const a=smooth((t-12)/30)*smooth((166-t)/44),b=smooth((t-52)/25)*smooth((121-t)/27);
 return {rain:a*.58+b*.39,cloud:.07+a*.49+b*.30,wind:.18+a*.30+b*.38,storm:b};
}
export function createWeather(){return {time:0,mode:'auto',rain:0,cloud:.07,wind:.18,storm:0,flash:0,bolt:0,lastStrike:-100}}
export function updateWeather(s,dt){
 dt=clamp(dt,0,.5);s.time+=dt;const target=targets(s.time,s.mode),k=1-Math.exp(-dt/3.2);
 for(const p of ['rain','cloud','wind','storm'])s[p]+=(target[p]-s[p])*k;
 s.flash=Math.max(0,s.flash-dt/0.58);
 if(s.storm>.7&&s.time-s.lastStrike>15+hash(Math.floor(s.lastStrike),31,4)*13){s.lastStrike=s.time;s.flash=1;s.bolt++;}
 return s
}
export const weatherName=s=>s.storm>.55?'Tempestade':s.rain>.35?'Chuva':s.rain>.05?'Garoa':s.cloud>.25?'Nublado':'Céu aberto';
export function treeSway(t,clock,wind){return Math.sin(clock*2.1+t.x*.08+t.y*.03)*(.012+wind*.075)+Math.sin(clock*3.9+t.y*.07)*wind*.025}
const birds=[];
for(const center of [towns.Ceres,towns.Rialma,[plot.x,plot.y]])for(let i=0;i<9;i++)birds.push({center,i,phase:hash(i,center[0],48)*Math.PI*2,rad:55+i*13});
export function drawWeather(g,w,h,s,cam,screen,roofOpen,visible,focus,day=1,lights=[]){
 g.clearRect(0,0,w,h);if(w<1||h<1)return;
 // Low-opacity cool overcast across the scene; indoor cutaway stays legible.
 g.fillStyle='rgba(40,65,85,'+(s.cloud*.29)+')';g.fillRect(0,0,w,h);
 const night=1-day;
 if(night>.01){g.fillStyle='rgba(12,23,52,'+(night*.70)+')';g.fillRect(0,0,w,h);if(cam.scale>.32){g.save();for(const l of lights){const [x,y]=screen(l.x,l.y),r=Math.min(25,Math.max(3,cam.scale*(l.radius||4)));if(x<-r||x>w+r||y<-r||y>h+r)continue;const yy=y-(l.z||0)*cam.scale*.866,grad=g.createRadialGradient(x,yy,0,x,yy,r);grad.addColorStop(0,'rgba(255,211,126,'+(night*.56)+')');grad.addColorStop(1,'rgba(255,189,90,0)');g.fillStyle=grad;g.fillRect(x-r,yy-r,r*2,r*2);g.fillStyle='rgba(255,231,174,'+(night*.8)+')';g.fillRect(x-1,yy-1,2,2)}g.restore()}}
 if(day>.25&&cam.scale>.3&&s.rain<.65){
  g.save();g.globalAlpha=(1-s.rain/.65)*.86;
  for(const b of birds){
   const a=s.time*.17+b.phase,x=b.center[0]+Math.cos(a)*b.rad,y=b.center[1]+Math.sin(a)*b.rad*.7,[sx,sy0]=screen(x,y),sy=sy0-(18+b.i*1.4)*cam.scale*.866;
   if(sx<-15||sy<-15||sx>w+15||sy>h+15)continue;
   const size=clamp(cam.scale*.85,1.3,6),wing=Math.sin(s.time*9+b.phase)*size*.7;g.strokeStyle='#333e3c';g.lineWidth=Math.max(.65,size*.27);g.beginPath();g.moveTo(sx-size,sy-wing);g.lineTo(sx,sy);g.lineTo(sx+size,sy-wing);g.stroke();
  }g.restore();
 }
 if(s.rain>.012){
  g.save();g.beginPath();g.rect(0,0,w,h);
  // Cutaway is a visualization of a roofed building: keep falling rain out of its floor.
  if(roofOpen&&visible){const p=[[-125,-80],[125,-80],[125,80],[-125,80]].map(([x,y])=>screen(plot.x+x,plot.y+y));g.moveTo(...p[0]);for(const q of p.slice(1))g.lineTo(...q);g.closePath()}
  g.clip('evenodd');
  const count=Math.min(650,Math.floor(w*h/1550*s.rain)+30);g.beginPath();g.strokeStyle='rgba(209,230,236,'+(.13+s.rain*.29)+')';g.lineWidth=.8;
  for(let i=0;i<count;i++){const v=180+hash(i,21,3)*210,t=s.time,span=w+100,x=((hash(i,4,3)*span+t*v*s.wind*.23)%span+span)%span-50,y=(hash(i,6,3)*(h+55)+t*v)%(h+55)-20,len=5+hash(i,8,3)*9+s.rain*8;g.moveTo(x,y);g.lineTo(x+len*s.wind*.23,y+len)}
  g.stroke();g.restore();
 }
 if(s.flash>0){
  const alpha=s.flash*.19;g.fillStyle='rgba(235,244,255,'+alpha+')';g.fillRect(0,0,w,h);
  if(s.flash>.63){const x=w*(.18+hash(s.bolt,2,1)*.64),len=h*.35;g.strokeStyle='rgba(235,244,255,'+(s.flash*.72)+')';g.lineWidth=1.2;g.beginPath();g.moveTo(x,0);for(let i=1;i<=7;i++)g.lineTo(x+(hash(s.bolt,i,44)-.5)*w*.08,len*i/7);g.stroke()}
 }
}
