// Quality controls affect drawing only. No changes to time, demand or inventory.
const GRAPHICS=Object.freeze({
 light:{label:'Leve',farMobile:35,farDesktop:45,detail:10,gradientBudget:0,dprMobile:1,dprDesktop:1.35,streetMobile:65,streetDesktop:48,isoMobile:55,isoDesktop:40,grain:0,lights:0},
 auto:{label:'Adaptativo',farMobile:45,farDesktop:59,detail:15,gradientBudget:46,dprMobile:1.5,dprDesktop:2,streetMobile:49,streetDesktop:39,isoMobile:43,isoDesktop:32,grain:22,lights:4},
 balanced:{label:'Equilibrado',farMobile:45,farDesktop:59,detail:15,gradientBudget:40,dprMobile:1.25,dprDesktop:1.7,streetMobile:49,streetDesktop:39,isoMobile:43,isoDesktop:32,grain:20,lights:4},
 cinematic:{label:'Cinemático',farMobile:53,farDesktop:67,detail:19,gradientBudget:100,dprMobile:1.5,dprDesktop:2,streetMobile:50,streetDesktop:34,isoMobile:43,isoDesktop:30,grain:40,lights:7},
 ultra:{label:'Ultra',farMobile:53,farDesktop:75,detail:23,gradientBudget:180,dprMobile:1.65,dprDesktop:2.5,streetMobile:55,streetDesktop:39,isoMobile:55,isoDesktop:39,grain:54,lights:9}
});
let graphicsMode='balanced',graphicsGradients=0,graphicsFrame=0,machineGradients=0;
let autoFactor=1,autoSamples=0,autoCost=0,photoRendering=false;
const highFx=()=>graphicsMode==='cinematic'||graphicsMode==='ultra';
const gfx=()=>GRAPHICS[graphicsMode];
function setGraphics(mode){if(!Object.hasOwn(GRAPHICS,mode))return;graphicsMode=mode;autoFactor=1;autoSamples=0;autoCost=0;const el=$('graphics');if(el)el.value=mode;resize();}
function graphicsBegin(){graphicsGradients=0;machineGradients=0;graphicsFrame++;}
const LIGHT_MODES=['auto','morning','sunset','night'],LIGHT_LABELS={auto:'Luz automática',morning:'Manhã',sunset:'Fim de tarde',night:'Noite'};
function sceneLight(t=S?.t||0,mode=lightMode){
 // One illustrated day per 360 simulated seconds; visual only, independent from clock and stock.
 const hour=mode==='morning'?9:mode==='sunset'?17.5:mode==='night'?22:(6+t/15)%24;
 const dark=clamp((Math.abs(hour-12)-5)/3,0,1),warm=Math.max(0,1-Math.abs(hour-17.5)/3.5,1-Math.abs(hour-6.5)/2.5)*(.85-.35*dark);
 return {hour,dark:ease(dark),warm,phase:hour<6||hour>=19?'Noite':hour>=15.5?'Fim de tarde':hour<10?'Manhã':'Dia',sun:Math.cos((hour-6)/12*Math.PI)};
}
function setLightMode(mode){if(!LIGHT_MODES.includes(mode))return;lightMode=mode;night=mode==='night';townCacheKey='';const e=$('light');e.textContent='◐ '+LIGHT_LABELS[mode];e.setAttribute('aria-pressed',String(mode!=='auto'));if(S)updateUI();}
function setWeather(mode){if(!['dry','rain'].includes(mode))return;weatherMode=mode;townCacheKey='';const el=$('weather');el.textContent=mode==='rain'?'Clima: chuva':'Clima: seco';el.setAttribute('aria-pressed',String(mode==='rain'));if(S&&W&&H)draw();}
$('weather').addEventListener('click',()=>setWeather(weatherMode==='dry'?'rain':'dry'));
function lightNow(){const l=sceneLight();return night&&lightMode==='auto'?{...l,dark:1,warm:0,phase:'Noite'}:l;}
function colorGrade(l=lightNow(),g=ctx,warehouse=false){
 // Color grading and edge shading: one cheap overlay, not a pixel-processing pass.
 if(l.dark>.001){g.fillStyle='rgba(13,28,63,'+(l.dark*(warehouse?.28:.64)).toFixed(3)+')';g.fillRect(0,0,W,H);}
 if(l.warm>.001){g.fillStyle='rgba(255,173,92,'+(l.warm*(warehouse?.08:.13)).toFixed(3)+')';g.fillRect(0,0,W,H);}
 if(highFx()&&artMode!=='pixel'){const glow=g.createRadialGradient(W*.18,H*.18,0,W*.26,H*.25,Math.max(W,H)*.80);glow.addColorStop(0,'rgba(255,218,154,'+(.018+l.warm*.17)+')');glow.addColorStop(1,'#fff1b900');g.fillStyle=glow;g.fillRect(0,0,W,H);}
}
function graphicHash(n){let x=Math.imul(n|0,0x9e3779b1);x^=x>>>16;x=Math.imul(x,0x85ebca6b);x^=x>>>13;return (x>>>0)/4294967295;}
function contactSoft(p,rx,ry,alpha=.35){if(rx<1||ry<.5||p.x+rx<0||p.x-rx>W||p.y+ry<0||p.y-ry>H)return;
 if(graphicsMode==='light'){oval(p,rx,ry,'#263e5033');return;}
 // Radial gradient is transformed into an ellipse; no shadow blur or full-screen filter.
 ctx.save();ctx.translate(p.x,p.y);ctx.scale(rx,ry);const g=ctx.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,'rgba(27,42,49,'+alpha+')');g.addColorStop(.46,'rgba(27,42,49,'+(alpha*.70)+')');g.addColorStop(1,'rgba(27,42,49,0)');ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2);ctx.restore();
}
function materialColor(f){if(!f.shaded||graphicsGradients>=gfx().gradientBudget||f.depth>16||typeof f.color!=='string'||f.color.length!==7)return f.color;
 const b=f.bounds,hh=b.maxY-b.minY,ww=b.maxX-b.minX;if(hh<8||ww<4||hh*ww<100)return f.color;
 graphicsGradients++;const metal=f.material==='steel'||f.material==='paint',m=ctx.createLinearGradient(b.minX,b.minY,b.maxX,b.maxY);
 if(metal){m.addColorStop(0,shade(f.color,40));m.addColorStop(.25,shade(f.color,9));m.addColorStop(.48,f.color);m.addColorStop(.56,shade(f.color,12));m.addColorStop(1,shade(f.color,-36));}
 else {m.addColorStop(0,shade(f.color,25));m.addColorStop(.28,f.color);m.addColorStop(1,shade(f.color,-36));}
 return m;
}
// Stable world-space scuffs, seeded on floor cell coordinates; no per-frame randomness.
function prioritizeMaterials(faces){const budget=gfx().gradientBudget;if(!budget)return;
 const visible=faces.filter(f=>f.material&&f.bounds&&f.depth<16&&typeof f.color==='string'&&f.color.length===7).map(f=>{const b=f.bounds,w=Math.max(0,Math.min(W,b.maxX)-Math.max(0,b.minX)),h=Math.max(0,Math.min(H,b.maxY)-Math.max(0,b.minY));return {f,rank:w*h/(1+f.depth*.08),w,h};}).filter(q=>q.w>4&&q.h>8&&q.rank>120);
 visible.sort((a,b)=>b.rank-a.rank);for(const q of visible.slice(0,budget))q.f.shaded=true;
}
function streetConcrete(a,lo,len){const mode=gfx();if(!mode.grain)return;const y=a.y;
 for(let i=Math.floor(lo/2.5);i<(lo+len)/2.5;i++){const x=i*2.5,d=streetDepth([x]);if(d<1.8||d>Math.min(28,mode.detail*1.7))continue;
  const count=highFx()?5:3;for(let j=0;j<count;j++){const k=i*37+j*11+a.i*97,xx=x+graphicHash(k)*2.1,yy=y-1.65+graphicHash(k+1)*3.3,w=.012+graphicHash(k+2)*.038,l=.07+graphicHash(k+3)*.14;
   streetPlane(xx,yy,l,w,.006,j%2?'#31484221':'#ffffff20');
  }
  // Repeated, subtle rubber traces aligned with travel (not new navigation indicators).
  if(i%2===0){streetPlane(x,y-.62,1.4,.045,.008,'#40524d20');streetPlane(x+.28,y+.59,1.2,.041,.008,'#40524d1c');}
 }
 for(const sign of [-1,1]){const inner=y+sign*1.78,outer=y+sign*3.1;const near=streetProject([streetCam+streetDir*1.2,inner,0]),far=streetProject([streetCam+streetDir*45,inner,0]);if(!Number.isFinite(near.x+far.x))continue;
  // Contact occlusion along actual rack footprint, layered before any equipment.
  const grad=ctx.createLinearGradient(W*.5,streetHorizon,W*.5,H);grad.addColorStop(0,'#24344110');grad.addColorStop(1,'#24344165');
  streetPlane(lo,Math.min(inner,outer),len,Math.abs(outer-inner),.011,grad);
  streetPlane(lo,Math.min(inner,inner+sign*.15),len,.15,.014,'#1f344033');
 }
}
function streetLightPool(x,y){const d=streetDepth([x]);if(d<3||d>34)return;const p=streetProject([x,y,0]);if(p.y>H+80||p.y<streetHorizon)return;const u=streetF/p.d;
 // Soft reflection of a ceiling strip on polished concrete, not a mirror pass.
 ctx.save();ctx.translate(p.x,p.y);ctx.scale(Math.max(2,u*.68),Math.max(1,u*.29));const g=ctx.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,night?'#fff0b95c':'#fffbe344');g.addColorStop(.35,night?'#fff0b92b':'#fffbe31c');g.addColorStop(1,'#fffbe300');ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2);ctx.restore();
}
function streetBeams(a,lo,len){if(!gfx().lights)return;let n=0;const y=a.y;for(let x=Math.floor(lo/6)*6+1.8;x<lo+len;x+=6){const d=streetDepth([x]);if(d<7||d>42||n>=gfx().lights)continue;const top=streetProject([x,y,12.2]),foot=streetProject([x,y,.06]);if(top.y>H||foot.y<0||top.y<-H*.8)continue;
 if(highFx()||night){const g=ctx.createLinearGradient(top.x,Math.max(-H,top.y),foot.x,foot.y);g.addColorStop(0,night?'#fff0b92b':'#fff8df1b');g.addColorStop(.35,night?'#fff1c314':'#fff9eb0d');g.addColorStop(1,'#fff7dd00');streetFace([[x,y-.15,12.15],[x,y+.15,12.15],[x+.8,y+1.2,.1],[x+.8,y-1.2,.1]],g,null,.5,false);}
 if(highFx()&&n<4){for(let k=0;k<4;k++){const seed=Math.floor(x)*31+k*7,xx=x+(graphicHash(seed)-.5)*1.4,yy=y+(graphicHash(seed+1)-.5)*.9,zz=2.2+graphicHash(seed+2)*6+.16*Math.sin(S.t*.7+seed);const p=streetProject([xx,yy,zz]);if(p.d>streetNear&&p.x>0&&p.x<W&&p.y>0&&p.y<H){const r=clamp(streetF/p.d*.012,.55,1.7);oval(p,r,r,night?'#fff5ce5e':'#fff9e23b');}}}
 n++;
 }
}
function graphicsFinish(){if(graphicsMode==='light'){colorGrade(lightNow(),ctx,true);return;}
 // Low-cost color grading: one tint and two radial edge stops, never a pixel filter.
 const g=ctx.createRadialGradient(W*.5,H*.50,Math.min(W,H)*.20,W*.5,H*.47,Math.hypot(W,H)*.57);
 g.addColorStop(0,night?'#27364700':'#fbecd900');g.addColorStop(.72,night?'#1c324b08':'#23465e08');g.addColorStop(1,night?'#15263c42':highFx()?'#193a5233':'#193a5221');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 if(illustrated()&&!night){ctx.fillStyle='#f8d99a0d';ctx.fillRect(0,0,W,H);}
 colorGrade(lightNow(),ctx,true);
}
function isoGroundEffects(){if(graphicsMode==='light')return;
 if(illustrated()&&scale>5){const rx=Math.min(38,W/scale),ry=Math.min(34,H/scale),x0=Math.max(0,Math.floor((camera.x-rx)/3)),x1=Math.min(83,Math.ceil((camera.x+rx)/3)),y0=Math.max(0,Math.floor((camera.y-ry)/3)),y1=Math.min(42,Math.ceil((camera.y+ry)/3));let n=0;
 for(let i=x0;i<x1&&n<270;i++)for(let j=y0;j<y1&&n<270;j++){const k=i*173+j*71,x=i*3+graphicHash(k)*2.6,y=j*3+graphicHash(k+2)*2.6;if(!visible(x,y,.6,.3))continue;n++;poly(plane(x,y,.13+graphicHash(k+3)*.38,.028+graphicHash(k+4)*.08,.028),k%2?'#7e8d8136':'#fff8db45',null);}
 }
 // Long contact shadows under rack rows, drawn below all rack geometry.
 for(const a of S.aisles)for(const row of a.rows){const start=bx(0)-1.15,end=bx(CFG.bays-1)+1.15;if(!visible(start,row.y-.95,end-start,1.9))continue;
  poly(plane(start,row.y-.92,end-start,1.84,.032),'#34465026',null);if(scale>=2.5&&illustrated()){poly(plane(start+.16,row.y+.68,end-start,Math.min(.83,scale*.12),.033),'#3046501c',null);}
  if(highFx()&&scale>3.5){poly(plane(start,row.y-.98,end-start,.17,.034),'#273d4c22',null);poly(plane(start,row.y+.81,end-start,.21,.034),'#273d4c27',null);}

 }
 // Painted concrete, ceiling pool glow and shadow falloff. World-space, no change to the motion engine.
 if(illustrated()&&scale>4&&artMode!=='pixel'){
  let n=0;for(const a of S.aisles){for(let x=24;x<217;x+=18){if(n>=(highFx()?42:20)||!visible(x-4,a.y-1.6,8,3.2))continue;
   const q=P(x,a.y,.041);ctx.save();ctx.translate(q.x,q.y);ctx.rotate(Math.atan2(V,C));ctx.scale(Math.max(1,scale*3.2),Math.max(1,scale*.55));const g=ctx.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,night?'#fff2b334':'#fffbea43');g.addColorStop(.38,night?'#fff4ba16':'#fffbed26');g.addColorStop(1,'#fffbe800');ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2);ctx.restore();n++;
  }}
 }
}
