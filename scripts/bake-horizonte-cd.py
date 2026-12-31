"""Original metric warehouse assets, one orthographic atlas matching Horizonte.
blender -b -t 4 -P scripts/bake-horizonte-cd.py -- /tmp/horizonte-cd.png
"""
import bpy, math, sys
from mathutils import Vector, Matrix
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
sc.render.engine='BLENDER_WORKBENCH';sc.render.resolution_x=768;sc.render.resolution_y=768;sc.render.resolution_percentage=100
sc.render.image_settings.file_format='PNG';sc.render.image_settings.color_mode='RGBA';sc.render.film_transparent=True
sh=sc.display.shading;sh.light='STUDIO';sh.studio_light='paint.sl';sh.color_type='MATERIAL';sh.show_shadows=True;sh.show_cavity=True;sh.cavity_type='BOTH';sh.curvature_ridge_factor=1.05;sh.curvature_valley_factor=1.2;sh.show_specular_highlight=False;sh.show_object_outline=False;sh.show_backface_culling=False
sc.display.render_aa='OFF';sc.view_settings.view_transform='Standard'
materials={}
def rgb(s):
 c=[int(s[i:i+2],16)/255 for i in (0,2,4)]
 return tuple(v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4 for v in c)+(1,)
def mat(c):
 if c not in materials:
  m=bpy.data.materials.new(c);m.diffuse_color=rgb(c);materials[c]=m
 return materials[c]
def box(x,y,z,w,d,h,c):
 v=[(x+i*w/2,y+j*d/2,z+k*h/2) for k in (-1,1) for j in (-1,1) for i in (-1,1)]
 m=bpy.data.meshes.new('module');m.from_pydata(v,[],[(0,2,3,1),(4,5,7,6),(0,1,5,4),(1,3,7,5),(3,2,6,7),(2,0,4,6)]);m.update()
 o=bpy.data.objects.new('module',m);bpy.context.collection.objects.link(o);o.data.materials.append(mat(c));return o
def cylinder(x,y,z,r,d,c,axis='x'):
 bpy.ops.mesh.primitive_cylinder_add(vertices=12,radius=r,depth=d,location=(x,y,z),rotation=(0,math.pi/2,0) if axis=='x' else (0,0,0))
 bpy.context.object.data.materials.append(mat(c))
def pallet(x,y,z,color='bd9869',filled=True,h=.9):
 for dx in [-.43,0,.43]:box(x+dx,y,z+.055,.14,.98,.11,'8b6948')
 for dy in [-.40,-.20,0,.20,.40]:box(x,y+dy,z+.145,1.18,.15,.07,'d4b17c')
 if filled:
  for a in (-.29,.29):
   for b in (-.235,.235):
    box(x+a,y+b,z+.18+h/4,.55,.44,h/2,color)
    box(x+a,y+b,z+.18+3*h/4,.55,.44,h/2,color)
    box(x+a+.278,y+b,z+.18+3*h/4,.018,.19,.14,'e8d8b3')
  box(x,y,z+.18+h*.515,1.15,.95,.045,'d6bd96')
def rack(variant):
 blue='355f83';orange='e19537'
 for x in (-1.24,0,1.24):
  for y in (-1.36,1.36):box(x,y,4.54,.10,.10,9.08,blue)
 # Per side longitudinal orange support beams and narrow deck bars.
 for level in range(1,5):
  z=level*1.85
  for x in (-1.24,-.07,.07,1.24):box(x,0,z-.07,.11,2.78,.16,orange)
  for y in (-1.36,0,1.36):box(0,y,z-.12,2.56,.10,.09,'667e8b')
  for x in (-.65,.65):
   for y in (-.92,0,.92):box(x,y,z-.04,1.18,.065,.065,'81969b')
 for z in (1.8,3.65,5.5,7.35,9):
  for y in (-1.36,1.36):box(0,y,z,2.48,.065,.07,blue)
 for level in range(5):
  for si,x in enumerate((-.65,.65)):
   for pi,y in enumerate((-.65,.65)):
    fill=variant!=0 and (variant==1 or ((level*13+si*7+pi*3+variant*5)%7)<(5 if variant==2 else 3))
    if fill:pallet(x,y,level*1.85,['bb9460','c4a373','d8bc8a','9d805b'][(level+si+pi+variant)%4],True,1.05+((level+si+pi)%2)*.27)
def flow(variant):
 for x in (-1.64,1.64):
  for y in (-1.35,1.35):box(x,y,1.24,.09,.09,2.48,'305e7c')
 for level in range(3):
  z=.32+level*.7
  for x in (-1.6,1.6):box(x,0,z,.10,2.75,.12,'e5a14a')
  for k in range(4):
   y=-1.03+k*.69
   box(0,y,z-.03,3.25,.58,.06,'617b87')
   for j in range(5):
    x=-1.28+j*.64
    if variant!=2 and (variant==0 or (k+j+level)%4!=0):
     box(x,y,z+.21,.55,.52,.40,['c69b67','d6b889','9cb9ae','bd9669'][(k+j+level)%4])
     box(x-.25,y,z+.29,.018,.20,.10,'fcf1d5')
 for y in (-1.37,1.37):box(0,y,2.35,3.3,.08,.10,'355f83')
def bench(empty=False):
 for x in (-1.9,1.9):
  for y in (-.72,.72):box(x,y,.53,.12,.12,1.06,'536a70')
 box(0,0,1.08,4.2,1.65,.13,'d6c8af')
 if not empty:
  box(-1.36,-.14,1.36,.75,.48,.44,'c9a36e')
  box(-.48,-.08,1.27,.50,.50,.25,'d7b886')
 box(.65,.21,1.22,.48,.35,.18,'456363')
 box(1.03,.31,1.48,.14,.08,.56,'344b52');box(1.03,.34,1.73,.56,.09,.42,'313e45');box(1.03,.28,1.73,.46,.05,.31,'7eaaa9')
 box(-1.25,.74,1.88,.84,.10,.08,'cf9350')
 box(0,0,.18,3.8,1.3,.09,'667b80')
def truck(col):
 # parked articulated vehicle: rear faces +Y toward dock; scale matches 2.6 x 16.4 m.
 box(0,1.2,1.06,2.45,13.7,.28,'55636a')
 box(0,1.2,2.62,2.55,13.65,2.84,'d4dbd7')
 for y in (-5.55,7.96):box(0,y,2.61,2.44,.06,2.63,'b2c1bf')
 for x in (-1.29,1.29):box(x,1.2,2.62,.05,13.5,.18,col)
 for y in (4.85,5.9,6.95,-5.6,-6.9):
  for x in (-1.13,1.13):cylinder(x,y,.49,.49,.36,'30383b');cylinder(x*1.03,y,.49,.25,.40,'84918f')
 box(0,-6.7,1.52,2.45,2.72,1.75,col)
 box(0,-6.7,2.87,2.45,2.58,.96,col)
 box(0,-7.97,2.90,2.21,.08,.68,'526f7a')
 for x in (-1.23,1.23):box(x,-6.88,2.94,.05,1.34,.64,'617d88')
 box(0,-8.08,1.17,2.45,.14,.29,'3c4c50')
 for x in (-.86,.86):box(x,-8.17,1.45,.39,.07,.25,'ede2b3')
def cabin():
 box(0,0,.15,5.2,3.4,.30,'aeb4ad');box(0,0,1.62,5,3.2,2.94,'d7dbcb');box(0,0,3.21,5.4,3.6,.27,'51716f')
 box(0,-1.62,1.8,2.6,.06,1.28,'496e78');box(2.52,0,1.8,.06,2.10,1.25,'5c828b')
 box(-1.75,-1.63,1.28,.8,.07,2.1,'607876')
def battery():
 box(0,0,.1,2.6,1.4,.2,'777f7d')
 for x in (-.7,.7):
  box(x,0,.55,1.1,1.2,.8,'c3a24b');box(x,0,1.04,1.02,1.1,.12,'4c6d68')
def stand():
 box(0,0,.12,1.2,1.2,.24,'c7aa61');box(0,0,.75,.22,.22,1.25,'e2b548')
 for z in (.45,.83):box(0,0,z,.25,.25,.16,'353b3b')
def create(i):
 if i<4:rack(i)
 elif i<6:flow(i-4)
 elif i==6:bench()
 elif i<10:pallet(0,0,0,['be9966','d4b889','9e8a67'][i-7],True,1.05)
 elif i<13:truck(['417b79','dc9c42','627b9d'][i-10])
 elif i==13:cabin()
 elif i==14:bench(True)
 else:flow(2)
PX=8;T=192;SIZE=T*4;P=(96,127)
for i in range(16):
 start=set(sc.objects);create(i);objs=[o for o in sc.objects if o not in start]
 col=i%4;row=i//4;u=(col*T+P[0]-SIZE/2)/PX;v=(row*T+P[1]-SIZE/2)/PX
 # inverse dimetric ground projection
 x=(u+v*2)/math.sqrt(2);y=(u-v*2)/math.sqrt(2)
 for o in objs:o.location+=Vector((x,y,0))
bpy.ops.object.camera_add(location=(100,-100,math.sqrt(2)*100/math.sqrt(3)))
cam=bpy.context.object;cam.rotation_euler=(-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.type='ORTHO';cam.data.ortho_scale=SIZE/PX;sc.camera=cam
sc.render.filepath=sys.argv[sys.argv.index('--')+1] if '--' in sys.argv else '/tmp/horizonte-cd.png';bpy.ops.render.render(write_still=True)
