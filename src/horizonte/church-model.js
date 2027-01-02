// Original architectural studies after Vicente A. Queiroz's facade photographs:
// https://www.ferias.tur.br/fotogr/128349/matrizdensradaconceicaoemceres-go-fotovicenteaqueiroz/ceres/
// https://www.ferias.tur.br/fotogr/152447/rialma-go-matrizdensradasgracas-fotovicenteaqueiroz/rialma/
// Local metres: u across the facade, v towards the rear, z up. Heights, rear
// elevations, colours in shadow and landscaping are artistic estimates.
const models = new Map();
export function churchModel(id) {
  if (models.has(id)) return models.get(id);
  const ceres = id === 'matriz-ceres';
  const angle = ceres ? .21 : 1.50;
  const a = Math.cos(angle), b = Math.sin(angle);
  const point = ([u,v,z]) => [a*u-b*v+(ceres?1:-5.6), b*u+a*v+(ceres?0:2), z];
  const faces = [];
  const side = ceres ? 1 : -1;
  function face(color, points, lit=false) {
    faces.push({color, points:points.map(point), lit});
  }
  function front(u,v,z,w,h,c,lit=false) {
    face(c, [[u-w/2,v,z],[u+w/2,v,z],[u+w/2,v,z+h],[u-w/2,v,z+h]],lit);
  }
  function flank(u,v,z,d,h,c,lit=false) {
    face(c, [[u,v-d/2,z],[u,v+d/2,z],[u,v+d/2,z+h],[u,v-d/2,z+h]],lit);
  }
  function block(u,v,z,w,d,h,c,shade=c,top=c) {
    const x=u-w/2,X=u+w/2,y=v-d/2,Y=v+d/2,H=z+h;
    front(u,Y,z,w,h,shade);
    flank(u-side*w/2,v,z,d,h,shade);
    flank(u+side*w/2,v,z,d,h,shade);
    front(u,y,z,w,h,c);
    face(top,[[x,y,H],[X,y,H],[X,Y,H],[x,Y,H]]);
  }
  function disc(u,v,z,r,c,lit=false,arced=false,onSide=false) {
    const points=[];
    for(let i=0;i<(arced?11:20);i++) {
      const t=i*Math.PI/10,q=r*Math.cos(t);
      points.push([onSide?u:u+q,onSide?v+q:v,z+r*Math.sin(t)]);
    }
    face(c,points,lit);
  }
  function arch(u,v,z,w,h,c,lit=false,onSide=false) {
    (onSide?flank:front)(u,v,z,w,h,c,lit);
    disc(u,v,z+h,w/2,c,lit,true,onSide);
  }
  function star(u,v,z,r) {
    for(let i=0;i<8;i++){
      const t=i*Math.PI/4,s=Math.sin(t),c=Math.cos(t);
      face('#ebdaba',[[u-.06*s,v,z+.06*c],[u+r*c-.06*s,v,z+r*s+.06*c],
        [u+r*c+.06*s,v,z+r*s-.06*c],[u+.06*s,v,z-.06*c]]);
    }
    disc(u,v-.03,z,.19,'#f9d583',true);
  }
  function garden(u,v,w,d){
    block(u,v,.09,w,d,.26,'#a7987a','#807a63','#ded5bb');
    block(u,v,.35,w-.35,d-.35,.42,'#416637','#345c41','#789b48');
    for(let i=0;i<Math.floor(w*2);i++)
      block(u-w/2+.32+i*.49,v+Math.sin(i*7)*.27,.77,.24,.25,.18,i%3?'#d89155':'#fff1be');
  }
  function palm(u,v,h) {
    block(u,v,.12,.36,.36,h,'#987455','#72553d','#b69869');
    for(let i=0;i<12;i++){
      const t=2.4*i,r=1.7+(i%4)*.34,dx=Math.cos(t),dy=Math.sin(t);
      const leaf=(k,s,z)=>[u+r*dx*k+dy*s,v+r*dy*k-dx*s,h+z];
      const c=['#477447','#608c48','#99ad50','#385e3a'][i%4];
      face(c,[leaf(0,0,0),leaf(.45,-.58,.8),leaf(.5,0,1.05),leaf(.45,.58,.8)]);
      face(c,[leaf(.5,0,1.05),leaf(.45,-.58,.8),leaf(1,0,-.65),leaf(.45,.58,.8)]);
    }
  }
  // Low plinth with stone joints, entrance steps and planted islands.
  // The east street cuts diagonally behind the church in Ceres.
  const left=ceres?-19.5:-11,right=ceres?18:11,near=ceres?-18.5:-17.5;
  const rear=u=>ceres?Math.min(17,5+(18-u)*2.4):17.5;
  const outline=[[left,near],[right,near],[right,rear(right)]];
  if(ceres)outline.push([13,17]);
  outline.push([left,rear(left)]);
  for(let i=0;i<outline.length;i++){
    const p=outline[i],q=outline[(i+1)%outline.length];
    face(i?'#928671':'#ad987c',[[...p,-.55],[...q,-.55],[...q,.05],[...p,.05]]);
  }
  face('#d6c6ac',outline.map(p=>[...p,.05]));
  const foundation=faces.at(-1).points;
  for(let i=left+2;i<right;i+=2)
    face('#b9ad97',[[i,near,.06],[i+.08,near,.06],[i+.08,rear(i+.08),.06],[i,rear(i),.06]]);
  if(ceres) {
    const white='#f4f6ef',cool='#cedee1',edge='#9eafb4',glass='#283840';
    // Stepped white nave, high screened clerestory and a lower east wing.
    block(-1,4,.1,28,22,7.5,white,cool,'#a7b3b4');
    block(-1,4,7.6,28.5,22.5,.42,edge,edge,'#dce3de');
    block(-1,4,8.02,28.6,22.6,.28,white,cool,'#e7eae3');
    for(let j=0;j<11;j++)block(-1,j*1.8-5,8.3,26,.09,.08,'#bcc9cd');
    block(0,4,8.35,16.8,12,5.7,white,cool,'#ebf1ec');
    front(0,-2.04,8.58,15.5,4.9,glass,true);
    for(let i=-10;i<=10;i++)front(i*.73,-2.12,8.58,.11,4.9,'#879091');
    for(let j=0;j<7;j++)front(0,-2.16,8.94+j*.69,15.5,.10,'#70838b');
    block(0,4,13.86,17.6,12.8,.28,'#819397','#708387','#8a9795');
    block(0,4,14.14,17.7,12.9,.88,white,cool,'#f8f8ed');
    block(10,0,.1,11,18,7.4,white,cool,'#cbd5d7');
    block(10,0,7.5,11.4,18.4,.34,edge,edge,'#f1f6f5');
    for(let j=-3;j<=3;j++){
      flank(15.54,j*2.15,1.55+(j%2?1.1:0),.78,3.8,glass,true);
      flank(15.60,j*2.15,3.1+(j%2?1.1:0),.82,.14,edge);
    }
    front(10,-9.04,.65,10.45,5.86,'#dfebed');
    front(10.6,-9.1,1.15,4.6,4.55,'#ffffff');
    front(10.6,-9.17,1.39,4.12,4.08,glass,true);
    star(10.6,-9.23,3.43,2);
    block(10,-9.18,6.1,11.3,1.3,1.54,white,cool,'#d9dfdf');
    for(let i=0;i<3;i++)front(5.15+i*.86,-9.11,1.3+(i%2),.42,3.25,glass,true);
    // Deep portico with a recessed set of doors and a cantilevered fascia.
    block(-5.6,-8,.1,17,3,6,'#919997','#afbdc3','#d6dddb');
    for(let i=-2;i<=2;i++){
      front(-5.9+i*2.3,-9.54,.76,2.22,4.32,'#4f382c');
      front(-5.9+i*2.3,-9.62,1.05,1.92,3.7,glass,true);
      front(-5.9+i*2.3,-9.67,1.05,.1,3.7,'#a5aead');
    }
    for(let i=0;i<4;i++)block(-5.7,-12.8-i*1.1,.08,13.6,1.14,.86-i*.21,'#a28f7d','#9e9180','#f0e1ca');
    for(const u of [-13.7,2.4])block(u,-11.4,.1,1.1,5.6,5.5,white,cool,'#dde5e4');
    block(-5.65,-10.15,5.6,18,6.9,.38,'#737d7e','#829099','#949c9c');
    block(-5.65,-10.15,5.98,18,6.9,1.84,white,cool,'#e6e9e4');
    block(-5.65,-10.15,7.82,18.1,7,.2,edge,edge,white);
    garden(-15,-16.3,5.8,2.45);palm(-15.2,-16.1,7);
    garden(10.4,-14.7,12.8,5.8);
    palm(14.3,-13.6,4.4);palm(5.6,-14.6,6.8);palm(2.6,-15.8,8);
  } else {
    const rose='#e4aa9b',shade='#bd8278',trim='#903e38',light='#f6cbac',glass='#302f40';
    function window(u,v,z,w,h,onSide=false) {
      const rect=onSide?flank:front;
      const at=t=>onSide?[u-t,v]:[u,v-t];
      arch(u,v,z,w+.48,h,trim,false,onSide);
      arch(...at(.05),z+.13,w,h-.13,glass,true,onSide);
      for(let i=1;i<=4;i++)rect(...at(.1),z+i*h/5,w,.1,'#c8c5ad');
      rect(...at(.13),z+.13,.11,h+w*.45,'#d1cbb0');
      rect(...at(.16),z-.14,w+.65,.19,light);
    }
    function balcony(z,w,d){
      block(0,-10,z,w,d,.32,trim,'#793d34',light);
      for(let i=0;i<=16;i++)front((i/16-.5)*w,-10-d/2-.02,z+.32,.095,1.14,'#fff4df');
      for(let i=0;i<=10;i++)flank(-w/2,-10-d/2+i*d/10,z+.32,.1,1.14,'#fff4df');
      front(0,-10-d/2-.04,z+1.46,w+.1,.1,'#fff4df');
      flank(-w/2-.04,-10,z+1.46,d+.1,.1,'#eef0de');
    }
    // Long nave with arched openings, warm masonry and a pitched tiled roof.
    block(0,3,.06,16.8,27,8.5,rose,shade,rose);
    for(let i=0;i<7;i++){
      window(-8.42,-8+i*3.68,2.1,1.55,3.7,true);
      block(-8.5,-9.66+i*3.68,.08,.32,.4,8.5,'#c98875',trim,light);
    }
    for(const sign of [1,-1]){
      const x=sign*9;
      face(sign<0?'#b3634b':'#864b3c',[[x,-11,8.6],[x,17,8.6],[0,17,12.3],[0,-11,12.3]]);
      for(let j=0;j<39;j++){
        const v=-10.9+j*.71;
        face(sign<0?'#d98862':'#bd7150',[[x,v,8.65],[x,v+.14,8.65],[0,v+.14,12.35],[0,v,12.35]]);
      }
      block(x,3,8.35,.24,28,.26,trim,'#8c5440',light);
    }
    face(rose,[[-8.4,-10.54,8.5],[8.4,-10.54,8.5],[0,-10.54,12.45]]);
    for(const sign of [-1,1]){
      const x=sign*8.4;
      face(trim,[[x,-10.62,8.5],[x,-10.62,8.9],[0,-10.62,12.85],[0,-10.62,12.45]]);
      block(x,-10.56,.1,.36,.5,8.8,trim,'#9c5144',light);
      window(sign*6.24,-10.6,3.95,1.84,2.66);
      front(sign*6.24,-10.62,1,2.24,2.45,trim);
      front(sign*6.24,-10.69,1.2,1.86,2.05,glass,true);
      for(let i=0;i<3;i++)front(sign*6.24,-10.74,1.56+.6*i,1.85,.1,light);
    }
    for(let i=0;i<4;i++)block(0,-13.3-i*.95,.07,8.8,.99,.8-.19*i,'#9b8069','#7b645b','#e3cdb2');
    block(0,-10,.08,7.5,6,13.65,rose,shade,light);
    for(const sign of [-1,1]){
      block(sign*3.63,-13.06,.08,.4,.36,13.6,trim,shade,rose);
      block(sign*2.6,-13.35,.08,.85,.85,5.22,trim,shade,light);
      block(sign*2.6,-13.36,.08,1,.95,1.12,'#dcc099','#c3987b',light);
    }
    arch(0,-13.15,.84,5.1,4.25,trim);
    arch(0,-13.22,.84,4.4,4.25,'#9f6457');
    arch(0,-13.28,.84,3.86,4.25,rose);
    front(0,-13.34,.84,3.2,3.82,'#432b24');
    for(let i=-2;i<=2;i++)front(i*.59,-13.4,1,.52,3.4,'#795037');
    for(const x of [-.32,.32])front(x,-13.45,2.1,.12,.69,'#edbc69');
    disc(0,-13.35,5.84,.98,trim);disc(0,-13.42,5.84,.76,glass,true);star(0,-13.5,5.84,.75);
    window(0,-13.15,9.2,1.5,2.42);
    balcony(13.65,8.4,7.15);
    block(0,-10,13.98,5.9,5.1,6.02,rose,shade,light);
    for(const sign of [-1,1]){
      block(sign*2.82,-12.62,13.7,.32,.34,6.43,trim,shade,light);
      window(sign*1.14,-12.62,14.02,1.42,2.35);
    }
    window(-3,-10,14.24,1.47,2.1,true);
    disc(0,-12.64,18.53,.9,trim);disc(0,-12.71,18.53,.7,glass,true);star(0,-12.76,18.53,.69);

    balcony(20,6.7,5.8);
    block(0,-10,20.32,3.9,3.6,2.57,rose,shade,light);
    balcony(22.89,4.65,4.4);
    block(0,-10,23.2,.35,.35,4.25,'#f6edd9','#ab9276',light);
    block(0,-10,26,2.5,.35,.32,'#f6edd9','#ab9276',light);
    for(const sign of [-1,1]){
      garden(sign*7.5,-14,4.8,3.6);
      block(sign*5,-14,.1,.28,.28,4.3,'#634732');
      for(let i=0;i<5;i++)block(sign*5,-14,1+i*.83,1.2-i*.19,1.1-i*.16,.92,'#40663c','#305338','#6e8b48');
    }
  }
  const model={faces,foundation};
  models.set(id,model);
  return model;
}
