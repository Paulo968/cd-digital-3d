import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import vm from 'node:vm'
const html=readFileSync(new URL('../public/vila/distrito/index.html',import.meta.url),'utf8'),code=html.split('<script>')[1].split('</script>')[0]
const nodes=new Map(),gradient={addColorStop(){}},painter=new Proxy({measureText:s=>({width:String(s).length*6}),createLinearGradient:()=>gradient,createRadialGradient:()=>gradient},{get:(o,k)=>k in o?o[k]:(()=>{})})
let width=1120,height=690,serial=0
function node(id){if(nodes.has(id))return nodes.get(id);const n={id,style:{},dataset:{},innerHTML:'',textContent:'',value:'',classList:{toggle(){},add(){},remove(){}},addEventListener(){},setAttribute(){},appendChild(c){nodes.set(c.id,c)},querySelector(q){return node(id+q)},getBoundingClientRect(){return{width,height}}};if(id==='map')n.getContext=()=>painter;nodes.set(id,n);return n}
const cx=vm.createContext({window:{devicePixelRatio:3},document:{getElementById:node,querySelectorAll:()=>[],createElement:()=>node('n'+serial++)},performance:{now:()=>0},requestAnimationFrame(){},ResizeObserver:class{observe(){}}})
vm.runInContext(code,cx)
const call=s=>vm.runInContext(s,cx)
const result=call(`(()=>{
 const check=(v,m)=>{if(!v)throw Error(m)};
 const a=S.aisles[0],row=a.rows[0],p0=row.slots[0][1],p1=row.slots[0][2];
 // Use controlled eligible dates on all reserve pallets; isolate FIFO and FEFO conflict.
 for(const r of a.rows)for(const bay of r.slots)for(let l=1;l<bay.length;l++)if(bay[l]){bay[l].receipt=-2;bay[l].expiry=200;}
 const pts=[];for(const r of a.rows)for(let b=0;b<CFG.bays;b++)for(let l=1;l<CFG.levels;l++)if(r.slots[b][l])pts.push({r,b,l,p:r.slots[b][l]});
 const [old,soon,blocked,expired]=pts;old.p.receipt=-50;old.p.expiry=150;soon.p.receipt=-10;soon.p.expiry=20;blocked.p.receipt=-80;blocked.p.expiry=5;blocked.p.status='Q';expired.p.receipt=-90;expired.p.expiry=0;
 a.strategy='FIFO';let d=nearestReserve(a);check(d.row.slots[d.b][d.l]===old.p,'FIFO chooses oldest eligible');
 a.strategy='FEFO';d=nearestReserve(a);check(d.row.slots[d.b][d.l]===soon.p,'FEFO chooses nearest eligible expiry');
 check(!setStockStrategy(a,'FIFO'),'observer cannot change policy');setMode('supervisor');check(setStockStrategy(a,'FIFO')&&a.strategy==='FIFO','supervisor changes policy');
 resetState();let extended=0,high=0,scans=0,checks=0,transMax=0;
 for(let tick=0;tick<24000;tick++){step(.05);for(const e of S.fleet){
   check(Number.isFinite(e.extension+e.wheelDistance),'finite motion');
   if(e.type==='reach'){check(e.extension>=0&&e.extension<=.720001,'bounded carriage');if(e.extension>.01){extended++;check(e.step?.kind!=='move'&&e.step?.kind!=='turn','independent carriage, stationary vehicle');}if(e.step?.kind==='move')check(e.lift<=.121,'travel after lowering carriage');high=Math.max(high,e.lift);}
   else{check(e.extension===0,'only reach truck extends');if(e.type==='trans')transMax=Math.max(transMax,e.lift);}
  }if(tick%200===0){check(inventoryCheck(true).ok,'inventory');check(checkLoads().ok,'loads');}}
 check(extended>0&&high>5&&transMax<=.11,'real distinct machine behavior');
 for(const e of S.fleet)scans+=e.scans;
 for(const c of S.cells)checks+=c.packer.scans;
 check(scans>0&&checks>0&&S.rf.length>0&&S.rf.length<=120,'RF reconciled and bounded');
 const shipped=[...S.archive.values()].map(v=>v.p).filter(p=>p.sku===-1);
 check(shipped.length>0&&shipped.every(p=>p.contents.length===6&&p.contents.reduce((n,x)=>n+x.units,0)===p.units&&p.contents.every(x=>x.lot&&x.sourceId>0&&Number.isFinite(x.expiry))),'batch provenance preserved on shipped pallet');
 check(S.cells.every(c=>c.picker.scans===c.picked&&c.packer.completed===c.packer.scans),'actual productivity');
 return{extended,high,transMax,scans,checks,departed:S.departures,inventory:inventoryCheck(true),shipped:shipped.length}
})()`)
assert(result.inventory.ok)
for(const size of [[1120,690],[390,470]]){[width,height]=size;for(const mode of ['light','balanced','cinematic']){call('setGraphics("'+mode+'");equipmentCamera("front");draw();equipmentCamera("trans");draw();equipmentCamera("reach");draw()')}}
console.log('PASS: distinct articulated machines, FIFO/FEFO eligibility, source batch provenance, automatic RF and productivity, close-up rendering desktop/mobile',result)
