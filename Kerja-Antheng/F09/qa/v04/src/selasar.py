# Geometri khusus sketsa kedua. Belum ada ukuran atau interior tervalidasi.
arch.name='Selasar_semi_indoor';roof1.name='Atap_selasar';steel.name='Semi_indoor_belakang'
inside=obj('Indoor_tamu',col='Architecture')
rinside=obj('Atap_indoor',p=R,col='Architecture')
length=back-cut;yc=(cut+back)/2
kitch=obj('Dapur_bukan_tamu',col='Architecture')
kr=obj('Atap_dapur',p=R,col='Architecture')
kw=X-ix;kx=(X+ix)/2;ky=(cut-D0)/2
divider=X-kitchen_span
passage=obj('Akses_ke_kamar_mandi',col='Architecture')
slab('Dapur_lantai',divider,X,-D0,0,0,.1,'grout',kitch)
slab('Ruang_tertutup',ix,divider,-D0,0,0,.1,'tile2',kitch)
slab('Jalur_turun',ix,X,0,cut,-front_rise,.10,'concrete',passage)
cube('Dapur_muka',kitch,(kx,-D0+.09,E/2),(kw,.18,E),'concrete')
cube('Dapur_luar',kitch,(ix+.09,ky,(E-front_rise)/2),(.18,kitchen_depth-.36,E+front_rise),'plaster')
cube('Dapur_sisi_kasir',kitch,(X-.09,-D0/2,E/2),(.18,D0-.36,E),'plaster')
cube('Batas_dapur_memanjang',kitch,(divider,-D0/2+.086,E/2),(.156,D0-.172,E),'plaster')
# Bidang tertutup dengan ceruk netral, tanpa memodelkan bagian dalam kamar mandi
for i,(x1,x2) in enumerate([(ix+.18,ix+1.12),(ix+2.16,divider-.079),(divider+.079,X-2.69),(X-.82,X)]):
 cube('Dinding_akses_'+str(i),passage,((x1+x2)/2,-.091,E/2),(x2-x1,.18,E),'plaster')
for i,(x1,x2) in enumerate([(ix+1.12,ix+2.16),(X-2.69,X-.82)]):
 cube('Balok_akses_'+str(i),passage,((x1+x2)/2,-.091,2.28+(E-2.28)/2),(x2-x1,.18,E-2.28),'plaster')
cube('Batas_visual_koridor',passage,(ix+1.64,-.172,1.14),(1.04,.045,2.28),'slate')
cube('Pemisah_koridor_tamu',passage,((ix+gx)/2,cut-.084,(E-front_rise)/2),(gx-ix,.168,E+front_rise),'plaster')
cube('Balok_lorong',passage,((X+gx)/2,cut-.086,E-.37),(X-gx,.17,.74),'plaster')
for i in range(steps):
 z=-front_rise*(i+1)/steps
 # anak terakhir bertemu bordes
 if i+1<steps:
  slab('Anak_tangga_'+str(i+1),X-2.74,X-.77,i*tread,(i+1)*tread,z,z+front_rise,'tile',passage)
  cube('Bibir_tangga_'+str(i),passage,(X-1.755,(i+1)*tread-.019,z+.001),(1.918,.025,.002),'grout')
cube('Bibir_atas_tangga',passage,(X-1.755,-.026,.001),(1.87,.024,.002),'grout')

cube('Dapur_tutup',kr,(kx,ky,E+.174),(kw,kitchen_depth,.348),'sheet')
cube('Dapur_lis',kr,(kx,-D0+.035,E+.19),(kw,.07,.38),'plaster')
# Ukuran koridor dan ambang merupakan dugaan kerja.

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

