// Original comic encounter. All coordinates are meters relative to Estação 07.
import {secret} from './secret-station.js';
import {mesh} from './scenic-art.js';
import {personMesh} from './tech-detail.js';
import {hash} from './geography.js';
export const visitor={x:secret.x+9,y:secret.y-10};
export const pressDuration=13.4, questionAt=2.9, questionEnd=5.65, speechAt=6.45, speechEnd=10.1;
export const reporter={x:secret.x+5,y:secret.y-10};
export const reporterQuestion='Você poderia deixar um recado para a população?';
export const visitorReply='Busquem conhecimento… conhecimento!';
export function pressDialogue(s){if(s.age>=questionAt&&s.age<questionEnd)return {speaker:'Repórter',text:reporterQuestion,...reporter};if(s.age>=speechAt&&s.age<speechEnd)return {speaker:'Visitante',text:visitorReply,...visitor};return null}
export const crowd=[
 [5,-10,'reporter','#be6755'],[8,-5.8,'reporter','#3e789d'],
 [4,-12,'camera','#4d596c'],[11,-5.8,'camera','#44565e'],
 [2,-9,'tripod','#777b4e'],[6,-3.5,'tripod','#a57c47'],
 [1,-12,'curious','#d2a449'],[3,-14,'curious','#4c8586'],
 [5,-15,'curious','#915a7d'],[0,-10,'curious','#997c64'],
 [2,-7,'curious','#5f854d'],[4,-5.8,'curious','#757ab1'],
 [10,-3.5,'curious','#b86b38'],[12,-4,'curious','#8c5374'],
 [13,-6.2,'curious','#578a71'],[13,-9,'curious','#a7a159']
];
export function createPress(){return {age:pressDuration,inside:false,seen:false,plays:0}}
export function startPress(s){s.age=0;s.seen=true;s.inside=true;s.plays++}
export function advancePress(s,dt,{x,y,scale,enabled=true}){
 const near=scale>=.75&&Math.hypot(x-visitor.x,y-visitor.y)<33;
 if(!near){s.inside=false;s.age=pressDuration;return false}
 if(!enabled)return false;
 if(!s.inside)startPress(s);
 const prev=s.age;s.age=Math.min(pressDuration,s.age+Math.max(0,dt));
 return prev<speechAt&&s.age>=speechAt
}
export function pressPhase(s){const line=pressDialogue(s);return line?`${line.speaker}: ${line.text}`:s.age>=pressDuration?'Visitante escondido · entrevista encerrada':s.age<1.4?'Repórteres aguardam um sinal…':s.age<questionAt?'Algo se mexe nos arbustos!':s.age<speechAt?'O visitante pensa por um instante…':'O visitante voltou para o mato…'}
const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
export function visitorRise(age){return smooth((age-1.4)/1.3)*(1-smooth((age-10.25)/1.55))}
function shadow(g,screen,s,x,y,rx=.55,ry=.22){const [a,b]=screen(x,y);g.fillStyle='#26382144';g.beginPath();g.ellipse(a,b,rx*s,ry*s,0,0,Math.PI*2);g.fill()}
function bush(g,screen,s,x,y,k,age){shadow(g,screen,s,x,y,1.1,.55);const m=mesh(g,screen,s,{x,y}),b=m.box;const colors=['#354f35','#4d713f','#628947','#7b9c4d','#486740'];for(let i=0;i<17;i++){const a=hash(i,k,2)*Math.PI*2,r=Math.sqrt(hash(i,k,4))*.91,dx=Math.cos(a)*r,dy=Math.sin(a)*r,z=.24+hash(i,k,8)*.5;const h=.52+hash(i,k,9)*.43;const sway=visitorRise(age)*Math.sin(age*8+i)*.07;b(dx-.26+sway,dy-.28,z,.53+hash(i,k,6)*.21,.55,h,colors[i%colors.length])}m.flush()}
function actor(g,screen,s,row,i,age){const [dx,dy,role,color]=row,x=secret.x+dx,y=secret.y+dy,a=Math.atan2(visitor.y-y,visitor.x-x),active=age>1&&age<11.8,wave=Math.sin(age*5+i);shadow(g,screen,s,x,y);const m=mesh(g,screen,s,{x,y,a}),b=m.box,L=m.limb;
 const skin=['#d2a27c','#a87a55','#e4b88a','#8c5d42'][i%4],hair=['#46362b','#2c2723','#76563c'][i%3];
 if(role==='camera'){personMesh(m,{color,skin,hair,handTargets:[[.35,-.27,1.54],[.48,.18,1.36]]});b(-.06,-.30,1.53,.63,.37,.29,'#283640');b(.55,-.25,1.59,.25,.27,.20,'#54646d');b(.79,-.20,1.62,.04,.17,.14,'#203039');b(.01,-.33,1.72,.19,.09,.10,'#c5634e');b(.25,-.28,1.83,.25,.22,.08,'#59666a')}
 else if(role==='reporter'){const asking=i===0&&age>=questionAt&&age<questionEnd, listening=age>=speechAt&&age<speechEnd;const z=asking?1.53+wave*.045:listening?1.38:active?1.24:1.13;personMesh(m,{color,skin,hair,handTargets:[[.50,-.24,z],[.25,.28,1.1]]});L([.50,-.24,z],[.66,-.24,z+.17],.085,'#333b40');b(.59,-.32,z+.12,.18,.16,.15,'#26323a');b(.53,-.31,z+.04,.13,.14,.10,'#f5e7d1');b(.17,.22,1.08,.15,.14,.04,'#e3e4d5')}
 else if(role==='tripod'){personMesh(m,{color,skin,hair,handTargets:[[.48,-.25,1.26],[.52,.27,1.23]]});for(const [vx,vy] of [[.15,-.48],[.17,.48],[.88,0]])L([.65,0,1.28],[vx,vy,.025],.07,'#485056');b(.4,-.20,1.27,.62,.40,.30,'#2d3d45');b(1.0,-.14,1.32,.24,.28,.19,'#556b70');b(1.23,-.1,1.34,.04,.18,.13,'#15272c');b(.53,-.19,1.57,.15,.15,.08,'#f5e7c8')}
 else{const phone=i%3===0&&active;personMesh(m,{color,skin,hair,gesture:age*.7+i,handTargets:phone?[[.37,-.25,1.49],[.37,.25,1.49]]:null});if(phone)b(.38,-.09,1.43,.05,.19,.26,'#283937')}
 m.flush();
 if((role==='camera'||role==='tripod')&&age>=2.4&&age<10.3&&(age*2.9+i*.37)%1<.085){const [px,py]=screen(x+.55*Math.cos(a),y+.55*Math.sin(a));g.fillStyle='#fff9d3';g.fillRect(px-1,py-s*1.4,Math.max(2,s*.42),Math.max(2,s*.42))}
}
function alien(g,screen,s,age){const rise=visitorRise(age);if(rise<.015)return;const m=mesh(g,screen,s,{x:visitor.x,y:visitor.y,a:-Math.PI/4,z:-.58+.99*rise}),b=m.box,L=m.limb;
 // Broad forehead, long ears, luminous eyes and little waving hand; an original silhouette.
 b(-.2,-.22,.13,.43,.44,.81,'#506f68');b(-.23,-.29,.92,.46,.58,.18,'#6f9f76');b(-.30,-.38,1.10,.59,.76,.43,'#92bb7c');b(-.24,-.26,1.53,.46,.52,.14,'#a9c98a');b(.18,-.47,1.24,.17,.15,.17,'#82b18a');b(.18,.32,1.24,.17,.15,.17,'#82b18a');
 for(const y of [-.22,.07]){b(.30,y,1.28,.035,.15,.18,'#263c39');b(.34,y+.04,1.37,.015,.04,.06,'#e6f8b1')}
 const speaking=age>=speechAt&&age<speechEnd;b(.31,-.075,1.13,.04,.15,speaking?.035+Math.abs(Math.sin(age*17))*.065:.025,'#364f45');L([-.1,-.23,1.57],[-.14,-.33,1.92],.065,'#88a96e');L([-.1,.23,1.57],[-.14,.33,1.92],.065,'#88a96e');b(-.21,-.40,1.9,.14,.14,.13,'#c4db82');b(-.21,.26,1.9,.14,.14,.13,'#c4db82');
 L([0,-.25,.78],[.2,-.57,1.02],.13,'#729b70');L([.2,-.57,1.02],[.34,-.65,1.22+Math.sin(age*5)*.13],.11,'#91bd81');m.flush()
}
export function drawPress(g,screen,s,state){if(s<.75)return;const age=state.age,items=crowd.map((row,i)=>({x:secret.x+row[0],y:secret.y+row[1],draw:()=>actor(g,screen,s,row,i,age)}));items.push({...visitor,draw:()=>alien(g,screen,s,age)});for(const [dx,dy,k] of [[-1.3,-.7,1],[0,-1.15,2],[1.25,-.7,3],[1.1,.55,4],[-.25,.85,5],[-1.25,.65,6]]){const x=visitor.x+dx,y=visitor.y+dy;items.push({x,y,draw:()=>bush(g,screen,s,x,y,k,age)})}items.sort((a,b)=>(a.x-a.y)-(b.x-b.y));for(const item of items)item.draw()}
