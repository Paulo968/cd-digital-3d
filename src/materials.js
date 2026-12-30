import * as T from 'three';
// Original tileable procedural PBR surfaces: high resolution, color + relief.
// Deterministic textures; no external requests or copyrighted image assets.
export function surface(kind,renderer){
 const size=1024,c=document.createElement('canvas');c.width=c.height=size;const ctx=c.getContext('2d'),image=ctx.createImageData(size,size),b=document.createElement('canvas');b.width=b.height=size;const bg=b.getContext('2d'),relief=bg.createImageData(size,size);let seed=441;
 const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){const i=(y*size+x)*4,r=rand(),f=Math.sin(x*.049+Math.sin(y*.017)*2)*Math.sin(y*.039),grain=(r-.5)*12;let v,base;
 if(kind==='concrete'){base=[206,207,201];v=grain+f*8+Math.sin(x*.013+y*.015)*4;}
 else if(kind==='paper'){base=[222,195,154];v=grain+Math.sin(x*.15)*2+Math.sin(y*.12)*2;}
 else if(kind==='metal'){base=[205,211,214];v=(Math.sin(y*.74)*2.5)+(r-.5)*7;}
 else if(kind==='wall'){base=[230,232,225];v=grain*.45+Math.sin(x*.20)*1.6;}
 else if(kind==='wood'){base=[211,174,123];v=Math.sin(y*.105+Math.sin(x*.022)*2.2)*9+grain;}
 else if(kind==='fabric'){base=[227,229,227];v=(Math.sin(x*1.57)+Math.sin(y*1.57))*4+grain*.4;}
 else{base=[212,215,211];v=grain+Math.sin(x*.7)*2;}
 for(let k=0;k<3;k++)image.data[i+k]=base[k]+v;image.data[i+3]=255;const h=128+v*2;relief.data[i]=relief.data[i+1]=relief.data[i+2]=h;relief.data[i+3]=255;}
 ctx.putImageData(image,0,0);bg.putImageData(relief,0,0);
 if(kind==='concrete'){for(let i=0;i<500;i++){const x=rand()*size,y=rand()*size;ctx.fillStyle='rgba(72,78,75,.10)';ctx.fillRect(x,y,1+rand()*3,1+rand()*2);} }
 if(kind==='wood'){ctx.globalAlpha=.16;ctx.strokeStyle='#6c492d';for(let i=0;i<75;i++){let y=rand()*size;ctx.beginPath();ctx.moveTo(0,y);ctx.bezierCurveTo(300,y+rand()*8,700,y-rand()*6,size,y);ctx.stroke();}}
 const make=(canvas,color)=>{const t=new T.CanvasTexture(canvas);if(color)t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());return t;};
 return {map:make(c,true),bumpMap:make(b,false)};
}
export function projectMaterials(root,renderer){
 const surfaces=Object.fromEntries(['concrete','paper','metal','wall','wood','fabric','rubber'].map(k=>[k,surface(k,renderer)])),cache=new Map();
 root.updateMatrixWorld(true);root.traverse(o=>{if(!o.isMesh||Array.isArray(o.material))return;const name=o.material.name||'';let kind,scale=1;
 if(/Concreto polido|Pátio • concreto/.test(name)){kind='concrete';scale=.7;}
 else if(/Papelão/.test(name)){kind='paper';scale=2.3;}
 else if(/Palete • madeira/.test(name)){kind='wood';scale=1.6;}
 else if(/Parede •/.test(name)){kind='wall';scale=.9;}
 else if(/Aço|Estrutura • azul|Travessa • laranja|Baú • alumínio/.test(name)){kind='metal';scale=2;}
 else if(/Uniforme|Colete/.test(name)&&!/Faixa/.test(name)){kind='fabric';scale=4;}
 else if(/Borracha • Banda|Borracha • Pneu|Borracha • porta/.test(name)){kind='rubber';scale=4;}
 if(!kind)return;
 // dominant normal triplanar UV projection, including vertical surfaces.
 o.geometry=o.geometry.clone();const p=o.geometry.attributes.position,n=o.geometry.attributes.normal,uv=new Float32Array(p.count*2);for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),a=Math.abs(n.getX(i)),b=Math.abs(n.getY(i)),c=Math.abs(n.getZ(i));uv[2*i]=(a>=b&&a>=c?z:x)*scale;uv[2*i+1]=(b>=a&&b>=c?z:y)*scale;}o.geometry.setAttribute('uv',new T.BufferAttribute(uv,2));
 let m=cache.get(o.material);if(!m){m=o.material.clone();const tex=surfaces[kind];m.map=tex.map;m.bumpMap=tex.bumpMap;m.bumpScale=kind==='concrete'?.018:kind==='fabric'?.009:.005;m.roughness=kind==='metal'?.52:kind==='paper'?.92:.8;cache.set(o.material,m);}o.material=m;
 });return surfaces;
}
