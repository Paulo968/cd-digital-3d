import {recitalTiming,recitalPhase} from './recital-score.js';
import {paintRecitalMesh} from './recital-mesh.js';
import {recitalCamera,recitalViewport} from './recital-camera.js';
import {createRecitalMedia} from './recital-media.js';
const clamp=x=>Math.max(0,Math.min(1,x));
export function drawTheatreInterior(canvas,t=-1){
 const g=canvas.getContext('2d');g.setTransform(1,0,0,1,0,0);g.imageSmoothingEnabled=false;
 const phase=t<0?'waiting':recitalPhase(t),playing=phase==='playing',clapping=phase==='applause',closing=phase==='curtain'||phase==='done';
 const close=phase==='waiting'?1:phase==='intro'?1-clamp(t/recitalTiming.intro):closing?clamp((t-recitalTiming.applauseEnd)/2.2):0;
 const {zoom,x:cameraX,y:cameraY}=recitalCamera(t,canvas.width,canvas.height);
 g.fillStyle='#231b20';g.fillRect(0,0,canvas.width,canvas.height);g.save();g.translate(canvas.width/2,canvas.height/2);g.scale(zoom,zoom);g.translate(-cameraX,-cameraY);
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
 // Carved gilt frieze and rosettes along the proscenium.
 f(219,33,522,30,'#5d4033');f(222,39,516,22,'#bb905c');f(229,42,502,3,'#e4bb7d');f(230,57,500,3,'#765238');
 for(let x=243;x<725;x+=33){poly([[x,45],[x+7,49],[x,54],[x-7,49]],'#efd09a');f(x-2,47,4,4,'#8d5d3e')}
 f(228,62,504,335,'#191821');f(242,76,476,303,'#35262f');
 for(const x of [238,710]){f(x,68,14,290,'#98754d');f(x+3,76,3,274,'#d3ad71');f(x+10,76,2,274,'#654735');f(x-3,70,20,8,'#d2aa70');f(x-3,346,20,8,'#d2aa70')}
 for(let x=253;x<710;x+=30)f(x,77,3,286,'#473039');
 // Wooden stage and stepped apron.
 poly([[228,345],[732,345],[844,449],[116,449]],'#9b6540');
 for(let i=0;i<9;i++){const q=i/9,y=345+104*q*q;line([228-112*q,y],[732+112*q,y],i%2?'#b7804b':'#6a432f',2)}
 for(let x=245;x<732;x+=55)line([x,345],[480+(x-480)*1.5,449],'#6d4636',2);
 f(116,449,728,9,'#cb9d61');f(116,458,728,21,'#624034');f(0,480,960,120,'#30232a');
 const light=g.createRadialGradient(480,257,16,480,257,235);light.addColorStop(0,'#ffe2a55e');light.addColorStop(.57,'#eab77822');light.addColorStop(1,'#ffd28a00');g.fillStyle=light;g.fillRect(235,70,490,410);
 poly([[457,65],[503,65],[604,418],[356,418]],'#ffdc9a14');
 // Grounded shadow and a warm pool of stage light, then the depth-tested performer.
 g.fillStyle='#f7d18b2a';g.beginPath();g.ellipse(480,373,102,26,0,0,Math.PI*2);g.fill();
 g.fillStyle='#2d1f244a';g.beginPath();g.ellipse(492,374,48,12,-.09,0,Math.PI*2);g.fill();
 g.fillStyle='#1c1b234a';g.beginPath();g.ellipse(480,371,29,7,0,0,Math.PI*2);g.fill();
 paintRecitalMesh(g,480,370,123,t,phase);
 // Only the front rows are shown, as seen from a seat just behind them.
 const people=['#73505a','#345761','#70594a','#42505d','#6a3e50','#615744'];
 for(let row=0;row<2;row++)for(let i=0;i<9;i++){
  const x=65+i*104+(row?30:0),seat=490+row*72,k=row?1.2:1,skin=['#d7aa80','#9e6b53','#c08b67'][i%3],hair=['#30252b','#6b4936','#382c2b','#27262d'][i%4],coat=people[(i+row)%people.length];
  const standing=clapping&&((i+row)%4!==1)?clamp((t-recitalTiming.musicEnd-.35-i*.10)/.65):0,y=seat-28*standing*k;
  f(x-36*k,seat-2,72*k,44*k,'#552b39');f(x-33*k,seat+1,66*k,8*k,'#98535a');
  poly([[x-29*k,y+24],[x-24*k,y-13],[x-12*k,y-22],[x+11*k,y-22],[x+25*k,y-10],[x+29*k,y+24]],coat);
  poly([[x-24*k,y-11],[x-15*k,y-18],[x-13*k,y+18],[x-25*k,y+11]],'#ffffff12');
  f(x-7*k,y-23*k,14*k,9*k,skin);
  poly([[x-13*k,y-39*k],[x-8*k,y-45*k],[x+7*k,y-45*k],[x+13*k,y-38*k],[x+13*k,y-25*k],[x+7*k,y-20*k],[x-7*k,y-20*k],[x-13*k,y-26*k]],skin);
  poly([[x-15*k,y-38*k],[x-11*k,y-46*k],[x+8*k,y-47*k],[x+15*k,y-40*k],[x+14*k,y-29*k],[x+7*k,y-25*k],[x-8*k,y-24*k],[x-14*k,y-29*k]],hair);
  f(x-9*k,y-44*k,15*k,3*k,'#ffffff15');f(x-12*k,y-39*k,5*k,9*k,'#ffffff0c');
  if(i%3===0)poly([[x-13*k,y-32*k],[x+13*k,y-32*k],[x+14*k,y-17*k],[x+7*k,y-12*k],[x-9*k,y-16*k]],hair);
  if(clapping){const q=Math.abs(Math.sin(t*11+i*1.7)),gap=3+q*12;line([x-22*k,y-7],[x-gap,y-30*k],coat,10*k);line([x+22*k,y-7],[x+gap,y-30*k],coat,10*k);f(x-gap-4*k,y-32*k,8*k,10*k,skin);f(x+gap-4*k,y-32*k,8*k,10*k,skin);f(x-gap-3*k,y-32*k,5*k,2*k,'#f2c99a')}
  f(x-36*k,seat+17,72*k,7*k,'#b26665');
 }
 // Deep red velvet, pleats, a gold fringe and motorized closing.
 const curtain=(left,w)=>{const x=left?0:960-w;g.save();g.beginPath();g.rect(x,0,w,453);g.clip();f(x,0,w,451,'#6b1c2c');for(let i=0;i<w;i+=23){f(x+i,0,4,451,'#4b1324');f(x+i+4,0,5,451,'#862334');f(x+i+9,0,7,451,'#a43b45');f(x+i+16,0,4,451,'#732132');f(x+i+20,0,3,451,'#4e1324')}f(x,440,w,8,'#c18c52');for(let i=0;i<w;i+=9)f(x+i,448,5,5,'#a57543');g.restore()};
 const w=120+360*close;curtain(true,w);curtain(false,w);
 f(0,0,960,26,'#691b29');for(let i=0;i<960;i+=24)f(i,26,18,7,'#c08b52');
 g.restore();if(closing){f(0,0,canvas.width,canvas.height,'rgba(13,10,20,'+(close*.62)+')')}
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
  const size=recitalViewport(window.innerWidth,window.innerHeight);if(canvas.width!==size.width||canvas.height!==size.height){canvas.width=size.width;canvas.height=size.height}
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

