// Reveal only when the real initial work has completed. Animation does not
// control the timing; a cached visit can finish immediately.
export const startupStages=Object.freeze(['menu','architecture','alternate','warehouse','route','frame']);
export function createStartupGate({progress=()=>{},ready=()=>{},error=()=>{}}={}){
 const completed=new Set();let state='loading',reason='';
 const snapshot=()=>({state,reason,completed:[...completed],total:startupStages.length,assets:['architecture','alternate','warehouse'].filter(x=>completed.has(x)).length});
 function mark(stage){
  if(state!=='loading'||!startupStages.includes(stage)||completed.has(stage))return false;
  // The first valid frame has to be drawn after URL scene selection.
  if(stage==='frame'&&(!completed.has('route')||!completed.has('menu')||!['architecture','alternate','warehouse'].every(x=>completed.has(x))))return false;
  completed.add(stage);const data=snapshot();progress(data);
  if(completed.size===startupStages.length){state='ready';ready(snapshot())}
  return true;
 }
 function fail(message){if(state!=='loading')return false;state='error';reason=message;error(message);return true}
 return {mark,fail,snapshot,get pending(){return state==='loading'},get failed(){return state==='error'}};
}
