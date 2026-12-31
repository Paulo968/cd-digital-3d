// Original V12 demonstrator. Not a measured layout or an actual SAP stock transaction.
export const LIVE_AISLE=-47.5;
export const LIVE_HANDOFF=Object.freeze([LIVE_AISLE,0,21]);
export const RIDER_HOME=Object.freeze([-57,10,Math.PI]);
export const REACH_HOME=Object.freeze([LIVE_AISLE,27.8,Math.PI]);
export const LOAD_OFFSET=1.25;
export const PUTAWAY_MANIFEST=Object.freeze([
 {id:'PA-101',sku:'SKU A',fromX:-55,rackX:-43,bayZ:32.4,slotZ:33.22,level:2,start:12},
 {id:'PA-102',sku:'SKU B',fromX:-50,rackX:-43,bayZ:36.2,slotZ:37.02,level:3,start:87},
 {id:'PA-103',sku:'SKU C',fromX:-45,rackX:-43,bayZ:40,slotZ:40.82,level:4,start:162}
].map((p,i)=>Object.freeze({...p,slotX:p.rackX-.71,levelY:.395+p.level*1.76,address:'O-01-'+String(i+1).padStart(2,'0')+'-N'+(p.level+1),checkAt:2+i*10})));
export const isLiveReceivingGap=(x,z)=>[-52,-43].includes(x)&&z<24.5;
export const isLiveRackSlot=(x,z,level,dx,dz)=>PUTAWAY_MANIFEST.some(p=>p.rackX===x&&Math.abs(p.bayZ-z)<.01&&p.level===level&&dx<0&&dz>0);
export const PUTAWAY_SECTORS={liveReceiving:[-50,1,1],handoff:[LIVE_AISLE,1,21],liveStorage:[-46,3,36],liveOverview:[-49,1,19]};
