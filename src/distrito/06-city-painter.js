class TownPainter{
 constructor(g,lighting=lightNow()){this.g=g;this.light=lighting;this.s=townScale;this.x=townCam.x;this.y=townCam.y;this.ox=W*.50;this.oy=H*.51;this.labels=[];this.emissive=[];this.objectDepth=null;}
 p(x,y,z=0){if(this.rot){const b=this.rot,dx=x-b.x,dy=y-b.y,c=Math.cos(b.rot),d=Math.sin(b.rot);x=b.x+dx*c-dy*d;y=b.y+dx*d+dy*c;}return{x:this.ox+(.94*(x-this.x)-.342*(y-this.y))*this.s,y:this.oy+(.342*(x-this.x)+.94*(y-this.y))*.72*this.s-z*this.s*.85};}
 rotated(b,fn){const old=this.rot;this.rot=b.rot?b:null;try{return fn();}finally{this.rot=old;}}
 path(pts,c,edge=null,w=.65){const g=this.g;g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p.x,p.y):g.moveTo(p.x,p.y));g.closePath();if(c){g.fillStyle=c;g.fill();}if(edge){g.strokeStyle=edge;g.lineWidth=w;g.lineJoin='round';g.stroke();}}
 face(coords,c,edge=null,w=.65){this.path(coords.map(p=>this.p(...p)),c,edge,w);}
 line(coords,c,w=1){const g=this.g,pts=coords.map(p=>this.p(...p));g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p.x,p.y):g.moveTo(p.x,p.y));g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.stroke();}
 plate(x,y,w,d,c,z=0){this.face([[x,y,z],[x+w,y,z],[x+w,y+d,z],[x,y+d,z]],c);}
 visible(x,y,w,d,h=0){const p=[this.p(x,y,0),this.p(x+w,y+d,0),this.p(x+w,y,0),this.p(x,y+d,h)];return Math.min(...p.map(q=>q.x))<W+45&&Math.max(...p.map(q=>q.x))>-45&&Math.min(...p.map(q=>q.y))<H+45&&Math.max(...p.map(q=>q.y))>-45;}
 surface(coords,c,edge,top=false){const pts=coords.map(q=>this.p(...q));let fill=c;
  if(graphicsMode!=='light'&&artMode!=='pixel'&&artMode!=='classic'&&this.s>.26&&/^#[0-9a-f]{6}$/i.test(c)){
   const xx=pts.map(q=>q.x),yy=pts.map(q=>q.y),y0=Math.min(...yy),y1=Math.max(...yy);
   if(y1-y0>3){const g=this.g.createLinearGradient(Math.min(...xx),y0,Math.max(...xx),y1);g.addColorStop(0,shade(c,top?29:24));g.addColorStop(.40,c);g.addColorStop(1,shade(c,top?-12:-31));fill=g;}
  }
  this.path(pts,fill,edge?shade(edge,10):null,this.s>.4?.55:.35);
 }
 box(x,y,z,w,d,h,c,edge='#53645b'){this.surface([[x+w,y,z],[x+w,y+d,z],[x+w,y+d,z+h],[x+w,y,z+h]],shade(c,-37),edge);this.surface([[x,y+d,z],[x+w,y+d,z],[x+w,y+d,z+h],[x,y+d,z+h]],shade(c,-12),edge);this.surface([[x,y,z+h],[x+w,y,z+h],[x+w,y+d,z+h],[x,y+d,z+h]],shade(c,17),edge,true);}
 circle(x,y,z,r,ry,c,stroke=null){const p=this.p(x,y,z),g=this.g;g.beginPath();g.ellipse(p.x,p.y,Math.max(.1,r*this.s),Math.max(.1,ry*this.s),0,0,TAU);g.fillStyle=c;g.fill();if(stroke){g.strokeStyle=stroke;g.lineWidth=.6;g.stroke();}}
 tree(x,y,r,seed=5){if(!this.visible(x-r,y-r,2*r,2*r,3*r))return;
 const pal=['#4c924b','#8aae45','#347d58','#b1b84d','#6d9950','#529366'],c=pal[Math.abs(seed)%pal.length];this.soft(x,y,r*1.65,r*.87,.41);
 if(this.s<.16||graphicsMode==='light'){this.circle(x,y,r*1.7,r*.88,r*.76,c);return;}
 if(artMode==='illustrated'&&this.s>=.22&&atlasDraw(this.g,'tree'+(Math.abs(seed)%3),this.p(x,y,0),this.s*r*.92))return;
 this.box(x-.9,y-.9,0,1.8,1.8,r*1.5,'#9d7551','#816744');
 const fill=(xx,yy,h,rr,ry,col)=>{const q=this.p(xx,yy,h),g=this.g;if(this.s<.42||artMode==='classic'||artMode==='pixel'){this.circle(xx,yy,h,rr,ry,col);return;}
 const g1=g.createRadialGradient(q.x-rr*this.s*.28,q.y-ry*this.s*.4,0,q.x,q.y,rr*this.s*1.15);g1.addColorStop(0,shade(col,34));g1.addColorStop(.58,col);g1.addColorStop(1,shade(col,-34));this.circle(xx,yy,h,rr,ry,g1);};
 fill(x,y,r*1.65,r*.92,r*.76,shade(c,-19));
 for(let i=0;i<5;i++){const a=i*TAU/5+graphicHash(seed)*2,rad=r*(.23+graphicHash(seed*11+i)*.12);fill(x+Math.cos(a)*rad,y+Math.sin(a)*rad,r*(2.00+graphicHash(seed*7+i)*.36),r*.64,r*.56,shade(c,i*7-12));}
 fill(x-r*.2,y-r*.07,r*2.62,r*.48,r*.43,shade(c,13));
 if(this.s>.75&&artMode!=='classic')for(let i=0;i<5;i++)this.circle(x+(graphicHash(seed*31+i)-.5)*r*.7,y+(graphicHash(seed*17+i)-.5)*r*.65,r*(2.45+graphicHash(seed+i)*.3),r*.09,r*.055,shade(c,53));
 }

 cast(x,y,w,d,h){
  if(graphicsMode==='light'||artMode==='pixel'||!this.visible(x,y,w,d,h))return;
  const dx=h*(.62+this.light.warm*.65),dy=h*(.26+this.light.warm*.35),coords=[[x,y+d,.24],[x+w,y,.24],[x+w+dx,y+dy,.24],[x+w+dx,y+d+dy,.24],[x+dx,y+d+dy,.24]];
  const a=this.p(x+w,y+d),b=this.p(x+w+dx,y+d+dy),g=this.g.createLinearGradient(a.x,a.y,b.x,b.y);
  g.addColorStop(0,'#263d536a');g.addColorStop(.58,'#263d5343');g.addColorStop(1,'#263d5304');this.face(coords,g);
 }
 soft(x,y,rx,ry,alpha=.30){const p=this.p(x,y,.10),g=this.g;if(!this.visible(x-rx,y-ry,rx*2,ry*2))return;
  if(graphicsMode==='light'){this.circle(x,y,.12,rx,ry*.50,'#415f4730');return;}
  g.save();g.translate(p.x,p.y);g.scale(Math.max(1,rx*this.s),Math.max(.8,ry*this.s*.65));const sh=g.createRadialGradient(0,0,0,0,0,1);sh.addColorStop(0,'rgba(38,63,63,'+alpha+')');sh.addColorStop(1,'#264d5000');g.fillStyle=sh;g.fillRect(-1,-1,2,2);g.restore();
 }
 pool(x,y,r,alpha,color='255,211,139'){const p=this.p(x,y,.18),g=this.g;if(p.x<-80||p.x>W+80||p.y<-80||p.y>H+80)return;g.save();g.translate(p.x,p.y);g.scale(Math.max(1,r*this.s),Math.max(1,r*this.s*.46));const glow=g.createRadialGradient(0,0,0,0,0,1);glow.addColorStop(0,'rgba('+color+','+alpha+')');glow.addColorStop(1,'rgba('+color+',0)');g.fillStyle=glow;g.fillRect(-1,-1,2,2);g.restore();}
 pedestrian(a){const p=this.p(a.x,a.y,0),u=this.s,phase=a.distance*.85,dx=Math.cos(a.a)*1.4,dy=Math.sin(a.a)*1.4;
  this.soft(a.x,a.y,2.2,1.3,.40);
  if(u<.45){this.circle(a.x,a.y,2.1,1.4,1.5,a.color);this.circle(a.x,a.y,4.3,.95,.9,a.skin);return;}
  const q=(f,z)=>this.p(a.x+dx*f,a.y+dy*f,z),leg=Math.sin(phase)*.42;
  const g=this.g;g.lineCap='round';this.line([[a.x,a.y,2.4],[a.x+dx*leg,a.y+dy*leg,.25]],'#344e63',Math.max(.65,u*1.0));this.line([[a.x,a.y,2.4],[a.x-dx*leg,a.y-dy*leg,.25]],'#344e63',Math.max(.65,u*1.0));
  this.circle(a.x,a.y,3.1,1.24,1.48,a.color,'#466064');const hand=Math.cos(phase)*.55;
  this.line([[a.x-.7,a.y-.7,3.8],[a.x-.9+dx*hand,a.y-.9+dy*hand,2.6]],a.skin,Math.max(.65,u*.7));this.line([[a.x+.7,a.y+.7,3.8],[a.x+.9-dx*hand,a.y+.9-dy*hand,2.6]],a.skin,Math.max(.65,u*.7));
  this.circle(a.x,a.y,5.0,1.06,1.08,a.skin,'#4e6263');this.circle(a.x,a.y,5.7,1.14,.5,a.hair);
 }
 emitWindow(coords){
  if(this.objectDepth===null||graphicsMode==='light'||this.s<.24)return;
  this.emissive.push({hull:coords.map(v=>this.p(...v)),depth:this.objectDepth});
 }
 windowX(x,y,z,w,h){
 const lit=this.light.dark>.5&&graphicHash(Math.round(x*57+y*13+z*97))>.30,edge='#445f65',v=lit?'#ffcc73':'#527f91';
 this.face([[x,y,z],[x,y+w,z],[x,y+w,z+h],[x,y,z+h]],v,edge,.55);if(lit)this.emitWindow([[x,y+.32,z+.32],[x,y+w-.32,z+.32],[x,y+w-.32,z+h-.32],[x,y+.32,z+h-.32]]);
 if(this.s>.37&&artMode!=='classic'){this.face([[x+.015,y+.4,z+h*.48],[x+.015,y+w-.4,z+h*.48],[x+.015,y+w-.4,z+h-.3],[x+.015,y+.4,z+h-.3]],lit?'#ffe2a5':'#8dbdca');
 this.line([[x+.03,y+w/2,z],[x+.03,y+w/2,z+h]],lit?'#a77548':'#dde7db',.65);this.line([[x+.04,y-.45,z-.2],[x+.04,y+w+.45,z-.2]],'#e9e2c7',Math.max(.64,this.s*.95));}
 }
 windowY(x,y,z,w,h){
 const lit=this.light.dark>.5&&graphicHash(Math.round(x*57+y*13+z*97))>.28,v=lit?'#ffcc73':'#608d9d';
 this.face([[x,y,z],[x+w,y,z],[x+w,y,z+h],[x,y,z+h]],v,'#445f65',.55);if(lit)this.emitWindow([[x+.32,y,z+.32],[x+w-.32,y,z+.32],[x+w-.32,y,z+h-.32],[x+.32,y,z+h-.32]]);
 if(this.s>.37&&artMode!=='classic'){this.face([[x+.4,y+.015,z+h*.44],[x+w-.4,y+.015,z+h*.44],[x+w-.4,y+.015,z+h-.3],[x+.4,y+.015,z+h-.3]],lit?'#ffe5a8':'#9bc5cf');
 this.line([[x+w/2,y+.02,z],[x+w/2,y+.02,z+h]],lit?'#a77548':'#e7ede0',.65);this.line([[x-.45,y+.04,z-.25],[x+w+.45,y+.04,z-.25]],'#f4e6c6',Math.max(.64,this.s*.95));}
 }
 roofFinish(x,y,w,d,h,r,c,seed){
 if(this.s<.40||graphicsMode==='light'||artMode==='classic'||artMode==='pixel')return;
 for(let side of [-1,1]){
  for(let yy=y+1;yy<y+d;yy+=5.2)this.line([[x+w/2,yy,h+r+.06],[x+(side<0?-1:w+1),yy,h+.06]],shade(c,side<0?17:-23),Math.max(.45,this.s*.45));
  for(let j=1;j<4;j++){const a=j/4,xx=x+w/2+side*(w/2+1)*a,zz=h+r*(1-a)+.08;
   this.line([[xx,y-1,zz],[xx,y+d+1,zz]],shade(c,side<0?-11:1),Math.max(.4,this.s*.42));}
 }
 this.line([[x+w/2,y-2,h+r+.14],[x+w/2,y+d+2,h+r+.14]],shade(c,40),Math.max(.75,this.s*1.2));
 if(seed%5===0){const a=.42,b=.66,X=t=>x+w/2+w/2*t,Z=t=>h+r*(1-t)+.14;
  this.face([[X(a),y+d*.26,Z(a)],[X(b),y+d*.26,Z(b)],[X(b),y+d*.73,Z(b)],[X(a),y+d*.73,Z(a)]],'#365d79','#c6c9ab',.65);
  for(let j=1;j<4;j++){const yy=y+d*(.26+.47*j/4);this.line([[X(a),yy,Z(a)+.03],[X(b),yy,Z(b)+.03]],'#87acbb',.5);}
 }
 }
 lotGarden(x,y,w,d,seed,profile){
 if(this.s<.34||graphicsMode==='light'||artMode==='classic')return;
 const c=seed%3===0?'#8aaf65':'#91b771';this.plate(x-4,y-3,w+8,d+13,shade(profile.lawn,-8),.04);
 this.plate(x-3,y+d+.4,w+6,10,c,.06);
 const entry=x+w*.38;this.plate(entry,y+d+.7,w*.26,9.8,'#d7c4a4',.08);
 for(let k=0;k<4;k++){const yy=y+d+1.8+k*2.3;this.line([[entry,yy,.09],[entry+w*.26,yy,.09]],'#f1e3c5',.45);}
 if(seed%3===0){this.plate(x+w*.76,y+d+1,w*.24,9,'#b6ae9a',.09);this.plate(x+w*.80,y+d+2,w*.17,7,'#c7c0ae',.1);}
 for(let i=0;i<4;i++){const xx=x+graphicHash(seed*73+i)*w,yy=y+d+2+graphicHash(seed*41+i)*6;if(xx>entry-2&&xx<entry+w*.26+2)continue;this.circle(xx,yy,1,1.6,1.0,i%2?'#4c8550':'#659c55');if(this.s>.65)this.circle(xx-.2,yy-.2,2,1,.7,i%2?'#f2c25f':'#e78478');}
 }
 house(x,y,w,d,seed){const profile=houseProfile(x,y,seed);if(!this.visible(x,y,w,d,profile.h+profile.roof))return;const walls=['#f3d192','#e99b85','#a7d4bb','#f2e4b2','#c4b8df','#a4d6da'],roofs=['#b65c45','#537f91','#b87947','#a75c69','#4c8a76'],c=profile.wall||walls[seed%walls.length],roof=profile.color||roofs[(seed*3)%roofs.length],h=profile.h;
 if(this.s<.18){this.plate(x-2,y-2,w+4,d+5,profile.lawn);this.box(x,y,0,w,d,h,c,null);if(profile.flat)this.plate(x,y,w,d,'#b6c4bb',h+1);else{this.face([[x,y,h],[x+w/2,y,h+profile.roof],[x+w/2,y+d,h+profile.roof],[x,y+d,h]],shade(roof,12));this.face([[x+w/2,y,h+profile.roof],[x+w,y,h],[x+w,y+d,h],[x+w/2,y+d,h+profile.roof]],shade(roof,-8));}return;}
 this.plate(x-6,y-6,w+13,d+18,profile.lawn);this.lotGarden(x,y,w,d,seed,profile);this.soft(x+w*.55,y+d*.58,w*.73,d*.44,.31);this.box(x,y,0,w,d,h,c,'#716e5d');if(this.s>.32&&graphicsMode!=='light'&&artMode!=='classic'){this.box(x-.3,y-.3,0,w+.6,d+.6,1.55,shade(c,-28),'#7d806b');this.line([[x,y+d+.1,h-1.2],[x+w,y+d+.1,h-1.2]],shade(c,38),Math.max(.6,this.s*.8));}
 for(let wx=x+5;wx<x+w-5;wx+=12)this.windowY(wx,y+d+.05,6,7,6);for(let wy=y+5;wy<y+d-4;wy+=11)this.windowX(x+w+.05,wy,6,7,6);
 this.face([[x+w*.47-2,y+d+.08,0],[x+w*.47+4,y+d+.08,0],[x+w*.47+4,y+d+.08,9],[x+w*.47-2,y+d+.08,9]],'#6e6356','#655b51');
 if(profile.flat){
  this.box(x-1,y-1,h,w+2,d+2,2,shade(c,-17),'#6a7f78');
  this.plate(x+1,y+1,w-2,d-2,'#b7c5bc',h+2.02);
  this.box(x+w*.62,y+d*.18,h+2,6,6,4,'#9aaeb0');
  if(this.s>.4){this.box(x+3,y+d+.2,10,w-6,3,1.5,'#b3d2ca');this.line([[x+3,y+d+3,14],[x+w-3,y+d+3,14]],'#5c7c7b',.8);for(let xx=x+5;xx<x+w-6;xx+=12)this.windowY(xx,y+d+.04,15,7,5);}
 }else{
 const r=profile.roof;this.face([[x-2,y-2,h],[x+w/2,y-2,h+r],[x+w/2,y+d+2,h+r],[x-2,y+d+2,h]],shade(roof,12),'#715c50');
 this.face([[x+w/2,y-2,h+r],[x+w+2,y-2,h],[x+w+2,y+d+2,h],[x+w/2,y+d+2,h+r]],shade(roof,-7),'#715c50');
 this.face([[x-2,y+d+2,h],[x+w+2,y+d+2,h],[x+w/2,y+d+2,h+r]],shade(roof,3),'#715c50');
 this.roofFinish(x,y,w,d,h,r,roof,seed);if(this.s>.45&&artMode!=='classic'&&seed%3!==1){this.box(x+w*.7,y+d*.18,h+2,3,4,8,'#aa7e67','#766259');this.box(x+w*.7-.4,y+d*.18-.4,h+10,3.8,4.8,.6,'#c8a28b');}}
 if(artMode!=='classic'&&this.s>.49){
  // Porch awning, window sill, flower beds and painted garden fence; detail scales with zoom.
  this.face([[x+w*.34,y+d,h*.70],[x+w*.65,y+d,h*.70],[x+w*.65,y+d+4,h*.59],[x+w*.34,y+d+4,h*.59]],shade(roof,18),'#786e5c',.6);
  for(const dx of [4,w-7]){this.box(x+dx,y+d+.4,3,5.5,1.8,1.4,'#bc7f5b');for(let i=0;i<3;i++)this.circle(x+dx+1+i*1.5,y+d+1.2,5.2,1.0,.85,['#f6d76a','#f397a5','#fff3bd'][i]);}
  this.line([[x-4,y+d+10,2],[x+w*.31,y+d+10,2]],'#f7e5bf',1.2);
  this.line([[x+w*.66,y+d+10,2],[x+w+4,y+d+10,2]],'#f7e5bf',1.2);
 }
 if(seed%3===0)this.tree(x-4,y+d+5,5,seed);else{this.circle(x+w-1,y+d+9,2,3.3,2.4,'#65945b');this.circle(x+w+3,y+d+11,2,2.3,1.8,'#90b46a');}
 }
 store(x,y,w,d,h,c,kind){if(!this.visible(x,y,w,d,h))return;this.plate(x-7,y-7,w+19,d+16,'#d6d4bd');this.plate(x+5,y+5,w+8,d+8,'#4b655142');this.box(x,y,0,w,d,h,c);
 this.box(x-2,y-2,h,w+4,d+4,2.2,shade(c,-9));this.box(x+8,y+8,h+2.2,12,10,3,'#a9bbb1');for(let wx=x+8;wx<x+w-7;wx+=15)this.windowY(wx,y+d+.025,4,11,8);
 for(let yy=y+7;yy<y+d-8;yy+=15)this.windowX(x+w+.04,yy,4,10,8);
 this.face([[x-1,y+d+1,h-3],[x+w+1,y+d+1,h-3],[x+w+1,y+d+7,h-6],[x-1,y+d+7,h-6]],kind,'#52665c');
 if(this.s>.48){
  for(let i=0;i<w;i+=8)this.line([[x+i,y+d+1,h-2.9],[x+i,y+d+7,h-5.9]],'#fff4c675',1.05);
  if(graphicsMode!=='light'&&artMode!=='classic'){
   const cx=x+w*.50;this.face([[cx-4,y+d+.12,0],[cx+4,y+d+.12,0],[cx+4,y+d+.12,11],[cx-4,y+d+.12,11]],'#345965','#506c68');
   this.line([[cx,y+d+.17,1],[cx,y+d+.17,10]],'#c1dfd6',.7);
   this.box(x+3,y+d+2,0,5,3,1.9,'#b68e68');this.circle(x+5.5,y+d+3.5,3,2.4,1.8,'#5c9c64');
   this.box(x+w-8,y+d+2,0,5,3,1.9,'#b68e68');this.circle(x+w-5.5,y+d+3.5,3,2.4,1.8,'#76a65f');
   for(let xx=x+6;xx<x+w-6;xx+=12)this.line([[xx,y+d+8,.16],[xx+7,y+d+8,.16]],'#f4ead0',.65);
  }
 }}
 civic(x,y,w,d){if(!this.visible(x,y,w,d,32))return;
  this.plate(x-5,y-6,w+10,d+11,'#d6d8bb',.18);this.soft(x+w*.55,y+d*.55,w*.74,d*.48,.37);
  this.box(x,y,0,w,d,27,'#e2c5a1','#81796a');this.box(x-1,y-1,27,w+2,d+2,2.4,'#709d95');
  this.box(x+4,y+4,29.4,w-8,d-8,1.0,'#a2b8a5');
  for(let level=1;level<=2;level++){for(let xx=x+5;xx<x+w-5;xx+=11){this.windowY(xx,y+d+.05,level*9-2,6,5);this.box(xx-.4,y+d+.4,level*9-3,7.1,2.8,.6,'#a8d0c0');this.line([[xx-.2,y+d+2.8,level*9-.4],[xx+6.6,y+d+2.8,level*9-.4]],'#4a7671',.75);}
   for(let yy=y+5;yy<y+d-5;yy+=12)this.windowX(x+w+.05,yy,level*9-2,7,5);}
  this.box(x+w*.40,y+d+.1,0,w*.2,1.1,7,'#5d7e83');this.box(x+1,y+1,29.4,7,6,4,'#aab7ae');this.box(x+w-9,y+3,29.4,4,5,2.2,'#6c938b');
  this.plate(x+6,y+d+4,w-12,3.5,'#d5c69f',.25);for(let xx=x+5;xx<x+w;xx+=17)this.box(xx,y+d+5,.2,2.8,2.8,2,'#b78162');
 }
 roof(x,y,w,d,h,r,c){this.face([[x-1,y-1,h],[x+w/2,y-1,h+r],[x+w/2,y+d+1,h+r],[x-1,y+d+1,h]],shade(c,13),'#796c59');this.face([[x+w/2,y-1,h+r],[x+w+1,y-1,h],[x+w+1,y+d+1,h],[x+w/2,y+d+1,h+r]],shade(c,-8),'#796c59');this.face([[x-1,y+d+1,h],[x+w+1,y+d+1,h],[x+w/2,y+d+1,h+r]],c,'#796c59');}
 palm(x,y,h=17){if(!this.visible(x-8,y-8,16,16,h))return;this.soft(x,y,7,4,.34);this.box(x-.8,y-.8,0,1.6,1.6,h,'#a58a62');for(let i=0;i<7;i++){const a=i*TAU/7,dx=Math.cos(a),dy=Math.sin(a);this.face([[x,y,h+1],[x+dx*7-dy*2,y+dy*7+dx*2,h-1],[x+dx*12,y+dy*12,h-5],[x+dx*7+dy*2,y+dy*7-dx*2,h]],i%2?'#52895a':'#72a265','#557c55',.4);}}
 sign(x,y,z,w,text,c='#335a5b'){if(this.s<.58)return;const q=this.p(x+w/2,y,z),g=this.g;g.save();g.font='bold '+clamp(this.s*3.7,5,10)+'px sans-serif';g.fillStyle=c;g.textAlign='center';g.textBaseline='middle';g.fillText(text,q.x,q.y,Math.max(10,w*this.s*.84));g.restore();}
 municipal(b){const {x,y,w,d,h}=b;this.box(x,y,0,w,d,h,'#e7c58e','#8c7964');this.roof(x,y,w,d,h,8,'#b46c51');this.box(x+w*.31,y+d,0,w*.38,7,17,'#eadaa9');this.face([[x+w*.27,y+d+7,17],[x+w*.73,y+d+7,17],[x+w*.5,y+d+7,23]],'#e8d3a0','#9a8567');
 for(let i=0;i<3;i++){this.box(x+w*.33+i*w*.14,y+d+6,0,2,2,17,'#fbefd4');}
 for(const xx of [x+5,x+w-11])for(const z of [5,15])this.windowY(xx,y+d+.05,z,8,6);
 for(let yy=y+6;yy<y+d-5;yy+=11)this.windowX(x+w+.05,yy,7,6,7);
 this.box(x+w*.45,y+d+7,0,w*.1,1,10,'#6f796f');this.sign(x+w*.29,y+d+7.2,16,w*.42,'PREFEITURA');
 this.box(x+w*.77,y+d+7,0,1,1,21,'#82918a');this.face([[x+w*.77,y+d+7,21],[x+w*.99,y+d+7,19],[x+w*.99,y+d+7,13],[x+w*.77,y+d+7,15]],'#3f8c77','#e2cca3',.45);}
 church(b){const {x,y,w,d}=b;this.box(x,y,0,w,d,22,'#f0dfbd','#927f68');this.roof(x,y,w,d,22,12,'#b66b51');for(let yy=y+6;yy<y+d-8;yy+=12){this.windowX(x+w+.04,yy,7,5,11);}
 const tx=x+w*.35,tw=w*.30;this.box(tx,y+d-9,0,tw,12,36,'#f3e4c6','#927f68');this.box(tx-1,y+d-10,35,tw+2,14,2,'#d1a36f');
 this.face([[tx-1,y+d+4,37],[tx+tw+1,y+d+4,37],[tx+tw/2,y+d-3,49]],'#947a58','#80674e');this.face([[tx+tw+1,y+d+4,37],[tx+tw+1,y+d-10,37],[tx+tw/2,y+d-3,49]],'#b39262','#80674e');
 this.line([[tx+tw/2,y+d-3,49],[tx+tw/2,y+d-3,54]],'#78644f',1.2);this.line([[tx+tw/2-2,y+d-3,52],[tx+tw/2+2,y+d-3,52]],'#78644f',1.1);
 this.face([[tx+tw*.18,y+d+3.03,0],[tx+tw*.82,y+d+3.03,0],[tx+tw*.82,y+d+3.03,11],[tx+tw*.5,y+d+3.03,14],[tx+tw*.18,y+d+3.03,11]],'#786f60','#a48c71');
 this.circle(tx+tw/2,y+d+3.07,27,3.2,2.8,'#f0dfb1','#947c58');this.line([[tx+tw/2,y+d+3.1,27],[tx+tw/2,y+d+3.1,29]],'#665d50',.55);this.line([[tx+tw/2,y+d+3.1,27],[tx+tw/2+1.5,y+d+3.1,27]],'#665d50',.55);}
 school(b){const {x,y,w,d,h}=b;this.box(x,y,0,w,d,h,'#e5c181','#857a60');this.roof(x,y,w,d,h,7,'#ad6550');for(let xx=x+5;xx<x+w-6;xx+=11)this.windowY(xx,y+d+.02,6,8,6);this.box(x+w*.43,y+d+.04,0,w*.14,1,8,'#658d98');this.sign(x+w*.2,y+d+.2,h-3,w*.6,'ESCOLA MUNICIPAL');}
 hospital(b){const {x,y,w,d,h}=b;this.box(x,y,0,w,d,h,'#e2e8d9','#728c88');this.box(x-1,y-1,h,w+2,d+2,3,'#95bac0');for(let xx=x+7;xx<x+w-8;xx+=15)for(const z of [7,19])this.windowY(xx,y+d+.06,z,10,7);for(let yy=y+6;yy<y+d-5;yy+=13)for(const z of [7,19])this.windowX(x+w+.05,yy,z,8,7);
 this.box(x+w*.35,y+d+1,0,w*.30,8,9,'#9ec4c2');this.box(x+w*.33,y+d+1,9,w*.34,12,2,'#6f9aa1');this.box(x+w*.43,y+d+9,0,w*.14,1,7,'#487986');this.sign(x+w*.13,y+d+.2,h-4,w*.74,'HOSPITAL MUNICIPAL');
 this.plate(x+w-23,y+8,15,15,'#73999e',h+3.1);this.line([[x+w-20,y+10,h+3.2],[x+w-20,y+21,h+3.2]],'#fff8e6',1);this.line([[x+w-11,y+10,h+3.2],[x+w-11,y+21,h+3.2]],'#fff8e6',1);this.line([[x+w-20,y+15,h+3.2],[x+w-11,y+15,h+3.2]],'#fff8e6',1);}
 commerce(b){const {x,y,w,d,h,c,a,name,level}=b;this.box(x,y,0,w,d,h,c,'#8c7b6a');if(level){this.roof(x,y,w,d,h,6,'#aa644d');for(let xx=x+4;xx<x+w-5;xx+=10){this.windowY(xx,y+d+.05,h-9,6,5);this.box(xx-.3,y+d+.4,h-10,6.7,2.1,.6,'#d9cbb3');}}else this.box(x-1,y-1,h,w+2,d+2,2,shade(c,-12));
 this.face([[x+2,y+d+.09,2],[x+w-2,y+d+.09,2],[x+w-2,y+d+.09,10],[x+2,y+d+.09,10]],'#6b969a','#53717a');
 this.box(x+w*.42,y+d+.12,0,w*.15,.9,9,'#52797b');this.face([[x-1,y+d+.15,12],[x+w+1,y+d+.15,12],[x+w+1,y+d+5,9],[x-1,y+d+5,9]],a,'#807461');
 if(this.s>.43)for(let xx=x;xx<x+w;xx+=5)this.face([[xx,y+d+.2,12],[xx+2,y+d+.2,12],[xx+2,y+d+5,9],[xx,y+d+5,9]],'#f8e5c8');
 this.sign(x,y+d+.18,14,w,name);}
 fuel(b){const {x,y,w,d}=b;this.plate(x-7,y-5,w+14,d+10,'#a7b5af',.27);for(const xx of [x+8,x+w-8])for(const yy of [y+8,y+d-8])this.box(xx,yy,0,2,2,10,'#e9dfbd');
 for(const xx of [x+15,x+w-22]){this.box(xx,y+d*.50,0,4,5,5,'#e5e2c9');this.box(xx,y+d*.50-.2,3,4,.4,1.4,'#426b70');}
 this.box(x,y,10,w,d,3,'#f0d5a1','#85775d');this.plate(x+2,y+2,w-4,d-4,'#eac16d',13.02);this.face([[x,y+d+.04,10.4],[x+w,y+d+.04,10.4],[x+w,y+d+.04,12.5],[x,y+d+.04,12.5]],'#548c7f');this.sign(x,y+d+.07,11.4,w,'POSTO CERRADO','#fff5d7');}
 pavilion(x,y){this.circle(x,y,.2,13,8,'#b5986c','#8e795d');for(let i=0;i<6;i++){const a=i*TAU/6;this.box(x+Math.cos(a)*9-.6,y+Math.sin(a)*9-.6,0,1.2,1.2,10,'#f5e8cf');}const top=[x,y,17];for(let i=0;i<6;i++){const a=i*TAU/6,b=(i+1)*TAU/6;this.face([[x+Math.cos(a)*12,y+Math.sin(a)*12,10],[x+Math.cos(b)*12,y+Math.sin(b)*12,10],top],i%2?'#af765a':'#c98d6b','#8b705d',.45);}}
 warehouse(){const x=1293,y=280,w=230,d=115;this.plate(x-12,y-10,w+26,d+32,'#bdc6bc');this.soft(x+w*.52,y+d*.58,w*.65,d*.35,.4);this.box(x,y,0,w,d,28,'#c7d1c8','#5c7677');this.box(x-3,y-3,28,w+6,d+6,3,'#6e99a1','#426875');
 if(this.s>.22&&graphicsMode!=='light')for(let yy=y+6;yy<y+d;yy+=5)this.line([[x,yy,31.02],[x+w,yy,31.02]],'#527d873b',Math.max(.45,this.s*.52));
 for(let i=0;i<8;i++){const xx=x+11+i*26;this.box(xx,y+12,31,10,d-24,1.9,'#a2d1d1','#547d83');this.line([[xx+2,y+12,33],[xx+2,y+d-12,33]],'#d8eeee',.8);}
 for(let i=0;i<9;i++){const xx=x+9+i*24;this.face([[xx,y+d+.1,0],[xx+14,y+d+.1,0],[xx+14,y+d+.1,13],[xx,y+d+.1,13]],'#506d76','#344c52');this.plate(xx,y+d+.2,14,16,'#dfd9c4');this.line([[xx,y+d+.2,.12],[xx,y+d+16,.12]],'#d2a943',Math.max(.55,this.s*.65));}
 for(let i=0;i<4;i++)this.windowX(x+w+.05,y+15+i*24,16,11,6);
 this.box(x+100,y+d+7,0,43,12,10,'#e9dcc1');this.windowY(x+106,y+d+19.1,3,30,4);
 
 if(artMode!=='classic'&&this.s>.42){
  // Roof solar cells and ventilation mounts; dock numbers on the near facade.
  for(let j=0;j<3;j++)for(let i=0;i<5;i++){const xx=x+14+i*13,yy=y+29+j*13;this.plate(xx,yy,11,10,'#355b78',33.2);this.line([[xx+5.5,yy,33.25],[xx+5.5,yy+10,33.25]],'#83b9bf',.55);this.line([[xx,yy+5,33.25],[xx+11,yy+5,33.25]],'#83b9bf',.55);}
  this.box(x+w-20,y+12,31,8,8,3.8,'#b5c6c4');this.box(x+w-20,y+26,31,8,8,3.8,'#b5c6c4');
  for(let i=0;i<9;i++){const xx=x+9+i*24;this.plate(xx+1,y+d+5,12,1.0,'#faf2d7',.16);this.box(xx+15,y+d+2,0,1,1,3,'#e0b34b');}
  this.face([[x+8,y+d+.02,19],[x+104,y+d+.02,19],[x+104,y+d+.02,23],[x+8,y+d+.02,23]],'#3c7771','#385951',.6);
 }

 }
 vehicle(x,y,a,kind,color){const s=this.s,truck=kind==='truck',bus=kind==='bus',long=truck||bus,len=truck?13.8:bus?12.4:7.1,w=long?4.6:3.6,h=truck?5.8:bus?4.7:2.7,C=Math.cos(a),S=Math.sin(a);const xy=(f,l,z=0)=>[x+C*f-S*l,y+S*f+C*l,z];const part=(f,l,z,ln,wd,ht,c)=>{const v=[xy(f,l,z),xy(f+ln,l,z),xy(f+ln,l+wd,z),xy(f,l+wd,z)],t=v.map(q=>[q[0],q[1],q[2]+ht]);for(let i=0;i<4;i++){const j=(i+1)%4;if(v[j][1]-v[i][1]-v[j][0]+v[i][0]>.0001)this.surface([v[i],v[j],t[j],t[i]],shade(c,i%2?-28:-13),'#53605f');}this.surface(t,shade(c,21),'#53605f',true);};
 this.soft(x,y,len*.65,w*.95,.38);
 part(-len/2,-w/2,.50,len,w,long?1.5:1.18,color);
 for(const f of [-len*.32,len*.30])for(const l of [-w*.51,w*.43])part(f,l,0,long?1.65:1.12,.55,long?1.38:.86,'#35464a');
 if(truck){part(-len/2,-w/2,1.65,len*.66,w,h-1.65,'#e2e2d1');part(len*.16,-w/2,1.55,len*.34,w,3.3,color);part(len*.43,-w*.39,3.35,.12,w*.78,.95,'#8cbfc3');part(len*.46,-w*.4,1.45,.22,w*.8,.34,'#f3d494');
 if(s>.75&&artMode!=='classic'){part(-len*.43,-w*.52,3.4,len*.48,.07,.48,'#4f827b');part(-len*.43,w*.45,3.4,len*.48,.07,.48,'#4f827b');part(len*.15,-w*.56,2.2,.40,.2,.30,'#34474b');part(len*.15,w*.44,2.2,.40,.2,.30,'#34474b');}
 if(s>1)for(let i=0;i<4;i++)part(-len*.43+i*2,-w*.51,2.0,.10,.08,3.35,'#b9c4b4');}
 else if(bus){part(-len/2,-w/2,1.7,len,w,h-1.7,'#e5d9b3');part(-len*.49,-w*.51,1.72,len*.98,.10,.65,color);part(-len*.49,w*.50,1.72,len*.98,.10,.65,color);for(let i=0;i<5;i++){part(-len*.41+i*2.05,-w*.505,2.9,1.5,.06,1.12,'#466e82');part(-len*.41+i*2.05,w*.50,2.9,1.5,.06,1.12,'#466e82');}part(len*.49,-w*.4,2.7,.09,w*.8,1.4,'#739ea7');part(-len*.31,-w*.27,h,2.2,w*.54,.25,'#bcc9c6');}
 else{part(-len*.26,-w*.43,1.60,len*.49,w*.86,1.08,color);part(len*.20,-w*.37,1.83,.20,w*.74,.57,'#729ba5');part(-len*.24,-w*.37,1.83,.14,w*.74,.57,'#729ba5');for(const l of [-w*.42,w*.25]){part(len*.43,l,.95,.15,w*.16,.25,'#fff0b3');part(-len*.5,l,.95,.12,w*.16,.25,'#bc5147');}if(s>.65){part(len*.46,-w*.24,.72,.11,w*.48,.20,'#405761');part(-len*.513,-w*.16,.77,.11,w*.32,.17,'#f4e7bf');}if(s>.75&&artMode!=='classic'){part(-len*.16,-w*.48,2.16,len*.26,.08,.38,'#7db1bd');part(-len*.16,w*.41,2.16,len*.26,.08,.38,'#7db1bd');part(len*.07,-w*.58,1.73,.30,.19,.23,'#506567');part(len*.07,w*.43,1.73,.30,.19,.23,'#506567');}}
 }
 tag(t,x,y,z,c='#334d4a'){const p=this.p(x,y,z),g=this.g;if(p.x<0||p.x>W||p.y<0||p.y>H)return;const size=clamp(this.s*8,9,13);g.font='700 '+size+'px Arial, sans-serif';g.textAlign='center';g.textBaseline='middle';const ww=g.measureText(t).width+14;const rect={x:p.x-ww/2,y:p.y-9,w:ww,h:18};if(this.labels.some(r=>rect.x<r.x+r.w+4&&rect.x+rect.w+4>r.x&&rect.y<r.y+r.h+3&&rect.y+rect.h+3>r.y))return;this.labels.push(rect);g.fillStyle='#fff9e9f2';g.beginPath();if(g.roundRect)g.roundRect(p.x-ww/2,p.y-9,ww,18,4);else g.rect(p.x-ww/2,p.y-9,ww,18);g.fill();g.fillStyle=c;g.fillText(t,p.x,p.y);}
}
