/* Independent read-only visual bridge. All quantities originate in the district engine. */
(function () {
  'use strict';
  const launch = document.getElementById('dock3dOpen');
  if (!launch) return;
  let overlay, frame, timer;
  const origin = location.origin;
  function snapshot() {
    const c = S.cells[0], l = c.activeLoad, t = c.truckOut;
    return {
      kind: 'horizonte-dock3d-v1', dock: dockName(c.i), sector: cellName(c.i),
      time: stamp(), simTime: S.t, paused, speed,
      load: l ? { id:l.id, destination:l.destination, status:loadState(l), volumes:l.volumes, picked:l.picked, checked:l.checked, loaded:l.loaded } : null,
      truck:{ mode:t.mode, offset:t.offset, pallets:t.cargo.length },
      stage: Boolean(c.ship), pending: c.cartons.filter(b=>!b.checked && b.loadId===l?.id).length,
      checkedWaiting: c.cartons.filter(b=>b.checked && b.loadId===l?.id).length,
      equipment: { id:c.fo.id, task:c.fo.task, busy:c.fo.busy, carrying:Boolean(c.fo.load) },
      queue:loadTotals().queue, completed:S.departures
    };
  }
  function send() {
    if (frame?.contentWindow) frame.contentWindow.postMessage(snapshot(), origin);
  }
  function close() {
    if (!overlay) return;
    clearInterval(timer);
    overlay.remove(); overlay=frame=null;
    window.dock3dVisible=false;
    document.body.style.overflow=previousOverflow;
    launch.focus();
  }
  let previousOverflow='';
  function open() {
    if (overlay) return;
    previousOverflow=document.body.style.overflow;
    document.body.style.overflow='hidden';
    window.dock3dVisible=true;
    overlay=document.createElement('div');
    overlay.setAttribute('role','dialog'); overlay.setAttribute('aria-modal','true'); overlay.setAttribute('aria-label','Doca 3D experimental');
    Object.assign(overlay.style,{position:'fixed',inset:'0',zIndex:'99999',background:'#14272b',display:'flex',flexDirection:'column'});
    const bar=document.createElement('div');
    Object.assign(bar.style,{display:'flex',alignItems:'center',justifyContent:'space-between',padding:'8px 12px',background:'#132a2c',color:'#fff',gap:'8px'});
    const title=document.createElement('strong');title.textContent='Horizonte · Doca 3D';
    const back=document.createElement('button');back.type='button';Object.assign(back.style,{background:'#b7dace',color:'#17312e',border:'1px solid #b7dace',fontWeight:'800',fontSize:'12px'});back.textContent='← Voltar ao CD 3D';back.addEventListener('click',close);bar.append(title,back);
    frame=document.createElement('iframe');frame.title='Doca 07 — piloto 3D';frame.src='../doca3d/?integrado=1';
    Object.assign(frame.style,{border:'0',width:'100%',flex:'1',minHeight:'0'});frame.addEventListener('load',send);
    overlay.append(bar,frame);document.body.append(overlay);back.focus();timer=setInterval(send,250);
  }
  launch.addEventListener('click',open);
  window.addEventListener('message',e=>{
    if(!frame||e.origin!==origin||e.source!==frame.contentWindow)return;
    if(e.data?.kind==='horizonte-dock3d-ready')send();
    if(e.data?.kind==='horizonte-dock3d-close')close();
  });
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&overlay)close();});
})();
