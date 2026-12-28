import { distritoHTML } from './distrito-source.mjs'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import vm from 'node:vm'
const html=distritoHTML()
const code=html.split('<script>')[1].split('</script>')[0]
assert(html.includes('id="graphics"'))
const nodes=new Map(), gradient={addColorStop(){}}
const painter=new Proxy({measureText:s=>({width:String(s).length*6}),createLinearGradient:()=>gradient,createRadialGradient:()=>gradient}, {get:(o,k)=>k in o?o[k]:(()=>{})})
let width=1120,height=690,clock=0,created=0
function node(id){if(nodes.has(id))return nodes.get(id);const n={id,style:{},dataset:{},innerHTML:'',textContent:'',value:'',classList:{toggle(){},add(){},remove(){}},addEventListener(){},setAttribute(){},appendChild(c){nodes.set(c.id,c)},querySelector(q){return node(id+q)},getBoundingClientRect(){return {width,height}}};if(id==='map')n.getContext=()=>painter;nodes.set(id,n);return n}
const context=vm.createContext({window:{devicePixelRatio:3},document:{getElementById:node,querySelectorAll:()=>[],createElement:tag=>{const n=node('temp'+created++);if(tag==='canvas'){n.getContext=()=>painter;n.toDataURL=()=>'';}return n}},performance:{now:()=>clock+=45},requestAnimationFrame(){},ResizeObserver:class{observe(){}}})
vm.runInContext(code,context)
const call=s=>vm.runInContext(s,context)
call('streetSelect(1)');const before=call('JSON.stringify(inventoryCheck(true))')
const signature=()=>call('JSON.stringify({t:S.t,selected,streetIndex,inventory:inventoryCheck(true),fleet:S.fleet.map(e=>[e.x,e.y,e.lift,e.task,e.load?.id])})')
const initial=signature();let prior=0
for(const mode of ['light','auto','balanced','cinematic','ultra']){
 call('setGraphics("'+mode+'");draw()')
 assert.equal(call('graphicsMode'),mode);assert.equal(signature(),initial)
 const n=call('streetDrawn');assert(n>=prior);prior=n
 assert(call('graphicsGradients<=gfx().gradientBudget'))
 assert(call('DPR<=gfx().dprDesktop'))
}
call('setGraphics("invalid")');assert.equal(call('graphicsMode'),'ultra')
width=390;height=470
for(const mode of ['light','auto','balanced','cinematic','ultra']){
 call('setGraphics("'+mode+'");night=true;draw();streetDir*=-1;streetCam=streetAisle().r.x-streetDir*7;draw();streetDir*=-1;streetCam=streetAisle().r.x-streetDir*7;night=false')
 assert(call('DPR<=gfx().dprMobile'));assert.equal(signature(),initial)
}
call('streetExit();resetCam();draw()')
assert.equal(call('JSON.stringify(inventoryCheck(true))'),before)
call('streetSelect(2);setGraphics("balanced");for(let t=0;t<150;t+=.05)step(.05);draw()')
assert(call('inventoryCheck(true).ok'));assert(call('S.received>0'))
// Live draws must preserve operations and the selected view. The legacy aisle camera intentionally eases during draw.
assert(!html.includes('id="photo4k"'));assert(!html.includes('id="photoStatus"'));assert(!code.includes("renderPhoto4K"))
for(const view of ['resetCam();','openFlow(3);','openFlow(0,"fit");','openFlow(0);selected=S.cells[0].fi.id;flowToggleFollow();','openTown(true);','streetSelect(1);']){
 call(view+'setGraphics("balanced");draw()')
 const old=call('JSON.stringify({t:S.t,graphicsMode,W,H,DPR,camera,townCam,streetFollow,selected,flowMode,flowLayout,flowAnchorCell,flowManualCenter,flowZoom,flowPanX,flowPanY,follow,inventory:inventoryCheck(true),town:townSummary()})')
 call('draw()')
 assert.equal(call('JSON.stringify({t:S.t,graphicsMode,W,H,DPR,camera,townCam,streetFollow,selected,flowMode,flowLayout,flowAnchorCell,flowManualCenter,flowZoom,flowPanX,flowPanY,follow,inventory:inventoryCheck(true),town:townSummary()})'),old)
}
call('resetCam();setGraphics("auto");for(let i=0;i<48;i++)adaptiveSample(100,43)')
assert(call('autoFactor<1&&autoFactor>=.70'))
assert(call('DPR<=gfx().dprMobile'))
call('for(let i=0;i<200;i++)adaptiveSample(1,43)')
assert.equal(call('autoFactor'),1)
console.log('PASS: five graphics modes, adaptive resolution, all live views, retired photo control, desktop/mobile, day/night, camera and operations unchanged.')
