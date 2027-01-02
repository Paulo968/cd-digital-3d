import {createBridgePainter} from './bridge-art.js';
import {bridgeAt} from './bridge-model.js';

export const duration=30;
export const story=[
 [0,'À meia-noite, o Rio das Almas guarda uma memória.'],
 [4,'Nos anos quarenta, a travessia era feita sobre tábuas de madeira.'],
 [10,'Debaixo delas, tambores flutuavam e acompanhavam o nível do rio.'],
 [16,'De uma margem à outra, passavam trabalhadores, ferramentas e mantimentos.'],
 [22,'Na outra margem da colônia, crescia o povoado que se tornaria Rialma.'],
 [27,'O rio continua aqui.']
];
// Use elapsed foreground time even when the device skips a frame.
// On pause, hide or return from another tab, the starting timestamp resets.
export function advanceVisit(age,last,now,paused){
 return paused||!last?age:age+Math.max(0,now-last)/1000;
}
export function moment(t){
 const past=t>=3.5&&t<26.5;
 return {past,night:t<3.5,line:story.filter(([s])=>s<=t).length-1,
  fade:Math.max(0,1-Math.min(Math.abs(t-3.5),Math.abs(t-26.5))/.8)};
}
// A traveller who lingers on either crossing near midnight sees the
// memory once per visit. The menu bypasses the clock and distance gates.
export function linger(state,dt,hour,x,y,zoom){
 const inside=zoom>=.65&&bridgeAt(x,y,8);
 if(!inside||hour<23.99&&hour>.05){state.seconds=0;state.shown=false;return false}
 state.seconds+=dt;
 if(state.shown||state.seconds<2.5)return false;
 state.shown=true;return true;
}
export function mountBridgeVisit({discover,onReturn,showMap}){
 const $=id=>document.getElementById(id);
 const dialog=$('bridge-visit'),canvas=$('bridge-canvas'),g=canvas.getContext('2d',{alpha:false});
 const buttons=[...dialog.querySelectorAll('[data-crossing]')];
 const voice=$('bridge-voice'),nightButton=$('bridge-light'),caption=$('bridge-words');
 const synth=window.speechSynthesis;
 let draw,view='old',night=false,playing=false,age=0,last=0,frame=0,spoken=-1,speech,canSpeak=!!(synth&&window.SpeechSynthesisUtterance);
 let voiceOn=canSpeak,completed=false,paused=false;
 function silence(){if(speech){speech=null;synth.cancel()}}
 function narrate(i){
  if(spoken===i)return;
  spoken=i;caption.textContent=story[i][1];silence();
  if(!voiceOn||!canSpeak)return;
  try{
   const u=new SpeechSynthesisUtterance(story[i][1]);
   u.lang='pt-BR';u.rate=1.04;u.volume=.86;
   const local=synth.getVoices().find(v=>v.lang.replace('_','-').toLowerCase()==='pt-br'&&v.localService);
   if(local)u.voice=local;
   speech=u;
   u.onerror=e=>{
    if(speech!==u)return;
    speech=null;voiceOn=false;
    if(['language-unavailable','voice-unavailable','synthesis-unavailable'].includes(e.error)){
     canSpeak=false;voice.hidden=true;
    }else{voice.textContent='Ativar voz';voice.setAttribute('aria-pressed','false')}
   };
   u.onend=()=>{if(speech===u)speech=null};synth.speak(u);
  }catch{voiceOn=false;voice.hidden=true}
 }
 function sync(){
  for(const b of buttons){
   b.setAttribute('aria-pressed',String(b.dataset.crossing===(playing?'past':view)));
   b.hidden=playing;
  }
  $('bridge-story').textContent=completed?'Rever passado':'Ponte do passado';
  $('bridge-map').hidden=playing;
  nightButton.hidden=playing;
  nightButton.textContent=night?'☀ Dia':'☾ Noite';
  voice.hidden=!playing||!canSpeak;
  voice.textContent=voiceOn?'Voz ligada':'Ativar voz';
  voice.setAttribute('aria-pressed',String(voiceOn));
  $('bridge-pause').hidden=$('bridge-skip').hidden=$('bridge-meter').hidden=caption.hidden=!playing;
  $('bridge-pause').textContent=paused?'Continuar':'Pausar';
  $('bridge-title').textContent=playing?'A ponte do passado':view==='old'?'Ponte Velha':'Ponte Nova';
 }
 function select(id){
  silence();playing=id==='past';paused=false;age=0;spoken=-1;
  if(!playing)view=id;
  if(playing)night=false;
  last=0;sync();
 }
 function tick(now){
  if(!dialog.open)return;
  frame=requestAnimationFrame(tick);
  if(document.hidden){last=0;return}
  if(last&&now-last<48)return;
  if(paused&&last&&canvas.width>1){last=now;return}
  age=advanceVisit(age,last,now,paused);
  last=now;
  if(playing&&age>=duration){completed=true;select('old')}
  const {past,line,fade,night:midnight}=moment(age);
  const label=playing?(past?'DÉCADA DE 1940':midnight?'00:00 · RIO DAS ALMAS':'HOJE · RIO DAS ALMAS'):'CERES  ↔  RIALMA';
  if($('bridge-era').textContent!==label)$('bridge-era').textContent=label;
  if(playing){
   if(!paused)narrate(line);
   if(past)discover('bridge-past');
   $('bridge-meter').value=age;
  }
  const scale=Math.min(1.6,window.devicePixelRatio||1,1400/dialog.clientWidth,1120/dialog.clientHeight);
  const w=Math.round(dialog.clientWidth*scale),h=Math.round(dialog.clientHeight*scale);
  if(!w||!h)return;
  if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
  draw(g,w,h,playing?(past?'past':'old'):view,age,playing?midnight:night);
  if(playing&&fade){g.fillStyle='rgba(255,238,194,'+fade+')';g.fillRect(0,0,w,h)}
 }
 function open(past=false,dark=false,initialView='old'){
  if(dialog.open)return;
  draw=createBridgePainter(()=>document.createElement('canvas'));
  night=dark;completed=false;
  dialog.showModal();select(past?'past':initialView);tick(performance.now());
 }
 for(const b of buttons)b.onclick=()=>select(b.dataset.crossing);
 nightButton.onclick=()=>{night=!night;sync()};
 voice.onclick=()=>{
  voiceOn=!voiceOn;silence();spoken=-1;sync();
  // Start in the trusted tap so a browser that blocked autoplay can retry.
  if(voiceOn&&!paused)narrate(moment(age).line);
 };
 $('bridge-pause').onclick=()=>{paused=!paused;last=0;silence();spoken=-1;sync()};
 $('bridge-skip').onclick=()=>select('old');
 $('bridge-close').onclick=()=>dialog.close();
 $('bridge-map').onclick=()=>dialog.close('map');
 dialog.addEventListener('close',()=>{
  const map=dialog.returnValue==='map';dialog.returnValue='';
  cancelAnimationFrame(frame);silence();draw=null;
  canvas.width=canvas.height=1;
  if(map)showMap(view);
  onReturn();
 });
 window.addEventListener('resize',()=>{last=0});
 document.addEventListener('visibilitychange',()=>{if(dialog.open){last=0;silence();spoken=-1}});
 return {open};
}
