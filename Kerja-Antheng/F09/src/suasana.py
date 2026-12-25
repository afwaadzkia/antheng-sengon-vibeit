"""Refinement on a private, removable decorative layer, U11."""
dekor='SIMULASI - Detail gerai'
C[dekor]=D.collections.new(dekor);s.collection.children.link(C[dekor])
su=obj('Aksen_gerai_U11',col=dekor)
def accent(n,p,xyz,fn,k=None,a=0,bev=.0025):
 return part(n,p,xyz,dekor,fn,a,k,bev,True)
def motif():
 for i in range(3):
  x=(i-1)*1.086
  box((x,0,0),(.936,.037,1.54),'wood')
  box((x,.016,0),(.893,.013,1.493),'linen' if i!=1 else 'moss')
  if web:continue
  
  rod((x,.023,.258),(x,.029,.258),.305,('sage','latte','edge')[i],40)
  # Batang dan daun kopi relief geometris
  a=.13*(i-1)
  pts=[(x+.13*sin(2.2*t+a),.042,-.63+t) for t in (0,.2,.34,.55,.74,.9,1.118)]
  pipe(pts,.007,'gold')
  for j,(u,v,w) in enumerate(pts[1:]):
   sg=(-1)**(i+j)
   dx=(.232-.011*j)*sg
   if u+dx>x+.4 or u+dx<x-.4:dx*=.75
   tip=V((u+dx,.043,w+.169))
   left=[];right=[]
   for t in range(17):
    r=t/16
    px=u+dx*r
    pz=w+.169*r
    arc1=.054*sin(pi*r)
    left.append((pz+arc1,px))
    right.append((pz-arc1,px))
   shape=left+right[-2:0:-1]
   if sg<0:shape=shape[::-1]
   extr(shape,.039,.006,1,'gold' if i==1 else 'moss')
   rod((u,.043,w),tip,.0028,'gold',6)
indoor('Triptych_kopi_U11',(3.55,.19,1.764),motif,bev=.001)
def trims():
 # Garis kaki dan modul lemari pada sisi masuk
 box((3.291,.205,.07),(6.012,.069,.14),'wood')
 for j in range(2):
  for i in range(11):box((.43+j*5.23+i*.061,.215,1.669),(.035,.072,3.061),'edge')
 box((3.492,.226,2.91),(3.96,.102,.066),'slate')
 box((3.492,.231,2.872),(3.94,.048,.012),'bulb')
indoor('Tepi_masuk_U11',(0,0,0),trims)
fillbar('daun',(ix+3.46,kitchen_depth+1.069,2.551),(ix+3.46,kitchen_depth+.212,1.24),51,2.72,.27)
def flank():
 # Ceruk panel ujung galeri dan bangku tanpa fungsi interaksi
 box((0,0,1.349),(4.992,.087,2.698),'wood')
 if not web:
  for j in range(75):box((-2.429+j*.0656,-.05,1.349),(.036,.045,2.676),'edge')
 box((0,-.097,1.694),(2.31,.091,1.61),'slate')
 for j in range(3):
  x=(j-1)*.735
  box((x,-.144,1.695),(.692,.016,1.532),'moss' if j!=1 else 'latte')
  if not web:
   for k in range(7):
    # garis kurva kuningan
    r=.091+.032*k
    path=[(x-r,-.158,1.076)]+[(x+r*cos(t*pi/24),-.158,1.97+r*sin(t*pi/24)) for t in range(24,-1,-1)]+[(x+r,-.158,1.08)]
    pipe(path,.004,'gold',6)
 box((0,-.187,2.51),(2.41,.218,.052),'ink')
 box((0,-.244,2.482),(2.36,.03,.013),'bulb')
 box((.274,-.362,.439),(1.985,.465,.044),'wood')
 for x in (-.61,1.161):box((x,-.362,.2085),(.057,.441,.417),'slate')
 box((.274,-.306,.342),(1.779,.066,.112),'slate')
accent('Galeri_ujung_U11',su,(-15.986,D0+back-.2,zfloor),flank)
fig('Galeri',su,(-14.12,D0+back-.745,zfloor),.564,1.59,dekor)
fig('Galeri_ambang',su,(-18.394,kitchen_depth+.733,zfloor),.439,2.4,dekor)
fig('Teras_baja',su,(10.074,D0+back-1.138,zfloor+T),.456,.61,dekor)
fig('Sudut_putih',su,(12.359,4.237,0),.601,2.18,dekor)
def grill():
 if web:return
 for j in range(2):
  r=.153+j*.083
  ring(0,0,.009,r,.008,'sheet')
 for k in range(32):
  t=k*pi/16
  box((.194*cos(t),.194*sin(t),.008),(.08,.009,.016),'sheet',M.Rotation(t,3,'Z'))
 disk(0,0,.0002,.008,.151,'grout',44)
def wall_side():
 box((0,0,.166),(.041,10.66,.332),'slate')
 box((0,0,2.68),(.05,10.66,.05),'edge')
 if web:return
 for j in range(45):
  y=-5.132+j*.233
  box((-.021,y,1.498),(.052,.034,2.319),'edge')
 box((-.039,0,2.707),(.02,10.632,.012),'bulb')
accent('Lis_dinding_putih',su,(Y-.186,D0/2,0),wall_side)
def front_edge():
 box((0,0,.091),(W+.077,.065,.156),'sheet')
 box((0,-.036,.059),(W+.082,.044,.04),'bulb')
 box((0,.034,.034),(W+.069,.106,.068),'alloy')
 if not web:
  for j in range(22):
   x=(j+.5)*W/22-W/2
   box((x,.019,.11),(.025,.142,.191),'alloy')
part('Talang_ruang_depan',newroof,(0,-D0-.197,E+.082),'Architecture',front_edge,lod=True,bev=.003)
def gatecap():
 box((0,0,.046),(entry_width+.151,.123,.092),'Profil_pintu')
 box((0,-.069,.054),(entry_width+.116,.017,.037),'diffuser')
 for sg in [-1,1]:
  box((sg*(entry_width*.5),0,.27),(.051,.069,.367),'Profil_pintu')
part('Ambang_cahaya_U11',newroof,(0,-D0+.068,entry_height),'Architecture',gatecap,lod=True,bev=.003)
def frontDrain():
 box((0,0,-.078),(1.188,.276,.044),'slate')
 if web:return
 for j in range(26):box((-.57+j*.0456,0,-.047),(.02,.278,.022),'alloy')
 for sg in (-1,1):
  box((0,.144*sg,-.047),(1.19,.013,.029),'sheet')
  box((0,.104*sg,-.161),(1.184,.041,.122),'grout')
for j,x in enumerate([-24.5,-21.6,-18.7,-15.8,-12.9,-10,-7.1,-4.2,4.2,7.1,10,12.18]):
 accent('Tutup_saluran_%02d'%j,su,(x,-parking_depth-.169,0),frontDrain,'Celah_saluran',bev=.001)
def profil_konter():
 yy=-cd/2+.024
 box((0,yy,.116),(cl-.09,.021,.021),'gold')
 if not web:
  for k in range(7):
   for j in range(13):
    x=(k-3)*cl/7+(j-6)*.071
    box((x,yy+.013,.53),(.015,.013,.712),'wood')
  for side in [-1,1]:
   for i in range(11):
    box((side*(cl/2+.008),i*.066-.33,.529),(.018,.027,.78),'edge')
 box((0,-cd/2+.003,ch-.012),(cl+.067,.015,.025),'gold')
 box((0,yy,.151),(cl-.044,.025,.013),'bulb')
accent('Bilah_muka_kasir',K,(0,0,0),profil_konter)
def cupboards():
 plane=cx-divider-.203
 box((-.38,plane-.201,.455),(6.956,.4,.91),'slate')
 box((-.38,plane-.221,.933),(7.051,.444,.046),'edge')
 for j in range(9):
  x=-3.47+j*.769
  box((x,plane-.411,.451),(.76,.021,.861),'wood')
  if not web:box((x,plane-.431,.716),(.192,.023,.012),'gold')
 for pos in (-3.085,2.403):
  for j in range(3):
   z=1.37+j*.447
   box((pos,plane-.125,z),(1.212,.25,.044),'wood')
   box((pos,plane-.238,z-.026),(1.155,.021,.014),'bulb')
   if not web:
    for i in range(7):
     x=pos+(i-3)*.155
     hh=.143+.042*((i+2*j)%3)
     disk(x,plane-.146,z+.022,hh,.053,['porcelain','amber','sage'][j],24)
     disk(x,plane-.146,z+.022+hh,.024,.055,'edge',20)
     disk(x,plane-.146,z+.046+hh,.008,.017,'gold',16)
  for k in (-1,1):
   box((pos+k*.612,plane-.127,1.676),(.024,.256,1.431),'slate')
 if web:return
 for j in range(17):
  x=(j-8)*.173-.222
  for k in [0,1]:
   disk(x,plane-.147-k*.124,.956,.102,.048,'porcelain' if k else 'glass',20,.039)
   disk(x,plane-.147-k*.124,1.058,.006,.0405,'gold',20)
 box((-.351,plane-.013,1.53),(3.419,.046,.033),'bulb')
accent('Kredensa_kasir_U11',K,(0,0,0),cupboards)
def skirting():
 # Garis panel dan alur terang di batas koridor. Akses tetap kosong.
 for j,seg in enumerate([(ix+.188,ix+1.117),(ix+2.163,divider-.083)]):
  a,b=seg
  box(((a+b)/2,.024,.213),(b-a,.041,.416),'slate')
  box(((a+b)/2,.029,.429),(b-a,.019,.018),'edge')
 for sn in [-1,1]:box((ix+1.64+sn*.504,.004,1.356),(.045,.071,2.715),'wood')
 box((ix+1.64,.014,2.721),(1.071,.069,.071),'wood')
 box((ix+1.64,.042,2.654),(.976,.011,.021),'bulb')
 box((ix+1.64,-.089,.24),(1.024,.157,.48),'slate')
 box(((ix+gx)/2,cut-.184,.063),(room_depth-.08,.034,.126),'wood')
 for j in range(10):
  box((ix+.292+j*.654,cut-.191,1.528),(.024,.053,2.773),'wood')
accent('Bingkai_lorong',su,(0,D0,zfloor),skirting)
def gallerylines():
 for segx in (-15.738,-14.077):
  box((segx,long/2,.001),(.033,long-.641,.002),'slate')
 for j in range(11):
  box((-15.998,.504+j*(long-1.2)/10,.0012),(5.562,.014,.0024),'grout')
 if not web:
  for j in range(9):
   y=.32+j*(long-.64)/8
   for x in [X-.25,gx+.16]:
    for a in [-1,1]:
     box((x+a*.132,y,.129),(.014,.276,.258),'slate')
     box((x,y+a*.132,.129),(.248,.014,.258),'slate')
     box((x+a*.132,y,.262),(.016,.27,.012),'gold')
     box((x,y+a*.132,.262),(.248,.016,.012),'gold')
accent('Nat_galeri',su,(0,kitchen_depth,zfloor),gallerylines,bev=.0004)
bpy.context.view_layer.update()
for ob in list(s.objects):
 if ob.name.startswith('Tree_'):
  pos=ob.matrix_world.translation
  accent('Tepi_tanam_'+ob.name,su,pos,grill,'Kisi_batang',bev=.0005)
 if ob.name.startswith('Table_'):
  q=int(ob.name.split('_')[-1])
  zt=table_height+(.19 if ob.name.startswith('Table_Metal') else .06 if ob.name.startswith('Table_Bench') else 0)
  if q%4!=0:still('Tisu_'+str(q),ob,(.236,.016,zt),dekor,.03,napkin)
  if q%7 in (0,3):
   still('Porselen_'+str(q),ob,(-.214,-.124,zt),dekor,.12*(q%7))
   if q%2:still('Cangkir_'+str(q),ob,(.089,.114,zt),dekor,2.86)
def terrace():
 # lis bawah jendela dan sisi struktur teras belakang
 box((.272,H/2,1.049),(.113,H-.521,.051),'wood')
 box((.273,H/2,.083),(.061,H-.524,.166),'slate')
 box((.267,H/2,2.168),(.078,H-.52,.093),'wood')
 if not web:
  box((.296,H/2,2.108),(.027,H-.52,.013),'bulb')
  for j in range(48):
   y=.297+j*(H-.594)/47
   box((.256,y,.61),(.029,.027,.823),'alloy')
accent('Ambang_baja_U11',steel,(L-6,0,T),terrace)
def gutter():
 box((0,H*.5,0),(.073,H-.098,.129),'sheet')
 box((.041,H*.5,.02),(.019,H-.1,.028),'alloy')
 if web:return
 for j in range(22):box((0,.138+j*(H-.276)/21,0),(.101,.037,.146),'slate')
part('Talang_teras',roof2,(L+overhang-.036,0,E+.31),'Architecture',gutter,lod=True,bev=.003)
def endstrip():
 for j in (-1,1):
  box((-15.934+j*1.78,long/2,.108),(.039,long-.19,.065),'sheet')
  box((-15.934+j*1.78,long/2,.074),(.021,long-.19,.008),'bulb')
part('Garis_sel',roof1,(0,cut,E),'Fixtures',endstrip,lod=True,bev=.001)
fillbar('ujungsel',(-15.982,D0+back-.726,2.428),(-15.982,D0+back-.38,1.271),48,2.231,.224)
fillbar('etalase',(cx+.202,cy,2.588),(cx-1.264,cy,1.458),96,5.862,.315)
cam('CASA',(cx+2.917,cy-1.316,1.463),(cx-.318,cy+.123,1.316),31)
cam('MEJA_KOPI',(ix+2.688,cut+3.187,.904),(ix+1.479,cut+3.582,.271),48)
cam('SUDUT_TERAS',(-4.339,4.113,1.009),(-2.319,10.541,.664),29)
cam('GALERI',(-15.752,10,.986),(-16.579,back-1.202,1.108),32)
cam('RINCIAN',(-11.289,2.301,1.049),(-6.311,3.237,.371),37)

# Lengkapi permukaan ruang servis tanpa mengasumsikan letak perkakas atau perlengkapan sanitasi.
def interior_servis():
 x1=ix+.185;x2=divider-.08;span=x2-x1
 for x in (x1,x2):
  box((x,D0/2,.082),(.038,D0-.38,.164),'slate')
  box((x,D0/2,1.502),(.032,D0-.38,.037),'alloy')
  if not web:
   for i in range(14):
    y=.209+(i+.5)*(D0-.42)/14
    box((x,y,.83),(.018,(D0-.445)/14,1.315),'tile2' if i%2 else 'tile3')
 if not web:
  for j in range(1,10):
   box((x1+span*j/10,D0*.5,.0006),(.009,D0-.385,.0012),'grout')
  for j in range(1,15):
   box(((x2+x1)*.5,.188+(D0-.376)*j/15,.0007),(span-.03,.009,.0014),'grout')
 box(((x1+x2)*.5,.191,.082),(span,.039,.164),'slate')
 box(((x1+x2)*.5,.191,1.498),(span,.034,.035),'alloy')
accent('Lapisan_ruang_servis',su,(0,0,0),interior_servis)
for j in range(2):
 for i in range(3):
  x=ix+1.956+3.74*j
  y=-D0+1.82+i*3.682
  part('Titik_servis_%d_%d'%(j,i),kr,(x,y,E+.173),'Fixtures',down,key='Tanam',lod=True)
  light('Pantul_akses_servis_%d_%d'%(j,i),'AREA',(x,y+D0,E+.118),(x,y+D0,0),114,2.53,(.95,.97,1))
for j in range(4):
 part('Titik_koridor_'+str(j),kr,(ix+1.37+j*2.618,cut/2,E+.173),'Fixtures',down,key='Tanam',lod=True)
cube('Sambungan_sisi_putih',newroof,(Y-.082,-D0/2,E+.11),(.164,D0,.22),'wood')
cube('Lis_ujung_baja',roof2,(L-3,H-.079,E-.462),(5.98,.152,.936),'plaster')
# Kurangi kontras pori plester pada bagian putih. Tetap menggunakan tekstur dan peta normal asli.
trwhite=mats['white'].node_tree
bswhite=shader(mats['white'])
mixw=trwhite.nodes.new('ShaderNodeMixRGB')
mixw.inputs[0].default_value=.596
mixw.inputs[2].default_value=(.865,.846,.806,1)
trwhite.links.new(bswhite.inputs['Base Color'].links[0].from_socket,mixw.inputs[1])
trwhite.links.new(mixw.outputs[0],bswhite.inputs['Base Color'])
for node in trwhite.nodes:
 if node.type=='NORMAL_MAP':node.inputs['Strength'].default_value=.18
cam('BATAS_DAPUR',(ix+5.864,-.715,1.487),(ix+.411,-D0+2.218,1.32),26)

