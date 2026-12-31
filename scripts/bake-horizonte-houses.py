"""Original modular architecture, baked into a 2:1 dimetric atlas.
Run: blender -b -t 4 -P scripts/bake-horizonte-houses.py -- /tmp/horizonte-houses.png
The camera matches project(x,y) in src/horizonte/geography.js.
"""
import bpy, math, os, sys, json
from mathutils import Vector, Matrix
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
scene.render.engine='BLENDER_WORKBENCH'
scene.render.resolution_x=1920;scene.render.resolution_y=1920;scene.render.resolution_percentage=100
scene.render.image_settings.file_format='PNG';scene.render.image_settings.color_mode='RGBA';scene.render.film_transparent=True
scene.display.shading.light='STUDIO';scene.display.shading.studio_light='paint.sl'
scene.display.shading.color_type='MATERIAL';scene.display.shading.show_shadows=True;scene.display.shading.show_cavity=True
scene.display.shading.cavity_type='BOTH';scene.display.shading.curvature_ridge_factor=1.20;scene.display.shading.curvature_valley_factor=1.38
scene.display.shading.show_specular_highlight=False;scene.display.shading.show_object_outline=False;scene.display.render_aa='OFF'
scene.view_settings.view_transform='Standard'
# Color palette defined in sRGB, linear Blender material.
def rgb(hex):
    c=[int(hex[i:i+2],16)/255 for i in (0,2,4)]
    return tuple(v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4 for v in c)+(1,)
materials={}
def mat(color):
    if color not in materials:
        m=bpy.data.materials.new(color);m.diffuse_color=rgb(color);materials[color]=m
    return materials[color]
def mesh(name,vs,faces,color):
    m=bpy.data.meshes.new(name);m.from_pydata(vs,[],faces);m.update()
    o=bpy.data.objects.new(name,m);bpy.context.collection.objects.link(o);o.data.materials.append(mat(color));return o
def box(x,y,z,w,d,h,color):
    vs=[(x+i*w/2,y+j*d/2,z+k*h/2) for k in (-1,1) for j in (-1,1) for i in (-1,1)]
    return mesh('module',vs,[(0,2,3,1),(4,5,7,6),(0,1,5,4),(1,3,7,5),(3,2,6,7),(2,0,4,6)],color)
def roof(w,d,z,h,color,rim):
    # ridge along local depth, tiles along the slope, physically modeled ridges.
    hw=w/2+.35;hd=d/2+.35
    vs=[(-hw,-hd,z),(hw,-hd,z),(0,-hd,z+h),(-hw,hd,z),(hw,hd,z),(0,hd,z+h)]
    mesh('gable',vs,[(0,1,2),(3,5,4),(0,3,4,1),(0,2,5,3),(2,1,4,5)],color)
    for side in (-1,1):
        for i in range(int(hw/.58)+1):
            x=side*(i+.1)*hw/(int(hw/.58)+1); zz=z+h*(1-abs(x)/hw)
            box(x,0,zz+.035,.13,2*hd,.085,rim)
        # horizontal joints; segmented tile strips following slopes
        for j in range(1,int(2*hd/.62)):
            y=-hd+j*.62
            for i in range(1,int(hw/1.25)+1):
                x=side*i*hw/(int(hw/1.25)+1); zz=z+h*(1-abs(x)/hw)
                box(x,y,zz+.045,.68,.07,.08,rim)
    box(0,0,z+h+.12,.28,2*hd+.10,.18,rim)
def hip_roof(w,d,z,h,color,rim):
    hw=w/2+.35;hd=d/2+.35;ridge=max(.55,hd-hw*.85)
    vs=[(-hw,-hd,z),(hw,-hd,z),(hw,hd,z),(-hw,hd,z),(0,-ridge,z+h),(0,ridge,z+h)]
    mesh('hip',vs,[(0,1,4),(1,2,5,4),(2,3,5),(3,0,4,5),(0,3,2,1)],color)
    for side in (-1,1):
        for n in range(1,9):
            x=side*hw*n/9;zr=z+h*(1-n/9);yr=ridge+(hd-ridge)*n/9
            box(x,0,zr+.04,.12,yr*2,.07,rim)
    box(0,0,z+h+.10,.24,2*ridge,.16,rim)
def front_window(x,y,z,w,h,trim='eedab3'):
    box(x,y-.07,z,w+.22,.15,h+.2,trim)
    box(x,y-.17,z,w,.11,h,'3d6972')
    box(x,y-.24,z,w*.08,.10,h,'d5e0d7')
    box(x-w*.20,y-.235,z+h*.28,w*.30,.08,h*.11,'a1c4bd')
    box(x,y-.27,z-h/2-.12,w+.35,.34,.12,'b1a38f')
def side_window(x,y,z,w,h,trim='eedab3',sign=1):
    box(x+sign*.07,y,z,.15,w+.22,h+.2,trim)
    box(x+sign*.16,y,z,.10,w,h,'426c78')
    box(x+sign*.23,y,z,.10,w*.09,h,'d5e0d7')
    box(x+sign*.25,y,z-h/2-.12,.29,w+.3,.12,'b1a38f')
def door(x,y,z,h=2.3,w=1.15,color='755340'):
    box(x,y-.08,z+h/2,w+.18,.16,h+.14,'e0c49e')
    box(x,y-.19,z+h/2,w,.10,h,color);box(x+w*.30,y-.26,z+h*.48,.12,.09,.12,'e5c273')
def awning(x,y,z,w,color):
    box(x,y-.6,z,w,1.25,.19,color)
    for i in range(int(w/.65)):
        if i%2==0: box(x-w/2+.32+i*.65,y-.6,z+.12,.32,1.23,.06,'f3e8d2')
def tank(x,y,z):
    box(x,y,z,.95,.95,.16,'888d85')
    bpy.ops.mesh.primitive_cylinder_add(vertices=12,radius=.47,depth=.8,location=(x,y,z+.47))
    bpy.context.object.data.materials.append(mat('4b7990'))
    box(x,y,z+.90,.78,.78,.09,'90abb0')
specs=[
('Casa Ipê',8,10,'e3bf83','b25638','94462d','house'),
('Casa Goiaba',9,10,'e8d5b4','b96e46','9a4d36','house'),
('Casa Azul',8,9,'82b0ae','aa5944','823e34','house'),
('Casa Varanda',10,11,'d5b485','b46b3f','8b4e31','porch'),
('Sobrado',9,11,'c9c7a8','965e4c','784735','two'),
('Comércio',11,10,'ead4b1','576d6b','495453','store'),
('Mercado',14,12,'e2cb9a','6f8581','536766','market'),
('Edifício',10,12,'d9d6c1','86999c','536b72','flat')]
# Build template collection once per model; linked geometry reused for each heading.
def text_sign(text,x,y,z,w,color):
    bpy.ops.object.text_add(location=(x,y,z),rotation=(math.pi/2,0,0))
    o=bpy.context.object;o.data.body=text;o.data.align_x='CENTER';o.data.align_y='CENTER';o.data.size=.65;o.data.extrude=.008
    o.data.materials.append(mat(color))
    bpy.context.view_layer.update()
    if o.dimensions.x>w:o.scale*=w/o.dimensions.x
def aircon(x,y,z,sign=1):
    box(x+sign*.13,y,z,.42,.84,.56,'d7d6c9')
    box(x+sign*.36,y,z,.045,.63,.39,'8a9690')
    for k in range(4):box(x+sign*.40,y-.24+k*.16,z,.035,.035,.33,'d5d9cf')
def solar(x,y,z,w,d):
    box(x,y,z+.08,w,d,.16,'526d76');box(x,y,z+.18,w-.11,d-.11,.055,'365463')
    for a in [-w/4,0,w/4]:box(x+a,y,z+.22,.035,d-.13,.025,'8da4ad')
    box(x,y,z+.22,w-.13,.035,.025,'8da4ad')
alts=[('efce9d','ab5740','783d35'),('d6e0be','b18a57','775e47'),('d9aba2','758e8a','5b716f'),('e6d5a0','a25748','783d37'),('b0c7c1','b26e43','7b5040'),('e4b8a9','5c8980','436b67'),('e6d6ad','678b91','49656b'),('d6c2ab','869497','536b72')]
def build(s,variant,index):
    name,w,d,wall,top,rim,kind=s
    if variant: wall,top,rim=alts[index]
    start=set(bpy.context.scene.objects)
    h=3.35 if kind in ('house','porch') else 6.15 if kind in ('two','flat') else 4.0
    box(0,0,.18,w+.22,d+.22,.36,'aaa18a')
    box(0,0,h/2+.36,w,d,h,wall)
    box(0,0,.50,w+.07,d+.07,.23,'a89d83')
    # Stone footing, downpipes and facade pilasters. The exact footprint stays fixed.
    box(0,-d/2-.04,.69,w-.12,.11,.28,'b6ad94')
    for xx in [-w/2+.18,w/2-.18]:box(xx,-d/2-.05,h/2+.36,.20,.15,h-.25,'e0ceb0' if not variant else 'c3b8a2')
    for side in (-1,1):box(side*(w/2+.04),d/2-.31,1.86,.12,.13,2.95,'81877e')
    yy=-d/2
    if kind in ('store','market'):
        box(0,yy-.14,1.55,w-.8,.16,2.35,'416573')
        for i in range(-int(w/2)+1,int(w/2),2):
            box(i,yy-.26,1.55,.14,.12,2.45,'d7e1d8')
        box(0,yy-.18,3.43,w-.45,.22,.65,'557874' if kind=='store' else 'a76238')
        text_sign('MERCADO' if kind=='market' else ('PADARIA' if variant else 'LOJA'),0,yy-.32,3.43,w-1,'f2e9d4')
        awning(0,yy,2.75,w-.45,'55877b' if kind=='store' else 'c37842')
        for sy in [-d*.26,d*.20]:side_window(w/2,sy,2.1,1.4,1.45)
        box(0,0,h+.51,w+.3,d+.3,.30,top)
        box(0,0,h+.75,w-.55,d-.55,.13,'acae9b')
        box(0,-d/2,h+.92,w+.3,.23,.45,rim)
        box(0,d/2,h+.92,w+.3,.23,.45,rim)
        for sign in (-1,1):box(sign*w/2,0,h+.92,.23,d+.3,.45,rim)
        box(w*.2,d*.25,h+.98,1.6,1.35,.6,'c7c6b7')
        box(w*.2,d*.25,h+1.30,1.25,1.0,.08,'53646a')
        solar(-w*.23,d*.20,h+.84,2.15,2.25)
        for j in [-1,1]:aircon(j*w/2,d*.21,2.9,j)
        for j in [-1,1]:
            box(j*w*.38,yy-.45,.47,.55,.70,.26,'9c7b58')
            box(j*w*.38,yy-.45,.83,.49,.57,.47,'6b9250')
    else:
        door(-w*.22,yy,.36)
        front_window(w*.24,yy,1.94,1.65,1.45)
        # Window box, two narrow shutters and a lintel for distinctive Brazilian facades.
        if variant or name=='Casa Ipê':
            for xx in [w*.24-.94,w*.24+.94]:box(xx,yy-.20,1.94,.23,.14,1.45,'69908b' if variant else '94724e')
            box(w*.24,yy-.42,1.14,1.78,.38,.25,'9d7354')
            for n in range(5):box(w*.24-.67+n*.33,yy-.43,1.35,.26,.27,.20,'7b9b59' if n%2 else '9cb06d')
        box(-w*.22,yy-.37,2.73,1.80,.72,.14,'b19f84')
        box(-w*.22,yy-.40,.28,1.85,.70,.17,'c6b99f')
        if variant or kind in ('two','flat'):aircon(w/2,d*.05,2.93)
        for sign in (-1,1):
            for sy in [-d*.23,d*.22]:side_window(sign*w/2,sy,1.95,1.45,1.4,sign=sign)
        # Rear windows: same door/window language around every azimuth.
        for xx in [-w*.23,w*.23]:box(xx,d/2+.11,2,1.55,.18,1.3,'547b80')
        if kind in ('two','flat'):
            box(0,0,3.46,w+.10,d+.10,.17,'a9a187')
            for xx in [-w*.25,w*.25]:front_window(xx,yy,4.9,1.7,1.45)
            for sign in (-1,1):
                for sy in [-d*.25,d*.25]:side_window(sign*w/2,sy,4.83,1.5,1.45,sign=sign)
            for xx in [-w*.23,w*.23]:box(xx,d/2+.11,4.83,1.55,.18,1.35,'547b80')
            box(0,yy-.65,3.87,w-.5,1.25,.25,'b6b4a6')
            for xx in range(-int(w/2)+1,int(w/2)):box(xx,yy-1.20,4.30,.10,.10,.76,'6a8584')
            box(0,yy-1.20,4.68,w-.5,.12,.12,'6a8584')
        if kind=='porch':
            box(0,yy-.7,.23,w-.6,1.4,.28,'c7b79c')
            for xx in [-w*.42,w*.42]:box(xx,yy-1.25,1.65,.25,.26,2.65,'ead7af')
            awning(0,yy,3.03,w-.4,'a65f42')
        if kind=='flat' or name=='Casa Azul':
            box(0,0,h+.50,w+.2,d+.2,.28,top)
            for sign in (-1,1):
                box(sign*w/2,0,h+.83,.22,d+.2,.43,rim)
                box(0,sign*d/2,h+.83,w+.2,.22,.43,rim)
            tank(w*.22,d*.18,h+.8)
            solar(-w*.23,-d*.18,h+.82,2.1,1.85)
        else:
            hip_roof(w,d,h+.35,1.65,top,rim) if name=='Casa Goiaba' else roof(w,d,h+.35,1.65 if kind!='two' else 1.35,top,rim)
            # chimney + water tank on alternate roofs
            if kind in ('house','porch'):
                box(w*.25,d*.26,h+1.0,.42,.45,1.2,'b9aa91');box(w*.25,d*.26,h+1.62,.57,.59,.14,'71675a')
    return [o for o in bpy.context.scene.objects if o not in start]
PX=10; TILE=240; SIZE=TILE*8; pivot=(120,156)
prefix=sys.argv[sys.argv.index('--')+1] if '--' in sys.argv else '/tmp/horizonte-houses'
if prefix.endswith('.png'):prefix=prefix[:-4]
bpy.ops.object.camera_add()
cam=bpy.context.object;scene.camera=cam;cam.data.type='ORTHO';cam.data.ortho_scale=SIZE/PX
cam.location=Vector((math.cos(math.pi/6)*math.sqrt(.5),-math.cos(math.pi/6)*math.sqrt(.5),.5))*800
cam.rotation_euler=(-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.clip_end=2500
for variant in range(2):
    built=[]
    for row,s in enumerate(specs):
        template=build(s,variant,row)
        for col in range(8):
            angle=col*math.pi/4
            u=(col*TILE+pivot[0]-SIZE/2)/PX
            v=(row*TILE+pivot[1]-SIZE/2)/PX
            pos=Vector(((u+2*v)/math.sqrt(2),(u-2*v)/math.sqrt(2),0))
            trans=Matrix.Translation(pos)@Matrix.Rotation(angle,4,'Z')
            for original in template:
                o=original.copy();o.data=original.data;bpy.context.collection.objects.link(o);o.matrix_world=trans@original.matrix_world;built.append(o)
        for original in template:bpy.data.objects.remove(original,do_unlink=True)
    scene.render.filepath=prefix+('-alt' if variant else '')+'.png'
    bpy.ops.render.render(write_still=True)
    print('BAKED',scene.render.filepath,flush=True)
    for o in built:bpy.data.objects.remove(o,do_unlink=True)
