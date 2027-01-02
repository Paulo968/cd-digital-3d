import {homeRecitalDuration} from './night-life.js';
// Original cutaway residence, rendered only while the home dialog is open.
export function drawPauloHome(canvas,lit=true,time=0){
 const g=canvas.getContext('2d');if(canvas.width!==1440)canvas.width=1440;if(canvas.height!==1060)canvas.height=1060;g.setTransform(2,0,0,2,0,0);g.imageSmoothingEnabled=false;
 const p=(x,y,z=0)=>[Math.round(352+(x-y)*25),Math.round(110+(x+y)*13-z*29)];
 const poly=(v,c,stroke)=>{g.beginPath();v.forEach((a,i)=>{const q=p(...a);if(i)g.lineTo(...q);else g.moveTo(...q)});g.closePath();g.fillStyle=c;g.fill();if(stroke){g.strokeStyle=stroke;g.lineWidth=1;g.stroke()}};
 const line=(v,c,w=1)=>{g.beginPath();v.forEach((a,i)=>{const q=p(...a);if(i)g.lineTo(...q);else g.moveTo(...q)});g.strokeStyle=c;g.lineWidth=w;g.stroke()};
 const top=(x,y,w,d,z,c)=>poly([[x,y,z],[x+w,y,z],[x+w,y+d,z],[x,y+d,z]],c);
 const box=(x,y,w,d,z,h,c)=>{poly([[x,y+d,z],[x+w,y+d,z],[x+w,y+d,z+h],[x,y+d,z+h]],c[1],'#30292388');poly([[x+w,y,z],[x+w,y+d,z],[x+w,y+d,z+h],[x+w,y,z+h]],c[2],'#30292388');poly([[x,y,z+h],[x+w,y,z+h],[x+w,y+d,z+h],[x,y+d,z+h]],c[0],'#30292388')};
 const wood=['#bb8254','#8f5238','#68432f'],brown=['#986042','#6b4033','#50362e'],cream=['#e4bd90','#b9885e','#a57854'],teal=['#538d81','#36655f','#294e49'],metal=['#c4c6c4','#8b9293','#60696e'],dark=['#444b4d','#252d33','#1b2428'];
 const plant=(x,y,z=0)=>{box(x,y,.42,.42,z,.3,['#bb7649','#965033','#673b2e']);for(const [dx,dy,h] of [[0,0,.65],[.23,.03,.45],[-.12,.19,.38],[.09,.25,.52]])box(x+dx,y+dy,.25,.25,z+.25,h,['#6b9a50','#39713f','#275438'])};
 const rug=(x,y,w,d,c)=>{top(x,y,w,d,.014,'#8f5138');top(x+.1,y+.1,w-.2,d-.2,.018,'#dbab71');top(x+.23,y+.23,w-.46,d-.46,.02,c);for(let xx=x+.45;xx<x+w-.36;xx+=.5)for(let yy=y+.45;yy<y+d-.36;yy+=.5){if((Math.round((xx+yy)*2)%2)===0)top(xx,yy,.18,.18,.026,'#c17e53')}};
 g.fillStyle='#20282d';g.fillRect(0,0,720,530);if(!lit){g.translate(360,265);g.scale(1.55,1.55);g.translate(-345,-205)}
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
 rug(2.3,4.5,5.1,4.35,'#416a60');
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
 // Fireplace is built into the living room behind the family.
 const stone=['#b39a80','#756858','#5f5349'];
 box(3.85,.12,2.1,.65,0,2.35,stone);box(3.55,.62,2.65,.85,0,.16,stone);
 box(3.68,.13,2.44,.73,2.26,.18,wood);
 poly([[4.2,.79,.2],[5.55,.79,.2],[5.55,.79,1.52],[4.2,.79,1.52]],'#211c1e');
 const fire=(o,h,c)=>poly([[4.25+o,.83,.24],[4.43+o,.83,.36+h],[4.64+o,.83,.18],[4.8+o,.83,.23]],c);
 if(!lit){fire(.05,.74+.12*Math.sin(time*8),'#f17a35');fire(.42,.9+.16*Math.sin(time*11),'#fda943');fire(.3,.46+.09*Math.cos(time*9),'#ffe184')}
 if(!lit){g.fillStyle='#13273f50';g.fillRect(-250,-200,1200,1000);glow(4.85,.86,.85);glow(2.2,7.4,1.9);glow(9.5,6.4,2.4);glow(8.7,.75,1.5)}
 function person(x,y,z,h,shirt,skin,hair,player=false){
  const k=h/1.7;box(x-.18*k,y-.15*k,.36*k,.3*k,z,.55*k,['#49525c','#303c45','#28323b']);
  box(x-.25*k,y-.17*k,.5*k,.34*k,z+.55*k,.64*k,[shirt,shirt,'#334448']);
  box(x-.20*k,y-.16*k,.4*k,.32*k,z+1.19*k,.36*k,[skin,skin,'#a46b4b']);
  box(x-.23*k,y-.18*k,.46*k,.36*k,z+1.51*k,.16*k,[hair,hair,hair]);
  const [fx,fy]=p(x,y,z+1.35*k);g.fillStyle='#513b35';g.fillRect(fx+2,fy-1,2,2);g.fillRect(fx-3,fy-2,2,2);
  if(player){const playing=time<homeRecitalDuration,bow=playing?Math.sin(time*6)*.38:0;line([[x-.24,y+.10,z+.8],[x-.43,y+.19,z+1.15]],skin,5);line([[x+.24,y+.1,z+.8],[x+.1+bow,y+.23,z+1.03]],skin,5);
  const [vx,vy]=p(x-.04,y+.22,z+(playing?1.22:.68));g.save();g.translate(vx,vy);g.rotate(playing?-.32:.8);
  g.fillStyle='#713723';g.fillRect(-14,-2,28,9);g.fillStyle='#bb733d';g.fillRect(-12,-5,11,12);g.fillRect(1,-4,9,10);g.fillStyle='#e4a960';g.fillRect(-10,-3,6,3);g.fillStyle='#493128';g.fillRect(10,-1,10,3);g.fillRect(19,-3,4,6);g.fillStyle='#f0d0a6';g.fillRect(-10,0,30,1);g.fillRect(-10,2,30,1);g.fillStyle='#4b332b';g.fillRect(1,-4,2,10);g.restore();
  if(playing)line([[x+.1+bow,y+.23,z+.85],[x+.1+bow,y+.23,z+1.72]],'#f5d9b1',2)}
 }
 if(!lit){person(4.6,2.8,0,1.75,'#527c80','#c78d63','#382d28',true);
 const q=Math.max(0,Math.min(1,(time-homeRecitalDuration)/3.5));const ease=q*q*(3-2*q);
 for(const [x,h,shirt,skin,hair,tx,ty] of [[3.2,1.4,'#a75b73','#d6a275','#6c4330',3.35,3.25],[4.4,1.05,'#d3a54d','#c99169','#4e3b2a',4.1,3.48],[5.55,.94,'#8278ad','#e3b084','#795436',5.4,3.35]]){const walk=Math.max(0,(q-.15)/.85),side=x<4?3.15:6.03,xx=q<.5?x+(side-x)*Math.min(1,q*2):side+(tx-side)*(q-.5)*2,yy=6.1+(ty-6.1)*walk;person(xx,yy,.63*(1-Math.min(1,q*5)),h,shirt,skin,hair)}
 }

}
// A separate modern apartment, not a reskin of the family home.
export function drawCamilaHome(canvas,lit=true,time=0){
 const g=canvas.getContext('2d');if(canvas.width!==720)canvas.width=720;if(canvas.height!==530)canvas.height=530;g.setTransform(1,0,0,1,0,0);
 const pt=(x,y,z=0)=>[360+(x-y)*31,115+(x+y)*16-z*34];
 const poly=(a,c)=>{g.fillStyle=c;g.beginPath();a.forEach((v,i)=>i?g.lineTo(...pt(...v)):g.moveTo(...pt(...v)));g.closePath();g.fill()};
 const box=(x,y,w,d,z,h,c)=>{poly([[x,y+d,z],[x+w,y+d,z],[x+w,y+d,z+h],[x,y+d,z+h]],c[1]);poly([[x+w,y,z],[x+w,y+d,z],[x+w,y+d,z+h],[x+w,y,z+h]],c[2]);poly([[x,y,z+h],[x+w,y,z+h],[x+w,y+d,z+h],[x,y+d,z+h]],c[0])};
 const line=(a,c,w=2)=>{g.beginPath();a.forEach((v,i)=>i?g.lineTo(...pt(...v)):g.moveTo(...pt(...v)));g.strokeStyle=c;g.lineWidth=w;g.stroke()};
 g.fillStyle='#19272e';g.fillRect(0,0,720,530);
 const wood=['#c29c76','#8d7059','#685446'],sage=['#839e96','#516963','#405652'],paper=['#e7d8bf','#ac9c82','#95866e'],black=['#414b53','#27333b','#20272e'];
 box(0,0,10,8,-.3,.3,wood);
 for(let y=0;y<8;y+=.5)line([[0,y,.01],[10,y,.01]],'#82694f60',1);
 poly([[0,0,0],[10,0,0],[10,0,3.2],[0,0,3.2]],'#b4b4a9');poly([[0,0,0],[0,8,0],[0,8,3.2],[0,0,3.2]],'#929e98');
 for(const [a,b] of [[1,4.3],[5.6,8.9]]){poly([[a,.03,.88],[b,.03,.88],[b,.03,2.75],[a,.03,2.75]],lit?'#a9cdd7':'#263b58');line([[a,.04,.88],[b,.04,.88],[b,.04,2.75],[a,.04,2.75],[a,.04,.88]],'#d6d9cd',5);line([[(a+b)/2,.04,.9],[(a+b)/2,.04,2.75]],'#d6d9cd',3)}
 if(!lit){for(let i=0;i<14;i++){const x=1.2+(i*17%28)*.1;poly([[x,.06,1.1],[x+.09,.06,1.1],[x+.09,.06,1.22],[x,.06,1.22]],'#f6cc84')}}
 box(1.1,1.1,2.75,.75,0,.85,wood);box(1.2,1.2,.64,.48,.85,.12,black);box(2.15,1.2,1.27,.45,.85,.55,black);
 // Radio knobs, grille and illuminated tuning dial.
 poly([[2.24,1.66,1.0],[3.32,1.66,1.0],[3.32,1.66,1.28],[2.24,1.66,1.28]],lit||time<2.4?'#747977':'#e8b66e');
 for(let i=0;i<5;i++)line([[2.26+i*.12,1.67,1.02],[2.26+i*.12,1.67,1.24]],'#333c3f',1);
 box(1.1,3.1,1.1,3.5,0,.5,sage);box(.88,3.1,.3,3.5,.48,.78,sage);box(1.18,3.13,.96,.3,.48,.45,sage);box(1.18,6.3,.96,.3,.48,.45,sage);
 poly([[2.35,2.7,.02],[6.5,2.7,.02],[6.5,6.75,.02],[2.35,6.75,.02]],'#5c6866');
 box(3.15,4.2,1.8,1.05,0,.52,wood);box(3.45,4.45,.65,.35,.52,.07,paper);
 box(7.15,1.05,2.2,.82,0,.9,sage);box(7.4,1.3,1.5,.22,.9,.86,black);box(7.7,3.05,.85,.85,0,.54,paper);
 box(8.6,5.5,.75,.75,0,.8,wood);box(8.87,5.75,.13,.13,.8,1.12,black);box(8.55,5.45,.8,.8,1.87,.45,paper);
 for(const [x,y] of [[.6,7.15],[9,7.15]]){box(x,y,.45,.45,0,.35,wood);for(let a=0;a<4;a++)box(x+.07*(a%2),y+.09*a,.28,.25,.35,.65+.1*(a%3),sage)}
 if(!lit){const phase=time,walking=phase<4,reach=walking&&phase>2;
 const x=walking?2.9- Math.min(phase/2,1)*.55:1.8,y=walking?2.7-Math.min(phase/2,1)*.65:4.65,z=walking?0:.5;
 box(x-.18,y-.15,.36,.3,z,.55,black);box(x-.26,y-.17,.52,.34,z+.55,.65,['#a67485','#925970','#6e485f']);box(x-.2,y-.15,.4,.3,z+1.2,.35,['#d9a77e','#bc8b6b','#a97656']);box(x-.23,y-.19,.46,.38,z+1.48,.22,['#58433b','#49352e','#49352e']);
 if(reach)line([[x+.2,y,z+.85],[2.8,1.7,1.12]],'#d9a77e',6);
 g.fillStyle='#14283c60';g.fillRect(0,0,720,530);
 for(const q of [...(time>=2.4?[[2.8,1.6,1.2]]:[]),[8.9,5.8,2.1]]){const [x,y]=pt(...q),a=g.createRadialGradient(x,y,1,x,y,65);a.addColorStop(0,'#ffd28b70');a.addColorStop(1,'#ffd28b00');g.fillStyle=a;g.fillRect(x-65,y-65,130,130)}
 }
}
export function mountPauloHome({getView,getNight}){
 const dialog=document.querySelector('#paulo-home'),canvas=document.querySelector('#home-canvas'),toggle=document.querySelector('#home-light'),title=document.querySelector('#home-title'),sub=document.querySelector('#home-subtitle'),activity=document.querySelector('#home-activity');let override=null,frame=0,started=0,view='ipe',session=0;
 const night=()=>override??getNight();
 const paint=()=>{const n=night(),camila=view==='camila-home',t=(performance.now()-started)/1000;
  (camila?drawCamilaHome:drawPauloHome)(canvas,!n,t);toggle.textContent=n?'Modo dia':'Modo noite';toggle.setAttribute('aria-pressed',String(n));
  const status=n?(camila?(t<2.4?'Camila ligando o rádio…':'Rádio · Luzes de Rialma (original)'):(t<homeRecitalDuration?'Violino · Mais Perto, Meu Deus, de Ti':'A família se aproxima de Saulo')):'Rotina diurna';if(activity.textContent!==status)activity.textContent=status;
 };
 const loop=()=>{if(!dialog.open)return;paint();frame=setTimeout(loop,100)};
 document.querySelector('#enter-home').onclick=()=>{if(dialog.open)return;view=getView();override=null;started=performance.now();session++;title.textContent=view==='camila-home'?'Casa da Camila':'Casa do Saulo';sub.textContent=view==='camila-home'?'Rialma · sala de estar':'Ceres · sala, cozinha e jantar';dialog.showModal();loop()};
 document.querySelector('#leave-home').onclick=()=>dialog.close();
 // A tap on the backdrop dismisses only the interior. No pointer event reaches the map.
 let backdropDown=false;const outside=e=>{const r=dialog.getBoundingClientRect();return e.target===dialog&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)};
 dialog.addEventListener('pointerdown',e=>{backdropDown=outside(e)});
 dialog.addEventListener('click',e=>{if(backdropDown&&outside(e)){e.stopPropagation();dialog.close()}backdropDown=false});
 dialog.addEventListener('keydown',e=>{if(e.key==='Escape')e.stopPropagation()});
 dialog.addEventListener('close',()=>{clearTimeout(frame);override=null});
 toggle.onclick=()=>{override=!night();started=performance.now();session++;paint()};
 document.querySelector('#home-replay').onclick=()=>{started=performance.now();session++;paint()};
 return {get open(){return dialog.open},get night(){return night()},get playing(){return night()&&(view==='camila-home'?performance.now()-started>=2400:(performance.now()-started)/1000<homeRecitalDuration)},get session(){return session},get view(){return view}};
}

