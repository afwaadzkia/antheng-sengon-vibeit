"""Kemas salinan portabel web yang terbatas pada keluaran saat persiapan F10."""
from pathlib import Path
from PIL import Image
import csv,hashlib,json,zipfile,subprocess,tempfile,re
base=Path(__file__).resolve().parent.parent
d=base/'developing'
qa=base/'F10'
app=d/'antheng-web/public-demo'
zpath=qa/'developing-web-v10b.zip'
data=json.loads((app/'katalog.json').read_text(encoding='utf8'))
def identical(a,b):
 assert a.stat().st_size==b.stat().st_size and hashlib.sha256(a.read_bytes()).digest()==hashlib.sha256(b.read_bytes()).digest(),a
for n in ['models/antheng-v10b.glb','models/antheng-v10.webp','scene.json','sketchfab/kredit.md']:
 identical(app/n,base/'F09'/n)
for n in ['antheng-final-v10.blend','antheng-web-v10b.blend','antheng-blockout-v11.blend']:
 identical(d/'sumber-blender'/n,base/('F03' if 'block' in n else 'F09')/n)
pngs=list((d/'sumber-blender/preview/v10').glob('*.png'))
assert len(pngs)==58
for f in pngs:
 identical(f,base/'F09/preview/v10'/f.name)
 with Image.open(f) as im:im.verify()
images=[j for i in data['images'] for j in i['sources']]
assert len(images)==20 and len(data['images'])==15
for s in [*images,dict(src='models/antheng-v10.webp',width=1600,height=1200)]:
 with Image.open(app/s['src']) as im:
  im.load()
  assert im.size==(s['width'],s['height']) and im.format=='WEBP'
for doc in d.rglob('*.md'):
 for link in re.findall(r'\]\(([^)]+)\)',doc.read_text(encoding='utf8')):
  if link.startswith(('https:', 'http:', '#')):continue
  assert (doc.parent/link).is_file(),(doc,link)
subprocess.run(['node','periksa-aset.mjs'],cwd=d,check=True)
names=['MULAI.html','README.md','PROMPT-MASTER-WEB.md','periksa-aset.mjs','acuan/berkas-demo.json','acuan/Log-AI.csv','acuan/Serah-terima.md','acuan/Matriks-uji.csv','acuan/qa/ray-impor.csv','acuan/qa/HIT.png','acuan/qa/banding.jpg','acuan/integrasi/Reservasi.md','acuan/integrasi/Diorama.md','acuan/integrasi/areas.simulasi.json','acuan/integrasi/alur.simulasi.json']
names += ['antheng-web/public-demo/'+p for p in json.loads((d/'acuan/berkas-demo.json').read_text(encoding='utf8'))]
assert len(names)==len(set(names))==40
if not zpath.exists():
 with zipfile.ZipFile(zpath,'x',compression=zipfile.ZIP_DEFLATED,compresslevel=9) as archive:
  for n in names:
   file=d/n
   assert file.resolve().is_relative_to(d.resolve())
   archive.write(file,'developing/'+n)
with zipfile.ZipFile(zpath) as arc:
 assert arc.testzip() is None
 assert arc.namelist()==['developing/'+n for n in names]
 for n in names:assert (d/n).read_bytes()==arc.read('developing/'+n)
 with tempfile.TemporaryDirectory(prefix='uji-developing-',dir=qa) as tmp:
  arc.extractall(tmp)
  subprocess.run(['node','periksa-aset.mjs'],cwd=Path(tmp)/'developing',check=True)
record=dict(waktu='25 Desember 2026 WIB',pemilik='Codex',arsip=zpath.name,ukuran=zpath.stat().st_size,sha256=hashlib.sha256(zpath.read_bytes()).hexdigest(),isi=names,asli={'blend':3,'png':len(pngs),'cocok':True},web={'sudut':15,'varian':len(images),'poster':1,'jumlah_byte':sum(p.stat().st_size for p in app.rglob('*') if p.is_file())},status='Isi ZIP, hasil ekstraksi, kecocokan sumber, gambar, geometri dan tautan lokal terverifikasi. Aplikasi belum diimplementasikan.')
(qa/'paket-developing.json').write_text(json.dumps(record,indent=2,ensure_ascii=False),encoding='utf8')
print('OK',record['ukuran'],len(names),record['web'])
