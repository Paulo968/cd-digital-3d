// The mapped footprint is preserved in both modes; architectural heights/facades are illustrative.
import {mappedLandmarks} from './dem-data.js';
export {mappedLandmarks};
export const landmarkCenter=l=>l.points.reduce((p,[x,y])=>[p[0]+x/l.points.length,p[1]+y/l.points.length],[0,0]);
export const landmarkBounds=(l,p=0)=>({x0:Math.min(...l.points.map(q=>q[0]))-p,y0:Math.min(...l.points.map(q=>q[1]))-p,x1:Math.max(...l.points.map(q=>q[0]))+p,y1:Math.max(...l.points.map(q=>q[1]))+p});
export const landmarkExcludes=(x,y)=>mappedLandmarks.some(l=>{const b=landmarkBounds(l,6);return x>=b.x0&&x<=b.x1&&y>=b.y0&&y<=b.y1});
export const visibleLandmarks=r=>mappedLandmarks.filter(l=>{const b=landmarkBounds(l,35);return b.x0<=r.x1&&b.x1>=r.x0&&b.y0<=r.y1&&b.y1>=r.y0});
export function paintLandmarkGround(g,l){const b=landmarkBounds(l,5);g.fillStyle='#c9c0a6';g.fillRect(b.x0,b.y0,b.x1-b.x0,b.y1-b.y0)}
export function drawLandmark(g,screen,s,l,day=1){
 const [x,y]=landmarkCenter(l),b=landmarkBounds(l),w=b.x1-b.x0,d=b.y1-b.y0;
 const P=([x,y,z=0])=>{const [a,b]=screen(x,y);return [a,b-z*s*.866]};
 const faces=[];const add=(p,c)=>faces.push({p,c,depth:p.reduce((n,[x,y,z=0])=>n+x-y+.82*z,0)/p.length});
 const extrude=(p,z,h,c1,c2,c3)=>{for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length];add([[...a,z],[...b,z],[...b,z+h],[...a,z+h]],i%2?c1:c2)}add(p.map(q=>[...q,z+h]),c3)};
 const box=(cx,cy,ww,dd,z,h,a,b,c)=>extrude([[cx-ww/2,cy-dd/2],[cx+ww/2,cy-dd/2],[cx+ww/2,cy+dd/2],[cx-ww/2,cy+dd/2]],z,h,a,b,c);
 const roof=(cx,cy,ww,dd,z,h)=>{const a=[cx-ww/2,cy-dd/2,z],b=[cx+ww/2,cy-dd/2,z],c=[cx+ww/2,cy+dd/2,z],d=[cx-ww/2,cy+dd/2,z],e=[cx-ww/2,cy,z+h],f=[cx+ww/2,cy,z+h];add([a,b,f,e],'#ac654d');add([d,e,f,c],'#784d43');add([a,e,d],'#e4d2b6');add([b,c,f],'#c4af94')};
 extrude(l.points,0,7.6,'#c6b296','#eee0c4','#a87860');
 roof(x,y,w*.72,d*.48,7.6,4.8);
 const tx=x+w*.31,ty=y-d*.12;box(tx,ty,6,6,0,13,'#c8b498','#ece0c7','#dfd0b5');
 const tower=[[tx-3.5,ty-3.5,13],[tx+3.5,ty-3.5,13],[tx+3.5,ty+3.5,13],[tx-3.5,ty+3.5,13]];
 for(let i=0;i<4;i++)add([tower[i],tower[(i+1)%4],[tx,ty,18]],i%2?'#845749':'#a86d51');
 box(tx,ty,.32,.32,18,2.7,'#655447','#655447','#655447');box(tx,ty,1.9,.32,19.5,.30,'#655447','#655447','#655447');
 // Front entrance, bell opening and window strips on the exposed face.
 box(tx+.01,ty-3.06,2.4,.12,0,4,'#735747','#735747','#735747');
 box(tx+.01,ty-3.06,1.45,.12,9.6,2.1,'#536064','#536064','#536064');
 for(let i=-1;i<=1;i++)box(tx+3.04,ty+i*1.5,.12,.8,5,2.5,day<.35?'#efd3a0':'#70888b','#66777a','#66777a');
 g.save();g.lineJoin='round';for(const f of faces.sort((a,b)=>a.depth-b.depth)){g.beginPath();f.p.map(P).forEach(([a,b],i)=>i?g.lineTo(Math.round(a),Math.round(b)):g.moveTo(Math.round(a),Math.round(b)));g.closePath();g.fillStyle=f.c;g.fill();if(s>2){g.strokeStyle='#584e4029';g.lineWidth=.65;g.stroke()}}g.restore();
}
