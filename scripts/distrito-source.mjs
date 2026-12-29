import { readFileSync } from 'node:fs'
const root=new URL('../src/distrito/',import.meta.url)
const chunks=['01-simulation.js','visual-atlas-data.js','visual-atlas.js','02-warehouse-renderer.js','03-graphics.js','04-legacy-street.js','05-city-network.js','06-city-painter.js','07-city-scene.js','07a-campus.js','07b-flow-view.js','08-interface.js']
export function distritoCode(){return chunks.map(name=>readFileSync(new URL(name,root),'utf8')).join('\n\n')}
export function distritoHTML(){
 const template=readFileSync(new URL('../public/vila/distrito/index.html',import.meta.url),'utf8')
 const css=readFileSync(new URL('interface.css',root),'utf8')
 if(!template.includes('<!-- DISTRITO_STYLE -->')||!template.includes('<!-- DISTRITO_SCRIPT -->'))throw Error('Missing Distrito assembly markers')
 return template.replace('<!-- DISTRITO_STYLE -->',()=>'<style>\n'+css+'</style>').replace('<!-- DISTRITO_SCRIPT -->',()=>'<script>\n'+distritoCode()+'</script>')
}
