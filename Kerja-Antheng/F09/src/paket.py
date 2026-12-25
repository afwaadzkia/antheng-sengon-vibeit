"""Kemas hanya empat berkas penampil dari keluaran terverifikasi. Jangan timpa arsip lama."""
import json, hashlib, zipfile, csv, re
from pathlib import Path
from collections import Counter
d=Path(__file__).resolve().parent.parent
q=d/'qa'
m=json.loads((d/'scene.json').read_text(encoding='utf-8-sig'))
files=['scene.json',m['model'],m['poster'],'sketchfab/kredit.md']
assert files==['scene.json','models/antheng-v10b.glb','models/antheng-v10.webp','sketchfab/kredit.md']
zpath=d/'antheng-web-v10b.zip'
if not zpath.exists():
    with zipfile.ZipFile(zpath,'x',compression=zipfile.ZIP_DEFLATED,compresslevel=9) as z:
        for f in files:z.write(d/f,f)
with zipfile.ZipFile(zpath) as z:
    assert z.namelist()==files and z.testzip() is None
    assert all(z.read(f)==(d/f).read_bytes() for f in files)
    print(z.namelist(),zpath.stat().st_size)
def read(f):return f.read_text(encoding='utf-8-sig')
meta=json.loads(read(q/'berkas.json'))
for f in [d/m['model'],d/m['poster'],d/'scene.json',d/'antheng-final-v10.blend',d/'antheng-web-v10b.blend',d.parent/'F03/antheng-blockout-v11.blend']:
    assert [f.stat().st_size,hashlib.sha256(f.read_bytes()).hexdigest()]==meta[f.name]
assert meta['png']==58==len(list((d/'preview/v10').glob('*.png')))
rows=list(csv.DictReader(read(q/'Q01-Q19.csv').splitlines()))
counts=Counter(r['Status'] for r in rows)
assert len(rows)==19 and counts=={'lulus':18,'belum diuji':1}
broken=[]
for r in rows:
    for name in r['Bukti relatif dari qa'].split(' | '):
        if not (q/name).is_file():broken.append([r['ID'],name])
mds=[f for sub in ('F03','F08','F09') for f in (d.parent/sub).glob('*.md')]+[d/'sketchfab/kredit.md']
links=0
for f in mds:
    for name in re.findall(r'\]\(([^)]+)\)',read(f)):
        if name.startswith(('https:', 'http:', '#')):continue
        if (f.parent/name)==(q/'paket10b.json'):
            continue
        if not (f.parent/name).is_file():broken.append([f.name,name])
        links+=1
gallery=set(re.findall(r'preview/v10/(\w+)\.png',read(d/'galeri.md')))
assert gallery=={p.stem for p in (d/'preview/v10').glob('*.png')}
print('Hasil',counts,'Tautan',links,'Masalah',broken)
assert not broken
proof=dict(tanggal='2026-12-25 WIB',pemilik='Codex',paket=zpath.name,ukuran=zpath.stat().st_size,sha256=hashlib.sha256(zpath.read_bytes()).hexdigest(),isi=files,pemeriksaan='CRC arsip dan kesamaan dengan sumber lokal',hasil=counts,tautan=links,render=len(gallery),hilang=broken)
(q/'paket10b.json').write_text(json.dumps(proof,indent=2,ensure_ascii=False),encoding='utf8')
assert json.loads(read(q/'paket10b.json'))==proof
print('Bukti paket terbaca')
