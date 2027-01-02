// Original animated low-poly miniatures for the fictional visitor vignette.
// All positions are local metres: +X forward, +Y left, +Z upward.
import {limousineParts} from './limousine-art.js';
const clamp=x=>Math.max(0,Math.min(1,x));
const colors=['#e55f73','#f2af52','#6eabc9','#b485d1','#f0d467','#70baa2','#d96e7c','#de9e69','#8fb8e7','#ed7d9a','#72b1a2','#f4ce75','#b59bdf'];
function builder(){
 const parts=[];
 const shape=(kind,x,y,z,l,w,h,color,extra={})=>parts.push({kind,center:[x,y,z],size:[l,w,h],color,...extra});
 const box=(x,y,z,l,w,h,color,extra)=>shape('box',x,y,z,l,w,h,color,extra);
 const oval=(x,y,z,l,w,h,color,extra)=>shape('oval',x,y,z,l,w,h,color,extra);
 const limb=(a,b,w,color,tip=w,extra={})=>{const axis=b.map((v,i)=>v-a[i]);const len=Math.hypot(...axis);if(len>.0001)shape(tip>w*1.2?'flare':'rod',...a.map((v,i)=>(v+b[i])/2),w,w,len,color,{axis,tip,...extra})};
 return {parts,box,oval,limb};
}
export function limousineModel(o){
 const {parts,box,oval,limb}=builder(),t=o.time||0,ride=o.moving===false?0:Math.sin(t*10)*.025,
  cream='#f9f6eb',chrome='#b9c6c9',glass='#47646e';
 // Reuse the existing details and sunroof, but replace wheel cubes and door strips.
 const rear=o.open||0,front=o.frontDoor||0;
 for(const p of limousineParts(t,o.roofOpen!==false,o.moving,0,0,true).slice(8)){
  if(p.l===9.35&&p.z===.38)continue;
  // Remove the stationary left-side window where a hinged door is open.
  if(p.y<-.8&&p.z>=1.1&&p.z<1.5&&((rear>.02&&Math.abs(p.x+1.55)<.52)||(front>.02&&Math.abs(p.x-2.55)<.52)))continue;
  box(p.x,p.y,p.z+p.h/2+ride,p.l,p.w,p.h,p.color,{finish:p.color===cream||p.color==='#f0ebdb'?'paint':p.color===glass?'glass':p.color==='#aab6b3'?'chrome':undefined});
 }
 if(o.roofOpen!==false&&!o.hidePassenger&&!(o.id==='show-limousine'&&t>=6.35)){
  for(const p of visitorPersonModel({kind:'visitor-performer',time:t,gesture:.7,dance:o.moving?.17:0})){if(p.center[2]<.90)continue;parts.push({...p,center:[p.center[0]-1.34,p.center[1],p.center[2]+.76+ride]})}
 }
 // Hollow cabin with segmented side panels; openings are not painted over the shell.
 box(0,0,.52+ride,9.35,2.05,.28,cream,{finish:'paint'});box(-3.96,0,.85+ride,1.42,2.05,.39,cream,{finish:'paint'});box(3.83,0,.85+ride,1.64,2.05,.39,cream,{finish:'paint'});
 box(-.08,1.00,.85+ride,6.35,.10,.39,cream,{finish:'paint'});
 const gaps=[...(rear>.01?[[-1.99,-1.11]]:[]),...(front>.01?[[2.11,2.99]]:[])];let left=-3.25;for(const [a,b] of [...gaps,[3.00,3.00]]){if(a>left)box((left+a)/2,-1.00,.85+ride,a-left,.10,.39,cream,{finish:'paint'});left=b}
 for(const x of [-2.65,1.80]){box(x,0,.78+ride,.65,1.50,.18,'#565c5e');box(x-.25,0,1.02+ride,.17,1.5,.48,'#414d52')}
 // Round tires, chrome hubs, and rotating spoke pairs.
 for(const x of [-3.35,3.4])for(const y of [-1,1]){
  limb([x,y-.15,.36],[x,y+.15,.36],.72,'#242a2c');
  const side=Math.sign(y),outer=y+side*.162;
  limb([x,outer-side*.045,.36],[x,outer+side*.045,.36],.42,chrome,.42,{finish:'chrome'});
  limb([x,outer,.36],[x,outer+side*.07,.36],.13,'#50636c');
  for(let i=0;i<5;i++){const angle=(o.moving===false?0:t*12)+i*Math.PI*2/5;limb([x,outer+side*.05,.36],[x+Math.cos(angle)*.19,outer+side*.05,.36+Math.sin(angle)*.19],.035,'#f2f0dc')}
 }
 // Highlight shoulder line and genuine hinge rotation, including inner door trim.
 for(const [x,q] of [[-1.55,rear],[2.55,front]])if(q>.01){
  const a=-q*1.19,hinge=x-.44,center=[hinge+.44*Math.cos(a),-1.09+.44*Math.sin(a)];
  box(...center,.86+ride,.88,.11,.60,cream,{yaw:a,finish:'paint'});
  box(...center,1.29+ride,.88,.065,.37,glass,{yaw:a,finish:'glass'});
  box(...center,1.52+ride,.92,.11,.075,cream,{yaw:a,finish:'paint'});
  for(const k of [-1,1])box(center[0]+k*.42*Math.cos(a),center[1]+k*.42*Math.sin(a),1.32+ride,.06,.10,.43,chrome,{yaw:a,finish:'chrome'});
 }
 // Real small light lenses, mirrors and grille; no manufacturer marks.
 for(const y of [-.77,.77]){oval(4.73,y,.87+ride,.09,.38,.16,'#fff4c0',{finish:'chrome'});oval(-4.73,y,.85+ride,.10,.36,.16,'#b73d4c');box(2.85,y*1.40,1.37+ride,.33,.22,.16,cream,{finish:'paint'})}
 box(4.73,0,.78+ride,.05,.85,.20,'#39494d');
 for(let i=0;i<5;i++)box(4.765,0,.70+i*.04+ride,.035,.82,.018,chrome,{finish:'chrome'});
 return parts;
}
export function visitorPersonModel(o,wind=0){
 const {parts,box,oval,limb}=builder(),t=o.time||0,performer=o.kind==='visitor-performer',driver=o.kind==='visitor-driver',
  motion=o.walking?1:o.dance||0,phase=t*(o.walking?7:8.6),swing=Math.sin(phase)*motion,lean=performer?Math.sin(t*4.3)*(o.dance||0)*.07:0,
  skin=o.skin||(performer?'#e1ad81':driver?'#c18b62':['#d9a578','#ae7959','#e0b691'][Math.abs(Math.round(o.x||0))%3]),
  shirt=performer?'#ad416b':driver?'#3e4b58':o.color||'#829eaf',sleeve=performer?'#574d8b':shirt,denim=performer?'#375d83':'#3a4c60',flying=!!o.flying;
 const hip=[lean,0,.82],chest=[lean,0,1.19];
 const footZ=flying?.04:0;
 // Join hip, jacket hem and trousers with an actual continuous pelvis.
 oval(lean,0,.85,.34,performer?.43:.35,.29,denim);
 oval(lean,0,.98,.35,performer?.46:.38,.25,shirt);
 for(const side of [-1,1]){
  const x=.18*swing*side+(flying?-.12*side:0),y=side*(performer?.18:.135),foot=[x+.07,y,.09+footZ],knee=[x*.55,y,.45+footZ/2];
  limb([hip[0],side*.115,hip[2]],knee,performer?.21:.18,denim);
  limb(knee,foot,performer?.17:.15,denim,performer?.40:.16);
  oval(foot[0]+.10,foot[1],foot[2]-.01,.34,performer?.40:.22,.13,performer?'#9b4951':'#30373d');
  box(foot[0]+.10,foot[1],foot[2]-.044,.30,performer?.33:.21,.043,'#e3dfd3');
 }
 oval(...chest,.35,performer?.63:.49,.55,shirt);
 oval(lean,0,1.39,.34,performer?.59:.47,.22,sleeve);
 if(performer){box(lean+.184,0,1.16,.025,.023,.40,'#e5b76b');box(lean+.16,0,.99,.04,.42,.07,'#513d55');for(const y of [-.16,.16])box(lean+.175,y,1.10,.025,.13,.035,'#733551')}
 limb([lean,0,1.38],[lean,0,1.55],.19,skin);
 const head=performer?[lean+.025,0,1.73]:[lean,0,1.66];
 oval(...head,performer?.49:.38,performer?.49:.38,performer?.51:.42,skin);
 // Rounded bowl fringe, separate ears, jaw and curved head silhouette.
 const hair=o.hair||(performer?'#30231f':driver?'#49413a':'#543b30');
 oval(head[0]-.045,0,head[2]+.155,performer?.57:.46,performer?.57:.45,performer?.29:.24,hair);
 oval(head[0]-.15,0,head[2]+.03,performer?.32:.23,performer?.54:.43,.24,hair);if(performer){oval(head[0]+.12,0,head[2]+.16,.30,.54,.15,'#392923');oval(head[0]-.07,0,head[2]+.245,.39,.40,.11,'#504036');}
 for(const y of performer?[-.245,.245]:[-.19,.19])oval(head[0]-.02,y,head[2]-.015,.10,.075,.12,skin);
 oval(head[0]+(performer?.255:.20),0,head[2]-.015,.10,.085,.10,skin);
 if(performer){
  for(const y of [-.125,.125]){oval(head[0]+.235,y,head[2]+.045,.085,.235,.125,'#b53b52');oval(head[0]+.27,y,head[2]+.045,.045,.185,.088,'#20232c');box(head[0]+.293,y-.033,head[2]+.066,.012,.057,.016,'#b6c3c6');}
  box(head[0]+.27,0,head[2]+.045,.025,.075,.025,'#a63547');oval(head[0]+.225,0,head[2]-.105,.075,.14,.035,'#974e42');
 }else{for(const y of [-.075,.075])oval(head[0]+.18,y,head[2]+.025,.035,.038,.04,'#302927')}
 box(head[0]+(performer?.25:.18),0,head[2]-.10,.025,.105,o.talking?.04+.025*Math.abs(Math.sin(t*19)):.024,'#794f40');
 if(driver){oval(head[0]-.015,0,1.83,.41,.45,.11,'#374653');box(head[0]+.21,0,1.80,.20,.39,.055,'#29323a')}
 let balloonHand;
 for(const side of [-1,1]){
  const shoulder=[lean,side*.25,1.34],elbow=[.12,side*.35,1.10+.10*swing*side],hand=[.17+swing*.17*side,side*.37,.93+Math.max(0,swing*side)*.22];
  if(o.handTargets?.[side===-1?0:1]){const target=o.handTargets[side===-1?0:1];hand[0]=target[0];hand[1]=target[1];hand[2]=target[2];elbow[0]=target[0]*.46;elbow[1]=side*.34;elbow[2]=1.08+(target[2]-1)*.52}
  else if(performer&&side===-1&&o.balo>.01){elbow[2]=1.37;hand[0]=.14;hand[1]=-.48;hand[2]=1.55;balloonHand=hand}
  else if(o.phone&&!driver){elbow[0]=.20;elbow[2]=1.25;hand[0]=.39;hand[1]=side*.11;hand[2]=1.53}
  else if(o.gesture||o.up){const raise=clamp(o.gesture||.7);elbow[0]=.12;elbow[2]=1.25+raise*.12;hand[0]=.29;hand[2]=1.18+raise*.46}
  limb(shoulder,elbow,.17,sleeve);oval(...elbow,.16,.16,.16,sleeve);limb(elbow,hand,.14,sleeve);oval(...hand,.13,.13,.16,skin);
 }
 if(o.phone&&!driver){box(.405,0,1.57,.07,.17,.27,'#303b3d');box(.445,0,1.57,.018,.13,.22,'#a4d0ca')}
 if(balloonHand){
  const q=clamp(o.balo),windFactor=clamp(wind)*.3;
  for(let i=0;i<colors.length;i++){
   const angle=i*2.399963,r=.25+Math.sqrt(i/13)*.84,sz=(.48+(i%4)*.055)*q,
    x=balloonHand[0]+q*(Math.cos(angle)*r+Math.sin(t*2+i)*(.08+windFactor)),
    y=balloonHand[1]+q*(Math.sin(angle)*r+Math.cos(t*1.7+i)*(.10+windFactor)),
    z=balloonHand[2]+q*(1.3+(i%4)*.38+.12*Math.sin(t*2+i));
   const knot=[x,y,z-sz*.61];limb(balloonHand,knot,.014,'#f0e8cb');oval(x,y,z,sz,sz,sz*1.23,colors[i],{finish:'balloon'});oval(x-.07*q,y-.07*q,z+sz*.20,.13*q,.11*q,.17*q,'#fff1dc');
  }
 }
 return parts;
}

