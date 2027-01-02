// Move the existing controls, preserving their IDs and handlers. One submenu at a time.
export function mountDock(){
 const root=document.querySelector('#world'),dock=document.createElement('div');dock.id='world-dock';dock.setAttribute('role','group');dock.setAttribute('aria-label','Menu do Horizonte');
 const panels=document.createElement('div');panels.id='dock-panels';
 const groups=[['locais','⌖','Locais',['nav','#home-tools']],['setores','▦','Setores',['#cd-tools','#tech-tools']],['operacao','▤','Gestão',['#operation','#tech-metrics']],['vida','♧','Vida',['#life-panel']],['ambiente','☀','Ambiente',['.environment']],['camera','⊕','Câmera',['.bottom']],['eggs','✦','Easter eggs',['#egg-list']],['projeto','ⓘ','Projeto',['#panel']]];
 const backdrop=document.createElement('div');backdrop.id='dock-backdrop';backdrop.hidden=true;backdrop.setAttribute('aria-hidden','true');panels.hidden=true;let active=null;
 const set=id=>{
   const previous=active;
   active=id;
   root.classList.toggle('dock-open',!!id);
   backdrop.hidden=panels.hidden=!id;
   for(const p of panels.children){
     p.hidden=p.dataset.menu!==id;
     if(!p.hidden&&previous!==id)p.scrollTop=0;
   }
   for(const b of dock.children)b.setAttribute('aria-expanded',String(b.dataset.menu===id));
   document.querySelector('#info').setAttribute('aria-expanded',String(id==='projeto'));
   if(!id&&previous&&panels.contains(document.activeElement)){
     dock.querySelector('[data-menu="'+previous+'"]')?.focus({preventScroll:true});
   }
 };
 for(const [id,icon,name,selectors] of groups){
  const section=document.createElement('section');section.className='dock-popover';section.dataset.menu=id;section.hidden=true;section.id='dock-'+id;section.setAttribute('aria-label',name);
  const title=document.createElement('div');title.className='dock-heading';title.textContent=name;const close=document.createElement('button');close.type='button';close.textContent='×';close.setAttribute('aria-label','Fechar '+name);close.onclick=()=>set(null);title.append(close);section.append(title);
  for(const selector of selectors){const n=document.querySelector(selector);if(n)section.append(n)}
  panels.append(section);if(id==='projeto')continue;const btn=document.createElement('button');btn.type='button';btn.dataset.menu=id;btn.setAttribute('aria-controls',section.id);btn.setAttribute('aria-expanded','false');const i=document.createElement('span');i.className='dock-icon';i.textContent=icon;i.setAttribute('aria-hidden','true');const t=document.createElement('span');t.textContent=name;btn.append(i,t);btn.onclick=()=>{set(active===id?null:id);if(active)document.querySelector('#wave-panel').hidden=true;if(active==='operacao'&&!document.querySelector('#operation').hidden&&document.querySelector('#operation').classList.contains('collapsed'))document.querySelector('#op-toggle').click();if(active==='ambiente'&&document.querySelector('#environment-controls').hidden)document.querySelector('#environment-toggle').click();};dock.append(btn);
 }
 root.append(backdrop,panels,dock);root.classList.add('dock-ready');
 document.querySelector('#about-city').onclick=()=>document.querySelector('#info').click();
 document.querySelector('#egg-list').addEventListener('click',e=>{if(e.target.closest('[data-egg]'))set(null)});
 document.querySelector('#operation').addEventListener('click',()=>{if(active==='operacao'&&!document.querySelector('#wave-panel').hidden)set(null)});
 document.querySelector('nav').addEventListener('click',e=>{if(e.target.dataset.view&&!['ipe','camila-home'].includes(e.target.dataset.view)&&active==='locais')set(null)});
 document.querySelector('#tech-tools').addEventListener('click',e=>{if(e.target.dataset.view&&active==='setores')set(null)});
 document.querySelector('#cd-zone').addEventListener('change',()=>{if(active==='setores')set(null)});
 document.querySelector('#info').setAttribute('aria-controls','dock-projeto');
 document.querySelector('#info').onclick=()=>{document.querySelector('#panel').hidden=false;set(active==='projeto'?null:'projeto');if(active)document.querySelector('#wave-panel').hidden=true};
 document.querySelector('#close').onclick=()=>{if(active==='projeto')set(null)};
 backdrop.addEventListener('click',e=>{e.stopPropagation();set(null)});
 window.addEventListener('keydown',e=>{if(e.key==='Escape'&&active&&!document.querySelector('dialog[open]')){e.preventDefault();e.stopImmediatePropagation();set(null)}},true);
 return {context:view=>{const tech=view.startsWith('tech'),cd=view==='cd';document.querySelector('#tech-tools').hidden=!tech;document.querySelector('#tech-metrics').hidden=!tech;document.querySelector('#operation').hidden=tech;const b=dock.querySelector('[data-menu="setores"]');b.hidden=!(tech||cd);if(b.hidden&&active==='setores')set(null)},open:id=>{if(active!==id)(id==='projeto'?document.querySelector('#info'):dock.querySelector('[data-menu="'+id+'"]')).click()},close:()=>{if(active)set(null)}};
}

