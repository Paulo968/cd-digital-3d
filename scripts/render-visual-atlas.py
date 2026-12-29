"""Original geometry -> orthographic transparent sprites. Offline Blender only."""
import bpy, json, math, os, sys
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view
from pathlib import Path
args=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
geometry=Path(args[0] if args else '/tmp/horizonte-machine-geometry.json')
out=Path(args[1] if len(args)>1 else '/tmp/horizonte-atlas19');out.mkdir(parents=True,exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
scene.render.engine='BLENDER_WORKBENCH'
sh=scene.display.shading
sh.light='STUDIO';sh.studio_light='paint.sl';sh.color_type='OBJECT'
sh.show_shadows=True;sh.show_cavity=True;sh.cavity_type='BOTH';sh.cavity_ridge_factor=1.2;sh.cavity_valley_factor=1.15
sh.curvature_ridge_factor=1.0;sh.curvature_valley_factor=1.0;sh.show_specular_highlight=True
scene.render.film_transparent=True
scene.render.image_settings.color_mode='RGBA'
scene.view_settings.view_transform='Standard'
scene.render.resolution_x=scene.render.resolution_y=192;scene.render.resolution_percentage=100
scene.display.render_aa='16'
bpy.ops.object.camera_add()
cam=bpy.context.object;scene.camera=cam;cam.data.type='ORTHO'
meta={}
def rgb(hex):
    a=[int(hex[i:i+2],16)/255 for i in (1,3,5)]
    return tuple(v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4 for v in a)+(1,)
def material(o,col):
    o.color=rgb(col);return o
def box(loc,dims,col,bevel=.03):
    bpy.ops.mesh.primitive_cube_add(size=1,location=loc)
    o=bpy.context.object;o.dimensions=dims;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);material(o,col)
    rad=min(min(dims)*.22,bevel)
    if rad>.001:
        mod=o.modifiers.new('Rounded factory edge','BEVEL');mod.width=rad;mod.segments=2
        mod=o.modifiers.new('Face normals','WEIGHTED_NORMAL')
    return o
def cyl(loc,r,d,col,rotation=(0,0,0),verts=24):
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts,radius=r,depth=d,location=loc,rotation=rotation)
    o=bpy.context.object;material(o,col)
    for p in o.data.polygons:
        if len(p.vertices)==4:p.use_smooth=True
    mod=o.modifiers.new('Rounded rim','BEVEL');mod.width=min(.016,r*.12,d*.15);mod.segments=2
    mod=o.modifiers.new('Face normals','WEIGHTED_NORMAL');return o
def blob(loc,rad,stretch,col,sub=2):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=sub,radius=rad,location=loc)
    o=bpy.context.object;o.scale=stretch;material(o,col);return o
def clear():
    for o in list(scene.objects):
        if o!=cam:bpy.data.objects.remove(o,do_unlink=True)
def render(key,extent,center,angle=0,city=False):
    # Same physical orthographic camera as the live warehouse projection.
    if city:direction=Vector((.342,.940,.87))
    else:direction=Vector((.6,.8,.75))
    target=Vector(center);cam.location=target+direction*12;cam.rotation_euler=(target-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.ortho_scale=extent
    scene.render.filepath=str(out/(key+'.png'));bpy.context.view_layer.update()
    p=world_to_camera_view(scene,cam,Vector((0,0,0)))
    meta[key]=[extent,round(p.x*192,4),round((1-p.y)*192,4)]
    bpy.ops.render.render(write_still=True)
def build_machine(parts):
    for f,s,z,l,w,h,color in parts['boxes']:
        box((f+l/2,s+w/2,z+h/2),(l,w,h),color,.055 if min(l,w,h)>.28 else .016)
    for f,s,r,z in parts['wheels']:
        sign=-1 if s<0 else 1;wide=max(.11,r*.58)
        cyl((f,s-sign*wide*.22,z),r,wide,'#23343c',(math.pi/2,0,0))
        cyl((f,s+sign*wide*.33,z),r*.65,.042,'#73838a',(math.pi/2,0,0))
        cyl((f,s+sign*wide*.40,z),r*.38,.049,'#c6d2d1',(math.pi/2,0,0))
        for i in range(5):
            a=i*math.tau/5;cyl((f+math.cos(a)*r*.26,s+sign*wide*.46,z+math.sin(a)*r*.26),r*.05,.013,'#3f555d',(math.pi/2,0,0),12)
    for f,s,z in parts['heads']:
        blob((f,s,z),.18,(.86,.89,1.07),'#d8a17a',3)
        blob((f,s,z+.12),.20,(1.03,1,.56),'#f2c64c',3)
        cyl((f+.025,s,z+.075),.207,.028,'#e7b848')
        for side in [-1,1]:blob((f+.148,s+side*.062,z+.01),.022,(.48,1,1),'#3b4b50',2)
def rotate_all(a):
    ca,sa=math.cos(a),math.sin(a)
    for o in list(scene.objects):
        if o==cam:continue
        x,y=o.location.x,o.location.y;o.location.x=ca*x-sa*y;o.location.y=sa*x+ca*y
        o.rotation_euler.z+=a
parts=json.loads(geometry.read_text())
for kind,data in parts.items():
    clear();build_machine(data)
    for i in range(4):
        render(f'{kind}{i}',4.6,(0,0,1.22))
        rotate_all(math.pi/2)
# Six pallet load colors, no labels from real brands. Pallets are centered at ground contact.
colors=['#e48157','#9475cf','#43a99b','#e9b856','#5c9fcc','#d66f91']
for i,col in enumerate(colors):
    clear()
    for y in [-.42,0,.42]:box((0,y,.045),(1.08,.17,.09),'#977149',.009)
    for x in [-.44,0,.44]:
        for y in [-.42,0,.42]:box((x,y,.115),(.16,.16,.10),'#b78c60',.007)
    for y in [-.43,-.22,0,.22,.43]:box((0,y,.19),(1.08,.16,.07),'#c79e6e',.012)
    for k in range(2):
        for j in range(2):
            for z in range(3):
                x=(k-.5)*.49;y=(j-.5)*.49;zz=.365+z*.29
                box((x,y,zz),(.475,.475,.275),col,.013)
                box((x,y,zz+.14),(.09,.475,.009),'#e9d4ae',.002)
                if j==1:box((x-.12,y+.239,zz-.055),(.13,.008,.085),'#f6f1dc',.002)
    # Translucency is approximated with bands, not an opaque simulated wrap.
    for z in [.32,.88]:
        box((0,.492,z),(.98,.013,.035),'#e9e2d0',.003)
        box((.492,0,z),(.013,.98,.035),'#d8cfbf',.003)
    render('pallet'+str(i),2.2,(0,0,.60))
    # Individual full shelf contents used inside the existing inventory-keyed rack cache.
    clear()
    for j in range(3):
        for k in range(2):
            for l in range(2):
                x=.13+(j+.5)*.89;y=.12+(k+.5)*.62;z=.04+(l+.5)*.55
                shadecol=col if (j+k+l)%3 else '#d0ae81'
                box((x,y,z),(.865,.60,.53),shadecol,.025)
                box((x,y,z+.27),(.10,.60,.010),'#e6d3ac',.002)
                if k==1:box((x-.20,y+.303,z-.06),(.22,.010,.115),'#fbf2dd',.002)
    render('shelf'+str(i),4.2,(1.5,.75,.55))

# Three evergreen/broadleaf forms, reusable across the actual town without adding new building footprints.
for i in range(3):
    clear();cyl((0,0,.80),.12,1.6,'#94714f',verts=10)
    cols=[['#458e54','#68ad56','#90c96b'],['#367d65','#52a66a','#7abf79'],['#7e9e42','#a6b54c','#c1ca6c']][i]
    if i==1:
        for k in range(3):
            bpy.ops.mesh.primitive_cone_add(vertices=9,radius1=.9-k*.18,radius2=.05,depth=1.5,location=(0,0,1.35+.56*k));material(bpy.context.object,cols[k])
    else:
        blob((0,0,1.67),.89,(.92,.92,1),cols[0])
        for k in range(5):
            a=math.tau*k/5;blob((math.cos(a)*.47,math.sin(a)*.47,2.05+(k%2)*.17),.71,(1,1,.91),cols[k%2])
        blob((-.14,-.12,2.68),.63,(1,1,.90),cols[2])
    render('tree'+str(i),4.25,(0,0,1.5),city=True)
# Original delivery truck cab variants. Cargo is deliberately not baked.
for key,col,a in [('cabIn','#e88c49',math.pi),('cabOut','#4c9c90',0)]:
    clear()
    box((0,0,.38),(2.08,2.12,.36),'#344b56',.07)
    box((-.04,0,1.07),(2.08,2.10,1.16),col,.14)
    box((-.03,0,1.72),(1.95,2.02,.76),col,.12)
    box((.03,0,2.14),(1.80,1.93,.13),'#efb07b' if key=='cabIn' else '#80c6b4',.07)
    # Glass, mirrors, visible door seam, handles, grille, step and recessed lamps.
    box((.953,0,1.72),(.075,1.76,.53),'#739fae',.04)
    box((.998,0,1.72),(.021,.055,.53),'#304752',.006)
    for side in [-1,1]:
        box((.31,side*1.052,1.72),(1.08,.048,.51),'#82b2bf',.025)
        box((.16,side*1.052,.99),(1.42,.024,.70),col,.025)
        box((-.40,side*1.074,1.20),(.21,.034,.06),'#d8e3d8',.012)
        box((.69,side*1.19,1.67),(.11,.36,.095),'#344f57',.015)
        box((.76,side*1.37,1.67),(.12,.08,.32),'#344f57',.035)
        box((.83,side*1.39,1.67),(.025,.065,.27),'#a8d0d5',.008)
        box((.08,side*1.05,.52),(.84,.18,.12),'#afc2bf',.025)
        box((1.02,side*.75,.85),(.075,.38,.24),'#fff1b9',.025)
        for f in [-.71,.69]:
            cyl((f,side*1.0,.37),.34,.25,'#273b43',(math.pi/2,0,0))
            cyl((f,side*1.14,.37),.21,.055,'#a5b5b3',(math.pi/2,0,0))
            cyl((f,side*1.18,.37),.09,.035,'#455b64',(math.pi/2,0,0))
    box((1.008,0,.975),(.085,1.10,.37),'#324b56',.04)
    for j in range(4):box((1.06,0,.84+j*.085),(.025,1.01,.028),'#97adb0',.004)
    box((1.02,0,.49),(.16,2.10,.14),'#405761',.025)
    box((1.11,0,.55),(.025,.41,.11),'#e6e6da',.004)
    rotate_all(a);render(key,4.65,(0,0,1.12))
(out/'meta.json').write_text(json.dumps(meta))
