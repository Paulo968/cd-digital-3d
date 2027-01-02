// Original comic vignette in the mapped city. No reproduction of a music video.
import {neighborhoodScenes,routePose} from './neighborhood-life.js';
import {plot} from './geography.js';
export const showDuration=34,driverAt=26,driverEnd=28.2,driverLine='Mas quem vai pagar a corrida?!';
export const pickupAt=17.4,driverBoardedAt=30.6,departureAt=31.2;
const route=neighborhoodScenes.find(s=>s.id==='ceres-visitor')?.actors[0]?.route;
export const visitorStage=route?routePose(route,132):null;
const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>{x=clamp(x);return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t;
const point=(u,v,z=0)=>({x:visitorStage.x+Math.cos(visitorStage.a)*u+Math.sin(visitorStage.a)*v,y:visitorStage.y+Math.sin(visitorStage.a)*u-Math.cos(visitorStage.a)*v,z});
const turn=(a,b,q)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*q;
export const showCues=Object.freeze([[4.6,'brake'],[6.4,'door'],[9.8,'camera'],[12,'camera'],[15.0,'camera'],[pickupAt,'balloons'],[20.1,'lift'],[23.2,'camera'],[driverAt,'driver'],[29.5,'door'],[30.7,'door']]);
export function showEvents(previous,next){return showCues.filter(([at])=>at>previous&&at<=next).map(([at,id])=>({at,id}))}
export const visitorAudioRestart=(age,pending,audible)=>pending&&audible&&age>.35&&age<showDuration;
export function createVisitorShow(){return {age:showDuration,active:false}}
export function startVisitorShow(s){if(!visitorStage)return false;s.age=0;s.active=true;return true}
export function stopVisitorShow(s){s.age=showDuration;s.active=false}
export function advanceVisitorShow(s,dt){if(!s.active)return [];const prev=s.age;s.age=Math.min(showDuration,prev+Math.max(0,dt));return showEvents(prev,s.age)}
export const visitorDialogue=age=>age>=driverAt&&age<driverEnd?driverLine:null;
export function visitorShowPose(age){
 if(!visitorStage)return null;const t=Math.max(0,Math.min(showDuration,age)),arrive=1-(1-clamp(t/4.6))**2,drive=Math.max(0,t-departureAt),distance=132-23*(1-arrive)+5.2*(drive-(1-Math.exp(-2*drive))/2),car=routePose(route,distance);
 const open=ease((t-6.1)/.65)*(1-ease((t-18.65)/.55)),frontDoor=Math.max(ease((t-4.6)/.35)*(1-ease((t-5.65)/.35)),ease((t-29.4)/.4)*(1-ease((t-driverBoardedAt)/.45)));

 let du=3.0,dv=.65;if(t>=4.75&&t<5.65){const q=ease((t-4.75)/.9);dv=mix(.65,2.2,q)}else if(t>=5.65&&t<6.4){const q=ease((t-5.65)/.75);du=mix(3,-1.8,q);dv=2.2}else if(t>=6.4&&t<7.1){du=-1.8;dv=2.2}else if(t>=7.1&&t<8.6){const q=ease((t-7.1)/1.5);du=mix(-1.8,2.5,q);dv=mix(2.2,5.8,q)}else if(t>=8.6&&t<28.5){du=2.5;dv=5.8}else if(t>=28.5&&t<29.8){const q=ease((t-28.5)/1.3);du=mix(2.5,2.55,q);dv=mix(5.8,2.15,q)}else if(t>=29.8){du=2.55;dv=mix(2.15,.60,ease((t-29.8)/(driverBoardedAt-29.8)))}
 let u=-1.60,v=.4,z=0,a=visitorStage.a-Math.PI/2,balo=0,pickupFade=1;
 if(t>=7.0&&t<9.5){const q=ease((t-7)/2.5);u=mix(-1.6,0,q);v=mix(.4,8.5,q);a=turn(a,visitorStage.a-Math.PI,q)}
 else if(t>=9.5&&t<15.4){const q=ease((t-9.5)/.4)*(1-ease((t-14.9)/.5));u=.48*Math.sin((t-9.5)*4.3)*q;v=8.5+.27*Math.sin((t-9.5)*Math.PI*2*112/60)*q;z=.14*Math.abs(Math.sin((t-9.5)*8.6))*q;a=visitorStage.a-Math.PI+.4*Math.sin((t-9.5)*4.3)*q}
 else if(t>=15.4&&t<16.75){const q=ease((t-15.4)/1.35);u=mix(0,-1.55,q);v=mix(8.5,2.05,q);a=turn(visitorStage.a-Math.PI,visitorStage.a+Math.PI/2,q)}
 // Reach the actual rear door, step into the cabin, retrieve the balloons only there.
 else if(t>=16.75&&t<17.12){const q=ease((t-16.75)/.37);u=-1.55;v=mix(2.05,.70,q);pickupFade=1-q;a=visitorStage.a+Math.PI/2}
 else if(t>=17.12&&t<pickupAt){u=-1.55;v=.70;pickupFade=0;a=visitorStage.a+Math.PI/2}
 else if(t>=pickupAt&&t<18){const q=ease((t-pickupAt)/.6);u=-1.55;v=mix(.70,2.05,q);pickupFade=q;balo=q;a=visitorStage.a-Math.PI/2}
 else if(t>=18&&t<19.55){const q=ease((t-18)/1.55);u=mix(-1.55,0,q);v=mix(2.05,8.5,q);balo=1;a=turn(visitorStage.a-Math.PI/2,visitorStage.a-Math.PI,q)}
 else if(t>=19.55){const q=ease((t-19.55)/6.3);u=mix(0,5.5,q);v=mix(8.5,11.6,q);z=19*q+.04*Math.sin(t*3)*q;balo=1;a=visitorStage.a-Math.PI+.15*Math.sin(t*2)}
 const dance=t>=9.5&&t<15.4?ease((t-9.5)/.35)*(1-ease((t-15)/.4)):0;
 const flying=t>=19.55;const driver={...point(du,dv),a:t>=28.5?visitorStage.a+Math.PI/2:visitorStage.a-Math.PI/2,visible:t>=4.75&&t<driverBoardedAt,fade:1-ease((t-30.0)/.6),gesture:t>=22?ease((t-22)/1.5)*(1-ease((t-28.3)/.2)):0,walking:t>=4.75&&t<8.6||t>=28.5&&t<driverBoardedAt,talking:!!visitorDialogue(t)};
 const performer={...point(u,v,z),a,visible:t>=7&&t<29&&pickupFade>.001,dance,balo,flying,walking:(t>=7&&t<9.5)||(t>=15.4&&t<19.55),fade:pickupFade*(1-ease((t-27.6)/1.4))};
 const crowd=Array.from({length:7},(_,i)=>{const pu=[-3.8,-2.6,-4.2,2.5,3.9,-1.5,1.5][i],pv=[7,10.9,9.8,10.8,8,11.2,11.4][i],q=ease((t-5.7-i*.24)/3)*(1-ease((t-29-i*.12)/2.5)),p=point(pu,pv+(1-q)*.95),target=point(u,v);return {...p,a:Math.atan2(target.y-p.y,target.x-p.x),q,phone:i%3!==1&&t>=9.5&&t<27.5,up:flying,visible:t>=5.7+i*.24&&t<31.8,color:['#829eaf','#d39b68','#778e5d','#a789ad','#bd6c59','#56a09b','#b6a26f'][i]}});
 return {t,car:{...car,roofOpen:t<6.35,moving:t<4.6||t>departureAt,open,frontDoor,distance},performer,driver,crowd,phase:t<4.6?'A limusine está chegando…':t<9.5?'Uma chegada nada discreta':t<15.4?'Uma dança para os moradores':t<19.55?'Uma surpresa no carro…':t<26?'O visitante está levantando voo!':t<28.2?'O motorista ficou sem palavras…':t<driverBoardedAt?'O motorista está voltando ao carro…':t<departureAt?'Porta fechada · preparando a partida':t<showDuration?'A limusine está partindo…':'A limusine segue pela cidade',music:t<4.6?.36:t<9.5?.48:t<15.4?1:t<19.55?.55:t<25.4?.45*(1-ease((t-22)/3.4)):0};
}
export function visitorShowObjects(s){
 if(!s.active||!visitorStage||s.age>=showDuration)return [];const p=visitorShowPose(s.age);
 const obj=(id,kind,v)=>({...v,id,kind,layer:'actor',indoor:false,time:p.t,x:v.x-plot.x,y:v.y-plot.y});
 const out=[obj('show-limousine','limousine',{...p.car,name:'Limusine misteriosa',z:0})];if(p.performer.visible)out.push(obj('show-performer','visitor-performer',p.performer));if(p.driver.visible)out.push(obj('show-driver','visitor-driver',p.driver));for(let i=0;i<p.crowd.length;i++)if(p.crowd[i].visible)out.push(obj('show-crowd-'+i,'visitor-spectator',p.crowd[i]));return out;
}

