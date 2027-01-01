import {createHomeMusic,bowPhase} from './home-music.js';
// Original cutaway residence, rendered only while the home dialog is open.
export function drawPauloHome(canvas,lit=true,resident='saulo'){
 const g=canvas.getContext('2d');canvas.width=720;canvas.height=530;g.imageSmoothingEnabled=false;
 const p=(x,y,z=0)=>[Math.round(352+(x-y)*25),Math.round(110+(x+y)*13-z*29)];
 const poly=(v,c,stroke)=>{g.beginPath();v.forEach((a,i)=>{const q=p(...a);if(i)g.lineTo(...q);else g.moveTo(...q)});g.closePath();g.fillStyle=c;g.fill();if(stroke){g.strokeStyle=stroke;g.lineWidth=1;g.stroke()}};
 const line=(v,c,w=1)=>{g.beginPath();v.forEach((a,i)=>{const q=p(...a);if(i)g.lineTo(...q);else g.moveTo(...q)});g.strokeStyle=c;g.lineWidth=w;g.stroke()};
 const top=(x,y,w,d,z,c)=>poly([[x,y,z],[x+w,y,z],[x+w,y+d,z],[x,y+d,z]],c);
 const box=(x,y,w,d,z,h,c)=>{poly([[x,y+d,z],[x+w,y+d,z],[x+w,y+d,z+h],[x,y+d,z+h]],c[1],'#30292388');poly([[x+w,y,z],[x+w,y+d,z],[x+w,y+d,z+h],[x+w,y,z+h]],c[2],'#30292388');poly([[x,y,z+h],[x+w,y,z+h],[x+w,y+d,z+h],[x,y+d,z+h]],c[0],'#30292388')};
 const wood=resident==='camila'?['#a4a4a4','#6a7774','#4f5757']:['#bb8254','#8f5238','#68432f'],brown=resident==='camila'?['#749c9e','#4d777b','#34505a']:['#986042','#6b4033','#50362e'],cream=['#e4bd90','#b9885e','#a57854'],teal=['#538d81','#36655f','#294e49'],metal=['#c4c6c4','#8b9293','#60696e'],dark=['#444b4d','#252d33','#1b2428'];
 const plant=(x,y,z=0)=>{box(x,y,.42,.42,z,.3,['#bb7649','#965033','#673b2e']);for(const [dx,dy,h] of [[0,0,.65],[.23,.03,.45],[-.12,.19,.38],[.09,.25,.52]])box(x+dx,y+dy,.25,.25,z+.25,h,['#6b9a50','#39713f','#275438'])};
 const rug=(x,y,w,d,c)=>{top(x,y,w,d,.014,'#8f5138');top(x+.1,y+.1,w-.2,d-.2,.018,'#dbab71');top(x+.23,y+.23,w-.46,d-.46,.02,c);for(let xx=x+.45;xx<x+w-.36;xx+=.5)for(let yy=y+.45;yy<y+d-.36;yy+=.5){if((Math.round((xx+yy)*2)%2)===0)top(xx,yy,.18,.18,.026,'#c17e53')}};
 g.fillStyle='#20282d';g.fillRect(0,0,720,530);
 box(0,0,12,10,-.32,.32,wood);
 for(let y=0;y<10;y+=.38){top(0,y,12,.36,.003,Math.floor(y*7)%3===0?'#bd8a5b':Math.floor(y*7)%3===1?'#b17b4e':'#c79464');for(let x=(Math.floor(y*3)%2)*1.1;x<12;x+=2.2)line([[x,y,.008],[x,y+.36,.008]],'#80513477')}
 // Kitchen tiles.
 for(let x=6.5;x<12;x+=.5)for(let y=0;y<3.5;y+=.5)top(x,y,.48,.48,.014,(Math.round((x+y)*2)%2)?'#91a39c':'#d4c1a3');
 // Rear walls, cutaway front.
 poly([[0,0,0],[12,0,0],[12,0,3.3],[0,0,3.3]],'#e4c5a0','#7c5f48');
 poly([[0,0,0],[0,10,0],[0,10,3.3],[0,0,3.3]],'#cda784','#7c5f48');
 line([[0,10,3.3],[0,0,3.3],[12,0,3.3]],'#f6e0bc',7);
 line([[0,10,.14],[0,0,.14],[12,0,.14]],'#815237',5);
 const rearWindow=(x,w)=>{poly([[x,0,1],[x+w,0,1],[x+w,0,2.6],[x,0,2.6]],'#795e45');poly([[x+.12,.015,1.15],[x+w-.12,.015,1.15],[x+w-.12,.015,2.45],[x+.12,.015,2.45]],lit?'#83bbc5':'#334b70');line([[x+w/2,.02,1.15],[x+w/2,.02,2.45]],'#efd4aa',3);line([[x+.12,.02,1.8],[x+w-.12,.02,1.8]],'#efd4aa',3);
 for(const a of [x-.02,x+w-.34])poly([[a,.06,1],[a+.36,.06,1],[a+.36,.06,2.75],[a,.06,2.75]],'#356e6b');};
 rearWindow(1.2,2.4);rearWindow(7.5,2.6);
 // Wall pictures on the left.
 for(let y=2.2;y<7;y+=1.6){poly([[.015,y,1.8],[.015,y+.85,1.8],[.015,y+.85,2.65],[.015,y,2.65]],'#855a3d');poly([[.025,y+.1,1.92],[.025,y+.75,1.92],[.025,y+.75,2.53],[.025,y+.1,2.53]],'#e8cda0');line([[.03,y+.15,2],[.03,y+.4,2.4],[.03,y+.7,2.0]],'#608256',3)}
 // Kitchen cabinetry, fridge, range and sink.
 box(5.9,.18,1.05,1.05,0,2.38,metal);line([[5.9,1.24,1.46],[6.95,1.24,1.46]],'#4b555b',2);line([[6.73,1.25,1.58],[6.73,1.25,2.07]],'#e0e7e5',2);
 for(let x=7.1;x<11.5;x+=1.1){box(x,.16,1.04,.95,0,.94,wood);box(x-.025,.12,1.1,1.06,.94,.08,cream);line([[x+.12,1.12,.72],[x+.42,1.12,.72]],'#e6b87f',2)}
 box(8.2,.12,1.05,1.08,0,1.03,metal);top(8.28,.22,.84,.84,1.04,'#343739');for(const x of [8.35,8.77])for(const y of [.28,.71])top(x,y,.25,.25,1.05,'#777d7b');
 top(9.48,.29,.7,.58,1.025,'#5d777b');top(9.55,.36,.56,.43,1.03,'#a8c4bf');line([[9.8,.37,1.03],[9.8,.37,1.39],[9.8,.55,1.39]],'#94a29f',3);
 for(const x of [7.1,10.3]){box(x,.13,1.1,.57,1.85,.82,wood);line([[x+.55,.72,1.89],[x+.55,.72,2.62]],'#6c3f30',2)}
 plant(10.8,.48,1.02);
 // Bookshelf and TV console along far-left wall.
 box(.2,.65,1.05,2.15,0,2.4,wood);
 for(let z=.24;z<2.4;z+=.52){box(.23,.68,1,2.1,z,.065,wood);for(let y=.78;y<2.65;y+=.24)box(.89,y,.29,.18,z+.065,.29,['#8d9d72','#b78954','#5c8078'])}
 box(.2,3.0,1.03,3.25,0,.56,wood);
 box(.38,3.21,.2,2.76,.58,1.45,dark);
 poly([[.59,3.32,.69],[.59,5.86,.69],[.59,5.86,1.91],[.59,3.32,1.91]],lit?'#75aaca':'#385a81');
 poly([[.60,3.34,.71],[.60,4.4,1.35],[.60,4.8,1.12],[.60,5.84,1.60],[.60,5.84,.71]],'#3c856f');
 plant(.48,6.0,.58);
 // Staircase, separate from living area.
 for(let i=0;i<8;i++){box(10.65,2.6+i*.42,1.05,.42,0,2.48-i*.3,wood)}
 line([[11.76,2.62,3.1],[11.76,5.96,.85]],'#6f422f',4);
 for(let i=0;i<8;i++)line([[11.76,2.62+i*.42,2.48-i*.3],[11.76,2.62+i*.42,3.09-i*.32]],'#865b3b',2);
 rug(2.3,4.5,5.1,4.35,resident==='camila'?'#566b9a':'#416a60');
 rug(7.9,5.0,3.3,3.1,'#687b66');
 // Sofa, coffee table and dining seating.
 box(2.8,5.65,3.55,1.19,0,.48,brown);
 for(let x=3;x<6;x+=1.03)box(x,5.72,.96,.92,.48,.15,['#a87758','#81523c','#6e4735']);
 box(2.8,6.76,3.55,.3,.47,.72,brown);box(2.68,5.6,.34,1.42,.37,.48,brown);box(6.23,5.6,.34,1.42,.37,.48,brown);
 box(3.12,6.47,.55,.31,.64,.38,teal);box(5.61,6.47,.5,.31,.64,.38,['#dc8357','#b65b3b','#9e4730']);
 box(3.8,3.98,1.8,1.03,0,.39,wood);box(3.65,3.88,2.1,1.2,.39,.13,wood);
 top(4.1,4.1,.43,.33,.54,'#e8ce9c');top(4.85,4.45,.47,.21,.54,'#39474c');plant(5.16,4.08,.53);
 for(const [x,y] of [[8.35,4.54],[10.2,5.3],[8.35,7.85],[7.65,6.2]]){box(x,y,.68,.7,0,.52,teal);box(x,y+.52,.68,.13,.52,.68,wood)}
 box(8.55,5.55,1.85,1.65,0,.77,wood);box(8.38,5.36,2.18,2.04,.77,.14,wood);top(8.8,5.7,1.3,.78,.92,'#b95847');plant(9.4,6.03,.92);
 plant(.4,8.6);plant(11,7.8);plant(6.9,2.4);
 // Warm lamps, controlled independently of the city.
 const glow=(x,y,z)=>{const [sx,sy]=p(x,y,z);const grad=g.createRadialGradient(sx,sy,2,sx,sy,54);grad.addColorStop(0,'#ffcf7270');grad.addColorStop(1,'#ffcf7200');g.fillStyle=grad;g.fillRect(sx-55,sy-55,110,110)};
 box(2.02,7.25,.42,.42,0,.12,wood);box(2.18,7.41,.08,.08,.12,1.64,wood);box(1.95,7.18,.54,.54,1.68,.43,['#edce8b','#d3a45e','#bb8450']);
 if(resident==='saulo'){
 // Brick fireplace set against the open left wall, with hearth and log bed.
 box(.17,6.8,.8,1.5,0,2.12,['#b87e59','#9d644d','#794d41']);box(.06,6.65,.99,1.8,2.04,.17,wood);
 poly([[.98,7.05,.15],[.98,8.04,.15],[.98,8.04,1.35],[.98,7.05,1.35]],'#332722');
 for(let z=.2;z<2;z+=.28)line([[.99,6.8,z],[.99,8.3,z]],'#684b3d',1);
 top(.3,6.65,1.3,1.8,.025,'#9b8d7a');
 }else{box(5.0,4.02,.52,.36,.52,.36,['#ab9e80','#5b5a47','#353c3e']);top(5.02,4.04,.48,.3,.89,'#85795d');}
 if(!lit){g.fillStyle='#13273f65';g.fillRect(0,0,720,530);glow(2.2,7.4,1.9);glow(9.5,6.4,2.4);glow(8.7,.75,1.5)}
}
// Screen-space pixel clusters anchored to the cutaway's metric projection.
function drawEvening(canvas,resident,t,playing,atHome,night){
 const g=canvas.getContext('2d'),p=(x,y,z=0)=>[Math.round(352+(x-y)*25),Math.round(110+(x+y)*13-z*29)];
 const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h)};
 const line=(a,b,c,w=2)=>{g.beginPath();g.moveTo(...a);g.lineTo(...b);g.strokeStyle=c;g.lineWidth=w;g.stroke()};
 function person(x,y,shirt,skin,hair,{seated=false,scale=1,violin=false,reach=false}={}){
  const [sx,sy]=p(x,y,seated?.62:0),u=scale,b=seated?2:0,head=sy-39*u+b;
  const r=(dx,dy,w,h,c)=>rect(sx+dx*u,head+dy*u,Math.max(1,Math.round(w*u)),Math.max(1,Math.round(h*u)),c);
  r(-6,0,12,11,skin);r(-7,-3,13,5,hair);r(-7,0,3,7,hair);r(-6,4,2,2,'#503a35');r(2,5,2,2,'#503a35');r(-7,11,14,15,shirt);r(-6,26,5,11,'#333f48');r(1,26,5,11,'#33404a');r(-7,35,6,4,'#2e2927');r(1,35,7,4,'#2e2927');
  if(seated){r(-6,26,16,5,'#333f48');r(7,28,5,12,'#333f48')}
  if(violin){const phase=bowPhase(t),bow=(phase.progress-.5)*16*phase.direction;
   line([sx-6*u,head+14*u],[sx-15*u,head+9*u],skin,4*u);line([sx+6*u,head+14*u],[sx+11*u,head+10*u],skin,4*u);
   r(-12,9,13,7,'#a65a2c');r(-9,7,8,11,'#cd8440');r(-7,9,4,7,'#8d4926');line([sx-3*u,head+11*u],[sx-20*u,head+5*u],'#77482d',3*u);line([sx-19*u,head+4*u],[sx-3*u,head+10*u],'#e8d1a5',1);
   line([sx+bow*u-11*u,head+17*u],[sx+bow*u+11*u,head-3*u],'#674a38',2);line([sx+bow*u-10*u,head+18*u],[sx+bow*u+12*u,head-2*u],'#f1ddab',1);
  }else{r(-11,13,4,12,shirt);r(7,13,4,reach?5:12,shirt);r(-11,24,4,5,skin);r(7,reach?15:24,4,5,skin)}
 }
 if(!night||!atHome)return;
 if(resident==='saulo'){
  const [fx,fy]=p(1.0,7.5,.28),q=Math.sin(t*8);const glow=g.createRadialGradient(fx,fy-8,1,fx,fy-8,62);glow.addColorStop(0,'#f6ad5570');glow.addColorStop(1,'#f6ad5500');g.fillStyle=glow;g.fillRect(fx-62,fy-70,124,124);
  for(let j=0;j<7;j++){const dx=j*3-9,hh=6+Math.round(5+5*Math.sin(t*11+j*2));rect(fx+dx,fy-hh,4,hh,'#e7682b');rect(fx+dx+1,fy-hh*.6,2,Math.round(hh*.6),'#ffcd5e')}
  person(3.4,6.02,'#b15563','#e4ad79','#704131',{seated:true});person(4.55,6.03,'#d3a443','#c18c61','#4f392e',{seated:true,scale:.77});person(5.6,6.03,'#8175b1','#e3b084','#795436',{seated:true,scale:.64});
  person(2.45,4.9,'#457f84','#b97c52','#47352d',{violin:true}); 
 }else{
  // Arrive at radio, reach knob, then settle on sofa.
  const phase=Math.min(1,t/3.4),settled=t>5.0;
  if(settled)person(4.15,6.02,'#2c7690','#d6a57d','#50352d',{seated:true});
  else person(4.15+(5.25-4.15)*phase,5.45-(5.45-4.63)*phase,'#2c7690','#d6a57d','#50352d',{reach:t>2.7});
  const [rx,ry]=p(5.27,4.18,.89);rect(rx+3,ry+3,3,3,playing?'#86e4a4':'#e2aa61');
  if(playing)for(let i=0;i<3;i++)rect(rx+9+i*3,ry-4+Math.round(Math.sin(t*4+i)*3),2,2,'#d9b679');
 }
}
export function mountPauloHome({getState=()=>({night:false,sauloHome:true,camilaHome:true}),resident=()=> 'saulo'}={}){
 const dialog=document.querySelector('#paulo-home'),canvas=document.querySelector('#home-canvas'),toggle=document.querySelector('#home-light'),audioButton=document.querySelector('#home-audio'),file=document.querySelector('#home-radio-file'),status=document.querySelector('#home-status'),music=createHomeMusic(),radio=new Audio();
 let kind='saulo',override=null,base=null,key='',raf=0,last=0,start=0,nightWas=false,lastHome=false,radioTriggered=false,radioURL=null,userMuted=false,radioToken=0;
 radio.loop=true;radio.volume=.34;
 function state(){const s=getState();return {night:override??s.night,atHome:override===true||(kind==='saulo'?s.sauloHome:s.camilaHome)}}
 function stop(){radioToken++;music.stop();radio.pause();if(radioURL)radio.currentTime=0}
 async function audioSync(force=false){const s=state(),enabled=dialog.open&&s.night&&s.atHome&&!userMuted;if(!enabled){stop();return}
  if(kind==='saulo'){radio.pause();await music.start()}else{music.stop();if(radioURL&&(force||performance.now()-start>=3300)){const token=++radioToken;try{await radio.play();if(token!==radioToken)radio.pause()}catch{}}}}
 function redraw(now){if(!dialog.open)return;raf=requestAnimationFrame(redraw);if(now-last<80)return;last=now;
  const s=state();if(s.night!==nightWas||s.atHome!==lastHome){nightWas=s.night;lastHome=s.atHome;start=now;radioTriggered=false;audioSync()}if(kind==='camila'&&s.night&&s.atHome&&!radioTriggered&&now-start>=3300){radioTriggered=true;audioSync()}const k=kind+':'+s.night;
  if(k!==key){key=k;base=document.createElement('canvas');drawPauloHome(base,!s.night,kind);canvas.width=base.width;canvas.height=base.height}
  const g=canvas.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(base,0,0);
  const elapsed=(now-start)/1000;drawEvening(canvas,kind,kind==='saulo'&&music.playing?music.elapsed:elapsed,kind==='saulo'?music.playing:!radio.paused,s.atHome,s.night);
  toggle.textContent=s.night?'Ver de dia':'Ver à noite';toggle.setAttribute('aria-pressed',String(s.night));
  audioButton.textContent=userMuted?'Ativar som':kind==='saulo'?(music.playing?'Silenciar violino':'Ouvir violino'):(!radio.paused?'Silenciar rádio':'Ouvir rádio');
  status.textContent=!s.night?'Rotina diurna · a música começa ao anoitecer.':!s.atHome?'Aguardando retorno do trabalho.':kind==='saulo'?'Saulo · Mais Perto de Ti (Bethany, 1856) · '+(music.playing?'tocando':'toque em Ouvir violino para liberar áudio'):elapsed<5?'Camila ligando o rádio…':radioURL?(!radio.paused?'Camila ouvindo sua faixa local':'Toque em Ouvir rádio'):'Rádio ligado · selecione uma faixa autorizada no aparelho.';
 }
 function open(which=resident(),preview=false){kind=which;override=preview?true:null;userMuted=false;key='';start=performance.now();nightWas=state().night;lastHome=state().atHome;radioTriggered=false;document.querySelector('#home-title').textContent=kind==='camila'?'Casa da Camila':'Casa do Saulo';document.querySelector('#home-subtitle').textContent=kind==='camila'?'Rialma · sala de descanso':'Sala, cozinha e jantar · térreo';document.querySelector('#home-radio-tools').hidden=kind!=='camila';dialog.showModal();cancelAnimationFrame(raf);raf=requestAnimationFrame(redraw);audioSync()}
 document.querySelector('#enter-home').onclick=()=>open();
 document.querySelector('#leave-home').onclick=()=>dialog.close();
 toggle.onclick=()=>{override=!state().night;start=performance.now();nightWas=state().night;radioTriggered=false;audioSync()};
 audioButton.onclick=()=>{const playing=kind==='saulo'?music.playing:!radio.paused;userMuted=playing&&!userMuted;if(!playing)userMuted=false;audioSync(true)};
 file.onchange=()=>{const f=file.files?.[0];if(!f)return;radio.pause();if(radioURL)URL.revokeObjectURL(radioURL);radioURL=URL.createObjectURL(f);radio.src=radioURL;userMuted=false;audioSync(true)};
 dialog.addEventListener('close',()=>{cancelAnimationFrame(raf);stop();key=''});
 return {open};
}
