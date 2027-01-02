import * as T from 'three';
import {limousineModel,visitorPersonModel} from './visitor-model.js';
// Four reusable instanced geometries, separated by surface finish so no
// per-frame geometry or material creation is needed.
export function createVisitorRenderer(scene){
 const geometries={box:new T.BoxGeometry(1,1,1),oval:new T.SphereGeometry(.5,12,8),rod:new T.CylinderGeometry(.5,.5,1,10),flare:new T.CylinderGeometry(.5,.24,1,10)};
 const finishes={plain:new T.MeshLambertMaterial(),paint:new T.MeshPhongMaterial({shininess:75,specular:'#9fa6a5'}),chrome:new T.MeshPhongMaterial({shininess:100,specular:'#e8f4fc'}),glass:new T.MeshPhongMaterial({shininess:90,specular:'#b7deec'}),balloon:new T.MeshPhongMaterial({shininess:45,specular:'#f0f0e5'})};
 const group=new T.Group(),batches=new Map(),obj=new T.Object3D(),col=new T.Color(),axis=new T.Vector3(),up=new T.Vector3(0,1,0);scene.add(group);
 function batch(kind,finish){
  const key=kind+'/'+finish;if(!batches.has(key)){
   const m=new T.InstancedMesh(geometries[kind],finishes[finish],768);m.count=0;m.frustumCulled=false;m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.castShadow=false;m.receiveShadow=false;group.add(m);batches.set(key,m);
  }return batches.get(key);
 }
 function draw(actors,groundHeight,wind){
  for(const m of batches.values())m.count=0;
  for(const a of actors){
   const isCar=a.kind==='limousine',parts=isCar?limousineModel(a):visitorPersonModel(a,wind),
    yaw=a.a||0,cos=Math.cos(yaw),sin=Math.sin(yaw),base=groundHeight(a.x,a.y)+(a.z||0),
    // Do not scale ordinary spectators; the performer fades inside the car and at the end.
    fade=isCar?1:Math.min(1,Math.max(.005,a.fade??1));
   if(fade<.025)continue;
   for(const p of parts){
    const m=batch(p.kind,p.finish||'plain');if(m.count>=m.instanceMatrix.count)continue;
    const [x,y,z]=p.center.map(v=>v*fade),[l,w,h]=p.size.map(v=>Math.max(.001,v*fade));
    obj.position.set(a.x+x*cos-y*sin,base+z,-(a.y+x*sin+y*cos));
    if(p.axis){
     const [u,v,k]=p.axis;axis.set(u*cos-v*sin,k,-(u*sin+v*cos)).normalize();obj.quaternion.setFromUnitVectors(up,axis);
     const diameter=p.kind==='flare'?Math.max(l,(p.tip||p.size[0])*fade):l;
     obj.scale.set(diameter,h,diameter);
    }else{obj.rotation.set(0,yaw+(p.yaw||0),0);obj.scale.set(l,h,w)}
    obj.updateMatrix();m.setMatrixAt(m.count,obj.matrix);col.set(p.color);m.setColorAt(m.count++,col);
   }
  }
  for(const m of batches.values()){m.visible=m.count>0;m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true}
 }
 return {draw};
}
