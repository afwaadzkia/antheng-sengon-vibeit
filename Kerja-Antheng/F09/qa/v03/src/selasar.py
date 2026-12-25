# Geometri khusus sketsa kedua. Belum ada ukuran atau interior tervalidasi.
arch.name='Selasar_semi_indoor';roof1.name='Atap_selasar';steel.name='Semi_indoor_belakang'
inside=obj('Indoor_tamu',col='Architecture')
rinside=obj('Atap_indoor',p=R,col='Architecture')
length=back-cut;yc=(cut+back)/2
kitch=obj('Dapur_bukan_tamu',col='Architecture')
kr=obj('Atap_dapur',p=R,col='Architecture')
kw=X-ix;kx=(X+ix)/2;ky=(cut-D0)/2
slab('Batas_dapur',ix,X,-D0,cut,0,.1,'grout',kitch)
cube('Dapur_muka',kitch,(kx,-D0+.09,E/2),(kw,.18,E),'concrete')
cube('Dapur_luar',kitch,(ix+.09,ky,E/2),(.18,kitchen_depth-.36,E),'plaster')
cube('Dapur_sisi_kasir',kitch,(X-.09,ky,E/2),(.18,kitchen_depth-.36,E),'plaster')
cube('Dapur_pemisah_tamu',kitch,(kx,cut-.09,E/2),(kw,.18,E),'plaster')
cube('Dapur_tutup',kr,(kx,ky,E+.174),(kw,kitchen_depth,.348),'sheet')
cube('Dapur_lis',kr,(kx,-D0+.035,E+.19),(kw,.07,.38),'plaster')
# Tidak menduga denah internal, pintu staf ataupun peralatan.

for x in (X-.25,gx+.16):
 for i in range(9):
  y=cut+.32+i*(length-.64)/8
  cube('Kolom_sel_%02d_%02d'%(int(-x),i),arch,(x,y,T+eave_height/2),(column_size,column_size,eave_height),'concrete')
 cube('Balok_sel_'+str(int(-x)),roof1,(x,yc,E+.11),(.2,length,.22),'alloy')
cube('Penutup_sel',roof1,((gx+X)/2,yc,E+.414),(walk_depth,length,.116),'sheet')
for x in (X-.05,gx+.05):cube('Lis_sel_'+str(int(-x)),roof1,(x,yc,E+.257),(.097,length,.4),'plaster')
for sign in [-1,1]:cube('Lis_sel_ujung_'+str(sign),roof1,((gx+X)/2,yc+sign*(length-.1)/2,E+.257),(walk_depth,.1,.4),'plaster')
def gridwalk():
 for i in range(8):
  x=i*(walk_depth-.72)/7+.36
  box((x,0,.285),(.085,length,.142),'alloy')
 for i in range(29):
  box((walk_depth/2,-length/2+.32+i*(length-.64)/28,.178),(walk_depth,.078,.076),'alloy')
 for i in range(22):
  box(((i+.5)*walk_depth/22,0,.482),(.046,length-.1,.025),'sheet')
part('Rusuk_sel',roof1,(gx,yc,E),'Architecture',gridwalk,bev=.002)
# Dinding penuh, dua bukaan dugaan, kaca netral, tinggi dipertahankan saat atap dibuka
z=T+eave_height/2
cube('Dinding_terluar',inside,(ix+.088,yc,z),(.176,length,eave_height),'plaster')
for sign in [-1,1]:
 y=yc+sign*(length-.17)/2
 cube('Indoor_ujung_'+str(sign),inside,((ix+gx)/2,y,z),(room_depth-.26,.17,eave_height),'concrete')
cube('Plafon_indoor',rinside,((ix+gx)/2,yc,E+.094),(room_depth,length,.188),'white')
cube('Tutup_indoor',rinside,((ix+gx)/2,yc,E+.267),(room_depth,length,.158),'sheet')
def inner():
 dy=(length-.34)/12
 for i in range(12):
  y=cut+.17+(i+.5)*dy
  box((-.096,y,2.845),(.17,dy-.004,.81),'plaster')
  for j in [-1,1]:
   box((-.096,y+j*(dy-.086)/2,1.22),(.179,.084,2.44),'alloy')
  if i in (4,):
   box((-.09,y,2.37),(.184,dy-.17,.135),'slate')
  else:
   box((-.085,y,.36),(.152,dy-.17,.72),'plaster')
   box((-.101,y,1.58),(.046,dy-.17,1.72),'frost')
   box((-.102,y,1.562),(.082,.048,1.7),'alloy')
   box((-.09,y,.741),(.18,dy-.17,.046),'alloy')
part('Batas_kaca_dugaan',inside,(gx,0,T),'Architecture',inner,bev=.004)
cube('Ujung_sel',arch,((gx+X)/2,back-.075,T+1.25),(walk_depth,.15,2.5),'plaster')
# Alternatif lama hanya untuk rekonsiliasi internal.
cube('Alternatif_lateral_v03',None,(X-7,1.5,.045),(14,18,.09),'clay','QA')

# Lis dan modul lapisan dalam dapat dilepas sesudah survei.
def trim():
 for j in range(11):
  y=cut+.24+j*(length-.48)/10
  box((ix+.207,y,T+eave_height/2),(.062,.074,eave_height),'concrete')
 box((ix+.195,yc,T+.055),(.035,length-.34,.11),'slate')
 for i in range(1,6):
  box((ix+i*room_depth/6,yc,T+.001),(.009,length-.34,.002),'tile2')
 for i in range(1,27):
  box(((ix+gx)/2,cut+length*i/27,T+.0009),(room_depth-.32,.008,.0018),'tile2')
part('Lis_indoor_dugaan',inside,(0,0,0),'Architecture',trim)

