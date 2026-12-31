"""Extract a compact geographical reference from the public OpenStreetMap XML API.
Usage: python scripts/extract-ceres-rialma.py /path/to/map.xml
The resulting data is ODbL; fictional site and traffic presentation are separate."""
import xml.etree.ElementTree as ET
import math, heapq, json, sys
from collections import defaultdict
from pathlib import Path
ROOT=ET.parse(sys.argv[1]).getroot()
N={n.attrib['id']:(float(n.attrib['lat']),float(n.attrib['lon'])) for n in ROOT.findall('node')}
W=ROOT.findall('way')
bounds=(-49.627,-15.339,-49.558,-15.279)
ref=(-15.31,-49.59)
def metres(lat,lon):return [round((lon-ref[1])*111320*math.cos(math.radians(ref[0]))),round((lat-ref[0])*110574)]
def tag(w):return {a.attrib['k']:a.attrib['v'] for a in w.findall('tag')}
def ids(w):return [a.attrib['ref'] for a in w.findall('nd') if a.attrib['ref'] in N]
def inbounds(v):return bounds[1]-.0015<=v[0]<=bounds[3]+.0015 and bounds[0]-.0015<=v[1]<=bounds[2]+.0015
classes={'trunk':4,'motorway':4,'primary':3,'secondary':2,'tertiary':2,'residential':1,'unclassified':1,'living_street':1,'service':0}
roads=[];river_parts=[];buildings=[];parks=[];G=defaultdict(list);major=set()
# Clip at the bounding box with a small margin and keep actual mapped road vertices.
def clipped(points):
 chunks=[];curr=[]
 for i,p in enumerate(points):
  relevant=inbounds(p) or i>0 and inbounds(points[i-1]) or i+1<len(points) and inbounds(points[i+1])
  if relevant:curr.append(metres(*p))
  elif curr:
   if len(curr)>1:chunks.append(curr)
   curr=[]
 if len(curr)>1:chunks.append(curr)
 return chunks
for w in W:
 t=tag(w);idx=ids(w);pts=[N[i] for i in idx]
 if len(pts)<2:continue
 if t.get('highway') in classes:
  cl=classes[t['highway']];bridge=t.get('bridge') not in [None,'no']
  for a in clipped(pts):roads.append([cl,int(bridge),[v for p in a for v in p]])
  if cl>=3:major.update(idx)
  for a,b in zip(idx,idx[1:]):
   if not (inbounds(N[a]) and inbounds(N[b])):continue
   d=math.dist(metres(*N[a]),metres(*N[b]));weight=d*(1 if cl>=3 else 1.15 if cl==2 else 1.45)
   G[a].append((b,weight));G[b].append((a,weight))
 elif t.get('waterway')=='river' and t.get('name')=='Rio das Almas':
  river_parts.extend(clipped(pts))
 elif t.get('building') and len(pts)>=4 and all(inbounds(p) for p in pts):
  buildings.append([v for p in pts for v in metres(*p)])
 elif (t.get('leisure') in ['park','pitch','garden','recreation_ground'] or t.get('landuse') in ['grass','forest','meadow']) and len(pts)>=4 and all(inbounds(p) for p in pts):
  parks.append([v for p in pts for v in metres(*p)])
# The API returns way IDs, not river order. Join only matching endpoints;
# never draw an invented straight line from one disconnected way to another.
parts=[p if p[0][1]<p[-1][1] else p[::-1] for p in river_parts]
parts.sort(key=lambda p:p[0][1])
river=[]
for p in parts:
 if river:
  assert river[-1]==p[0], 'Disconnected river segment: inspect source'
  river.extend(p[1:])
 else:river.extend(p)
river=[v for p in river for v in p]
towns={}
for n in ROOT.findall('node'):
 t=tag(n)
 if t.get('place')=='town' and t.get('name') in ['Ceres','Rialma']:
  towns[t['name']]=metres(*N[n.attrib['id']])
def nearest(p,keys):return min(keys,key=lambda i: math.dist(p,metres(*N[i])))
# A fictional logistics campus adjacent to the real eastern highway. It is not a surveyed property.
brnodes=[i for i in major if i in G and -49.576<N[i][1]<-49.567 and -15.327<N[i][0]<-15.318]
roadsite=nearest(metres(-15.322,-49.5705),brnodes or list(G));exitp=metres(*N[roadsite]);site=[exitp[0]+210,exitp[1]-60]
start=nearest(towns['Ceres'],G);end=roadsite
heap=[(0,start)];dist={start:0};parent={}
while heap:
 cost,a=heapq.heappop(heap)
 if cost!=dist[a]:continue
 if a==end:break
 for b,w in G[a]:
  c=cost+w
  if c<dist.get(b,float('inf')):dist[b]=c;parent[b]=a;heapq.heappush(heap,(c,b))
assert end in dist,'Road graph is disconnected'
path=[];a=end
while a!=start:path.append(metres(*N[a]));a=parent[a]
path.append(metres(*N[start]));path.reverse();path.append(site)
assert towns.keys()=={'Ceres','Rialma'} and len(river)>25
d={'bounds': [*metres(bounds[1],bounds[0]),*metres(bounds[3],bounds[2])], 'roads':roads,'river':river,'buildings':buildings,'parks':parks,'towns':towns,'traffic':path,'site':site,'exit':exitp,
 'source':'© OpenStreetMap contributors · ODbL 1.0','bbox':bounds}
Path('src/city-geo.js').write_text('// © OpenStreetMap contributors, ODbL 1.0. Derived from API XML. See README and docs/geo-source.md.\nexport const GEO='+json.dumps(d,separators=(',',':'),ensure_ascii=False)+';\n')
print(len(roads),'road segments; mapped structures',len(buildings),'parks',len(parks),'river coordinates',len(river)//2,'traffic waypoints',len(path),'fictional site',site,'road exit',exitp)
