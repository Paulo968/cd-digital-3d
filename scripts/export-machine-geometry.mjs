import fs from 'node:fs'
import vm from 'node:vm'
const file=fs.readFileSync(new URL('../src/distrito/02-warehouse-renderer.js',import.meta.url),'utf8')
const fn=file.slice(file.indexOf('function machineParts('),file.indexOf('function isoMachine('))
const context=vm.createContext({scale:10,S:{t:0},illustrated:()=>true,clamp:(x,a,b)=>Math.max(a,Math.min(x,b)),shade:(c,n)=>'#'+[1,3,5].map(i=>Math.max(0,Math.min(255,parseInt(c.slice(i,i+2),16)+n)).toString(16).padStart(2,'0')).join('')})
vm.runInContext(fn,context)
const shapes=vm.runInContext(`Object.fromEntries([['front','#e67e47'],['reach','#47a6d4'],['trans','#f4c344']].map(([type,color])=>{
 const boxes=[],wheels=[],heads=[];machineParts({type,color,lift:0,extension:0},(...x)=>boxes.push(x),(...x)=>wheels.push(x),(...x)=>heads.push(x),true,'body');return[type,{boxes,wheels,heads}]}))`,context)
fs.writeFileSync(process.argv[2]||'/tmp/horizonte-machine-geometry.json',JSON.stringify(shapes))
