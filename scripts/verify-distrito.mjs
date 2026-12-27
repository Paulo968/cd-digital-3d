// Headless test for the standalone fictional simulation, with no browser or dependencies.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import vm from 'node:vm'

const html = readFileSync(new URL('../public/vila/distrito/index.html', import.meta.url), 'utf8')
const code = html.split('<script>')[1]?.split('</script>')[0]
assert(code, 'Script not found')
const nodes = new Map()
function element(id) {
  if (nodes.has(id)) return nodes.get(id)
  const el = {
    id, style: {}, dataset: {}, innerHTML: '', textContent: '',
    classList: { toggle() {}, add() {}, remove() {} },
    addEventListener() {}, setAttribute() {},
    getContext: id === 'map' ? () => ({}) : undefined,
    appendChild(child) { nodes.set(child.id, child) },
    querySelector(selector) { return element(`${id}${selector}`) },
  }
  nodes.set(id, el)
  return el
}
const context = vm.createContext({
  window: { devicePixelRatio: 1 },
  document: { getElementById: element, querySelectorAll: () => [], createElement: () => element(Symbol()) },
  performance: { now: () => 0 },
  requestAnimationFrame() {},
  ResizeObserver: class { observe() {} },
})
// Use string IDs for mock nodes created by the fleet controls.
let created = 0
context.document.createElement = () => element(`mock-${created++}`)
vm.runInContext(code, context)
const snapshot = vm.runInContext(`(() => {
  let maxLift = 0, minSeparation = Infinity;
  for (let tick = 0; tick < 24000; tick++) {
    step(.05);
    if (tick % 100 === 0 && !inventoryCheck(true).ok) throw Error('Inventory not conserved at ' + S.t);
    for (const e of S.fleet) {
      if (!Number.isFinite(e.x + e.y + e.a + e.lift)) throw Error('Non-finite machine transform');
      maxLift = Math.max(maxLift, e.lift);
    }
    if(tick % 4 === 0) for (let i=0;i<S.fleet.length;i++) for(let j=i+1;j<S.fleet.length;j++) {
      minSeparation = Math.min(minSeparation,dist(S.fleet[i],S.fleet[j]));
    }
  }
  return { ...window.campusDiagnostics.snapshot(), maxLift, minSeparation };
})()`,context)
assert.equal(snapshot.capacity,23040)
assert.equal(snapshot.area,32000)
assert.equal(snapshot.fleet,42)
for(const cell of snapshot.cells) {
  assert(cell.received > 0 && cell.stored > 0 && cell.picked > 0 && cell.replen > 0 && cell.shipped > 0, JSON.stringify(cell))
}
assert(snapshot.maxLift >= 5)
assert(snapshot.minSeparation > 2.5, 'Simulated machine centers approached too closely')
assert(snapshot.inventory.ok)
delete snapshot.fleetState
console.log('PASS: 24,000 fixed steps (20 simulated minutes)', snapshot)

// Supervisor challenges affect stock, task availability and staffing, not just UI.
const scenario=vm.runInContext(`(() => {
 resetState();
 const c=S.cells[0], a=c.aisles[1], r=a.r;
 const run=seconds=>{for(let t=0;t<seconds;t+=.05){step(Math.min(.05,seconds-t));if(Math.round(t*20)%100===0&&!inventoryCheck(true).ok)throw Error('Scenario stock drift');}};
 const ensure=(condition,msg)=>{if(!condition)throw Error(msg);};
 run(4);ensure(requestMaintenance(a),'request maintenance');ensure(r.maintenance==='requested','request state');
 const qid=blockQuality(a), q=S.quarantine.get(qid);ensure(qid&&q.p.status==='Q','quality hold');
 ensure(!approveQuality(a),'cannot release without inspection');ensure(inspectQuality(a),'request inspection');ensure(!approveQuality(a),'cannot release early');
 const loc=lookupWms(String(qid));ensure(loc?.p===q.p&&lookupWms(loc.location)?.p===q.p,'lookup ID and address');
 urgentWave(c);ensure(c.aisles.reduce((n,v)=>n+v.urgent,0)===36,'urgent wave');
 queueTrucks(c);ensure(c.queue===3,'truck arrival queue');
 ensure(toggleReinforcement(c)&&toggleReinforcement(S.cells[1]),'allocate both operators');ensure(!toggleReinforcement(S.cells[2]),'pool limit');
 togglePicking(c);const stoppedCount=c.picked;run(45);ensure(c.picked===stoppedCount,'picking pause effective');
 ensure(lookupWms(String(qid))?.p.status==='Q','quality hold preserved during flow');ensure(approveQuality(a)&&q.p.status==='L','inspection approved');ensure(S.quarantine.size===0,'release removes hold');
 while(r.maintenance==='requested'&&S.t<180)run(5);
 ensure(r.maintenance==='stopped'&&!r.busy&&!r.load,'machine stops with no load');const xy=[r.x,r.y];run(15);ensure(xy[0]===r.x&&xy[1]===r.y&&!r.busy,'maintenance holds position');
 ensure(startRepair(a),'repair starts');run(15);ensure(r.maintenance==='repairing','repair duration');run(16);ensure(!r.maintenance,'repair completion');
 togglePicking(c);run(90);ensure(c.picked>stoppedCount,'picking resumed');ensure(c.aisles.reduce((n,v)=>n+v.urgent,0)<36,'urgent work progresses');
 ensure(toggleReinforcement(c)&&S.boosts===1,'return operator');ensure(toggleReinforcement(S.cells[2])&&S.boosts===2,'reassign operator');
 run(920);
 ensure(c.queue===0,'extra truck queue drains');ensure(S.archive.size>0,'movement archive');const [id,arch]=S.archive.entries().next().value;ensure(lookupWms(String(id)).p===arch.p,'archived pallet searchable');
 ensure(S.cells.every(c=>c.received>0&&c.picked>0&&c.shipped>0),'all sectors still run');ensure(inventoryCheck(true).ok,'final inventory conserved');
 return {time:S.t,received:S.received,stored:S.stored,picked:S.picked,shipped:S.shipped,departures:S.departures,urgentRemaining:c.aisles.reduce((n,v)=>n+v.urgent,0),queue:c.queue,held:S.quarantine.size,poolUsed:S.boosts,archived:S.archive.size,inventory:inventoryCheck(true)};
})()`,context)
console.log('PASS: leadership scenarios, maintenance, quality, WMS, staffing and priority',scenario)
