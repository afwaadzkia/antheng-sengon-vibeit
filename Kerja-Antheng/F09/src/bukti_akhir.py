from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
import json,csv,io,struct,hashlib
d=Path(__file__).resolve().parent.parent;q=d/'qa';p=d/'preview/v10'
r=d.parent.parent/'Antheng-VibeIT'/'07-Referensi'
m=json.loads((d/'scene.json').read_text(encoding='utf-8-sig'))
glb=d/m['model'];poster=d/m['poster']
assert glb.is_file() and poster.is_file() and all(not Path(m[t]).is_absolute() and '..' not in m[t] for t in ['model','poster'])
raw=glb.read_bytes();n=struct.unpack_from('<I',raw,12)[0]
g=json.loads(raw[20:20+n]);binary=raw[28+n:]
meta={}
def read(im):
 im.load()
 assert not any(im.info.get(k) for k in ['xmp','exif','comment'])
 return [im.format,im.size,list(im.info)]
for im in g['images']:
 part=g['bufferViews'][im['bufferView']];pos=part.get('byteOffset',0)
 meta[im['name']]=read(Image.open(io.BytesIO(binary[pos:pos+part['byteLength']])))
assert {k.removeprefix('lod_') for k in meta}=={'concrete','wood','pebble'},meta
po=Image.open(poster);meta['poster']=read(po);assert po.size==(1600,1200) and po.format=='WEBP'
for w in [320,390]:po.resize((w,round(w*.75)),Image.Resampling.LANCZOS).save(q/f'ponsel-{w}.png')
for file in sorted(p.glob('*.png')):
 with Image.open(file) as im:im.verify()
meta['png']=len(list(p.glob('*.png')))
meta['panggilan_potensial']=sum(len(g['meshes'][node['mesh']]['primitives']) for node in g['nodes'] if 'mesh' in node)
for file in [glb,poster,d/'scene.json',d/'antheng-final-v10.blend',d/'antheng-web-v10b.blend',d.parent/'F03/antheng-blockout-v11.blend']:
 meta[file.name]=[file.stat().st_size,hashlib.sha256(file.read_bytes()).hexdigest()]
(q/'berkas.json').write_text(json.dumps(meta,indent=2),encoding='utf8')
print(meta)
font=ImageFont.truetype('C:/Windows/Fonts/segoeuib.ttf',17)
def sheet(files,n,w,h,fn):
 canvas=Image.new('RGB',(n*w,((len(files)+n-1)//n)*(h+34)),'#F7F4EE')
 draw=ImageDraw.Draw(canvas)
 for i,(label,file) in enumerate(files):
  x,y=(i%n)*w,(i//n)*(h+34)
  im=Image.open(file);im.thumbnail((w-2,h),Image.Resampling.LANCZOS)
  canvas.paste(im,(x+(w-im.width)//2,y+(h-im.height)//2))
  draw.text((x+10,y+h+4),label,fill='#222f2d',font=font)
 canvas.save(q/fn,quality=95)
pics=[(f.stem,f) for f in sorted(p.glob('*.png'))]
for k in range(0,len(pics),12):sheet(pics[k:k+12],3,340,255,'lihat-%02d.jpg'%k)
sheet([('Master   /   v10',p/'TERBUKA.png'),('Impor GLB   /   v10b',q/'GLB_ISO.png'),('Master   /   posisi',p/'TOP.png'),('Impor GLB   /   posisi',q/'GLB_TOP.png')],2,760,570,'banding.jpg')
sheet([(f.stem,f) for f in sorted(q.glob('GRID_*.png'))]+[('HIT',q/'HIT.png')],2,420,315,'grid.jpg')
paths={i['ID']:r/i['Berkas dari folder 07-Referensi'] for i in csv.DictReader(open(r/'Indeks-46.csv',encoding='utf-8-sig'))}
sheet([(s,paths['TT-'+s]) for s in ['H01','H03','T01','T02','T03','T06','K01','K02']],4,275,430,'acuan.jpg')

