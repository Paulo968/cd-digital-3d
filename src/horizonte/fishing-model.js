// Metre-scale polygon model in the boat's local axes. The map and WebGL
// consume the same coloured faces, with a single pose and one moving hat.
const {sin,cos,PI}=Math;
const circle=n=>Array.from({length:n},(_,i)=>[cos(2*PI*i/n),sin(2*PI*i/n)]);
const rings=[6,8,10,12,16].reduce((r,n)=>({...r,[n]:circle(n)}),{});
const smooth=t=>(t=Math.max(0,Math.min(1,t)),t*t*(3-2*t));
export function fishingFrame(time,w,h){
 const detail=smooth((time-6)/3)*(1-smooth((time-13.5)/1.4));
 const salute=smooth((time-16.7)/1.2)*(1-smooth((time-19.5)/1.4));
 const joke=smooth((time-22.8)/1.2)*(1-smooth((time-27.9)/1.45));
 const scale=Math.min(102,w/(7.45-detail*2.4-salute*4.55-joke*3.2),h/(6.9-1.35*joke-2*salute));
 return {scale,offset:-.39*detail+.85*salute-.46*joke,rise:.63+.44*salute+.34*joke};
}
export function fishingModel(f){
 const faces=[],t=f.t;
 const face=(points,color)=>faces.push({points,color});
 function band(A,B,c){
  for(let i=0;i<A.length;i++){
   const j=(i+1)%A.length;
   face([A[i],A[j],B[j],B[i]],c);
  }
 }
 function stack(x,y,profile,c,n=8){
  let last;
  for(const [z,w,d,paint] of profile){
   const row=rings[n].map(([a,b])=>[x+w*a,y+d*b,z]);
   if(last)band(last,row,paint||c);else face(row.slice().reverse(),c);
   last=row;
  }
  face(last,c);
 }
 function oval(x,y,z,w,d,h,c,n=8){
  stack(x,y,[[z-h,w*.35,d*.35],[z-h*.52,w*.87,d*.87],[z,w,d],[z+h*.58,w*.84,d*.84],[z+h,w*.37,d*.37]],c,n);
 }
 function bar(A,B,r,c,r2=r,n=6){
  let [x,y,z]=B.map((v,i)=>v-A[i]),len=Math.hypot(x,y,z);if(len<.00001)return;
  x/=len;y/=len;z/=len;
  const flat=Math.hypot(x,y);
  const u=flat>1e-6?[y/flat,-x/flat,0]:[1,0,0];
  const v=[y*u[2]-z*u[1],z*u[0]-x*u[2],x*u[1]-y*u[0]];
  const ring=(p,size)=>rings[n].map(([a,b])=>p.map((q,i)=>q+size*(a*u[i]+b*v[i])));
  const lo=ring(A,r),hi=ring(B,r2);
  band(lo,hi,c);face(lo.reverse(),c);face(hi,c);
 }
 const bead=(p,r,c)=>oval(...p,r,r,r,c,6);
 // Teal painted hull with cream gunwale, brass rivets and timber thwarts.
 const rim=[[-2.96,-.73],[1.7,-.91],[2.51,-.56],[3.18,0],[2.51,.56],[1.7,.91],[-2.96,.73]];
 const edge=(r,z)=>rim.map(([x,y])=>[x*(.64+r*.36),y*r,z]);
 const deck=edge(.82,.31);
 face(deck,'#9a5a39');
 const water=edge(.69,-.03),trim=edge(.98,.52),top=edge(1,.65),inside=edge(.91,.65);
 band(water,trim,'#116673');band(trim,edge(1,.59),'#db5830');band(edge(1,.59),top,'#ffdc9b');
 band(top,inside,'#ffefc4');band(inside,deck,'#6f3b2f');
 for(let i=0;i<16;i++){
  const x=-2.6+i*.3;bar([x,-.59,.303],[x,.59,.303],.016,'#6f4430');
 }
 for(const x of [-1.64,.0,1.55]){
  face([[x-.22,-.73,.54],[x+.22,-.73,.54],[x+.22,.73,.54],[x-.22,.73,.54]],'#dea264');
  bar([x-.2,-.7,.51],[x-.2,.7,.51],.048,'#774731');
 }
 for(let i=0;i<8;i++)bead([-2.64+.58*i,-.76-i*.021,.45],.032,'#e6bc70');
 stack(-2.99,0,[[.12,.14,.19],[.68,.17,.22],[.76,.32,.31],[.96,.29,.29],[1,.21,.23]],'#253946');
 stack(-2.99,0,[[.81,.324,.316],[.87,.321,.31]],'#eb754a');
 // Fisherman. The arm carrying the pole and the free arm use different
 // targets for casting, swimming, climbing and reaching for the hat.
 const {x,y,hip,lean,arm,swim}=f,skin='#e9a26c',skinShade='#be6a44',ink='#2a2026',hair='#493032';
 const wet=f.wet>.32,shirt=wet?'#12606a':'#20989f',vest=wet?'#b34426':'#ef642e';
 const tumble=sin(PI*smooth((t-14.7)/1.45)),shiver=sin(36*t)*f.wet*smooth((t-22.4)/.65);
 const cx=x+.08,cy=y+lean*.22,hz=hip+.73-.18*tumble,hy=y+lean*.32+.023*shiver;
 if(!swim&&hip>.1)for(const k of [-1,1]){
  const knee=[x+.16+k*.17,y-.33+.64*tumble,Math.max(.51,hip-.18)+.3*tumble],foot=[knee[0]+.09,y-.46+1.02*tumble,.38+.52*tumble];
  bar([x+k*.12,y,hip],knee,.13,'#304665');bar(knee,foot,.108,'#263b57',.079);
  oval(...foot,.11,.17,.08,'#593728');
 }
 stack(cx,cy,[[hip-.02,.24,.18],[hip+.32,.29,.2],[hip+.49,.275,.17],[hip+.56,.135,.12]],shirt);
 for(const k of [-1,1]){
  const px=cx+k*.152;
  bar([px,cy-.132,hip+.085],[px,cy-.103,hip+.5],.127,vest,.105);
  bar([px,cy-.137,hip+.29],[px,cy-.133,hip+.34],.127,'#ffe4a0',.125);
 }
 const hand=[x+.58,y-.35+lean*.14,hip+.30+arm*.62];
 for(const k of [-1,1]){
  const stroke=sin(t*7+k*1.57),waving=k<0&&f.dialogue;
  const joint=[cx+k*.25,cy,hip+.43];
  const elbow=swim?[cx+k*.45,y-.12,.23+.16*stroke]:[cx+k*.37,cy-.17,hip+.26+(k>0?arm*.39:0)];
  const palm=swim?[cx+k*.56,y+.36*stroke,.1+.22*stroke]:k>0?hand:[cx-.49,cy-.3,hip+(waving?.6+.1*sin(t*9):.34)];
  bar(joint,elbow,.115,shirt,.093);bar(elbow,palm,.078,skin,.058);
  bead(elbow,.092,'#f4dbab');bead(palm,.092,skin);
 }
 // Round sunburned cheeks, brow line, beard, moustache and talking jaw.
 const faceX=x+.1+.028*shiver;
 oval(faceX,hy,hz,.254,.224,.257,skin,10);
 oval(faceX,hy+.065,hz+.06,.267,.207,.242,hair);
 oval(faceX+.027,hy-.045,hz-.153,.229,.211,.145,hair);
 const blink=(t%3.87)<.115,shock=t>14.69&&t<17.2;
 const talk=f.dialogue?.052+.038*sin(t*20):shock?.072:.017;
 oval(faceX+.05,hy-.253,hz-.161,.087,.036,talk,ink);
 if(talk>.03)oval(faceX+.05,hy-.284,hz-.19,.057,.012,.018,'#ef7963');
 for(const k of [-1,1]){
  const ex=faceX+.027+k*.096;
  oval(faceX+.247*k,hy,hz,.054,.062,.086,skinShade);
  oval(ex,hy-.202,hz+.006,.04,.036,blink?.011:.054,ink);
  if(!blink)bead([ex+.009,hy-.237,hz+.021],.014,'#ffffff');
  const lift=shock?.06:.012*sin(t*4);
  bar([ex-.052,hy-.218,hz+.087+lift-k*.009],[ex+.052,hy-.217,hz+.087+lift+k*.009],.017,hair);
  bar([faceX+.04,hy-.282,hz-.076],[faceX+.04+k*.121,hy-.25,hz-.114],.044,'#654035',.023);
 }
 oval(faceX+.04,hy-.229,hz-.046,.062,.07,.052,'#df8253');
 // A caramel dog with a cream bib. Paws stay on the boards, the tail
 // sweeps around its base and the ear tips lag the head.
 const dx=f.dogX,dy=f.dogY,hop=f.dogHop+(f.bark?.055*sin(t*30):0);
 const sit=f.dogSit,coat='#dc8034',gold='#f3a347',cream='#fff1cd',brown='#763a22';
 const rump=[dx+.28,dy,.78+hop-sit],chest=[dx-.13,dy-.03,.884+hop];
 bar(rump,chest,.252,coat,.287,10);oval(...rump,.28,.258,.234,coat);
 oval(...chest,.276,.27,.285,gold);
 oval(dx-.18,dy-.199,.83+hop,.18,.116,.218,cream);
 for(const k of [-1,1])for(const j of [-1,1]){
  const step=t>11&&t<14.7?.055*sin(t*11+k*1.55+j):0;
  const ankle=[dx+j*.239+step,dy+k*.165,.426+Math.max(0,step)];
  bar([dx+j*.212,dy+k*.135,.832+hop-(j>0?sit:0)],ankle,.105,coat,.072);
  oval(ankle[0]-.042,ankle[1],ankle[2],.12,.102,.079,cream,6);
 }
 const wag=sin(t*(f.captain>0?13:8))*.36;
 const tail=[dx+.76,dy+wag*.52,1.04+hop-sit],tip=[dx+.84,dy+wag,1.31+wag*.25+hop-sit];
 bar(rump,tail,.106,coat,.076);bar(tail,tip,.079,gold,.06);bead(tip,.076,cream);
 const hx=dx-.235,headZ=1.272+hop-sit*.25,headY=dy-.087;
 const turn=-.24-.59*smooth((t-7.5)/2)*(1-smooth((t-15.8)/1.5))-.39*smooth((t-23)/1.5);
 const tilt=.23*sin(t*2.9)*f.captain+.22*sin(t*5)*(f.bark?1:0);
 const P=(u,v,z)=>{
  const a=u*cos(tilt)-z*sin(tilt);
  return [hx+a*cos(turn)-v*sin(turn),headY+a*sin(turn)+v*cos(turn),headZ+z*cos(tilt)+u*sin(tilt)];
 };
 bar([hx,headY,.986+hop],[hx,headY,1.08+hop],.235,'#087a85',.249,10);
 bead([hx,headY-.252,.985+hop],.065,'#ffcb42');
 oval(hx,headY,headZ,.329,.285,.293,gold,10);
 const pant=f.bark?.09+.048*sin(t*30):.035+.015*sin(t*9);
 for(const k of [-1,1]){
  const ear=P(k*.281,0,.14),earEnd=P(k*.375,-.055,-.12+.05*sin(t*8+k)+hop*.5);
  bar(ear,earEnd,.106,brown,.086);bead(earEnd,.089,brown);
  oval(...P(k*.135,-.212,.049),.104,.061,.115,k===1?'#b86127':'#a55324');
  const eye=P(k*.13,-.265,.048);
  oval(...eye,.059,.05,t%4.2<.105?.012:.072,'#271c20');
  if(t%4.2>=.105)bead(P(k*.13+.012,-.312,.074),.021,'#fffbe8');
  bar(P(k*.083,-.232,.161),P(k*.181,-.207,.164),.019,cream);
 }
 oval(...P(0,-.287,-.108-pant*.45),.145,.109,.061+pant*.46,ink);
 oval(...P(0,-.366,-.13-pant),.069,.063,.069,'#f66f79');
 for(const k of [-1,1])oval(...P(.074*k,-.298,-.069),.112,.115,.089,cream);
 oval(...P(0,-.399,-.011),.088,.075,.059,ink);
 bead(P(-.021,-.46,.014),.017,'#938783');
 const hat=f.hat;
 stack(hat.x,hat.y,[[hat.z,.43,.376],[hat.z+.038,.449,.39],[hat.z+.072,.31,.284],[hat.z+.083,.27,.244],[hat.z+.16,.262,.23,'#9c3924'],[hat.z+.269,.226,.205]],'#efbc59',16);
 for(let i=0;i<12;i++){
  const a=i*PI/6;
  bar([hat.x+.27*cos(a),hat.y+.25*sin(a),hat.z+.081],[hat.x+.414*cos(a),hat.y+.36*sin(a),hat.z+.05],.009,'#bf8138');
 }
 if(f.fish){
  const {x,y,z}=f.fish,twist=.12*sin(t*19);
  oval(x,y,z,.29,.106,.143,'#54b9ae');
  oval(x,y-.03,z-.047,.234,.093,.092,'#e3f2bf');
  face([[x-.19,y,z],[x-.463,y+twist,z+.186],[x-.458,y+twist,z-.164]],'#ef8e44');
  face([[x-.15,y,z+.08],[x-.07,y,z+.23],[x+.07,y,z+.1]],'#ee9644');
  for(let k=-1;k<2;k++)bar([x+k*.077-.03,y-.102,z+.06],[x+k*.077,y-.106,z-.03],.013,'#257c7b');
  bead([x+.171,y-.095,z+.033],.033,ink);
 }
 const dropped=t>=16.15&&t<23.2;
 const base=dropped?[-1.6,-.92,.13]:hand;
 const end=dropped?[.2,-2.2,.045]:[hand[0]+.65,hand[1]-2.8*cos(f.rod*.76),Math.max(.2,hand[2]+1.1+f.rod*.9)];
 const bend=base.map((v,i)=>v*.45+end[i]*.55+(i===2?.17:0));
 bar(base,bend,.034,'#513326',.025);bar(bend,end,.025,'#765536',.014);
 if(!dropped){
  const hook=f.fish?[f.fish.x+.16,f.fish.y,f.fish.z]:[end[0],end[1],.055];
  bar(end,hook,.009,'#e2eddf');
  if(!f.fish)bead(hook,.073,'#fe6840');
 }
 return faces;
}
