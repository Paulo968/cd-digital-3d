// Rigid articulated joints reconstructed from the original Blender mesh islands.
// Keep the exact faces, PPE and silhouette; do not replace the characters with primitives.
import * as T from 'three';
const pivot=(parent,x,y,z)=>{const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g;};
function islands(mesh){
 const g=mesh.geometry,p=g.attributes.position,n=p.count,index=g.index?.array||Array.from({length:n},(_,i)=>i),parent=Array.from({length:n},(_,i)=>i),weld=new Map();
 const find=i=>{while(parent[i]!==i){parent[i]=parent[parent[i]];i=parent[i];}return i;};
 const join=(a,b)=>{parent[find(a)]=find(b);};
 for(let i=0;i<n;i++){const key=[p.getX(i),p.getY(i),p.getZ(i)].map(x=>Math.round(x*10000)).join(',');if(weld.has(key))join(i,weld.get(key));else weld.set(key,i);}
 for(let i=0;i<index.length;i+=3){join(index[i],index[i+1]);join(index[i],index[i+2]);}
 const groups=new Map();for(let i=0;i<index.length;i+=3){const k=find(index[i]);if(!groups.has(k))groups.set(k,[]);groups.get(k).push(index[i],index[i+1],index[i+2]);}
 return [...groups.values()];
}
function split(mesh,rig){
 const g=mesh.geometry,p=g.attributes.position,material=mesh.material,name=material.name||'',batches=new Map();
 for(const ids of islands(mesh)){let min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];for(const i of ids){const q=[p.getX(i),p.getY(i),p.getZ(i)];for(let k=0;k<3;k++){min[k]=Math.min(min[k],q[k]);max[k]=Math.max(max[k],q[k]);}}
  const x=(min[0]+max[0])/2,y=(min[1]+max[1])/2,z=(min[2]+max[2])/2,side=x<0?'L':'R';let key='body';
  if(y<.77&&(/Calça|Botina|Carvão|refletiva/.test(name)))key='leg'+side;
  else if((/Pele|Luvas/.test(name)&&y<1.49&&Math.abs(x)>.09)||(/Uniforme • Azul/.test(name)&&Math.abs(x)>.23))key='arm'+side;
  else if(/Painel digital|Luz • Freio/.test(name)||(/Pintura • Azul noite/.test(name)&&Math.abs(x)>.06&&z>.15))key='armR';
  if(!batches.has(key))batches.set(key,[]);batches.get(key).push(...ids);
 }
 for(const [key,ids] of batches){const target=rig[key]||rig.body,geo=new T.BufferGeometry(),map=new Map(),newIndices=[],attrs={};for(const [name,a] of Object.entries(g.attributes))attrs[name]=[];
 for(const i of ids){if(!map.has(i)){map.set(i,map.size);for(const [name,a] of Object.entries(g.attributes)){for(let j=0;j<a.itemSize;j++){let value=a.array[i*a.itemSize+j];if(name==='position'&&key!=='body')value-=target.position.getComponent(j);attrs[name].push(value);}}}newIndices.push(map.get(i));}
 for(const [name,values] of Object.entries(attrs)){const a=g.attributes[name];geo.setAttribute(name,new T.BufferAttribute(new a.array.constructor(values),a.itemSize,a.normalized));}geo.setIndex(newIndices);geo.computeBoundingSphere();target.add(new T.Mesh(geo,material));
 }
}
export function articulate(person){
 if(!person)return null;const head=person.children.find(x=>x.name.startsWith('Cabeça'));const body=person.children.find(x=>x!==head);if(!head||!body)return null;
 const rig={body:new T.Group(),head,person,base:person.position.clone(),yaw:person.rotation.y};
 person.add(rig.body);for(const [key,x,y] of [['legL',-.097,.87],['legR',.097,.87],['armL',-.22,1.36],['armR',.22,1.36]])rig[key]=pivot(person,x,y,0);
 body.traverse(m=>{if(m.isMesh)split(m,rig);});person.remove(body);rig.headBase=head.rotation.clone();return rig;
}
export function act(rig,position,yaw,mode,t,reach=0){
 if(!rig)return;const {person,head,armL,armR,legL,legR}=rig,walking=mode==='walk'||mode==='push'||mode==='carry',cycle=Math.sin(t*10),stride=walking?cycle*.35:0;
 person.position.set(position[0], walking?Math.abs(cycle)*.025:0,position[1]);person.rotation.y=yaw;
 legL.rotation.x=stride;legR.rotation.x=-stride;armL.rotation.x=mode==='carry'?-.75:mode==='push'?-.32:walking?-stride*.65:reach*.42;
 armR.rotation.x=mode==='carry'?-.75:mode==='push'?-.32:walking?stride*.45:reach*.55;
 armL.rotation.z=mode==='pick'?-.07*reach:0;armR.rotation.z=mode==='pick'?.07*reach:0;
 head.rotation.copy(rig.headBase);head.rotation.x+=mode==='scan'? .16+.08*Math.sin(t*5):mode==='pick'?.10*reach:0;
 head.rotation.y+=walking?.05*Math.sin(t*4):.06*Math.sin(t*2);
}
