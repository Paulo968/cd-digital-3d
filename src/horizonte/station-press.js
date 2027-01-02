// Original comic encounter. All coordinates are meters relative to Estação 07.
import {secret} from './secret-station.js';
import {mesh} from './scenic-art.js';
import {personMesh} from './tech-detail.js';
import {hash} from './geography.js';
import {pixelMeshTriangles,paintPixelMesh} from './visitor-pixel.js';
import {alienModel,reporterModel,shipModel} from './station-show-model.js';
export const visitor={x:secret.x+9,y:secret.y-10};
export const pressDuration=23, questionAt=2.9, questionEnd=5.65, speechAt=6.45, speechEnd=10.1;
export const arrivalAt=10.35,beamAt=12.45,liftAt=13.05,boardedAt=17.4,departureAt=17.95,shipGoneAt=21.5;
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
export function advancePress(s,dt,{x,y,scale,enabled=true,locked=false}){
 const near=locked||scale>=.75&&Math.hypot(x-visitor.x,y-visitor.y)<33;
 if(!near){s.inside=false;s.age=pressDuration;return false}
 if(!enabled)return false;
 if(!s.inside)startPress(s);
 const prev=s.age;s.age=Math.min(pressDuration,s.age+Math.max(0,dt));
 return prev<speechAt&&s.age>=speechAt
}
export function pressPhase(s){const line=pressDialogue(s),t=s.age;return line?`${line.speaker}: ${line.text}`:t>=pressDuration?'Entrevista encerrada · ninguém acredita no que viu':t<1.4?'Repórteres aguardam um sinal…':t<questionAt?'Algo se mexe nos arbustos!':t<speechAt?'O visitante pensa por um instante…':t<arrivalAt?'A entrevista terminou…':t<beamAt?'Uma luz estranha aparece no céu!':t<liftAt?'O feixe de luz está se abrindo…':t<boardedAt?'O visitante está sendo levado!':t<departureAt?'O visitante entrou na nave':t<shipGoneAt?'A nave está desaparecendo!':'Os repórteres não acreditam no que viram!'}
const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t;
export function visitorRise(age){return smooth((age-1.4)/1.3)*(1-smooth((age-(boardedAt-.35))/.35))}
export function saucerPose(t){
 const appear=smooth((t-arrivalAt)/1.8),leave=smooth((t-departureAt)/(shipGoneAt-departureAt)),
  visible=t>=arrivalAt&&t<shipGoneAt,beam=smooth((t-beamAt)/.45)*(1-smooth((t-boardedAt)/.35)),lift=smooth((t-liftAt)/(boardedAt-liftAt));
 return {x:visitor.x+9*(1-appear)+12*leave,y:visitor.y+6*(1-appear)-9*leave,z:7.2+8.6*(1-appear)+14.5*leave+.08*Math.sin(t*2),visible,fade:appear*(1-smooth((t-(shipGoneAt-.55))/.55)),beam,lift,alienZ:-1.10+1.40*smooth((t-1.4)/1.3)+5.55*lift,alienFade:visitorRise(t)};
}
export const pressFxCues=Object.freeze([[arrivalAt,'arrival'],[beamAt,'beam'],[departureAt,'departure']]);
export function pressEffects(previous,next){return pressFxCues.filter(([at])=>at>previous&&at<=next).map(([at,id])=>({at,id}))}
export function pressFrame(t,w,h){
 const size=Math.min(w,h),wide=Math.min(25,size/18),portrait=Math.min(102,w/3.7,h/4.5),shipZoom=Math.min(48,w/7.5,h/10.4),p=saucerPose(t);
 let x=secret.x+5,y=secret.y-5.5,z=3.1,scale=wide;
 const shot=(a,b,c,s,q)=>{x=mix(x,a,q);y=mix(y,b,q);z=mix(z,c,q);scale=mix(scale,s,q)};
 shot(reporter.x,reporter.y,1.10,portrait,smooth((t-1.55)/1.15)*(1-smooth((t-questionEnd)/.62)));
 shot(visitor.x,visitor.y,1.24,portrait,smooth((t-5.65)/.80)*(1-smooth((t-9.85)/.75)));
 shot(visitor.x,visitor.y,3.6,shipZoom,smooth((t-9.85)/1)*(1-smooth((t-departureAt)/.65)));
 shot(p.x,p.y,p.z,shipZoom*.82,smooth((t-departureAt)/.65)*(1-smooth((t-(shipGoneAt-.65))/.8)));
 return {x,y,z,scale};
}
function shadow(g,screen,s,x,y,rx=.55,ry=.22){const [a,b]=screen(x,y);g.fillStyle='#26382144';g.beginPath();g.ellipse(a,b,rx*s,ry*s,0,0,Math.PI*2);g.fill()}
export function bushParts(k,age,front){
 const colors=['#425f39','#527745','#6b8e4f','#789e5e','#365a42'],parts=[],rise=visitorRise(age),height=front?.54:.80;
 for(let i=0;i<10;i++){const a=hash(i,k,2)*Math.PI*2,r=Math.sqrt(hash(i,k,4))*.66,z=.24+hash(i,k,8)*height*.32,sway=rise*Math.sin(age*6+i)*.045;
  parts.push({kind:'oval',center:[Math.cos(a)*r+sway,Math.sin(a)*r,z],size:[.62+hash(i,k,6)*.24,.65+hash(i,k,7)*.22,height*(.63+hash(i,k,9)*.36)],color:colors[i%colors.length]});
 }
 return parts;
}
function bush(g,screen,s,x,y,k,age,w,h){
 const [sx,sy]=screen(x,y);if(sx<-s*2||sx>w+s*2||sy<-s*2||sy>h+s*2)return;
 const front=(x-visitor.x)-(y-visitor.y)>0;
 shadow(g,screen,s,x,y,.93,.45);localMesh(g,screen,s,bushParts(k,age,front),x,y,0,0,w,h,1,8);
}
function actor(g,screen,s,row,i,age){const [dx,dy,role,color]=row,x=secret.x+dx,y=secret.y+dy,a=Math.atan2(visitor.y-y,visitor.x-x),active=age>1&&age<11.8,wave=Math.sin(age*5+i);shadow(g,screen,s,x,y);const m=mesh(g,screen,s,{x,y,a}),b=m.box,L=m.limb;
 const skin=['#d2a27c','#a87a55','#e4b88a','#8c5d42'][i%4],hair=['#46362b','#2c2723','#76563c'][i%3];
 if(role==='camera'){personMesh(m,{color,skin,hair,handTargets:[[.35,-.27,1.54],[.48,.18,1.36]]});b(-.06,-.30,1.53,.63,.37,.29,'#283640');b(.55,-.25,1.59,.25,.27,.20,'#54646d');b(.79,-.20,1.62,.04,.17,.14,'#203039');b(.01,-.33,1.72,.19,.09,.10,'#c5634e');b(.25,-.28,1.83,.25,.22,.08,'#59666a')}
 else if(role==='reporter'){const asking=i===0&&age>=questionAt&&age<questionEnd, listening=age>=speechAt&&age<speechEnd;const z=asking?1.53+wave*.045:listening?1.38:active?1.24:1.13;personMesh(m,{color,skin,hair,handTargets:[[.50,-.24,z],[.25,.28,1.1]]});L([.50,-.24,z],[.66,-.24,z+.17],.085,'#333b40');b(.59,-.32,z+.12,.18,.16,.15,'#26323a');b(.53,-.31,z+.04,.13,.14,.10,'#f5e7d1');b(.17,.22,1.08,.15,.14,.04,'#e3e4d5')}
 else if(role==='tripod'){personMesh(m,{color,skin,hair,handTargets:[[.48,-.25,1.26],[.52,.27,1.23]]});for(const [vx,vy] of [[.15,-.48],[.17,.48],[.88,0]])L([.65,0,1.28],[vx,vy,.025],.07,'#485056');b(.4,-.20,1.27,.62,.40,.30,'#2d3d45');b(1.0,-.14,1.32,.24,.28,.19,'#556b70');b(1.23,-.1,1.34,.04,.18,.13,'#15272c');b(.53,-.19,1.57,.15,.15,.08,'#f5e7c8')}
 else{const phone=i%3===0&&active;personMesh(m,{color,skin,hair,gesture:age*.7+i,handTargets:phone?[[.37,-.25,1.49],[.37,.25,1.49]]:null});if(phone)b(.38,-.09,1.43,.05,.19,.26,'#283937')}
 m.flush();
 if((role==='camera'||role==='tripod')&&age>=2.4&&age<10.3&&(age*2.9+i*.37)%1<.085){const [px,py]=screen(x+.55*Math.cos(a),y+.55*Math.sin(a));g.fillStyle='#fff9d3';g.fillRect(px-1,py-s*1.4,Math.max(2,s*.42),Math.max(2,s*.42))}
}
// New CPU-rendered miniatures; in the close shots even hands and camera lenses use depth testing.
function localMesh(g,screen,s,parts,x,y,z,a,w,h,fade=1,detail=0){
 const [cx,ground]=screen(x,y),cy=ground-z*s*.8660254;
 if(cx<-s*4||cx>w+s*4||cy<-s*4||cy>h+s*4||fade<.01)return;
 g.save();g.globalAlpha*=fade;paintPixelMesh(g,pixelMeshTriangles(parts,s,a,detail),cx,cy,w,h);g.restore();
}
function detailedActor(g,screen,s,row,i,age,p,w,h){
 const [dx,dy,role]=row,x=secret.x+dx,y=secret.y+dy,[sx,sy]=screen(x,y);if(sx<-s*2||sx>w+s*2||sy<-s*2||sy>h+s*3)return;
 const react=smooth((age-arrivalAt)/1.3)*(1-smooth((age-shipGoneAt)/.9)),target=react>.65?p:visitor,a=Math.atan2(target.y-y,target.x-x);
 shadow(g,screen,s,x,y);localMesh(g,screen,s,reporterModel(row,i,age,questionAt,questionEnd,speechAt,speechEnd,react),x,y,0,a,w,h);
 if((role==='camera'||role==='tripod')&&age>=questionAt&&age<shipGoneAt&&(age*1.4+i*.37)%1<.075){g.fillStyle='#fff2c8';g.fillRect(Math.round(sx+.32*s*Math.cos(a)),Math.round(sy-s*1.4),Math.max(2,s*.16),Math.max(2,s*.16))}
}
function drawBeam(g,screen,s,p,age){
 if(p.beam<.01)return;const [x,y]=screen(p.x,p.y),top=y-(p.z-.73)*s*.866,ground=y,half=1.55*s,q=p.beam;
 g.save();g.globalCompositeOperation='screen';
 const pool=g.createRadialGradient(x,ground,0,x,ground,half*1.22);pool.addColorStop(0,'rgba(166,255,211,'+(.70*q)+')');pool.addColorStop(1,'rgba(82,217,197,0)');g.fillStyle=pool;g.beginPath();g.ellipse(x,ground,half*1.2,half*.56,0,0,Math.PI*2);g.fill();
 const beam=g.createLinearGradient(0,top,0,ground);beam.addColorStop(0,'rgba(219,255,224,'+(.96*q)+')');beam.addColorStop(.48,'rgba(105,231,205,'+(.61*q)+')');beam.addColorStop(1,'rgba(121,254,197,'+(.32*q)+')');
 g.fillStyle=beam;g.beginPath();g.moveTo(x-.40*s,top);g.lineTo(x+.40*s,top);g.lineTo(x+half,ground);g.quadraticCurveTo(x,ground+half*.55,x-half,ground);g.closePath();g.fill();
 g.fillStyle='rgba(182,255,231,'+(.25*q)+')';g.beginPath();g.moveTo(x-.15*s,top);g.lineTo(x+.15*s,top);g.lineTo(x+half*.46,ground);g.lineTo(x-half*.46,ground);g.closePath();g.fill();
 for(let i=0;i<24;i++){const f=((age*.58+i*.173)%1),px=x+Math.sin(i*2.399+age*2)*half*(1-f)*.79,py=ground+(top-ground)*f;g.fillStyle='rgba(211,255,221,'+((.16+.35*Math.sin(f*Math.PI))*q)+')';const d=Math.max(1,Math.round(s*.055));g.fillRect(Math.round(px),Math.round(py),d,d)}
 g.restore();
}
function drawShip(g,screen,s,p,age,w,h){
 if(!p.visible||p.fade<.015)return;const [cx,gy]=screen(p.x,p.y),cy=gy-p.z*s*.866;
 if(cx<-s*4||cx>w+s*4||cy<-s*3||cy>h+s*3)return;
 g.save();g.globalAlpha*=p.fade;
 const glow=g.createRadialGradient(cx,cy,0,cx,cy,3.7*s);glow.addColorStop(0,'#82e8db28');glow.addColorStop(1,'#82e8db00');g.fillStyle=glow;g.fillRect(cx-4*s,cy-4*s,8*s,8*s);
 paintPixelMesh(g,pixelMeshTriangles(shipModel(age),s,age*.38),cx,cy,w,h);g.restore();
}
export function drawPress(g,screen,s,state,w=g.canvas?.width??960,h=g.canvas?.height??600){
 if(s<.75)return;const age=state.age,p=saucerPose(age);
 drawBeam(g,screen,s,p,age);
 const items=crowd.map((row,i)=>({x:secret.x+row[0],y:secret.y+row[1],draw:()=>s>=10?detailedActor(g,screen,s,row,i,age,p,w,h):actor(g,screen,s,row,i,age)}));
 // Rising character must pass in front of the shrubs once its feet leave them.
 if(p.alienFade>.01&&p.alienZ<=1.3)items.push({...visitor,draw:()=>localMesh(g,screen,s,alienModel(age,p.lift,age>=speechAt&&age<speechEnd),visitor.x,visitor.y,p.alienZ,-Math.PI/4,w,h,p.alienFade)});
 for(const [dx,dy,k] of [[-1.35,-.6,1],[.05,-1.45,2],[1.65,-.8,3],[1.45,.75,4],[-.25,1.0,5],[-1.25,.75,6]]){const x=visitor.x+dx,y=visitor.y+dy;items.push({x,y,draw:()=>bush(g,screen,s,x,y,k,age,w,h)})}
 items.sort((a,b)=>(a.x-a.y)-(b.x-b.y));for(const item of items)item.draw();
 // Render the airborne visitor above foliage, and the saucer above the beam.
 if(p.alienFade>.01&&p.alienZ>1.3)localMesh(g,screen,s,alienModel(age,p.lift,false),visitor.x,visitor.y,p.alienZ,-Math.PI/4,w,h,p.alienFade);
 drawShip(g,screen,s,p,age,w,h);
}
