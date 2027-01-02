// A repeatable, real-time little story. Every visual and sound uses this timeline.
export const fishingDuration=30;
export const fishingJokeAt=24, fishingJokeEnd=26.95, fishingJoke='Rapaz... hoje quem foi pescado fui eu!';
export function fishingDialogue(t){return t>=fishingJokeAt&&t<fishingJokeEnd?{speaker:'Pescador',text:fishingJoke}:null}
const clamp=t=>Math.max(0,Math.min(1,t)),ease=t=>{t=clamp(t);return t*t*(3-2*t)},mix=(a,b,t)=>a+(b-a)*t;
export const fishingCues=Object.freeze([[4.6,'cast'],[7.5,'bite'],[8.8,'reel'],[11.1,'fish'],[12.4,'bark'],[14.7,'bark'],[16.05,'hat'],[16.15,'splash'],[16.35,'bark'],[17.0,'bark'],[18.4,'swim'],[19.4,'swim'],[20.4,'swim'],[22.4,'climb'],[23.35,'shake'],[fishingJokeAt,'joke'],[27.05,'hat-return'],[28.6,'bark']]);
export function fishingEvents(previous,next){const out=[];for(let cycle=Math.floor(previous/fishingDuration);cycle<=Math.floor(next/fishingDuration);cycle++)for(const [offset,id] of fishingCues){const at=cycle*fishingDuration+offset;if(at>previous&&at<=next)out.push({at,id})}return out}
export function fishingPose(time){
 const t=((time%fishingDuration)+fishingDuration)%fishingDuration;
 let phase='Remando devagar',x=-1.65,y=0,hip=.55,lean=0,arm=.15,head=0,rod=0,angle=0,dogX=1.25,dogY=0,dogHop=0,fish=null,swim=0,roll=.035*Math.sin(t*2.6);
 if(t<4.6){rod=-.8*Math.sin(t*1.2);arm=.2*Math.sin(t*1.8)}
 else if(t<7.5){phase='Esperando a fisgada';rod=.12*Math.sin(t*2.4);arm=.04*Math.sin(t*2.5)}
 else if(t<8.8){phase='O peixe mordeu!';rod=-.35*Math.sin((t-7.5)*10);arm=.35;lean=-.12}
 else if(t<11.1){phase='Puxando a linha';let q=ease((t-8.8)/2.3);rod=mix(0,1.15,q);arm=mix(.25,.55,q);hip=mix(.55,.85,q);lean=.18;roll+=.055*Math.sin(t*9);if(t>9.8){const j=ease((t-9.8)/1.3);fish={x:mix(.0,-.35,j),y:mix(-2.7,-.9,j),z:mix(.02,1.03,j)+.25*Math.sin(j*Math.PI),a:t*5}}}
 else if(t<14.7){phase='Pegou um peixe!';hip=.94;arm=.65;rod=1.15;lean=.10*Math.sin(t*6);fish={x:-.35,y:-.9,z:1.03+.3*Math.abs(Math.sin((t-11.1)*5)),a:t*5};dogX=mix(1.25,.65,ease((t-11.1)/1.1));dogHop=.10*Math.abs(Math.sin(t*11))}
 else if(t<16.15){phase='Perdeu o equilíbrio!';let q=ease((t-14.7)/1.45);y=mix(0,-1.93,q);hip=mix(.94,.10,q)+.28*Math.sin(q*Math.PI);lean=mix(0,-1.15,q);arm=mix(.65,.9,q);rod=mix(1.15,-1.1,q);angle=-q*.75;fish={x:mix(-.35,.4,q),y:mix(-.9,-2.7,q),z:mix(1.2,.02,q)+.65*Math.sin(q*Math.PI),a:t*7};dogX=.65;dogY=-.15*q;roll+=.15*Math.sin(q*Math.PI)}
 else if(t<20.9){phase='Caiu! Voltando a nado';let q=ease((t-16.15)/4.75);y=mix(-1.93,-1.03,q);x=mix(-1.65,-1.15,q);hip=-.11;lean=-.05;swim=1;arm=.25+.6*Math.sin(t*7);dogX=.65;dogY=-.15-.07*ease((t-16.15)/.32);dogHop=.05*Math.abs(Math.sin(t*10));roll+=.065*Math.exp(-(t-16.15)*.55)*Math.sin(t*9)}
 else if(t<23.2){phase='Subindo de volta no barco';let q=ease((t-20.9)/2.3);x=mix(-1.15,-1.65,q);y=mix(-1.03,0,q);hip=mix(-.11,.55,q);lean=.3*Math.sin(q*Math.PI);arm=.65*Math.sin(q*Math.PI);dogX=.65;dogY=-.22*(1-q);roll+=.05*Math.sin(q*Math.PI)}
 else {const q=ease((t-26.8)/2.7);phase=t<24?'De volta ao barco…':t<fishingJokeEnd?'O novo capitão está de chapéu!':t<28.35?'Chapéu recuperado!':'Tudo certo! Recomeçando';dogX=mix(.65,1.25,q);const reaction=ease((t-23.2)/.65)*(1-ease((t-26.5)/.55));arm=.16*Math.sin(t*5)*(1-q)+.2*reaction;lean=.035*Math.sin(t*8)*reaction;rod=-.2*Math.sin(t*3)*(1-q)}
 const bark=fishingCues.some(([at,id])=>id==='bark'&&t>=at&&t<at+.38);
 const captain=ease((t-16.15)/.55)*(1-ease((t-26.9)/.65)),dogSit=captain*.14;const dogProud=captain*(.025+.035*Math.sin(t*5));dogHop+=dogProud;
 const dogDz=dogHop+(bark?.055*Math.sin(t*30):0),dogHat={x:dogX-.235,y:dogY-.087,z:1.558+dogDz-dogSit*.25};
 const fisherHat={x:x+.1,y:y+lean*.32,z:hip+.982};let hat={...fisherHat,owner:'fisher'};
 // The man's hat takes a little arc to the dog, then is tossed back on board.
 if(t>=14.7&&t<16.15){const q=ease((t-14.7)/1.45);hat={x:mix(fisherHat.x,dogHat.x,q),y:mix(fisherHat.y,dogHat.y,q),z:mix(fisherHat.z,dogHat.z,q)+.9*Math.sin(Math.PI*q),owner:'air'};}
 else if(t>=16.15&&t<26.95)hat={...dogHat,owner:'dog'};
 else if(t>=26.95&&t<28.15){const q=ease((t-26.95)/1.2);hat={x:mix(dogHat.x,fisherHat.x,q),y:mix(dogHat.y,fisherHat.y,q),z:mix(dogHat.z,fisherHat.z,q)+.70*Math.sin(Math.PI*q),owner:'air'};}
 return {t,phase,x,y,hip,lean,arm,head,rod,angle,dogX,dogY,dogHop,bark,fish,swim,roll,hat,dogSit,captain,dialogue:fishingDialogue(t),wet:t>=16.15&&t<25.5?(1-ease((t-22.5)/3)):0,splash:t>=16.15&&t<17.25?(t-16.15)/1.1:-1,fishSplash:t>=7.5&&t<8.4?(t-7.5)/.9:t>=16.15&&t<17?(t-16.15)/.85:-1};
}


// Visitors trigger one complete sequence; distance, not global time, governs the story.
export function advanceFishingVisit(s,dt,{near,ready=true}){
 if(!near){s.fishingNear=false;s.fishingTime=0;return []}
 if(!s.fishingNear){s.fishingNear=true;s.fishingTime=0}
 if(!ready)return [];
 const previous=s.fishingTime;s.fishingTime=Math.min(fishingDuration-.001,previous+dt);
 if(previous<4.6)s.boatTime+=Math.min(dt,4.6-previous);
 return fishingEvents(previous,s.fishingTime);
}
