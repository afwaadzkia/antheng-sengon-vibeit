"""U11. Suasana ruang dalam hanya simulasi. Semua ukuran dekorasi bisa dilepas."""
# Dipanggil sesudah kamera dan lampu, koordinat di sini sudah dunia.
cname='SIMULASI - Interior tambahan'
C[cname]=D.collections.new(cname)
s.collection.children.link(C[cname])
root_in=obj('Interior_opsional_U11',xyz=(ix,kitchen_depth,-front_rise),col=cname)
root_in['catatan']='Konsep ilustratif pengguna. Tidak menambah area pemilihan.'
zfloor=-front_rise
long=back-cut
pend=obj('Atap_dekorasi_U11',p=R,xyz=(ix,cut,eave_height-front_rise),col='Fixtures')
for n,h,r,m,em in [('moss','37564a',.68,0,0),('sage','71806b',.55,0,0),('linen','dac6a2',.76,0,0),('latte','bd7652',.52,0,0),('gold','bc8d58',.32,.84,0),('rim','efdebb',.26,0,0),('kopi','442519',.19,0,0),('bulb','ffc77b',.43,0,3.15),('porcelain','eee7d6',.23,0,0),('smoke','9ab5ab',.15,0,0)]:
 mat(n,h,r,m,em)
bglass=shader(mats['smoke'])
bglass.inputs['Transmission Weight'].default_value=.94;bglass.inputs['IOR'].default_value=1.38
bglass.inputs['Base Color'].default_value=(.89,.94,.92,1)
bglass.inputs['Roughness'].default_value=.026
wall=D.objects['Batas_kaca_dugaan'].data
wall.materials[wall.materials.find('frost')]=mats['smoke']
wall.materials[wall.materials.find('alloy')]=mats['slate']
def indoor(n,pos,fn,key=None,bev=.003,rz=0):
 return part(n,root_in,pos,cname,fn,rz,key,bev,True)
def lamp_in(n,pos,fn,key=None,bev=.002):
 return part(n,pend,pos,'Fixtures',fn,0,key,bev,True)
def fillbar(n,p,t,power,x,y,tint=(1,.684,.382)):
 ob=light('Pantul_indoor_'+n,'AREA',p,t,power,x,tint)
 ob.data.shape='RECTANGLE';ob.data.size_y=y
 return ob
def ring(x,y,z,r,w,surface,N=36):
 pipe([(x+r*cos(i*2*pi/N),y+r*sin(i*2*pi/N),z) for i in range(N+1)],w,surface,8)
def board():
 # Dinding berlapis, sandaran dengan alas kayu dan garis naungan
 box((.265,long/2,.685),(.051,long-.38,1.37),'wood')
 box((.293,long/2,1.31),(.08,long-.39,.049),'edge')
 box((.292,long/2,1.39),(.05,long-.39,.018),'bulb')
 box((.263,long/2,2.31),(.032,long-.39,1.816),'white')
 for i in range(8):
  y=.24+(long-.48)*i/7
  box((.312,y,2.285),(.079,.075,1.88),'wood')
  if not web:
   for k in (-1,1):
    if .2<y+k*.086<long-.2:box((.299,y+k*.086,2.29),(.053,.028,1.846),'edge')
 if not web:
  for j in range(138):
   box((.309,.29+j*(long-.58)/137,1.19),(.035,.032,.184),'edge')
 for x in [2.91,4.84]:
  box((x,long/2,.0026),(.018,long-.41,.002),'gold')
 for x in [2.84,4.91]:
  box((x,long/2,.0026),(.085,long-.41,.002),'slate')
 if not web:
  for y in (1.23,2.32,3.41,4.5,5.59,6.68,7.77,8.86,9.95,11.04,12.13,13.22,14.31,15.4,16.49):
   box((3.875,y,.0032),(1.896,.008,.0014),'grout')
indoor('Panel_tinggi_U11',(0,0,0),board)
def soffit():
 for x in [.49,2.73,5.05,6.12]:
  box((x,long/2,-.062),(.084,long-.34,.124),'wood')
  if x<6:box((x,long/2,-.126),(.036,long-.35,.009),'bulb')
 for i in range(5):
  y=.22+(long-.44)*i/4
  box((3.87,y,-.039),(2.23,.076,.078),'edge')
 if web:return
 for j in range(17):
  x=2.86+j*.127
  box((x,long/2,-.099),(.049,long-.37,.055),'wood')
 for j in range(7):
  y=.91+j*(long-1.82)/6
  for x in [3.5,4.24]:
   disk(x,y,-.165,.1,.054,'ink')
   disk(x,y,-.168,.003,.042,'diffuser')
lamp_in('Plafon_kisi_kayu_U11',(0,0,0),soffit)
def strip():
 # Bangku menerus bersegmen. Dimensi lokal dalam meter.
 box((.628,0,.054),(.54,1.8,.108),'slate')
 box((.624,0,.238),(.622,1.885,.26),'wood')
 box((.927,0,.108),(.044,1.827,.012),'gold')
 if web:
  box((.644,0,.405),(.613,1.87,.09),'moss')
  box((.417,0,.751),(.157,1.87,.61),'moss')
 else:
  for sn in (-1,1):
   extr(rr(.653,sn*.467,.599,.925,.065),.408,.084,0,'moss')
   pipe(bend([(.36,sn*.467-.44,.429),(.947,sn*.467-.44,.429),(.947,sn*.467+.44,.429),(.36,sn*.467+.44,.429),(.36,sn*.467-.44,.429)],.056),.005,'sage',8)
  for j in range(10):
   yy=(j-4.5)*.188
   extr(rr(yy,.752,.186,.631,.064),.407,.162,2,'moss')
   ball((.478,yy,.762),(.037,.093,.3),'moss',16)
  for i in [-1,1]:box((.598,i*.947,.541),(.631,.026,1.075),'wood')
  box((.357,0,1.078),(.13,1.902,.023),'edge')
def oak():
 if not web:
  extr(rr(0,0,.792,1.34,.102),.723,.036,0,'wood','edge')
  extr(rr(0,0,.753,1.305,.089),.695,.02,0,'slate')
 else:box((0,0,.72),(.79,1.34,.042),'wood')
 for j in (-.366,.366):
  disk(0,j,0,.022,.227,'ink',28,.218)
  disk(0,j,.022,.663,.041,'ink',16)
  if not web:
   disk(0,j,.031,.078,.044,'gold')
   disk(0,j,.649,.04,.091,'ink',20,.156)
def wish():
 # Kursi kayu pada posisi hadap -X.
 for i in [-1,1]:
  for j in [-1,1]:
   rod((i*.204,j*.197,.004),(i*.145,j*.153,.431),.016,'wood',14,.027)
   if not web:disk(i*.204,j*.197,0,.013,.017,'ink',12)
 if web:
  box((0,0,.436),(.44,.43,.055),'linen')
  box((.207,0,.715),(.047,.432,.146),'wood')
 else:
  extr(rr(.001,0,.454,.463,.111),.423,.039,0,'wood','edge')
  extr(rr(-.005,0,.44,.448,.114),.456,.039,0,'linen')
  for j in [-1,1]:
   rod((.012,j*.193,.385),(.012,j*.193,.424),.012,'gold')
   rod((-.156,j*.15,.397),(.154,j*.15,.397),.014,'wood')
  path=[(.232*cos(t),.242*sin(t),.714+.021*cos(t))for t in [(-1.32+2.64*i/24) for i in range(25)]]
  vv=[]
  for i,(x,y,z) in enumerate(path):
   vv.extend([(x,y,z-.069),(x+.022,y,z-.069),(x+.022,y,z+.059),(x,y,z+.059)])
  faces=[(0,3,2,1)]
  for i in range(24):
   for j in range(4):
    q=i*4+j;l=i*4+(j+1)%4
    faces.append((q,l,l+4,q+4))
  faces.append((96,97,98,99))
  g.add(vv,[f[::-1] for f in faces],'wood')
  pipe([(x+.011,y,z+.059)for x,y,z in path],.011,'edge')
 for j in [-1,1]:rod((.153,j*.157,.421),(.182,j*.167,.711),.019,'wood',14,.018)
def weave():
 disk(0,0,-.033,.033,.083,'ink')
 disk(0,0,-.798,.77,.006,'ink')
 disk(0,0,-.854,.102,.035,'gold')
 disk(0,0,-1.011,.174,.331,'linen',56,.084)
 disk(0,0,-1.021,.013,.312,'bulb',56)
 if not web:
  for j in range(54):
   t=j*2*pi/54
   rod((.33*cos(t),.33*sin(t),-1.01),(.084*cos(t),.084*sin(t),-.837),.006,'edge',8)
  ring(0,0,-1.012,.331,.009,'gold',60)
  ring(0,0,-.839,.084,.008,'gold')
def sconce():
 rod((0,0,0),(.065,0,0),.062,'gold',20)
 disk(.08,0,-.198,.396,.042,'bulb',24)
 for j in [-1,1]:disk(.08,0,j*.198-.014,.028,.052,'gold')
def cupset():
 if web:return
 disk(0,0,0,.006,.084,'walnut',28)
 disk(0,0,.006,.01,.079,'porcelain',36,.089)
 ring(0,0,.017,.086,.003,'gold')
 disk(0,0,.016,.071,.037,'porcelain',36,.053)
 disk(0,0,.087,.001,.049,'kopi',36)
 ring(0,0,.088,.052,.003,'porcelain')
 ring(0,0,.089,.044,.0018,'toast')
 pipe([(.044+.035*cos(i*pi/20),0,.055+.023*sin(i*pi/20))for i in range(-10,11)],.005,'porcelain',10)
 rod((-.066,-.058,.021),(.054,-.058,.021),.0026,'chrome',8)
 ball((.049,-.058,.024),(.015,.008,.003),'chrome',12)
def napkin():
 if web:return
 box((0,0,.035),(.135,.101,.07),'wood')
 box((0,0,.074),(.145,.105,.008),'edge')
 box((0,0,.079),(.098,.014,.003),'ink')
 for j in [-1,1]:
  box((0,j*.009,.099),(.094,.002,.048),'white',M.Rotation(-j*.33,3,'X'))
def still(n,p,xyz,cln='Fixtures',angle=0,fn=cupset):
 return part(n,p,xyz,cln,fn,angle,'Aksesori_'+fn.__name__,.0008,True)
pitches=[1.601+j*(long-3.56)/7 for j in range(8)]
for i,y in enumerate(pitches):
 indoor('Sofa_U11_%02d'%i,(0,y,0),strip,'Sofa_U11',.007)
 indoor('Meja_U11_%02d'%i,(1.477,y,0),oak,'Meja_U11',.004)
 for j in (-1,1):indoor('Kursi_U11_%02d_%d'%(i,j),(2.263,y+j*.339,0),wish,'Kursi_U11',.003,j*.082*(-1)**i)
 lamp_in('Kap_U11_%02d'%i,(1.378,y,0),weave,'Kap_U11')
 if i<7:indoor('Lampu_dinding_U11_%02d'%i,(.287,y+1.068,1.963),sconce,'Batang_U11',.001)
 still('Tisu_dalam_%02d'%i,root_in,(1.405,y+.516,.741),cname,.09,napkin)
 if i in (0,1,3,6,7):
  still('Keramik_dalam_%02d'%i,root_in,(1.649,y-.256,.741),cname,-.22)
  if i in (1,6):still('Cangkir_dalam_%02d'%i,root_in,(1.282,y+.19,.741),cname,2.41)
 fillbar('meja%02d'%i,(ix+1.378,kitchen_depth+y,zfloor+2.213),(ix+1.42,kitchen_depth+y,zfloor+.74),31,.538,.538)

def barstool():
 for j in range(4):
  azm=.785+j*pi/2
  rod((.248*cos(azm),.248*sin(azm),.003),(.143*cos(azm),.143*sin(azm),.625),.015,'ink')
  if not web:disk(.248*cos(azm),.248*sin(azm),0,.017,.016,'gold')
 disk(0,0,.623,.035,.203,'wood',32)
 disk(0,0,.658,.045,.19,'moss',32,.185)
 if not web:
  ring(0,0,.216,.212,.011,'gold')
  ring(0,0,.664,.191,.006,'sage')
  for sg in [-1,1]:rod((-.14,sg*.14,.629),(-.182,sg*.139,.894),.013,'ink')
  extr(rr(0,.863,.337,.111,.041),-.177,.021,2,'wood','edge')
winspan=(long-.34)/12
def sill():
 for i in range(12):
  y=.17+(i+.5)*winspan
  if i==6:
   for j in (-1,1):box((6.31,y+j*(winspan/2-.05),1.155),(.061,.077,2.31),'wood')
   box((6.31,y,2.335),(.061,winspan,.064),'wood')
   continue
  box((6.30,y,.415),(.06,winspan-.007,.805),'wood')
  box((6.291,y,2.464),(.085,winspan-.003,.076),'wood')
  if web:continue
  box((6.299,y,.78),(.072,winspan-.006,.038),'gold')
  for sg in (-1,1):
   box((6.332,y+sg*(winspan/2-.087),1.596),(.047,.019,1.664),'gold')
   box((6.296,y+sg*(winspan/2-.044),1.602),(.026,.08,1.664),'slate')
 for i,(u,v) in enumerate([(.59,8.465),(10.63,long-.84)]):
  midy=(u+v)/2
  box((6.019,midy,.951),(.554,v-u,.061),'wood')
  box((5.741,midy,.949),(.009,v-u,.042),'edge')
  box((6.236,midy,.899),(.039,v-u,.026),'bulb')
  for j in range([6,5][i]):
   y=u+.183+j*(v-u-.366)/[5,4][i]
   box((5.984,y,.895),(.438,.028,.051),'ink')
   if not web:rod((5.846,y,.884),(6.269,y,.552),.013,'ink')
indoor('Meja_jendela_U11',(0,0,0),sill)
for i,y in enumerate([1.143,2.292,3.448,4.603,5.758,6.91,7.994,11.07,12.109,13.134,14.159,15.188,16.231]):
 indoor('Tinggi_U11_%02d'%i,(5.37,y,0),barstool,'Tinggi_U11',.003,.075*cos(i))
 if i%4==1:still('Cangkir_jendela_'+str(i),root_in,(5.958,y+.05,.9815),cname,-2.5)
def mural():
 # Relief abstrak berlapis dalam bingkai kayu, tanpa teks atau logo.
 box((3.3,-.031,1.718),(5.854,.062,2.991),'wood')
 for i in range(22 if web else 71):
  x=.452+i*5.696/(21 if web else 70)
  box((x,-.088,1.697),(.051,.055,2.944),'edge')
 box((3.316,-.147,1.825),(3.954,.076,1.925),'slate')
 box((3.316,-.19,1.825),(3.89,.021,1.864),'linen')
 for sg in (-1,1):
  box((3.316,-.2,1.825+sg*.96),(3.991,.035,.028),'gold')
  box((3.316+sg*1.985,-.2,1.825),(.026,.035,1.94),'gold')
 rod((3.966,-.202,2.115),(3.966,-.222,2.115),.401,'bulb',64)
 for k,surf in enumerate(['latte','sage','moss','slate']):
  n=64 if not web else 12
  line=[]
  for j in range(n+1):
   t=j/n
   a=1.38+t*3.867
   b=1.91-.195*k+.126*cos(5.98*t+k*2.7)+.149*cos(11.1*t+.97*k)+.044*sin(20*t)+.017*cos(41*t+.8*k)
   line.append((b,a))
  # Bidang ZX dimulai dari ujung bawah.
  pts=[(.903,line[0][1])]+line+[(.903,line[-1][1])]
  extr(pts,-.234-.019*k,.017,1,surf)
 box((3.312,-.308,.669),(5.513,.54,.087),'wood')
 for j in range(6):
  box((1.016+j*.916,-.292,.339),(.907,.51,.579),'slate')
  if not web:box((1.016+j*.916,-.552,.472),(.197,.017,.016),'gold')
 box((3.3,-.271,.027),(5.336,.43,.054),'ink')
 box((3.3,-.523,.615),(5.293,.018,.016),'bulb')
indoor('Relief_bukit_konsep_U11',(0,long-.171,0),mural)
def planter():
 disk(0,0,0,.046,.167,'slate',32)
 disk(0,0,.046,.369,.171,'latte',36,.238)
 disk(0,0,.413,.021,.237,'slate',36)
 disk(0,0,.433,.012,.215,'kopi',36)
 if not web:
  for j in range(16):ring(0,0,.074+j*.021,.177+j*.00384,.004,'latte',36)
  ring(0,0,.433,.232,.01,'gold')
def fig(n,par,where,scale,ang,col):
 x,y,z=where
 part('Gerabah_'+n,par,where,col,planter,0,'Gerabah_U11',.003,True)
 orig=D.objects['Tree_Ramping_3']
 o=obj('Pot_daun_'+n,orig.data,par,(x,y,z+.438),col,ang)
 o.scale=(orig.scale.x*scale,orig.scale.y*scale,orig.scale.z*scale)
fig('Dalam_depan',root_in,(5.103,.559,0),.423,2.07,cname)
fig('Dalam_ujung',root_in,(4.67,long-1.308,0),.449,4.52,cname)
fig('Dalam_sudut',root_in,(1.566,.51,0),.384,.44,cname)
# Warna cahaya interior dan accent light pada relief.
for lobj in list(C['Lighting'].objects):
 if lobj.name.startswith('Pantul_indoor_') and lobj.name[-1].isdigit() and 'meja' not in lobj.name:
  lobj.data.energy=117;lobj.data.color=(1,.87,.73)
fillbar('lukisan',(ix+3.29,back-1.34,2.502),(ix+3.29,back-.423,1.196),65,3.14,.31)
fillbar('bingkai',(ix+.72,kitchen_depth+long*.5,1.092),(ix+.33,kitchen_depth+long*.5,1.52),118,.25,long-.69)
cam('NUANSA',(ix+3.82,cut+5.18,1.035),(ix+2.464,back-1.46,.823),25)
cam('JENDELA',(gx-1.655,back-1.67,1.043),(gx-1.16,cut+4.6,.826),25)
cam('DUDUK',(ix+3.644,cut+2.259,.854),(ix+1.198,cut+4.076,.611),34)
cam('RELIEF',(ix+3.62,back-5.85,1.049),(ix+3.341,back-.554,1.099),28)
cam('AMBANG_INDOOR',(gx+2.561,cut+9.603,1.04),(ix+.6,cut+9.603,.967),25)

exec(compile((src/'suasana.py').read_text(encoding='utf-8-sig'),'suasana.py','exec'))
