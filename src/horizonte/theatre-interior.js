import {recitalTiming,recitalPhase} from './recital-score.js';
import {createRecitalMedia} from './recital-media.js';
const clamp=x=>Math.max(0,Math.min(1,x));
export function drawTheatreInterior(canvas,t=-1){
 const g=canvas.getContext('2d');g.setTransform(1,0,0,1,0,0);g.imageSmoothingEnabled=false;
 const phase=t<0?'waiting':recitalPhase(t),playing=phase==='playing',clapping=phase==='applause',closing=phase==='curtain'||phase==='done';
 const close=phase==='waiting'?1:closing?clamp((t-recitalTiming.applauseEnd)/2.2):0;
 const f=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))};
 const poly=(pts,c)=>{g.fillStyle=c;g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(Math.round(x),Math.round(y)):g.moveTo(Math.round(x),Math.round(y)));g.closePath();g.fill()};
 const line=(a,b,c,w=2)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(...a);g.lineTo(...b);g.stroke()};
 f(0,0,960,600,'#231b20');f(0,25,960,375,'#59443c');
 // Two stone arcades frame a tall, recessed proscenium.
 for(const x of [0,114,738,852]){
  f(x+6,42,102,313,'#887260');f(x+15,56,84,295,'#34272d');g.fillStyle='#29212a';g.beginPath();g.arc(x+57,118,42,Math.PI,0);g.fill();
  for(let i=0;i<9;i++){const a=Math.PI+i*Math.PI/8;const px=x+57+Math.cos(a)*49,py=118+Math.sin(a)*49;f(px-7,py-7,14,14,i%2?'#b6a086':'#9e8770')}
  f(x+4,121,13,237,'#a58b72');f(x+97,121,13,237,'#6f594f');f(x,347,114,13,'#b09572');
  for(let y=148;y<346;y+=26){f(x+6,y,12,2,'#6f574b');f(x+97,y,12,2,'#483c39')}
  f(x+49,168,16,30,'#c19353');f(x+52,164,10,12,'#ffd28b');f(x+47,200,20,4,'#d4a465');
 }
 f(222,39,516,22,'#bb905c');f(228,62,504,335,'#191821');f(242,76,476,303,'#35262f');
 for(let x=253;x<710;x+=30)f(x,77,3,286,'#473039');
 // Wooden stage and stepped apron.
 poly([[228,345],[732,345],[844,449],[116,449]],'#9b6540');
 for(let i=0;i<9;i++){const q=i/9,y=345+104*q*q;line([228-112*q,y],[732+112*q,y],i%2?'#b7804b':'#6a432f',2)}
 for(let x=245;x<732;x+=55)line([x,345],[480+(x-480)*1.5,449],'#6d4636',2);
 f(116,449,728,9,'#cb9d61');f(116,458,728,21,'#624034');f(0,480,960,120,'#30232a');
 const light=g.createRadialGradient(480,248,16,480,248,238);light.addColorStop(0,'#ffe2a53d');light.addColorStop(1,'#ffd28a00');g.fillStyle=light;g.fillRect(235,70,490,410);
 poly([[430,64],[530,64],[625,421],[335,421]],'#ffdc9a13');
 // Performer: tall silhouette, detailed face, moving arms and violin.
 const bow=playing?Math.sin(t*20)*22:0,lean=clapping?Math.sin(Math.min(1,(t-recitalTiming.musicEnd)/1.6)*Math.PI)*23:0;
 g.save();g.translate(480,365);g.rotate(lean*Math.PI/180);
 f(-32,0,67,7,'#573627');f(-20,-35,13,38,'#171b25');f(9,-35,13,38,'#20232d');f(-24,1,21,7,'#10151c');f(6,1,23,7,'#10151c');
 poly([[-28,-111],[24,-111],[31,-37],[15,-29],[0,-53],[-14,-29],[-31,-37]],'#131923');
 poly([[-19,-111],[0,-86],[20,-111],[13,-65],[-13,-65]],'#ded4c1');
 poly([[-14,-105],[-3,-99],[-13,-94]],'#a88c6d');poly([[14,-105],[3,-99],[13,-94]],'#a88c6d');
 f(-4,-88,8,5,'#19212b');f(-3,-77,6,6,'#b2966e');
 // Face, expressive eyebrows and dark curls.
 f(-17,-144,36,33,'#c28c65');f(-13,-141,27,30,'#e0ac81');f(5,-120,12,5,'#b77959');f(-9,-130,6,3,'#45322b');f(7,-130,6,3,'#45322b');f(-10,-135,9,3,'#573b32');f(6,-135,9,3,'#573b32');f(-2,-126,5,8,'#b77a5d');f(-5,-116,13,2,'#834f40');
 for(const [x,y,w,h] of [[-23,-151,14,24],[-17,-158,18,14],[-3,-159,18,13],[12,-151,12,32],[-24,-137,9,20],[17,-126,9,20]])f(x,y,w,h,'#2e2529');
 f(-17,-153,11,4,'#5c453a');f(3,-153,9,4,'#554038');
 // Violin under the chin, neck pointing left. Arms and bow cross naturally.
 line([-22,-105],[-55,-86],'#252936',15);line([-55,-86],[-74,-112],'#d9aa81',8);
 line([25,-104],[43,-80+bow*.25],'#313444',15);line([43,-80+bow*.25],[9,-93+bow*.3],'#dca680',8);
 g.save();g.translate(-19,-110);g.rotate(-.20);
 poly([[-17,-13],[-5,-17],[4,-12],[9,-7],[17,-9],[24,-4],[24,6],[17,12],[8,10],[4,15],[-7,17],[-18,11],[-23,4],[-22,-5]],'#703d29');
 poly([[-17,-10],[-5,-14],[3,-9],[7,-4],[17,-6],[21,-2],[21,5],[14,9],[6,6],[2,12],[-7,14],[-17,8],[-19,1]],'#b66c38');
 f(-14,-7,10,4,'#e8ae62');f(3,-5,3,14,'#462b27');f(-19,-3,7,6,'#402830');f(-59,-4,42,6,'#66412e');f(-65,-6,8,10,'#854e32');f(-64,5,4,4,'#352b2b');f(-62,-3,71,1,'#f1d0a1');f(-62,0,71,1,'#bc9c73');f(-62,2,71,1,'#e8bc8c');
 g.restore();if(!closing&&phase!=='waiting'){line([7+bow*.6,-146],[18+bow*.6,-58],'#a36b48',4);line([10+bow*.6,-146],[21+bow*.6,-58],'#ecd3a6',2)}
 g.restore();
 // Only the front rows are shown, as seen from a seat just behind them.
 const people=['#73505a','#345761','#70594a','#42505d','#6a3e50','#615744'];
 for(let row=0;row<2;row++)for(let i=0;i<9;i++){
  const x=65+i*104+(row?30:0),y=490+row*72,k=row?1.2:1,skin=['#d7aa80','#9e6b53','#c08b67'][i%3],hair=['#30252b','#6b4936','#382c2b','#27262d'][i%4];
  f(x-36*k,y-2,72*k,44*k,'#552b39');f(x-33*k,y+1,66*k,8*k,'#98535a');
  poly([[x-26*k,y+16],[x-23*k,y-12],[x-11*k,y-21],[x+11*k,y-21],[x+25*k,y-10],[x+28*k,y+16]],people[(i+row)%people.length]);f(x-12*k,y-39*k,24*k,26*k,skin);f(x-14*k,y-42*k,28*k,21*k,hair);f(x-13*k,y-30*k,6*k,15*k,hair);f(x+8*k,y-30*k,6*k,13*k,hair);
  if(clapping){const q=Math.abs(Math.sin(t*11+i*1.7)),gap=4+q*13;line([x-22*k,y-7],[x-gap,y-27*k],people[i%6],8);line([x+22*k,y-7],[x+gap,y-27*k],people[i%6],8);f(x-gap-4,y-29*k,8,10,skin);f(x+gap-4,y-29*k,8,10,skin)}
  f(x-36*k,y+17,72*k,7*k,'#b26665');
 }
 // Deep red velvet, pleats, a gold fringe and motorized closing.
 const curtain=(left,w)=>{const x=left?0:960-w;f(x,0,w,451,'#6b1c2c');for(let i=0;i<w;i+=17){f(x+i,0,7,451,'#a5333d');f(x+i+7,0,6,451,'#4e1324')}f(x,440,w,8,'#c18c52');for(let i=0;i<w;i+=9)f(x+i,448,5,5,'#a57543')};
 const w=120+360*close;curtain(true,w);curtain(false,w);
 f(0,0,960,26,'#691b29');for(let i=0;i<960;i+=24)f(i,26,18,7,'#c08b52');
 if(closing){f(0,0,960,600,'rgba(13,10,20,'+(close*.62)+')')}
}
export function mountTheatre({getNight,onExit}){
 const dialog=document.querySelector('#theatre-interior'),canvas=document.querySelector('#theatre-canvas'),status=document.querySelector('#theatre-status'),play=document.querySelector('#theatre-play');
 const media=createRecitalMedia();dialog.append(media.audio);
 let frame=0,attempt=0,state='waiting';
 // Prepare only once, before the first interaction (or synchronously on click).
 const prepare=()=>{try{media.prepare()}catch{}};
 if(typeof requestIdleCallback==='function')requestIdleCallback(prepare,{timeout:1500});else setTimeout(prepare,300);
 const paint=()=>{
  if(!dialog.open)return;
  const t=state==='playing'?media.audio.currentTime:state==='done'?recitalTiming.curtainEnd:-1,p=t<0?'waiting':recitalPhase(t);
  drawTheatreInterior(canvas,t);
  const labels={waiting:'Sessão noturna · palco fechado',intro:'O recital vai começar…',playing:'Capricho nº 24 · passagem final',applause:'Aplausos!',curtain:'Encerramento',done:'Fim do recital'};
  const label=state==='loading'?'Ativando o áudio…':state==='blocked'?'Som não iniciado. Toque em Ouvir recital.':labels[p];
  if(status.textContent!==label)status.textContent=label;
  play.textContent=state==='blocked'?'Ouvir recital':state==='loading'?'Iniciando…':state==='waiting'?'Assistir sessão noturna':'Repetir recital';
  play.disabled=state==='loading';
  if(state==='playing'){if(p==='done'){state='done';media.audio.pause()}else frame=setTimeout(paint,33)}
 };
 const cancel=()=>{attempt++;clearTimeout(frame);media.stop()};
 const begin=()=>{
  cancel();const token=attempt;state='loading';paint();
  // Call play directly from the actual click, before any await, for iOS/Android.
  let result;try{result=media.play()}catch{state='blocked';paint();return}
  Promise.resolve(result).then(()=>{if(token!==attempt||!dialog.open)return;state='playing';paint()}).catch(()=>{if(token!==attempt||!dialog.open)return;state='blocked';paint()})
 };
 media.audio.addEventListener('ended',()=>{if(state==='playing'){state='done';clearTimeout(frame);paint()}});
 media.audio.addEventListener('error',()=>{if(dialog.open&&state!=='waiting'){state='blocked';clearTimeout(frame);paint()}});
 document.querySelector('#enter-theatre').onclick=()=>{if(dialog.open)return;state='waiting';dialog.showModal();if(getNight())begin();else paint()};
 document.querySelector('#leave-theatre').onclick=()=>dialog.close();play.onclick=begin;
 dialog.addEventListener('keydown',e=>{if(e.key==='Escape')e.stopPropagation()});
 dialog.addEventListener('close',()=>{cancel();state='waiting';onExit()});
}
