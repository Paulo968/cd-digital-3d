// A visit is registered when its scene starts, never just by opening the list.
export function mountDiscoveries(root){
 const key='horizonte.visitas.v1';
 const entries=[...root.querySelectorAll('[data-egg]')];
 const ids=new Set(entries.map(b=>b.dataset.egg));
 const seen=new Set();
 function paint(){
  root.querySelector('#visit-count').textContent=seen.size+' de '+entries.length+' visitas';
  for(const b of entries){
   const visited=seen.has(b.dataset.egg);
   b.classList.toggle('visited',visited);
   b.querySelector('.visit-action').textContent=visited?'✓ Rever':'Ver';
  }
 }
 function read(){
  try{
   const value=JSON.parse(localStorage.getItem(key));
   if(Array.isArray(value))for(const id of value)if(ids.has(id))seen.add(id);
  }catch{} // Private browsing can limit the diary to this page.
 }
 read();paint();
 return id=>{
  if(!ids.has(id)||seen.has(id))return;
  read();seen.add(id);paint();
  try{localStorage.setItem(key,JSON.stringify([...seen]))}catch{}
 };
}
