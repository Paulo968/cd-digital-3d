// Fictional Roman-inspired municipal theatre; positioned on a validated vacant plot.
export const theatre={x:-1494,y:-64,w:34,d:28};
export const theatreContains=(x,y,pad=0)=>Math.abs(x-theatre.x)<=theatre.w/2+pad&&Math.abs(y-theatre.y)<=theatre.d/2+pad;
export const theatreVisible=r=>r.x1>=theatre.x-25&&r.x0<=theatre.x+25&&r.y1>=theatre.y-25&&r.y0<=theatre.y+25;
export function paintTheatreGround(g){g.save();g.translate(theatre.x,theatre.y);g.fillStyle='#b6a88c';g.fillRect(-17,-14,34,28);g.fillStyle='#d1c4a6';g.fillRect(-16,-13,32,26);g.strokeStyle='#a69676';g.lineWidth=.16;for(let x=-16;x<=16;x+=1.6){g.beginPath();g.moveTo(x,-13);g.lineTo(x,13);g.stroke()}for(let y=-13;y<=13;y+=1.5){g.beginPath();g.moveTo(-16,y);g.lineTo(16,y);g.stroke()}g.restore()}
export function drawTheatre(g,screen,scale,day){
 const P=(x,y,z=0)=>{const [a,b]=screen(theatre.x+x,theatre.y+y);return [Math.round(a),Math.round(b-z*scale*.866)]};
 const face=(v,c)=>{g.beginPath();v.forEach((p,i)=>i?g.lineTo(...P(...p)):g.moveTo(...P(...p)));g.closePath();g.fillStyle=c;g.fill()};
 const line=(v,c,w=.13)=>{g.beginPath();v.forEach((p,i)=>i?g.lineTo(...P(...p)):g.moveTo(...P(...p)));g.strokeStyle=c;g.lineWidth=Math.max(1,w*scale);g.stroke()};
 const n=20,ring=(a,r,z)=>[Math.cos(a)*r*13,Math.sin(a)*r*9.5,z],angles=Array.from({length:n+1},(_,i)=>i*2*Math.PI/n);
 face(angles.map(a=>ring(a,1.13,.08)),'#cab99a');
 // The interior roof is original copper and a ring of visible arches.
 for(let floor=0;floor<2;floor++){
  const z=floor*4.1+.35;
  const faces=angles.slice(0,-1).map((a,i)=>({a,b:angles[i+1],depth:P(...ring(a+Math.PI/n,1,z))[1]})).sort((a,b)=>a.depth-b.depth);
  for(const {a,b} of faces){const mid=(a+b)/2,light=.5+.5*Math.cos(mid+.8);face([ring(a,1,z),ring(b,1,z),ring(b,1,z+3.9),ring(a,1,z+3.9)],light>.5?'#d0b78d':'#a58d69');
   const aa=a+.048,bb=b-.048,arch=[ring(aa,1.004,z+.2),ring(bb,1.004,z+.2),ring(bb,1.004,z+2.1),...Array.from({length:7},(_,j)=>{const t=Math.PI*j/6;return ring(mid+(b-a-.096)/2*Math.cos(t),1.005,z+2.1+Math.sin(t)*.92)}),ring(aa,1.004,z+.2)];
   face(arch,day<.45?'#9b673d':'#594c40');
   if(scale>1.3){line([ring(a,1.02,z),ring(a,1.02,z+3.9)],'#e6d2a9',.28);line([ring(a,1.012,z+3.57),ring(b,1.012,z+3.57)],'#e8d2a7',.2)}
  }
 }
 face(angles.map(a=>ring(a,1.03,8.5)),'#e5ceb0');face(angles.map(a=>ring(a,.92,8.55)),'#6f8880');face(angles.map(a=>ring(a,.75,8.67)),'#829c8b');face(angles.map(a=>ring(a,.62,8.76)),'#586f69');for(const a of angles.filter((_,i)=>i%2===0))line([ring(a,.65,8.75),ring(a,.92,8.55)],'#afb6a0',.16);
 if(scale>1.5){const [x,y]=P(0,0,8.84);g.fillStyle='#efe3c7';g.fillRect(x-3*scale,y-.5*scale,6*scale,scale);g.fillStyle='#57483b';g.font='bold '+Math.max(7,Math.round(scale*.66))+'px sans-serif';g.textAlign='center';g.fillText('TEATRO',x,y+.25*scale);g.textAlign='start'}
}
