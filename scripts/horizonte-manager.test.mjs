import test from 'node:test';
import assert from 'node:assert/strict';
import {createWave,advanceWave,waveSnapshot} from '../src/horizonte/order-engine.js';
import {createDistribution,advanceDistribution,dispatchRoute,distributionSnapshot} from '../src/horizonte/distribution.js';
import {createManager,managerPose,managerObjects,managerSnapshot,advanceManager,managerCommand,startManagerChallenge,setManagerSLA,managerDesk,managerBoard,meetingTable,managerRounds,managerName} from '../src/horizonte/manager.js';
import {sectorById,building,obstacles} from '../src/horizonte/cd-layout.js';
const step=(m,w,n)=>{for(let i=0;i<n;i++){advanceWave(w,1);advanceManager(m,w,1)}};
test('Paulo manages a blocked wave without bypassing independent counting',()=>{
 const m=createManager(),w=createWave(),d=createDistribution();
 assert.ok(startManagerChallenge(m,w));assert.equal(startManagerChallenge(m,w),false);
 assert.equal(managerCommand(m,w,'recount',m.challenge.issue),false);
 step(m,w,240);const before=managerSnapshot(m,w,d);
 assert.equal(before.incidents,1);assert.ok(before.alerts.some(a=>a.action==='recount'));assert.ok(before.alerts.some(a=>a.action==='resume'));
 advanceDistribution(d,w,1000);assert.equal(d.stores[0].received,0);
 assert.ok(managerCommand(m,w,'resume',m.challenge.cell));assert.ok(managerCommand(m,w,'recount',m.challenge.issue));
 assert.equal(managerCommand(m,w,'recount',m.challenge.issue),false);
 step(m,w,1000);const after=managerSnapshot(m,w,d);
 assert.equal(after.initialReleased,30);assert.equal(after.closed,1);assert.ok(after.challenge.solved);assert.ok(after.allClosed);
 assert.ok(after.audit.every(a=>a.actor===managerName));assert.equal(after.completed,30);assert.ok(after.onTime<=30);
 advanceDistribution(d,w,12000);assert.equal(distributionSnapshot(d).delivered,90);
 const stock=waveSnapshot(w).stock;assert.equal(stock.total,144);assert.equal(stock.quarantine,18);
 assert.equal(Object.entries(stock).filter(([k])=>k!=='total').reduce((n,[,v])=>n+v,0),144);
});
test('Manager agenda uses real floor corridors, meetings and seated desk work',()=>{
 const m=createManager(),w=createWave(),fixtures=[managerDesk,managerBoard,meetingTable],activities=new Set();let seated=0;
 const duration=managerRounds.reduce((n,r)=>n+r.hold+r.plan.duration,0);
 for(let t=0;t<duration;t+=.1){m.patrol=t;const p=managerPose(m);activities.add(p.activity);if(p.seated)seated++;assert.ok(p.x>building.x0+.4&&p.x<building.x1-.4&&p.y>building.y0+.4&&p.y<building.y1-.4);for(const f of [...fixtures,...obstacles])assert.ok(p.x<f.x0-.35||p.x>f.x1+.35||p.y<f.y0-.35||p.y>f.y1+.35)}
 assert.ok(seated>500);assert.ok(activities.has('Reunião com líderes'));assert.ok(activities.has('Verificação da conferência'));
 for(let i=0;i<6;i++){const r=dispatchRoute(i);for(let j=1;j<r.length;j++){const a=r[j-1],b=r[j],n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])*4);for(let k=0;k<=n;k++){const t=n?k/n:0,x=a[0]+(b[0]-a[0])*t,y=a[1]+(b[1]-a[1])*t;for(const f of fixtures)assert.ok(x<f.x0-1.1||x>f.x1+1.1||y<f.y0-1.1||y>f.y1+1.1)}}}
 const objects=managerObjects(m,w);assert.equal(new Set(objects.map(x=>x.id)).size,objects.length);assert.equal(objects[0].name,managerName);assert.equal(objects[0].role,'Gerente de operações');
});
test('SLA is hypothetical, configurable and never permits quarantine release',()=>{
 const m=createManager(),w=createWave();assert.equal(setManagerSLA(m,0),false);assert.ok(setManagerSLA(m,480));assert.equal(managerSnapshot(m,w).sla,480);assert.equal(managerCommand(m,w,'release-quarantine','HZ-ESM-01-Q'),false);assert.equal(waveSnapshot(w).stock.quarantine,18);
});
