// Local visits are transient: preserve the exact map position rather than loading the whole region.
export const sceneViews=new Set(['bridge-night','mystery-station','mystery-river','river','aircraft','airport','ipe','camila-home','theatre']);
export const isSceneView=view=>sceneViews.has(view);
export const isHomeView=view=>view==='ipe'||view==='camila-home';
export const homeCity=view=>view==='camila-home'?'rialma':'ceres';
export function rememberSceneReturn(saved,from,to,camera,extras={}){
 if(!isSceneView(to))return null;
 if(isSceneView(from))return saved;
 return camera?{view:from,cam:{...camera},...extras}:null
}
// The outer margin of the viewport is a reliable exit even on a narrow mobile screen.
// Dragging or pinching never qualifies as an outside tap.
export function outsideSceneTap(view,x,y,w,h){
 if(!isSceneView(view)||isHomeView(view)||view==='theatre'||w<=0||h<=0)return false;
 return x<w*.17||x>w*.83||y<h*.24||y>h*.76
}
export const regionalDetail=scale=>scale<.18?'regional':'local';

