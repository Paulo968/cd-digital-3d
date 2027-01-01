"""Generate lightweight resampled elevation and actual OSM church footprints.
Usage: python scripts/prepare-horizonte-dem.py <GLO30.tif> <OSM.xml>
Requires Pillow/numpy; never needed by normal app builds.
"""
import sys, math, json, base64, xml.etree.ElementTree as ET
from pathlib import Path
from PIL import Image
import numpy as np
im=Image.open(sys.argv[1]); tie=im.tag_v2[33922]; dx,dy,*_=im.tag_v2[33550]; west,north=tie[3:5]
assert im.size==(3600,3600) and abs(west+50)<1e-8 and abs(north+15)<1e-8, 'Unexpected raster extent'
raster=np.asarray(im)
x0,y0,step,nx,ny=-4800,-4200,60,151,141
lat0,lon0=-15.31,-49.59
lon=lon0+(x0+np.arange(nx)*step)/(111320*math.cos(math.radians(lat0)))
lat=lat0+(y0+np.arange(ny)*step)/110574
u,v=(lon-west)/dx-.5,(north-lat)/dy-.5
j,i=np.floor(u).astype(int),np.floor(v).astype(int); fu,fv=u-j,v-i
a=(raster[np.ix_(i,j)]*(1-fu)+raster[np.ix_(i,j+1)]*fu)*(1-fv[:,None])+(raster[np.ix_(i+1,j)]*(1-fu)+raster[np.ix_(i+1,j+1)]*fu)*fv[:,None]
z=np.rint(a).astype(np.int16); assert 250<z.min()<z.max()<1000
# Delta coding from previous sample, resetting only by row. Signed 16-bit first sample,
# then one signed byte per sample with a compact escape for unusual slopes.
data=bytearray()
for row in z:
 data.extend(int(row[0]).to_bytes(2,'little',signed=True))
 for k in np.diff(row):
  if -127<=k<=127: data.append(int(k)%256)
  else: data.append(128);data.extend(int(k).to_bytes(2,'little',signed=True))
root=ET.parse(sys.argv[2]).getroot();nodes={n.get('id'):(float(n.get('lat')),float(n.get('lon'))) for n in root.findall('node')}
names={'Igreja Matriz de Ceres':'matriz-ceres','Igreja Católica de Rialma':'matriz-rialma'}
marcos=[]
for way in root.findall('way'):
 tags={t.get('k'):t.get('v') for t in way.findall('tag')};name=tags.get('name')
 if name not in names:continue
 points=[]
 for n in way.findall('nd'):
  lat,lon=nodes[n.get('ref')]; points.append([round((lon-lon0)*111320*math.cos(math.radians(lat0)),2),round((lat-lat0)*110574,2)])
 if points[0]==points[-1]:points.pop()
 marcos.append({'id':names[name],'name':name,'osmId':way.get('id'),'points':points})
assert len(marcos)==2
meta=dict(x0=x0,y0=y0,step=step,nx=nx,ny=ny,min=int(z.min()),max=int(z.max()),origin=[lat0,lon0],source='Copernicus GLO-30 Public 2021; resampled 60m; rounded 1m',data=base64.b64encode(data).decode())
Path('src/horizonte/dem-data.js').write_text('// Derived Copernicus WorldDEM-30; full attribution in docs/horizonte-v38.md and in UI.\nexport const DEM='+json.dumps(meta,separators=(',',':'))+';\nexport const mappedLandmarks='+json.dumps(marcos,ensure_ascii=False,separators=(',',':'))+';\n')
print('range',z.min(),z.max(),'grid',nx,ny,'bytes',len(data),'landmarks',marcos)
