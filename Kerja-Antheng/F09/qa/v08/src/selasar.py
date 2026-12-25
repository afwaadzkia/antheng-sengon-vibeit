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
slab('Lantai_Kasir',divider,X,-D0,0,0,.1,'concrete',front)
slab('Lantai_Dapur',ix,divider,-D0,0,0,.1,'tile2',kitch)
slab('Jalur_turun',ix,X,0,cut,-front_rise,.10,'concrete',passage)
cube('Dapur_muka',kitch,(kx,-D0+.09,E/2),(kw,.18,E),'concrete')
cube('Dapur_luar',kitch,(ix+.09,ky,(E-front_rise)/2),(.18,kitchen_depth-.36,E+front_rise),'plaster')

cube('Batas_dapur_memanjang',kitch,(divider,-D0/2+.086,(E+.22)/2),(.156,D0-.172,E+.22),'plaster')
# Bidang tertutup dengan ceruk netral, tanpa memodelkan bagian dalam kamar mandi
for i,(x1,x2) in enumerate([(ix+.18,ix+1.12),(ix+2.16,divider-.079)]):
 cube('Dinding_akses_'+str(i),passage,((x1+x2)/2,-.091,E/2),(x2-x1,.18,E),'plaster')
for i,(x1,x2) in enumerate([(ix+1.12,ix+2.16)]):
 cube('Balok_akses_'+str(i),passage,((x1+x2)/2,-.091,2.28+(E-2.28)/2),(x2-x1,.18,E-2.28),'plaster')
cube('Batas_visual_koridor',passage,(ix+1.64,-.172,1.14),(1.04,.045,2.28),'slate')
cube('Pemisah_koridor_tamu',passage,((ix+gx)/2,cut-.084,(E-front_rise)/2),(gx-ix,.168,E+front_rise),'plaster')
cube('Balok_lorong',kr,((X+gx)/2,cut-.086,E-.37),(X-gx,.17,.74),'plaster')
stairs=obj('Turun_kasir_ke_selasar',col='Architecture')
sa=radians(stair_angle)
run=V((-sin(sa),cos(sa)));lat=V((cos(sa),sin(sa)))
head=V((X-.42,.73));lf=head-lat*stair_width/2;rt=head+lat*stair_width/2
start=lf-run*lf.y/run.y;end=rt-run*rt.y/run.y
def landing():
 outline=[tuple(start),tuple(end),tuple(rt),tuple(lf)]
 g.add([(a,b,z) for z in (-front_rise,0) for a,b in outline],[(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],'concrete')
part('Bordes_ujung_kasir',stairs,(0,0,0),'Site',landing,bev=.004)
for i in range(steps):
 z=-front_rise*i/steps
 if i:
  pt=head+run*((i-.5)*tread)
  cube('Anak_tangga_'+str(i),stairs,(*pt,(z-front_rise)/2),(stair_width,tread,front_rise+z),'tile','Site',.006,sa)
 pt=head+run*(i*tread-.035)
 cube('Tepi_undak_'+str(i),stairs,(*pt,z+.001),(stair_width-.025,.028,.002),'grout','Site',.0005,sa)
cube('Dapur_tutup',kr,(kx,ky,E+.292),(kw,kitchen_depth,.13),'sheet')
cube('Plafon_kasir',kr,(kx,ky,E+.20),(kw,kitchen_depth,.054),'white')
cube('Dapur_lis',kr,(kx,-D0+.035,E+.19),(kw,.07,.38),'plaster')
cube('Bibir_dinding_dapur',kr,(divider,-D0/2,E+.078),(.157,D0,.165),'plaster')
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
exec(compile((src/'penutup.py').read_text(encoding='utf-8-sig'),'penutup.py','exec'))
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

