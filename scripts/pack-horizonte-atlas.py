"""Package Blender render into lossless limited-palette WebP and a crop manifest.
Run python scripts/pack-horizonte-atlas.py /tmp/horizonte-houses.png (requires Pillow).
"""
import sys,json
from pathlib import Path
from PIL import Image
root=Path(__file__).resolve().parents[1]
im=Image.open(sys.argv[1]).convert('RGBA')
assert im.size==(1536,1536)
q=im.quantize(colors=160,method=Image.Quantize.FASTOCTREE,dither=Image.Dither.NONE).convert('RGBA')
bounds=[]
for j in range(8):
 row=[]
 for i in range(8):
  box=q.crop((i*192,j*192,(i+1)*192,(j+1)*192)).getchannel('A').getbbox()
  assert box and min(box[:2])>0 and max(box[2:])<192,(i,j,box)
  row.append(list(box))
 bounds.append(row)
q.save(root/'public/horizonte/assets/architecture.webp',lossless=True,method=6)
(root/'src/horizonte/architecture-atlas.js').write_text('// Blender original architecture, 8 px/metre, 8 directions, 2:1 dimetric.\nexport const architectureAtlas='+json.dumps({'tile':192,'ppm':8,'pivot':[96,125],'bounds':bounds},separators=(',',':'))+';\n')
