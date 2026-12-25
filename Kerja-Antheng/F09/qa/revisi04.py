from pathlib import Path
p=Path(__file__).resolve().parent.parent/'src'
def edit(a,b,c):
 global t
 i=t.index(a);j=t.index(b,i+len(a))
 t=t[:i]+c+t[j:]
def change(a,b):
 global t
 assert a in t,a
 t=t.replace(a,b)
t=(p/'parameter.json').read_text()
change('"court_depth": 16','"court_depth": 22')
change('"court_setback": 3.5,\n  "steel_setback": 0,','"walk_depth": 6,\n  "room_depth": 6.5,')
(p/'parameter.json').write_text(t)
t=(p/'build_antheng.py').read_text()
change('preview-v03','preview-v04')
change('X=L-6;Y=U+6;H=court_depth+walkway_width*2','H=court_depth+walkway_width*2;X=-H/2-entry_offset;Y=X+H;back=court_width+6;gx=X-walk_depth;ix=gx-room_depth')
change('cy=-4.77','cy=-5.19')
edit('ux=X-U;', 'arch=obj', '''# Orientasi lokal halaman melalui rotasi -90 derajat. Ruang utama tetap pada ambang asli.
def court(x,y):
 return (X+y,U-x)
''')
edit("for id,x1,x2,y1,y2 in [('Muka'", "slab('Parkir'",'''slab('Potongan_diorama',ix,Y,F-.65,back,-.27,.42,'base').modifiers[0].width=.09
slab('Tanah',ix,Y,F,back,-.1,.17,'foundation')
''')
change("slab('Parkir',X,Y,F,-D0","slab('Parkir',ix,Y,F,-D0")
change("slab('Lantai_baja',X,L,0,H","slab('Lantai_baja',L-6,L,0,H")
edit("slab('Lantai_galeri'", "slab('Bibir_jalan'",'''slab('Lantai_galeri',gx,X,-D0,back,T,.1+T,'concrete')
slab('Lantai_dalam',ix,gx,-D0,back,T,.1+T,'tile')
''')
change("slab('Bibir_jalan',X,Y","slab('Bibir_jalan',ix,Y")
change("slab('Dasar_saluran',X,Y","slab('Dasar_saluran',ix,Y")
change("[(X,-f),(f,Y)]","[(gx,-f),(f,Y)]")
edit('for n,x,y,dx,dy,h in [', 'bays=[', '''cube('Batas_akhir',None,((L-6+U)/2,H-.075,1.31),(court_width+6,.15,2.62),'plaster')
if block:cube('Sisi_jendela',steel,(L-5.89,H/2,1.81),(.22,H,3.38),'plaster')
''')
change("[('White',arch,U,Y,roof1),('Steel',steel,X,L,roof2)]","[('Steel',steel,L-6,L,roof2)]")
change("if block and par==arch:cube('Ceiling',roof,((x1+x2+edge)/2,H/2,E+.27),(d,H+.24,.1),'white')","")
change("if block:\n cube('Konter'",'''exec(compile((src/'selasar.py').read_text(encoding='utf-8-sig'),'selasar.py','exec'))
if block:
 cube('Konter' ''')
change("cube('Konter' ,","cube('Konter',")
edit('  for j in range(6):\n   y=H/2', ' for i,(kind,y,start,num)', '''  for j in range(8):
   y=H/2+(j-3.5)*row_pitch+(.54 if j>3 else -.54)
   if abs(x-(L+U)/2)+.79>court_width/2 or y<J+1 or y>H-J-1:continue
   group('Outdoor',*court(x,y),G,-pi/2,i,j)
 for i,(kind,x) in enumerate([('Metal',L-5.04),('Panel',L-1.43)]):
  for j in range(9):
   y=1.57+j*row_pitch
   if y>H-2.48:continue
   group(kind,*court(x,y),T,-pi/2,i+5,j)
 for j in range(11):
  y=-D0+1.7+j*row_pitch
  if y>back-2.5 or -2.55<y<1.78:continue
  group('OutdoorB',gx+1.57,y,T,0,7,j)
''')
change(" if i<10:x+=ux;y+=uyS if i in [5,6] else uy\n","")
change(" if kind=='Panel' and a:dx,dy=dy,dx"," if kind!='Bench' and a:dx,dy=dy,dx")
edit('# Tata letak lateral.',"if mode=='test':",'''# Sketsa keseluruhan dari tim mengikat arah teras pada denah.
for o in list(s.objects):
 n=o.name
 if o==steel or o==roof2 or n.startswith(('Lintasan_','Halaman','Paving_1','Paving_2','Batu_tepi','Batas_akhir','Pohon_halaman','Roster_','Stool_','Penanda_halaman','Papan_dua','Pagar_ujung','Pohon_0','Pohon_1','Pohon_2','Pohon_3','Bidang_sementara','Lantai_baja')):
  x,y=court(o.location.x,o.location.y)
  o.location.x=x;o.location.y=y;o.rotation_euler.z-=pi/2
''')
change('assert all(.14<o.location.y<H-.14','assert all(.14<o.location.y<H-.14')
edit('target=V(((X+ux', "cam('DEPAN_ATAS'",'''target=V(((ix+Y)/2,(F+back-.65)/2,1.24))
az=radians(34);el=radians(36)
iso=cam('ISO',target+65*V((sin(az)*cos(el),cos(az)*cos(el),sin(el))),target,32,63)
cam('TOP',(target.x,target.y,50),(target.x,target.y,0),32,54).rotation_euler.z=pi
''')
change("target,32,60","target,32,64")
change("(mid,-D0-27,2.3),(mid,-D0,1.7)","(target.x,-D0-37,2.35),(target.x,-D0,1.67)")
change("(-.46,.21,1.81),(-.56,15,.24),26","(-.46,.21,1.68),(-.56,17,-.27),26")
change("X+2.72","L-3.28")
change("X+2.75","L-3.25")
change("(X+1,H-2","(L-5,H-2")
change("H/2-2.5*row_pitch-.5","H/2-3.5*row_pitch-.54")
change("(-1.46,2.03,.78)","(-1.46,2.42,.78)")
edit(" camobj=D.objects['CAM_'+n]",'def light(n,',""" camobj=D.objects['CAM_'+n];u,v=court(camobj.location.x,camobj.location.y-D0)
 camobj.location.x=u;camobj.location.y=v+D0
 camobj.rotation_euler.z-=pi/2
cam('SAMBUNG',(cx+3,-.93,1.57),(gx+1.5,.08,1.2),28)
cam('SELASAR',(X-2.01,-D0+1.5,T+1.6),(X-2.45,back,T+1.29),28)
cam('DALAM',(gx-2.83,-D0+1.62,T+1.55),(gx-.87,back-1,T+1.28),26)
""")
change('x=(U if j else X)+2.86+ux;y=(i+.5)*H/5*(gf if j else 1)+D0+(0 if j else uyS)','x,y=(X-2.86,(i+.5)*(D0+back)/5) if j else (X+(i+.5)*H/5,D0+back-2.86)')
change("if mode=='test':\n print('REVISI'","if mode=='test':\n print('REVISI'")
(p/'build_antheng.py').write_text(t)
t=(p/'detail.py').read_text()
change('[(X,Y,F,-D0)','[(ix,Y,F,-D0)')
change('[(X,-f),(f,Y)]','[(gx,-f),(f,Y)]')
change('for i in range(int(W/.22)):', 'for i in range(int((Y-ix)/.22)):')
change('x=X+.15+i*.22','x=ix+.15+i*.22')
change("steel,(X,0,T)","steel,(L-6,0,T)")
change('[(True,roof2,X),(False,roof1,U-overhang)]','[(True,roof2,L-6)]')
change("roof2,(X,0,E)","roof2,(L-6,0,E)")
change("roof2,(X+.26","roof2,(L-6+.26")
change("roof2,(X+2.78","roof2,(L-6+2.78")
change('X+1.45,H-.36','L-4.55,H-.36')
change('X+1.3,F+.97','ix+1.53,F+.97')
change('if y<0 else garden','if y<0 else garden')
change('[-9,-7.85,-6.73,-5.55,3.6,4.73,8.2,9.45,10.7]','[-18.4,-17.12,-15.84,-9,-7.85,-6.73,-5.55,3.6,4.73,8.2,9.45,10.7]')
change('for i in range(26):\n  y=.32+i*(H-.64)/25','for i in range(31):\n  y=.32+i*(H-.64)/30')
change('if i%5==0:', 'if i%5==0:')
change("for i in range(1,25,2):","for i in range(1,30,2):")
change(".32+i*(H-.64)/25",".32+i*(H-.64)/30")
change(".32+j*(H-.64)/25",".32+j*(H-.64)/30")
edit('# Rangka galeri', 'def gable():',"""for j in range(1,28,2):
 part('Sorot_galeri_'+str(j),roof1,(X-1.13,-D0+.32+j*(back+D0-.64)/28,E+.14),'Fixtures',spotlight,key='Sorot',lod=True)
""")
change("U+4.5,H-2.05","U+4.5,back-2.05")
(p/'detail.py').write_text(t)
t=(p/'deliver.py').read_text()
edit('   if (x<L+ux', '  data.append([o.name', '''   if y>D0+court_width or x<X and y>0:expected=T
   elif X+J<x<Y-J and D0<y<D0+court_width:expected=G
''')
change('y=D0+uy+2.55+6.4*i;x+=ux','x,y=court(x,3+8.6*i);y+=D0')
change("'SAMBUNG','K06'","'SAMBUNG','SELASAR','DALAM','K06'")
(p/'deliver.py').write_text(t)
