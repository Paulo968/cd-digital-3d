import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import vm from 'node:vm'
const html=readFileSync(new URL('../public/vila/distrito/index.html',import.meta.url),'utf8')
const code=html.split('<script>')[1].split('</script>')[0]
const nodes=new Map();let k=0
function node(id){if(nodes.has(id))return nodes.get(id);const n={id,style:{},dataset:{},innerHTML:'',textContent:'',value:'',classList:{toggle(){},add(){},remove(){}},addEventListener(){},setAttribute(){},appendChild(c){nodes.set(c.id,c)},querySelector(q){return node(id+q)}};if(id==='map')n.getContext=()=>({});nodes.set(id,n);return n}
const ctx=vm.createContext({window:{devicePixelRatio:1},document:{getElementById:node,querySelectorAll:()=>[],createElement:()=>node('m'+k++)},performance:{now:()=>0},requestAnimationFrame(){},ResizeObserver:class{observe(){}}})
vm.runInContext(code,ctx)
const result=vm.runInContext(`(()=>{
 const ensure=(v,m)=>{if(!v)throw Error(m)};
 resetState();S.loads=[];S.loadSerial=0;S.nextLoadWave=1e9;
 ensure(!addLoad({destination:'Goiânia',volumes:7}),'invalid volumes rejected');
 ensure(!addLoad({destination:'unknown',volumes:6}),'invalid destination rejected');
 const ordinary=addLoad({destination:'Goiânia',volumes:12,sector:0,deadline:480});
 const urgent=addLoad({destination:'Brasília',volumes:6,sector:0,deadline:360});
 const later=addLoad({destination:'Rio Verde',volumes:18,arrival:60,deadline:300});
 ensure(!priorityLoad(urgent.id),'observer cannot modify priority');
 const before=JSON.stringify({t:S.t,inventory:inventoryCheck(true),count:S.loads.length});
 setMode('supervisor');ensure(before===JSON.stringify({t:S.t,inventory:inventoryCheck(true),count:S.loads.length}),'role switch changed operation');
 ensure(priorityLoad(urgent.id),'supervisor changes priority');
 for(let t=0;t<1200;t+=.1){
   step(.1);
   if(Math.round(t*10)%20===0){ensure(inventoryCheck(true).ok,'stock discrepancy');ensure(checkLoads().ok,'load invariant violation');}
   if(S.t<60)ensure(later.dock===null,'truck entered before scheduled arrival');
   if(S.t<1)ensure(urgent.dock===0&&ordinary.dock===null,'priority or reservation failed');
   for(const l of S.loads)if(l.departed)ensure(l.loaded===l.volumes&&l.checked===l.volumes&&l.picked===l.volumes,'departure before complete conference');
 }
 ensure(urgent.departed&&ordinary.departed&&later.departed,'all planned trucks depart');
 ensure(urgent.departedAt<ordinary.departedAt,'priority did not precede ordinary');
 ensure(S.departures===3&&S.dispatchedUnits===(6+12+18)*4&&S.shipped===(6+12+18)/6,'outbound quantities mismatched');
 for(const l of S.loads)for(const id of l.palletIds){const p=S.archive.get(id)?.p;ensure(p&&p.loadId===l.id&&p.volumeIds.length===6,'pallet trace missing');}
 setMode('observer');ensure(!isSupervisor(),'observer switch');ensure(checkLoads().ok&&inventoryCheck(true).ok,'final invariants');
 return {departures:S.departures,dispatchedUnits:S.dispatchedUnits,loads:S.loads.map(l=>({id:l.id,volumes:l.volumes,dock:l.dock,departedAt:l.departedAt,loaded:l.loaded}))};
})()`,ctx)
assert.equal(result.departures,3);console.log('PASS: order volumes, scheduling, dock reservation, priority, conference, exact outbound units and pallet trace',result)
