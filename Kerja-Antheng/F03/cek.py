from PIL import Image,ImageDraw,ImageOps
from pathlib import Path
import csv
d=Path(__file__).parent
r=d.parent.parent/'Antheng-VibeIT'/'07-Referensi'
rows=list(csv.DictReader(open(r/'Indeks-46.csv',encoding='utf-8-sig')))
for k,(a,b) in enumerate([(0,9),(9,19),(19,25),(25,31),(31,37),(37,43),(43,46)]):
 w,h=(300,412) if k<2 else (402,532)
 n=5 if k<2 else 3
 img=Image.new('RGB',(n*w,((b-a+n-1)//n)*h),'#eee')
 for j,row in enumerate(rows[a:b]):
  f=r/row['Berkas dari folder 07-Referensi']
  im=Image.open(f); im.load()
  x=j%n*w;y=j//n*h
  im.thumbnail((w-3,h-20))
  img.paste(im,(x,y+19));ImageDraw.Draw(img).text((x,y),row['ID'],fill='black',font_size=16)
 img.save(d/f'kontak{k}.jpg',quality=91)
for i in rows:
 k=i['ID'][3:]
 boxes={'H02':(0,1790,820,2560),'T02':(0,1390,790,2144),'T03':(500,1490,1320,2144),'T06':(50,0,870,490),'K02':(400,1000,1220,1540),'B03':(360,50,1050,620),'B05':(250,750,1070,1350),'H07':(1100,1300,1930,2100)}
 if k in boxes:Image.open(r/i['Berkas dari folder 07-Referensi']).crop(boxes[k]).save(d/(k+'.png'))
