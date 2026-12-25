"""Lembar kerja perbandingan kamera privat, tanpa mengubah referensi."""
from PIL import Image, ImageDraw, ImageFont
from pathlib import Path
import csv
d=Path(__file__).resolve().parent.parent
r=d.parent.parent/'Antheng-VibeIT'/'07-Referensi'
paths={i['ID']:r/i['Berkas dari folder 07-Referensi'] for i in csv.DictReader(open(r/'Indeks-46.csv',encoding='utf-8-sig'))}
bold=ImageFont.truetype('C:/Windows/Fonts/segoeuib.ttf',19)
small=ImageFont.truetype('C:/Windows/Fonts/segoeui.ttf',16)
def panel(file,row):
 img=Image.new('RGB',(1390,620),'#F6F3EB');ct=ImageDraw.Draw(img)
 ct.text((22,12),'ANTHENG   /   F09   /   v09      •      Studi sudut '+file+'     /     privat     /     25 Desember 2026',fill='#173e3d',font=bold)
 for i,(n,anchors,legend) in enumerate(row):
  isref=n[:2]=='TT'
  pic=Image.open(paths[n] if isref else d/'qa/TT-H01-recul.png' if n=='COURT' else d/'preview/v09'/(n+'.png'))
  wd,xx=(357,12+364*i) if isref else (635,745)
  pic.thumbnail((wd,446));px=xx+(wd-pic.width)//2;py=50+(446-pic.height)//2
  img.paste(pic,(px,py))
  for j,(u,v) in enumerate(anchors):
   x,y=round(px+u*pic.width),round(py+v*pic.height)
   ct.ellipse((x-13,y-13,x+13,y+13),fill='#0c4f50',outline='#faf7ef',width=2)
   ct.text((x,y-1),str(j+1),fill='#ffffff',font=bold,anchor='mm')
  ct.text((xx+6,505),n if isref else 'CAM_'+n,fill='#193c38',font=bold)
  for j,l in enumerate(legend.split('|')):ct.text((xx+7,532+j*22),str(j+1)+'    '+l,fill='#18383a',font=small)
 img.save(d/'qa'/('banding-'+file+'.jpg'),quality=94)
panel('halaman',[('TT-H01',[(.48,.88),(.36,.67),(.55,.535)],'Paving dekat kamera|Batas kerikil dan lorong|Bidang tinggi di ujung pagar'),('TT-H03',[(.28,.92),(.32,.65),(.48,.5)],'Tepi paving|Jarak antarbaris|Papan di atas pagar'),('COURT',[(.23,.91),(.35,.69),(.55,.43)],'Paving depan dan tepi kerikil|Lorong di antara kursi bilah|Papan tanpa tulisan. Kamera dimundurkan untuk audit.')])
panel('putih',[('TT-T01',[(.39,.28),(.34,.54),(.22,.805)],'Plafon rata|Kolom tepi|Bangku panel'),('TT-T02',[(.39,.18),(.19,.53),(.29,.8)],'Plafon dan titik lampu|Kolom terbuka|Kursi panel berlekuk'),('WHITE',[(.51,.205),(.14,.485),(.85,.73)],'Plafon rata dengan deret lampu|Kolom beton pada sisi halaman|Kursi panel di kanan dan bangku di kiri')])
panel('baja',[('TT-T03',[(.52,.20),(.3,.53),(.72,.78)],'Arah rusuk|Jendela memanjang|Panel kayu di sisi terbuka'),('TT-T06',[(.64,.20),(.32,.69),(.83,.59)],'Kisi dan sorot|Jendela memanjang|Garis kolom tepi'),('STEEL',[(.52,.15),(.2,.54),(.83,.70)],'Rangka terbuka dan lampu|Deret jendela serta kursi logam terang|Barisan kayu di sisi halaman')])
panel('kasir',[('TT-K01',[(.50,.49),(.63,.665),(.36,.77)],'Kisi plafon|Lis konter|Bangku lepas di depan'),('TT-K02',[(.44,.30),(.66,.67),(.31,.865)],'Plafon modular|Panel muka|Alas tiang antre'),('CASHIER',[(.45,.225),(.67,.70),(.38,.86)],'Kisi bercahaya|Panel konter dengan lis terang|Jalur antre. Lihat K06 untuk posisi bangku.')])

