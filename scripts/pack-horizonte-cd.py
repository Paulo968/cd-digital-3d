"""Compress original warehouse render to a small lossless pixel atlas."""
from pathlib import Path
import json,sys
from PIL import Image
r=Path(__file__).resolve().parents[1];im=Image.open(sys.argv[1]).convert('RGBA');assert im.size==(768,768)
q=im.quantize(colors=160,method=Image.Quantize.FASTOCTREE,dither=Image.Dither.NONE).convert('RGBA')
bounds=[]
for i in range(16):
 x=i%4*192;y=i//4*192;b=q.crop((x,y,x+192,y+192)).getchannel('A').getbbox();assert b and min(b[:2])>0 and max(b[2:])<192,(i,b);bounds.append(list(b))
q.save(r/'public/horizonte/assets/cd-modules.webp',lossless=True,method=6)
(r/'src/horizonte/cd-atlas.js').write_text('// Original metric warehouse atlas: 2:1 dimetric, 8 pixels/metre.\nexport const cdAtlas='+json.dumps({'tile':192,'ppm':8,'pivot':[96,127],'bounds':bounds},separators=(',',':'))+';\n')
