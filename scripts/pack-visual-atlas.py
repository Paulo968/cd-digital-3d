"""Pack transparent sprites into one WebP and embed with anchor metadata (no CDN/network)."""
from PIL import Image
from pathlib import Path
import base64, json, io, sys
src=Path(sys.argv[1] if len(sys.argv)>1 else '/tmp/horizonte-atlas19')
dest=Path(sys.argv[2] if len(sys.argv)>2 else 'src/distrito/visual-atlas-data.js')
meta=json.loads((src/'meta.json').read_text())
items=[]
for key,(extent,ax,ay) in meta.items():
    im=Image.open(src/(key+'.png')).convert('RGBA')
    bbox=im.getchannel('A').getbbox()
    if not bbox:raise RuntimeError('empty sprite '+key)
    l,t,r,b=bbox;l=max(0,l-2);t=max(0,t-2);r=min(192,r+2);b=min(192,b+2)
    items.append((key,im.crop((l,t,r,b)),extent,round(ax-l,3),round(ay-t,3)))
items.sort(key=lambda q:(-q[1].height,q[0]))
atlas=Image.new('RGBA',(768,1024))
x=y=2;row=0;out={}
for key,im,extent,ax,ay in items:
    w,h=im.size
    if x+w+2>atlas.width:x=2;y+=row+4;row=0
    if y+h+2>atlas.height:raise RuntimeError('atlas exceeds size')
    atlas.paste(im,(x,y));out[key]=[x,y,w,h,extent,ax,ay]
    x+=w+4;row=max(row,h)
atlas=atlas.crop((0,0,atlas.width,y+row+2));buf=io.BytesIO();atlas.save(buf,'WEBP',quality=90,method=6,exact=True)
data=buf.getvalue()
dest.write_text('// Generated from original Blender meshes; regenerate using scripts/render-visual-atlas.py and pack-visual-atlas.py.\nconst ATLAS_META='+json.dumps(out,separators=(',',':'))+';\nconst ATLAS_DATA="data:image/webp;base64,'+base64.b64encode(data).decode()+'";\n')
print(len(out),'sprites',atlas.size,len(data),'bytes')
