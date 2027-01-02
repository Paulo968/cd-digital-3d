// Original local models for the fictional encounter: articulated reporters, an alien and UFO.
import {visitorPersonModel} from './visitor-model.js';
const clamp=x=>Math.max(0,Math.min(1,x));
function builder(parts=[]){
 const add=(kind,x,y,z,l,w,h,color,extra={})=>parts.push({kind,center:[x,y,z],size:[l,w,h],color,...extra});
 const oval=(x,y,z,l,w,h,c,e)=>add('oval',x,y,z,l,w,h,c,e);
 const box=(x,y,z,l,w,h,c,e)=>add('box',x,y,z,l,w,h,c,e);
 const rod=(a,b,d,color,extra={})=>{const axis=b.map((v,i)=>v-a[i]),h=Math.hypot(...axis);if(h>.0001)add('rod',...a.map((v,i)=>(v+b[i])/2),d,d,h,color,{axis,...extra})};
 return {parts,oval,box,rod};
}
export function alienModel(age,lift=0,speaking=false){
 const {parts,oval,box,rod}=builder(),wave=Math.sin(age*6.2),swing=lift*.11*wave,breath=.014*Math.sin(age*3.5),
  skin='#8eb77c',light='#b9d68c',shade='#608b70',suit='#4d7069';
 // Small full body with legs, flexible joints, rounded cranium and long ears.
 oval(0,0,.48,.34,.36,.26,suit);oval(0,0,.78+breath,.38,.42,.54,suit);
 oval(.14,0,.79,.10,.26,.30,'#709587');box(.19,0,.82,.03,.10,.12,'#d0d996');
 for(const side of [-1,1]){
  const foot=[.07+swing*side,side*.12,.07],knee=[-.02,side*.13,.28];
  rod([0,side*.11,.48],knee,.14,suit);rod(knee,foot,.13,shade);oval(foot[0]+.05,foot[1],foot[2],.28,.16,.12,'#698c75');
 }
 oval(0,0,1.06,.20,.24,.23,shade);
 oval(-.025,0,1.40+breath,.51,.68,.64,skin);
 oval(.065,0,1.47+breath,.42,.58,.49,light);
 oval(.075,0,1.23+breath,.32,.42,.24,skin);
 for(const side of [-1,1]){
  oval(-.04,side*.355,1.40,.21,.23,.24,shade);
  oval(.015,side*.384,1.42,.13,.14,.16,'#a7c68a');
  // Large reflective eyes, tiny iris glints and raised eyebrow ridges.
  oval(.216,side*.164,1.42,.16,.26,.25,'#344c46');
  oval(.267,side*.164,1.43,.09,.215,.19,'#203633',{finish:'glass'});
  oval(.303,side*.122,1.49,.032,.075,.070,'#d7f7cb');
  oval(.293,side*.198,1.394,.024,.045,.042,'#729e90');
  rod([.21,side*.05,1.57],[.19,side*.25,1.58],.036,shade);
  const a=[-.07,side*.19,1.66],b=[-.13,side*.29+.018*wave,1.93];
  rod(a,b,.058,shade);oval(...b,.13,.13,.13,'#cae898',{finish:'balloon'});
 }
 oval(.29,0,1.315,.075,.10,.095,'#a4c994');
 const mouth=.026+(speaking?.068*Math.abs(Math.sin(age*16.5)):0);
 oval(.247,0,1.205,.06,.18,mouth,'#354c44');
 if(speaking&&mouth>.05)oval(.275,0,1.19,.027,.12,.028,'#ba976f');
 for(const side of [-1,1]){
  const shoulder=[0,side*.205,.98],elbow=[.08,side*.38,.79+lift*.15],hand=side===-1?[.28,-.48,1.05+.12*wave+lift*.16]:[.13,.35,.67+lift*.24];
  rod(shoulder,elbow,.13,skin);rod(elbow,hand,.105,shade);oval(...hand,.135,.14,.16,light);
  for(let i=0;i<3;i++)oval(hand[0]+.035,hand[1]+side*.04,hand[2]+(i-1)*.045,.09,.07,.04,light);
 }
 return parts;
}
export function reporterModel(row,i,age,questionAt,questionEnd,speechAt,speechEnd,react=0){
 const role=row[2],color=row[3],asking=i===0&&age>=questionAt&&age<questionEnd,listening=age>=speechAt&&age<speechEnd;
 const z=asking?1.53+.025*Math.sin(age*6):listening?1.37:1.20+react*.16,
  phone=role==='curious'&&i%3===0,targets=role==='reporter'?[[.42,-.24,z],[.20,.28,1.08]]:role==='camera'?[[.27,-.26,1.48],[.49,.15,1.35]]:role==='tripod'?[[.43,-.25,1.25],[.47,.26,1.23]]:null;
 const skin=['#d2a27c','#a87a55','#e4b88a','#8c5d42'][i%4],hair=['#46362b','#2c2723','#76563c'][i%3];
 const parts=visitorPersonModel({kind:'visitor-spectator',x:i,time:age,color,skin,hair,talking:asking,phone,handTargets:targets,gesture:!targets&&react>.05?react:0});
 const {box,oval,rod}=builder(parts);
 if(role==='reporter'){
  rod([.42,-.24,z],[.59,-.24,z+.17],.085,'#333b40');oval(.60,-.24,z+.19,.135,.14,.13,'#26323a');box(.53,-.24,z+.075,.13,.13,.10,'#f3e7ca');box(.6,-.313,z+.075,.035,.015,.06,'#445d64');
  box(.232,.28,1.10,.13,.17,.035,'#f0e4ca');box(.188,-.116,1.28,.03,.12,.11,'#ded0ae');
 }else if(role==='camera'||role==='tripod'){
  const x=role==='camera'?.25:.66,h=role==='camera'?1.55:1.31;
  if(role==='tripod')for(const [vx,vy] of [[.15,-.47],[.15,.46],[.98,0]])rod([x,0,h-.15],[vx,vy,.045],.055,'#485056');
  box(x,-.10,h,.55,.38,.29,'#35454e');rod([x+.24,-.11,h],[x+.49,-.11,h],.24,'#556972');rod([x+.49,-.11,h],[x+.51,-.11,h],.18,'#1d2f39',{finish:'glass'});
  box(x-.04,-.12,h+.18,.25,.11,.085,'#26323a');box(x-.22,-.13,h+.12,.075,.18,.025,'#637076');
  oval(x+.26,-.29,h+.045,.055,.045,.055,'#e36c48');box(x-.15,.10,h,.12,.18,.13,'#425560');
 }
 return parts;
}
export function shipModel(age){
 const {parts,oval,rod,box}=builder(),spin=age*1.2;
 oval(0,0,.02,6.05,6.05,.92,'#6a8290',{finish:'chrome'});
 oval(0,0,.23,5.70,5.70,.72,'#8397a3',{finish:'chrome'});
 oval(0,0,.42,3.7,3.7,.50,'#3e586c',{finish:'chrome'});
 oval(0,0,.95,2.90,2.90,1.23,'#3d798d',{finish:'glass'});
 oval(-.25,-.28,1.20,1.90,1.85,.49,'#6da3ae',{finish:'glass'});
 oval(0,0,-.41,3.15,3.15,.42,'#334855',{finish:'chrome'});
 oval(0,0,-.64,1.65,1.65,.17,'#9ee6d6',{finish:'balloon'});
 oval(0,0,-.735,1.05,1.05,.10,'#d8f7e5',{finish:'balloon'});
 for(let i=0;i<16;i++){
  const a=i*Math.PI/8,x=Math.cos(a)*2.77,y=Math.sin(a)*2.77,lit=(i+Math.floor(spin*3))%4===0;
  oval(x,y,.10,.32,.32,.21,lit?'#e6f7b3':'#70c5cf',{finish:'balloon'});
  oval(x*.76,y*.76,-.32,.39,.39,.13,'#405c6a');
 }
 for(let i=0;i<8;i++){const a=i*Math.PI/4;rod([Math.cos(a)*1.9,Math.sin(a)*1.9,.46],[Math.cos(a)*2.55,Math.sin(a)*2.55,.24],.065,'#c3d0d4',{finish:'chrome'})}
 return parts;
}
