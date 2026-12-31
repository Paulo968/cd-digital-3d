"""Package Blender render into lossless limited-palette WebP and a crop manifest.
Run python scripts/pack-horizonte-atlas.py /tmp/horizonte-houses.png (requires Pillow).
"""
import sys,json
from pathlib import Path
from PIL import Image
root=Path(__file__).resolve().parents[1]
prefix=sys.argv[1].removesuffix('.png')
pages=[]
for v in range(2):
    im=Image.open(prefix+('-alt' if v else '')+'.png').convert('RGBA')
    assert im.size==(1920,1920)
    q=im.quantize(colors=196,method=Image.Quantize.FASTOCTREE,dither=Image.Dither.NONE).convert('RGBA')
    bounds=[]
    for j in range(8):
        row=[]
        for i in range(8):
            b=q.crop((i*240,j*240,(i+1)*240,(j+1)*240)).getchannel('A').getbbox()
            assert b and min(b[:2])>0 and max(b[2:])<240,(i,j,b)
            row.append(list(b))
        bounds.append(row)
    pages.append(bounds)
    q.save(root/('public/horizonte/assets/architecture'+('-alt' if v else '')+'.webp'),lossless=True,method=6)
(root/'src/horizonte/architecture-atlas.js').write_text('// Original Blender architecture: two palette and geometry variants, eight directions.\nexport const architectureAtlas='+json.dumps({'tile':240,'ppm':10,'pivot':[120,156],'bounds':pages[0],'pages':pages},separators=(',',':'))+';\n')
