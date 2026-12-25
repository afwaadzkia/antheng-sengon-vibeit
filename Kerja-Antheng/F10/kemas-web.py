"""Siapkan versi WebP dari render privat v10 dan koordinat kamera untuk demo. Tidak mengubah berkas sumber."""
from pathlib import Path
from math import cos, sin
import json,subprocess,concurrent.futures,hashlib
from PIL import Image
base=Path(__file__).resolve().parent.parent
src=base/'F09'
app=base/'developing/antheng-web/public-demo'
assert app.is_dir()
items=[
('pintu','PINTU_SERONG','Akses serong melalui panel terang dan pagar berkisi, dengan parkir di depan.','pembuka',None),
('masuk','ENTRY','Dari ambang masuk terlihat teras depan serta jalur ke kasir.','orientasi',None),
('halaman','COURT','Deretan meja dan kursi hitam mengapit jalur terbuka di halaman.','area','area-a'),
('halaman-detail','DETAIL','Bilah kursi dan meja berkaki logam di atas kerikil.','detail','area-a'),
('teras','WHITE','Teras depan berplafon putih dengan kursi panel kayu.','area','area-b'),
('teras-belakang','STEEL','Deretan bangku dekat jendela di bawah atap rangka baja.','detail','area-b'),
('selasar','GALERI','Selasar beratap di samping jendela ruang dalam.','detail','area-b'),
('kasir','CASHIER','Konter kasir berpanel kayu dengan jalur antre di depan.','patokan',None),
('tangga','AKSON_TANGGA','Tangga turun dari ujung kasir ke arah selasar.','orientasi',None),
('indoor','NUANSA','Usulan ruang dalam dengan sofa hijau, meja kayu dan kursi di tepi jendela.','suasana',None),
('indoor-malam','MALAM_INDOOR','Pencahayaan hangat pada bilah plafon dan meja ruang dalam.','suasana',None),
('kopi','MEJA_KOPI','Ilustrasi dua cangkir di meja kayu dengan sofa hijau.','suasana',None),
('parkir','BAGGER','Ilustrasi parkir dengan motor kustom di depan pagar.','suasana',None),
('halaman-malam','MALAM_HALAMAN','Suasana malam di jalur halaman dan tepi teras.','suasana',None),
('atap','TERTUTUP','Atap menaungi sisi halaman dan menyisakan bagian tengah terbuka.','orientasi',None),
]
def encode(task):
 key,name,alt,role,area=task
 f=src/'preview/v10'/(name+'.png')
 with Image.open(f) as im: w,h=im.size
 assert w*3==4*h
 versions=[]
 for width in ([480,min(w,1280)] if key in ('pintu','halaman','teras','indoor','kopi') else [min(w,1280)]):
  out=app/'images'/f'{key}-{width}.webp'
  if not out.exists():
   subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-nostdin','-n','-i',str(f),'-vf',f'scale={width}:{width*3//4}:flags=lanczos,format=yuv420p','-vcodec','libwebp','-quality','85','-compression_level','6','-frames:v','1','-map_metadata','-1',str(out)],check=True)
  with Image.open(out) as im:
   im.load()
   assert im.format=='WEBP' and im.size==(width,width*3//4) and not any(im.info.get(k) for k in ('xmp','exif','comment'))
  versions.append({'src':out.relative_to(app).as_posix(),'width':width,'height':width*3//4,'bytes':out.stat().st_size})
 return {'id':key,'role':role,'area_id':area,'alt':alt,'sources':versions}
with concurrent.futures.ThreadPoolExecutor(max_workers=3) as pool:
 images=list(pool.map(encode,items))
camera=json.loads((src/'qa/kamera.json').read_text(encoding='utf8'))['CAM_ISO']
cx,cy,cz=camera['lokasi']
rx,ry,rz=camera['euler']
ortho=camera['ortho']
def pin(node,area_id,x,y,z):
 a,b,c=x-cx,y-cy,z-cz
 u=.5+(cos(rz)*a+sin(rz)*b)/ortho
 v=.5-(-sin(rz)*cos(rx)*a+cos(rz)*cos(rx)*b+sin(rx)*c)/(ortho*.75)
 return dict(node=node,area_id=area_id,uv=[round(u,6),round(v,6)],world=[x,z,-y])
pins=[pin('HIT_A','area-a',-1.78,18,-.48),pin('HIT_B','area-b',1.17,5.95,.012),pin('LANDMARK_CASHIER',None,-15.79,5.81,1.03)]
config={'version':10,'mode':'demo','illustrative':True,'label':'Ilustrasi area · tata letak simulasi','manifest':'scene.json','credits':'sketchfab/kredit.md','camera':{'projection':'orthographic','position':[round(t,6)for t in (cx,cz,-cy)],'target':[-6.25,1.24,-12.875],'up':[0,1,0],'width':ortho,'height':ortho*.75},'poster':{'width':1600,'height':1200,'origin':'top-left','pins':pins},'images':images}
(app/'katalog.json').write_text(json.dumps(config,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
print('Kamera',config['camera'],'Pin',pins)
print('WebP',[(i['id'],[s['bytes'] for s in i['sources']])for i in images])
print('Total demo',sum(p.stat().st_size for p in app.rglob('*') if p.is_file()))
