// Command desk: these buttons invoke the state machine, never decorative counters.
let wmsHighlight=null;
function feedback(message){$('deskMsg').textContent=message;}
function switchDesk(tab){deskTab=tab;$('operations-pane').hidden=tab!=='operations';$('wms-pane').hidden=tab!=='wms';$('loads-pane').hidden=tab!=='loads';for(const [id,on] of [['desk-operations',tab==='operations'],['desk-wms',tab==='wms'],['desk-loads',tab==='loads']]){$(id).classList.toggle('active',on);$(id).setAttribute('aria-pressed',String(on));}updateDesk();}
function runDesk(action){if(!isSupervisor())return;const c=S.cells[selectedCell],a=controlAisle(c);action(c,a);updateUI();}
function updateDesk(){const c=S.cells[selectedCell],a=controlAisle(c),e=a.r,q=[...S.quarantine.values()].filter(v=>v.a===a),sectorQ=[...S.quarantine.values()].filter(v=>Math.floor(v.a.i/3)===c.i),pending=q.find(v=>v.inspectionAt===undefined),ready=q.find(v=>v.inspectionAt!==undefined&&v.inspectionAt<=S.t),inspecting=q.find(v=>v.inspectionAt!==undefined&&v.inspectionAt>S.t);$('desk-title').textContent=(isSupervisor()?'Liderança de turno · Setor ':'Operação ao vivo · Setor ')+(c.i+1)+' · '+cellName(c.i);$('ops-urgent').textContent=c.aisles.reduce((n,v)=>n+v.urgent,0)+' caixas';$('ops-queue').textContent=c.queue+' caminhões';$('ops-q').textContent=sectorQ.length+' paletes';$('ops-staff').textContent=(2-S.boosts)+' disponíveis';$('maintTitle').textContent='Retrátil '+e.id;$('maintStatus').textContent=maintenanceLabel(e);$('fault').disabled=Boolean(e.maintenance);$('repair').disabled=e.maintenance!=='stopped';$('qBlock').disabled=q.length>0;$('qInspect').disabled=!pending;$('qApprove').disabled=!ready;$('qStatus').textContent=q.length?streetName(a.i)+' · '+(ready?'Parecer pronto; aprovar liberação':inspecting?'Inspeção · '+Math.ceil(inspecting.inspectionAt-S.t)+'s restantes':'Retido · aguardando inspeção'):streetName(a.i)+' · nenhum palete retido';$('surge').disabled=c.queue>0;$('reinforce').disabled=!c.reinforced&&S.boosts>=2;$('reinforce').textContent=c.reinforced?'Devolver reforço':'Alocar reforço';$('holdPick').textContent=c.holdPicking?'Retomar separação':'Pausar separação';$('pickStatus').textContent=c.holdPicking?'Separação pausada':c.reinforced?'Reforço alocado · ritmo acelerado':'Ritmo normal';if(deskTab==='wms'){updateWms();updateRf(c,a);}renderProductivity(c);renderLoads();}
function queryWms(q){const target=String(q||'').trim();if(!target)return;wmsTarget=target;$('wmsInput').value=target;wmsHighlight=null;switchDesk('wms');}
function updateWms(){
 const box=$('wmsResult'),loc=wmsTarget?lookupWms(wmsTarget):null;let html;
 const field=(n,v)=>'<div><small>'+n+'</small><strong>'+v+'</strong></div>';
 if(!wmsTarget)html='<p class="muted">Escolha uma consulta para inspecionar o estoque da simulação.</p>';
 else if(!loc)html='<p><b>Não encontrado.</b> Digite um ID numérico ou um endereço no formato R02-A-080-N1.</p>';
 else if(!loc.p)html='<p><b>'+loc.location+'</b> · posição livre</p><p class="muted">Saldo 0. Nenhum palete neste endereço.</p>';
 else {
  const p=loc.p,history=p.trace?.length?p.trace:[{t:'06:00:00',msg:'Saldo de abertura da simulação'}],expired=p.sku>=0&&p.expiry<=simDay(),closed=loc.location.startsWith('Consumido')||loc.location.startsWith('Expedido'),status=closed?(loc.location.startsWith('Expedido')?'Expedido':'Consumido'):p.status==='Q'?'Q · Em inspeção':expired?'X · Vencido':loc.row?'L · Livre':'Em fluxo';
  html='<p><b>'+loc.location+'</b> <span class="wms-status '+(p.status==='Q'||expired?'q':'')+'">'+status+'</span></p><div class="wms-row">'+field('Palete','#'+p.id)+field('SKU',p.sku<0?'Misto':SKUS[p.sku].key)+field('Saldo / unidades',p.units)+field('Lote fictício',lot(p))+(p.sku>=0?field('Recebimento',fmtDay(p.receipt))+field('Vencimento',fmtDay(p.expiry)):'')+(p.loadId?field('Carga',p.loadId)+field('Volumes',(p.volumeIds||[]).map(v=>v.split('-V')[1]).join(', ')):'')+field('Disponibilidade',closed?'Encerrado':p.status==='Q'||expired?'Bloqueado':loc.row?'Em estoque':'Em fluxo')+'</div>';
  if(p.contents)html+='<div class="wms-log"><b>Composição por volume · SKU / lote / origem</b>'+p.contents.map(v=>'<div><time>'+v.id+'</time><span>'+SKUS[v.sku].key+' · '+v.lot+' · #'+v.sourceId+' · '+v.units+' un.</span></div>').join('')+'</div>';
  html+='<div class="wms-log"><b>Últimos movimentos</b>'+history.map(h=>'<div><time>'+h.t+'</time><span>'+h.msg+'</span></div>').join('')+'</div>';
 }
 if(box.dataset.html!==html){box.innerHTML=html;box.dataset.html=html;}
 $('wmsLocate').disabled=!loc?.a||!loc?.row;$('wmsQ').disabled=![...S.quarantine.values()].some(v=>Math.floor(v.a.i/3)===selectedCell);$('wmsPallet').disabled=!getEntity(selected)?.load;
}
function updateRf(c,a){
 $('stockStrategy').textContent=streetName(a.i)+' · Reposição '+a.strategy;
 $('stockStrategyDesc').textContent=a.strategy==='FEFO'?'Primeiro vence, primeiro sai · reserva elegível da rua.':'Primeiro entra, primeiro sai · reserva elegível da rua.';
 $('stockStrategyToggle').textContent='Trocar para '+(a.strategy==='FIFO'?'FEFO':'FIFO');
 const rows=S.rf.filter(r=>r.cell===c.i).slice(0,5),e=rows[0];
 $('rfOperator').textContent=e?'Operador '+e.operator:'Setor '+(c.i+1);
 const latest=e?'<small>'+e.t+' · LEITURA CONFIRMADA</small><strong>'+e.kind+'</strong><b>'+e.code+'</b><span>'+(e.sku!==null?SKUS[e.sku]?.key+' · ':'')+e.units+' un. · '+e.extra+'</span>':'<small>ONLINE</small><strong>Aguardando primeira leitura...</strong>';
 const history=rows.slice(1).map(r=>'<div><time>'+r.t+'</time><span>'+r.operator+' · '+r.kind+'<b>'+r.code+'</b></span></div>').join('');
 for(const [id,value] of [['rfLatest',latest],['rfHistory',history]])if($(id).dataset.html!==value){$(id).innerHTML=value;$(id).dataset.html=value;}
}
function renderProductivity(c){
 const list=[c.picker,c.packer,c.fi,c.ti,...c.aisles.map(a=>a.r),c.to,c.fo];
 const html=list.map(e=>'<div class="prod-line"><span><b>'+e.id+'</b> '+(e.role||e.name.split(' · ')[0])+'</span><b>'+e.completed+' '+(e.role?'vol.':'tarefas')+'</b><small>'+e.scans+' leit. · '+Math.round(100*Math.min(1,e.activeTime/Math.max(1,S.t)))+'% ativo</small></div>').join('');
 if($('productivity').dataset.html!==html){$('productivity').innerHTML=html;$('productivity').dataset.html=html;}
}
$('stockStrategyToggle').addEventListener('click',()=>{const a=controlAisle();if(setStockStrategy(a,a.strategy==='FEFO'?'FIFO':'FEFO'))updateUI();});

$('desk-operations').addEventListener('click',()=>switchDesk('operations'));$('desk-wms').addEventListener('click',()=>switchDesk('wms'));$('clearMessage').addEventListener('click',()=>feedback('Selecione um desafio de operação.'));
$('fault').addEventListener('click',()=>runDesk((c,a)=>{if(requestMaintenance(a))feedback(a.r.id+' será retirada com segurança ao finalizar a tarefa atual. Acompanhe o impacto e, depois, acione manutenção.');}));
$('repair').addEventListener('click',()=>runDesk((c,a)=>{if(startRepair(a))feedback('Manutenção fictícia iniciada: aguarde 30 segundos do relógio simulado.');}));
$('qBlock').addEventListener('click',()=>runDesk((c,a)=>{const id=blockQuality(a);if(id){feedback('Palete #'+id+' retido na reserva. Ele permanece no estoque, indisponível para reposição.');}else feedback('Não há palete livre elegível para retenção nesta rua.');}));
$('qInspect').addEventListener('click',()=>runDesk((c,a)=>{if(inspectQuality(a))feedback('Inspeção simulada solicitada. Depois de 35 segundos simulados, conclua o parecer para liberar.');}));
$('qApprove').addEventListener('click',()=>runDesk((c,a)=>{if(approveQuality(a))feedback('Parecer fictício aprovado; palete voltou a ficar elegível.');}));
$('surge').addEventListener('click',()=>runDesk(c=>{if(!c.queue){queueTrucks(c);feedback('Três caminhões aguardam atendimento extraordinário na portaria. A fila baixa conforme a doca recebe o próximo veículo.');}}));
$('urgent').addEventListener('click',()=>runDesk(c=>{urgentWave(c);feedback('36 caixas urgentes liberadas para as três ruas; a transferência prioriza essas demandas.');}));
$('reinforce').addEventListener('click',()=>runDesk(c=>{if(toggleReinforcement(c))feedback(c.reinforced?'Operador volante disponível foi alocado. A separação trabalha mais rápido.':'Reforço devolvido à equipe volante.');}));
$('holdPick').addEventListener('click',()=>runDesk(c=>{togglePicking(c);feedback(c.holdPicking?'Separação pausada. Observe o acúmulo de demanda.':'Separação retomada.');}));
$('wmsForm').addEventListener('submit',e=>{e.preventDefault();queryWms($('wmsInput').value);});$('wmsN1').addEventListener('click',()=>{const a=controlAisle();queryWms(address(a,a.rows[a.pickSide],a.pickBay,0));});$('wmsQ').addEventListener('click',()=>{const q=[...S.quarantine.values()].find(v=>Math.floor(v.a.i/3)===selectedCell);if(q)queryWms(String(q.p.id));});$('wmsPallet').addEventListener('click',()=>{const p=getEntity(selected)?.load;if(p)queryWms(String(p.id));});$('wmsLocate').addEventListener('click',()=>{const loc=lookupWms(wmsTarget);if(!loc?.row)return;streetExit();selected=null;selectedCell=Math.floor(loc.a.i/3);follow=false;camera.x=bx(loc.b);camera.y=loc.row.y;camera.zoom=clamp((W<650?13:20)/baseScale(),1,26);wmsHighlight={i:loc.a.i,side:loc.row.side,b:loc.b,l:loc.l};updateUI();$('scene').scrollIntoView?.({behavior:'smooth',block:'start'});});

function getEntity(id){return S.fleet.find(e=>e.id===id)||S.people.find(e=>e.id===id);}
function baseScale(){return Math.min(W/405,H/225)||1;}
// Adaptive mode measures render work, not warehouse throughput. A slow frame never changes simulation rules.
function effectiveDpr(w=W){const cap=w<680?gfx().dprMobile:gfx().dprDesktop;return Math.min(window.devicePixelRatio||1,cap*(graphicsMode==='auto'?autoFactor:1),artMode==='pixel'?.70:Infinity);}
function resize(redraw=true){const r=canvas.getBoundingClientRect();W=r.width;H=r.height;DPR=effectiveDpr();canvas.style.imageRendering=artMode==='pixel'?'pixelated':'auto';canvas.width=Math.round(W*DPR);canvas.height=Math.round(H*DPR);if(redraw!==false)draw();}
function adaptiveSample(ms,interval){
 if(graphicsMode!=='auto'||photoRendering||artMode==='pixel')return;
 autoSamples++;autoCost+=ms;if(autoSamples<24)return;
 const mean=autoCost/autoSamples;autoSamples=0;autoCost=0;const old=autoFactor;
 if(mean>interval*.77)autoFactor=Math.max(.70,autoFactor-.15);else if(mean<interval*.37)autoFactor=Math.min(1,autoFactor+.075);
 if(old!==autoFactor&&Math.abs(effectiveDpr()-DPR)>.04)resize(false);
}
function renderPhoto4K(){
 if(photoRendering||!W||!H)throw Error('Aguarde a visualização carregar.');
 const image=document.createElement('canvas');image.width=3840;image.height=2160;const g=image.getContext('2d');if(!g)throw Error('Não foi possível criar a imagem.');
 const restore={ctx,W,H,DPR,scale,ox,oy,Z,hit,things,drawn,graphicsMode,graphicsFrame,graphicsGradients,machineGradients,artMode,streetFaces,streetF,streetEye,streetHorizon,streetFar,streetY,streetDrawn,streetLast,streetCam,streetTour,streetFollow,townScale,townCache,townCacheKey,townMaskKey,townMasks,townFollow,follow,camera:{...camera},townCam:{...townCam}};
 try{
  photoRendering=true;ctx=g;W=1920;H=1080;DPR=2;graphicsMode='ultra';artMode=artMode==='pixel'?'illustrated':artMode;
  // Separate cache and camera state from the running view; the export is a single native 4K render.
  townCache=null;townCacheKey='';townMaskKey='';townMasks=[];streetTour=false;streetFollow=false;
  draw();return image;
 }finally{
  ({ctx,W,H,DPR,scale,ox,oy,Z,hit,things,drawn,graphicsMode,graphicsFrame,graphicsGradients,machineGradients,artMode,streetFaces,streetF,streetEye,streetHorizon,streetFar,streetY,streetDrawn,streetLast,streetCam,streetTour,streetFollow,townScale,townCache,townCacheKey,townMaskKey,townMasks,townFollow,follow}=restore);Object.assign(camera,restore.camera);Object.assign(townCam,restore.townCam);photoRendering=false;
 }
}
async function savePhoto4K(){
 const button=$('photo4k'),status=$('photoStatus');if(button.disabled)return;button.disabled=true;status.hidden=false;status.textContent='Gerando PNG 4K…';button.textContent='…';
 try{
  // Yield one frame so the status is visible before the isolated render begins.
  await new Promise(resolve=>requestAnimationFrame(resolve));
  const image=renderPhoto4K(),blob=await new Promise((resolve,reject)=>image.toBlob(b=>b?resolve(b):reject(Error('Não foi possível codificar o PNG.')),'image/png'));
  const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='Distrito_Horizonte_'+(townMode?'Cidade':'CD')+'_4K_'+new Date().toISOString().slice(0,19).replace(/[:T]/g,'-')+'.png';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
  status.textContent='PNG 3840 × 2160 gerado. Confira os downloads.';image.width=image.height=1;
 }catch(error){status.textContent='Não foi possível salvar a imagem 4K neste aparelho. '+(error?.message||'');}
 finally{button.disabled=false;button.textContent='4K';setTimeout(()=>{if(!button.disabled)status.hidden=true;},8000);}
}
$('photo4k').addEventListener('click',savePhoto4K);
function zoomBy(k){if(flowMode){flowSetZoom(k);return;}if(townMode){townZoom(k);return;}if(streetMode){streetZoom=clamp(streetZoom*k,.75,1.65);return;}camera.zoom=clamp(camera.zoom*k,.65,64);}
function resetCam(){streetExit();wmsHighlight=null;follow=false;camera.focus=null;camera.x=125;camera.y=64;camera.zoom=1;updateUI();}
function gotoArea(where){streetExit();wmsHighlight=null;follow=false;const c=S.cells[selectedCell];camera.y=c.y;camera.x=where==='in'?15:where==='out'?245:where==='pick'?232:where==='rack'?121:125;camera.zoom=where==='sector'?clamp((W<650?2.1:4.0)/baseScale(),1,12):clamp((W<650?6.5:8.7)/baseScale(),1,26);updateUI();}
function selectCell(i,focus=true){if(flowMode){openFlow(i);return;}selectedCell=i;selected=null;follow=false;if(focus)gotoArea('sector');updateUI();}
function selectEntity(id,focus=true){wmsHighlight=null;const e=getEntity(id);if(!e)return;if(flowMode&&follow&&!focus)flowStopFollow();if(streetMode||townMode||flowMode&&focus)streetExit();selected=e.id;if(e.id!=='supervisor'&&e.id!=='manager')selectedCell=e.cell;follow=focus;if(focus){camera.x=e.x;camera.y=e.y;camera.zoom=clamp((W<650?17:26)/baseScale(),1,26);}updateUI();if(focus&&W<680)$('scene').scrollIntoView?.({behavior:'smooth',block:'start'});}
function inspectMachine(kind){
 const c=S.cells[selectedCell],e=kind==='front'?c.fi:kind==='reach'?controlAisle(c).r:c.to;
 selectEntity(e.id,true);camera.zoom=clamp((W<650?31:42)/baseScale(),1,64);detailMode='auto';updateUI();
}
$('inspectFront').addEventListener('click',()=>inspectMachine('front'));
$('inspectReach').addEventListener('click',()=>inspectMachine('reach'));
$('inspectTrans').addEventListener('click',()=>inspectMachine('trans'));
function equipmentCamera(kind){
 const c=S.cells[selectedCell];
 if(kind==='reach'){streetSelect(controlAisle(c).i);streetZoom=1.15;return;}
 const e=kind==='front'?c.fi:c.to;streetExit();selectEntity(e.id,true);
 camera.zoom=clamp((W<650?42:60)/baseScale(),1,64);detailMode='auto';updateUI();
}

function updateUI(){if(!S)return;$('clock').textContent=stamp();$('received').textContent=fmt(S.received);$('stored').textContent=fmt(S.stored);$('picked').textContent=fmt(S.picked);$('shipped').textContent=fmt(S.shipped);$('occ').textContent=`${fmt(S.occupied)} / ${fmt(CAP)}`;$('occPct').textContent=`${Math.round(S.occupied/CAP*100)}%`;$('occBar').style.width=`${100*S.occupied/CAP}%`;$('backlog').textContent=fmt(S.aisles.reduce((n,a)=>n+a.demand,0));$('replen').textContent=fmt(S.replen);$('liveText').textContent=paused?'Turno pausado':'Turno em operação';$('live').classList.toggle('paused',paused);$('pause').textContent=paused?'▶ Retomar':'Ⅱ Pausar';$('pause').setAttribute('aria-pressed',String(paused));$('followToggle').textContent=follow?'Parar acompanhamento':'Acompanhar seleção';$('followToggle').setAttribute('aria-pressed',String(follow));$('cameraStatus').textContent=follow&&selected?`Câmera · ${selected}${getEntity(selected)?.type==='reach'?' · corte':''}`:camera.zoom>1.3?`Setor ${selectedCell+1} · ${cellName(selectedCell)}`:'Visão geral';
 const active=S.fleet.filter(e=>e.busy).length;$('activeFleet').textContent=`${active}/${S.fleet.length} em tarefa`;$('cellTitle').textContent=`Setor ${selectedCell+1} · ${cellName(selectedCell)}`;
 const c=S.cells[selectedCell];$('cellStats').textContent=`${c.received} recebidos · ${c.picked} caixas · ${c.shipped} expedidos`;
 for(const cell of S.cells){let el=$('cell-'+cell.i);if(!el){el=document.createElement('button');el.id='cell-'+cell.i;el.className='sector-btn';el.type='button';el.innerHTML=`<i style="background:${SKUS[cell.i].color}"></i><b>S${cell.i+1}</b><span>${cellName(cell.i)}</span>`;el.addEventListener('click',()=>selectCell(cell.i));$('sectors').appendChild(el);}el.classList.toggle('active',selectedCell===cell.i);el.setAttribute('aria-pressed',String(selectedCell===cell.i));}
 // Fleet selection consists of seven real simulated machines in the selected sector, not fake counters.
 const list=[c.fi,c.ti,...c.aisles.map(a=>a.r),c.to,c.fo];const key=String(selectedCell);if($('fleet').dataset.cell!==key){$('fleet').innerHTML='';$('fleet').dataset.cell=key;for(const e of list){const el=document.createElement('button');el.id='unit-'+e.id;el.type='button';el.className='unit';el.innerHTML=`<span class="pic" style="background:${e.color};color:#24383e">${e.id}</span><span><strong>${e.name}</strong><small></small></span><i class="light"></i>`;el.addEventListener('click',()=>selectEntity(e.id,true));$('fleet').appendChild(el);}}
 for(const e of list){const el=$('unit-'+e.id);if(!el)continue;el.classList.toggle('active',selected===e.id);el.setAttribute('aria-pressed',String(selected===e.id));el.querySelector('small').textContent=maintenanceLabel(e);el.querySelector('.light').classList.toggle('busy',e.busy&&!e.maintenance);el.querySelector('.light').classList.toggle('fault',e.maintenance==='requested'||e.maintenance==='stopped');el.querySelector('.light').classList.toggle('repair',e.maintenance==='repairing');}
 const e=getEntity(selected);$('detailTitle').textContent=e?e.name:'Operação integrada';$('detailText').textContent=e?`${maintenanceLabel(e)}${e.load?` · Palete ${e.load.id} · ${e.load.units} un.`:''}`:'Selecione uma máquina para acompanhar em tempo real.';$('focus').disabled=!e;for(const el of document.querySelectorAll('[data-person]')){el.classList.toggle('active',selected===el.dataset.person);el.setAttribute('aria-pressed',String(selected===el.dataset.person));}
 $('aisles').innerHTML=c.aisles.map(a=>{const count=a.rows.reduce((sum,r)=>sum+r.counts.reduce((n,k)=>n+k,0),0),pct=Math.round(count/(CFG.bays*CFG.levels*2)*100);return `<div class="street"><span><b>${streetName(a.i)}</b> · ${SKUS[a.sku].name}</span><span class="stock-track"><i style="background:${SKUS[a.sku].color};width:${pct}%"></i></span><b>${pct}%</b></div>`;}).join('');
 const ev=S.events.filter(e=>e.cell<0||e.cell===selectedCell).slice(0,7).map(e=>`<div class="event"><time>${e.t}</time><span>${e.m}</span></div>`).join('');if($('events').dataset.html!==ev){$('events').innerHTML=ev;$('events').dataset.html=ev;}updateDesk();streetUpdate();townUI();flowUI();
}
$('artMode').addEventListener('change',()=>{artMode=['classic','illustrated','pixel'].includes($('artMode').value)?$('artMode').value:'illustrated';townCacheKey='';resize();});
$('graphics').addEventListener('change',()=>setGraphics($('graphics').value));
$('pause').addEventListener('click',()=>{paused=!paused;updateUI()});for(const el of document.querySelectorAll('[data-speed]'))el.addEventListener('click',()=>{speed=Number(el.dataset.speed);for(const b of document.querySelectorAll('[data-speed]')){const on=Number(b.dataset.speed)===speed;b.classList.toggle('active',on);b.setAttribute('aria-pressed',String(on));}});$('wave').addEventListener('click',()=>{if(!isSupervisor())return;wave(true);updateUI()});$('reset').addEventListener('click',()=>{if(!isSupervisor())return;paused=false;speed=4;night=false;lightMode='auto';townCacheKey='';routes=false;detailMode='auto';visualStyle='vivid';$('palette').textContent='🎨 Cor viva';$('palette').setAttribute('aria-pressed','false');wmsHighlight=null;feedback('Turno reiniciado. Escolha um setor e um desafio.');$('light').textContent='◐ Luz automática';$('light').setAttribute('aria-pressed','false');$('routes').classList.remove('active');$('routes').setAttribute('aria-pressed','false');$('plan').classList.remove('active');$('plan').setAttribute('aria-pressed','false');for(const el of document.querySelectorAll('[data-speed]'))el.classList.toggle('active',el.dataset.speed==='4');resetState();openFlow();});
$('zoomIn').addEventListener('click',()=>zoomBy(1.3));$('zoomOut').addEventListener('click',()=>zoomBy(1/1.3));$('home').addEventListener('click',()=>townMode?openTown(true):openFlow());$('routes').addEventListener('click',()=>{routes=!routes;$('routes').classList.toggle('active',routes);$('routes').setAttribute('aria-pressed',String(routes));});$('plan').addEventListener('click',()=>{streetExit();detailMode=detailMode==='overview'?'auto':'overview';$('plan').classList.toggle('active',detailMode==='overview');$('plan').setAttribute('aria-pressed',String(detailMode==='overview'));});$('palette').addEventListener('click',()=>{visualStyle=visualStyle==='vivid'?'industrial':'vivid';$('palette').textContent=visualStyle==='vivid'?'🎨 Cor viva':'🎨 Industrial';$('palette').setAttribute('aria-pressed',String(visualStyle==='industrial'));});$('light').addEventListener('click',()=>setLightMode(LIGHT_MODES[(LIGHT_MODES.indexOf(lightMode)+1)%LIGHT_MODES.length]));$('focus').addEventListener('click',()=>{if(selected)selectEntity(selected,true)});$('followToggle').addEventListener('click',()=>{if(flowMode){flowToggleFollow();return;}if(streetMode){streetFollow=!streetFollow;streetTour=false;streetUpdate();return;}if(follow){follow=false;updateUI();}else selectEntity(selected||S.cells[selectedCell].aisles[0].r.id,true);});for(const el of document.querySelectorAll('[data-area]'))el.addEventListener('click',()=>gotoArea(el.dataset.area));for(const el of document.querySelectorAll('[data-person]'))el.addEventListener('click',()=>selectEntity(el.dataset.person,true));
$('fs').addEventListener('click',async()=>{const e=$('scene');if(document.fullscreenElement){await document.exitFullscreen();return;}if(e.classList.contains('mobile-full')){e.classList.remove('mobile-full');return;}try{if(e.requestFullscreen){await e.requestFullscreen();return;}}catch{}e.classList.add('mobile-full');});
let pointer=null;const touches=new Map();let pinch=null;function pan(dx,dy){if(flowMode){if(follow){flowStopFollow();updateUI();}flowPanX=clamp(flowPanX+dx,-W*3,W*3);flowPanY=clamp(flowPanY+dy,-H*3,H*3);return;}if(townMode){townPan(dx,dy);return;}if(streetMode){streetFollow=false;streetTour=false;streetCam=clamp(streetCam+(dx-dy)*.055*streetDir,6,230);streetUpdate();return;}follow=false;const sx=-dx/(Math.max(.01,scale)*C),sy=-dy/(Math.max(.01,scale)*V);camera.x=clamp(camera.x+(sx+sy)/2,-35,285);camera.y=clamp(camera.y+(sy-sx)/2,-35,163);}
// Two-finger pinch and drag share the same camera; a pinch can never trigger a selection.
function touchSpan(){const [a,b]=Array.from(touches.values());return a&&b?{d:Math.hypot(a.x-b.x,a.y-b.y),x:(a.x+b.x)/2,y:(a.y+b.y)/2}:null;}
canvas.addEventListener('pointerdown',e=>{
 if(touches.size>=2||touches.has(e.pointerId))return;
 touches.set(e.pointerId,{x:e.clientX,y:e.clientY});canvas.setPointerCapture?.(e.pointerId);canvas.classList.add('drag');
 if(touches.size===2){pinch=touchSpan();if(pointer)pointer.moved=true;return;}
 pointer={id:e.pointerId,x:e.clientX,y:e.clientY,startX:e.clientX,startY:e.clientY,moved:false};
});
canvas.addEventListener('pointermove',e=>{
 if(!touches.has(e.pointerId))return;touches.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(pinch){const next=touchSpan();if(next&&pinch.d>8&&next.d>8){zoomBy(clamp(next.d/pinch.d,.8,1.25));pan(next.x-pinch.x,next.y-pinch.y);}pinch=next;return;}
 if(!pointer||pointer.id!==e.pointerId)return;
 const dx=e.clientX-pointer.x,dy=e.clientY-pointer.y;
 if(Math.hypot(e.clientX-pointer.startX,e.clientY-pointer.startY)>5){pointer.moved=true;pan(dx,dy);}
 pointer.x=e.clientX;pointer.y=e.clientY;
});
function endPointer(e){
 if(!touches.has(e.pointerId))return;const wasPinch=!!pinch;touches.delete(e.pointerId);
 if(wasPinch){pinch=null;if(touches.size){const [id,p]=touches.entries().next().value;pointer={id,x:p.x,y:p.y,startX:p.x,startY:p.y,moved:true};}else pointer=null;}
 else if(pointer&&e.pointerId===pointer.id){
 if(!pointer.moved&&e.type==='pointerup'){const r=canvas.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;const opts=hit.map(q=>({q,d:Math.min(Math.hypot(x-q.x,y-q.y),Math.hypot(x-q.ground.x,y-q.ground.y))})).filter(v=>v.d<v.q.side).sort((a,b)=>a.d-b.d);if(opts.length){if(opts[0].q.id==='town-cd')openFlow();else if(opts[0].q.id.startsWith('town-trip:'))townFollowTrip(opts[0].q.id.slice(10));else selectEntity(opts[0].q.id,false);}}
 pointer=null;
 }
 if(!touches.size)canvas.classList.remove('drag');updateUI();
}
canvas.addEventListener('pointerup',endPointer);canvas.addEventListener('pointercancel',endPointer);canvas.addEventListener('lostpointercapture',endPointer);
canvas.addEventListener('wheel',e=>{e.preventDefault();zoomBy(e.deltaY>0?.86:1.16);},{passive:false});canvas.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','-','Home'].includes(e.key)){e.preventDefault();if(e.key==='ArrowLeft')pan(35,0);if(e.key==='ArrowRight')pan(-35,0);if(e.key==='ArrowUp')pan(0,35);if(e.key==='ArrowDown')pan(0,-35);if(e.key==='+')zoomBy(1.3);if(e.key==='-')zoomBy(1/1.3);if(e.key==='Home'){if(townMode)openTown(true);else openFlow()};updateUI();}});
// Original mini-portraits derived from the fictional team, no third-party artwork.
function portrait(manager){const c=document.createElement('canvas');if(!c.getContext)return '';c.width=96;c.height=96;const g=c.getContext('2d');const skin=manager?'#b87c52':'#f2ba83',hair=manager?'#49364e':'#674333';const dot=(x,y,rx,ry,fill,stroke)=>{g.beginPath();g.ellipse(x,y,rx,ry,0,0,TAU);g.fillStyle=fill;g.fill();if(stroke){g.strokeStyle=stroke;g.lineWidth=2;g.stroke();}};dot(48,88,32,25,manager?'#9776ba':'#d98558','#35464c');if(manager)dot(48,41,31,34,hair,'#35464c');dot(48,43,25,29,skin,'#35464c');if(manager){dot(29,26,15,17,hair);dot(61,20,20,13,hair);dot(73,43,9,21,hair);}else{dot(48,22,28,16,'#edc047','#35464c');g.fillStyle='#d9a732';g.fillRect(16,25,64,7);g.strokeStyle='#35464c';g.strokeRect(16,25,64,7);}for(let i of [35,56]){dot(i,43,8,10,'#fff8dc','#35464c');dot(i+1,45,3,4,'#35464c');}dot(47,53,4,4,skin);g.beginPath();g.moveTo(38,60);g.quadraticCurveTo(47,71,57,59);g.strokeStyle='#754739';g.lineWidth=2.5;g.stroke();return c.toDataURL();}
for(const [id,manager] of [['avatar-nando',false],['avatar-bia',true]]){const data=portrait(manager);if(data)$(id).style.backgroundImage=`url(${data})`;}
initLoadsUI();resetState();streetInit();new ResizeObserver(resize).observe(canvas);let last=performance.now(),uiAcc=0,lastPaint=0;function loop(now){let dt=Math.min(.15,Math.max(0,(now-last)/1000));last=now;if(!paused){let to=dt*speed;while(to>1e-7){const chunk=Math.min(.055,to);step(chunk);to-=chunk;}}const profile=gfx(),interval=flowMode?(graphicsMode==='light'?55:W<680?40:34):townMode?(W<680?(graphicsMode==='light'?66:graphicsMode==='balanced'?50:42):(graphicsMode==='light'?46:34)):streetMode?(W<680?profile.streetMobile:profile.streetDesktop):(W<680?profile.isoMobile:profile.isoDesktop);if(now-lastPaint>=interval){const paintStart=performance.now();draw();adaptiveSample(performance.now()-paintStart,interval);lastPaint=now;}uiAcc+=dt;if(uiAcc>.25){uiAcc=0;updateUI();}requestAnimationFrame(loop);}requestAnimationFrame(loop);
Object.defineProperty(window,'campusDiagnostics',{value:{snapshot:()=>({time:S.t,received:S.received,stored:S.stored,picked:S.picked,replen:S.replen,shipped:S.shipped,departures:S.departures,capacity:CAP,area:AREA,streetMode,streetIndex,streetDrawn,graphicsMode,graphicsGradients,graphicsFrame,dpr:DPR,adaptiveFactor:autoFactor,userMode,loads:checkLoads(),town:townSummary(),road:roadStats(),light:lightNow(),lightMode,townMode,artMode,fleet:S.fleet.length,quarantine:S.quarantine.size,archive:S.archive.size,boosts:S.boosts,incidents:S.incidents,resolved:S.resolved,active:S.fleet.filter(e=>e.busy).length,drawn,inventory:inventoryCheck(true),cells:S.cells.map(c=>({id:c.i,received:c.received,stored:c.stored,replen:c.replen,picked:c.picked,shipped:c.shipped,queue:c.queue,urgent:c.aisles.reduce((n,a)=>n+a.urgent,0),held:c.holdPicking,reinforced:c.reinforced})),fleetState:S.fleet.map(e=>({id:e.id,x:e.x,y:e.y,lift:e.lift,task:e.task,extension:e.extension,maintenance:e.maintenance}))}),run:sec=>{for(let t=0;t<sec;t+=.05)step(Math.min(.05,sec-t));updateUI();draw();return inventoryCheck(true);}}});
