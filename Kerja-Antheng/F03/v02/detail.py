from functools import partial
def shader(m):return next(b for b in m.node_tree.nodes if b.type=='BSDF_PRINCIPLED')
for nm,strength in [('wood',.12),('pebble',.68),('concrete',.23)]:
 ma=mats[nm];tr=ma.node_tree;bs=shader(ma)
 im=tr.nodes.new('ShaderNodeTexImage');im.image=D.images.load(str(src/(nm+'.jpg')));im.image.pack();im.location=(-700,290)
 tr.links.new(im.outputs[0],bs.inputs['Base Color'])
 b=tr.nodes.new('ShaderNodeBump');b.location=(-320,-240);b.inputs['Strength'].default_value=strength;b.inputs['Distance'].default_value=.018 if nm=='pebble' else .004
 tr.links.new(im.outputs[0],b.inputs['Height']);tr.links.new(b.outputs[0],bs.inputs['Normal'])
wrap=mat('wrap','efe7da',.17);shader(wrap).inputs['Transmission Weight'].default_value=.92;shader(wrap).inputs['IOR'].default_value=1.18
# Penampang 2D dengan perforasi. Urutan XY, YZ, ZX searah.
def arc(x,y,r,a,b,N=6):
 N=2 if web else N
 return [(x+r*cos(radians(a+(b-a)*i/N)),y+r*sin(radians(a+(b-a)*i/N))) for i in range(N+1)]
def rr(x,y,w,h,r):
 return sum([arc(x+u*(w/2-r),y+v*(h/2-r),r,90*i,90*i+90) for i,(u,v) in enumerate([(1,1),(-1,1),(-1,-1),(1,-1)])],[])
def extr(shape,d,t,axis,m,edge=None,hole=None):
 contours=[shape]+([hole[::-1]] if hole else [])
 v=sum(contours,[]);n=len(v);sides=[];k=0
 for pts in contours:
  for i in range(len(pts)):
   a=k+i;b=k+(i+1)%len(pts);sides.append((a,b,b+n,a+n))
  k+=len(pts)
 tri=tessellate_polygon([[V((x,y,0)) for x,y in loop] for loop in contours])
 verts=[((x,y,z),(y,z,x),(z,x,y))[axis] for z in [d-t/2,d+t/2] for x,y in v]
 g.add(verts,[tuple(reversed(f)) for f in tri]+[tuple(i+n for i in f) for f in tri]+sides,m)
 if edge:g.ms[-len(sides):]=[edge]*len(sides)
def bend(pts,r,loop=False):
 pts=list(map(V,pts));out=[]
 for i,p in enumerate(pts):
  if not loop and i in [0,len(pts)-1]:out.append(p);continue
  a=pts[i-1]-p;b=pts[(i+1)%len(pts)]-p;d=min(r,a.length*.45,b.length*.45)
  a=a.normalized()*d;b=b.normalized()*d
  N=2 if web else 6
  for j in range(N+1):
   t=j/N;out.append(p+a*(1-t)**2+b*t*t)
 return out
def outside():
 h=seat_height;w=seat_width/2-.026
 for x in [-w,w]:
  pipe(bend([(x,-.206,h),(x,-.245,.011),(x,.311,.011),(x,.19,h),(x,-.21,h)],.075),.011,'ink')
  pipe(bend([(x,-.2,h),(x,-.2,h+.19),(x,.25,h+.19),(x,.25,h+.1)],.042),.009,'ink')
 pipe(bend([(-w,-.207,h),(-w,.23,h),(-w,.29,h+.43),(w,.29,h+.43),(w,.23,h),(w,-.207,h)],.063),.012,'ink')
 for y in [-.207,.183]:rod((-w,y,h),(w,y,h),.011)
 for k in range(-2,3):
  x=k*w*.35
  profile=[(-.21,h+.003)]+arc(.132,h+.081,.078,-90,-8)+[(.271,h+.43),(.28,h+.43)]+arc(.132,h+.081,.087,-8,-90)+[(-.21,h-.006)]
  extr(profile[::-1],x,.039,2,'ink')
def panel():
 h=seat_height;w=seat_width/2
 # Kontur sisi dalam bidang YZ
 for x in [w-.013,-w+.013]:
  a=arc(-.202,.06,.06,180,270)
  a+=[(-.17*cos(pi*i/16),.249*sin(pi*i/16)**1.83) for i in range(17)]
  a+=arc(.202,.06,.06,270,360)+arc(.18,h+.197,.082,0,90)+arc(-.18,h+.197,.082,90,180)
  extr(a,x,.024,2,'wood','edge',rr(-.06,h+.222,.135,.036,.017))
 extr(rr(0,-.018,w*2-.045,.5,.06),h-.014,.028,0,'wood','edge')
 # punggung sumbu ZX
 extr(rr(h+.216,0,.42,w*2-.04,.08),.204,.026,1,'wood','edge')
def metal():
 h=seat_height+.084
 for i in [-1,1]:
  for j in [-1,1]:rod((.21*i,.202*j,0),(.161*i,.145*j,h-.019),.014,'alloy',10,.022)
 extr(rr(0,0,.399,.385,.048),h-.012,.024,0,'alloy')
 pipe(bend([(-.176,.15,h),(-.18,.195,h+.36),(.18,.195,h+.36),(.176,.15,h)],.064),.016,'alloy')
 extr(rr(h+.297,0,.116,.35,.036),.194,.014,1,'alloy')
 box((0,.173,h+.13),(.074,.018,.26),'alloy')
def bench(length=1.62,height=None):
 h=height or seat_height
 extr(rr(0,0,length,.39,.028),h-.016,.032,0,'wood','edge')
 for x in [-length*.45,0,length*.45]:box((x,0,(h-.032)/2),(.028,.34,h-.032),'wood')
 box((0,0,h-.116),(length*.9,.025,.162),'walnut')
def table(kind):
 h=table_height+(.19 if kind=='Metal' else .06 if kind=='Bench' else 0)
 w,d={'Bench':(1.64,.68),'Metal':(.79,.64),'Outdoor':(1.08,.58),'Panel':(1.13,.59)}[kind]
 m='alloy' if kind=='Metal' else 'ink'
 extr(rr(0,0,w,d,.046),h-.015,.03,0,'slate' if kind!='Outdoor' else 'ink','edge' if kind in ['Panel','Bench'] else m)
 if kind in ['Panel','Bench']:
  for sign in [-1,1]:
   for offset in [-.035,.035]:box((sign*w*.407+offset,0,(h-.03)/2),(.032,d-.08,h-.03),'wood')
  box((0,0,h*.5),(w*.814,.03,h-.08),'walnut')
 else:
  for u in [-1,1]:
   x=u*(w*.5-.042)
   if kind=='Outdoor':
    pipe(bend([(x,-.21,h-.031),(x,-.273,.012),(x,.273,.012),(x,.21,h-.031)],.048),.012,m)
   else:
    for y in [-.24,.24]:rod((x,y,0),(x,y,h-.03),.016,m)
   box((x,0,h-.048),(.025,d-.05,.036),m)
   box((0,u*(d*.5-.053),h-.047),(w-.076,.021,.034),m)
  if kind=='Outdoor':
   for sg in [-1,1]:rod((-.49,.21*sg,h-.09),(.49,-.21*sg,h-.09),.008)
rng=random.Random(44)
def furniture(kind,x,y,z,a,name,par):
 def add(k,fn,u,v,r=0):
  loc=(x+u*cos(a)-v*sin(a),y+u*sin(a)+v*cos(a),z)
  o=part(k+'_'+name+'_'+str(len(items)),par,loc,'Furniture',fn,a+r,k,.002 if kind!='Outdoor' else 0,True)
  items.append(o)
 add('Table_'+kind,partial(table,kind),0,0)
 for sg in [-1,1]:
  for side in ([0] if kind in ('Metal','Bench') else [-1,1]):
   add('Chair_'+kind,dict(Outdoor=outside,Metal=metal,Panel=panel,Bench=bench)[kind],side*(seat_width/2+.032),sg*(.8 if kind=='Bench' else .70), (pi if sg<0 else 0)+(rng.uniform(-.047,.047) if kind!='Bench' else 0))
def stool():
 disk(0,0,.417,.021,.157,'alloy',32)
 disk(0,0,.396,.021,.14,'chrome')
 for i in range(4):
  a=i*pi/2
  rod((.198*cos(a),.198*sin(a),0),(.121*cos(a),.121*sin(a),.402),.012,'alloy')
 pipe([(.162*cos(i*pi/12),.162*sin(i*pi/12),.18) for i in range(25)],.009,'alloy',8)
for i in range(4):
 items.append(part('Stool_'+str(i),A,(L+1.55+i*.64,H-.8,0),'Furniture',stool,0,'Stool',.001,True))
# Paving, batas, dan saluran
def paving(lo,hi,low,high):
 rnd=random.Random(501)
 nx=ceil((hi-lo)/paver_pitch);ny=ceil((high-low)/paver_pitch)
 dx=(hi-lo)/nx;dy=(high-low)/ny
 for i in range(nx):
  for j in range(ny):
   box((lo+(i+.5)*dx,low+(j+.5)*dy,-.0175),(dx-.009,dy-.009,.035),rnd.choice(['tile','tile','tile2','tile3']))
for i,params in enumerate([(X,Y,F,-D0),(L,U,0,J),(L,U,H-J,H)]):
 part('Paving_'+str(i),access if i==1 else None,(0,0,0),'Site',partial(paving,*params),bev=.002)
def gravel():
 if web:return
 rnd=random.Random(76)
 for y in [J+.02,H-J-.02]:
  for i in range(230):
   x=rnd.uniform(L+.05,U-.05)
   ball((x,y+rnd.uniform(-.012,.012),G+.003),(.017,.012,.009),rnd.choice(['tile2','grout','concrete']),8)
part('Batu_tepi',None,(0,0,0),'Site',gravel,lod=True)
def stones():
 rnd=random.Random(17)
 for i in range(int(W/.22)):
  x=X+.15+i*.22
  if abs(x)>f+.16:
   ball((x,F,-.128),(.111,.055,.08+rnd.random()*.017),'grout',8)
part('Batu_saluran',None,(0,0,0),'Site',stones,lod=True)
def screen(l,r):
 n=int((r-l)/fence_pitch)
 for i in range(n):
  x=l+(i+.5)*(r-l)/n
  box((x,.112,.84),(.046,.112,.92),'concrete')
 for j in range(4):box(((l+r)/2,.112,.394+j*.312),(r-l,.13,.027),'plaster')
 for x in [l+.05,r-.05]:box((x,.12,.84),(.1,.16,.94),'plaster')
for j,(l,r) in enumerate([(X,-f),(f,Y)]):
 part('Kisi_depan_'+str(j),access,(0,-D0,0),'Site',partial(screen,l,r),bev=.003)
def roster():
 for row in range(3):
  for x in [-.1235,0,.1235]:box((x,0,.057+row*.114),(.023 if x else .046,.32,.078),'concrete')
 for j in range(4):box((0,0,[.009,.114,.228,.333][j]),(.27,.32,.018 if j in (0,3) else .036),'plaster')
 box((0,0,.366),(.271,.355,.048),'tile')
for i in range(int((U-L-.9)/.273)):
 part('Roster_'+str(i),None,(L+.63+i*.273,H-.336,0),'Site',roster,key='Blok',bev=.002)
def rear():
 for i in range(94):
  x=L+(i+.5)*court_width/94
  box((x,H-.182,1.46),(.064,.065,2.12),'white')
 for i in range(6):box((L+.08+i*(court_width-.16)/5,H-.214,1.38),(.15,.135,2.76),'concrete')
 box(((L+U)/2,H-.21,2.66),(court_width,.16,.16),'concrete')
 for x in [-1.3,1.3]:box((x,H-.21,2.92),(.047,.05,.36),'ink')
 box((0,H-.21,3.16),(4.46,.09,.49),'warm')
part('Penanda_halaman_tanpa_teks',None,(0,0,0),'Fixtures',rear,bev=.006)
def plate():
 for x in [-1.55,1.55]:
  box((x,0,.38),(.06,.09,.76),'slate')
  box((x,0,.02),(.42,.37,.04),'slate')
 box((0,0,1.01),(4.8,.125,.64),'slate');box((0,-.07,1.01),(4.68,.022,.54),'warm')
part('Dudukan_jalan_dugaan',None,(-sign_offset,F+.44,0),'Fixtures',plate,bev=.01)
def yellow():
 for x in [-.31,.31]:
  box((x,0,.386),(.048,.048,.772),'alloy')
  box((x,0,.019),(.16,.3,.038),'chrome')
 box((0,0,1.22),(.98,.075,1.39),'ochre')
part('Papan_dua_kaki',access,(f+1.3,.82,0),'Fixtures',yellow,-.25,bev=.012)
def glazing():
 for z,h in [(.525,1.05),(2.12+(eave_height-2.12)/2,eave_height-2.12)]:
  box((.12,H/2,z),(.24,H,h),'concrete')
 for j in range(len(bays)-1):
  y0=bays[j];y1=bays[j+1];d=(y1-y0-.26)/3
  for z in [1.075,2.095]:box((.136,(y1+y0)/2,z),(.24,y1-y0-.26,.05),'alloy')
  for k in range(3):
   y=y0+.13+d*(k+.5)
   box((.163,y,1.585),(.048,d-.036, .976),'frost' if (k+j)%4 else 'glass')
   for i in [-1,1]:box((.18,y+i*(d-.018)/2,1.585),(.089,.017,.976),'alloy')
 for i,y in enumerate(bays):
  box((.124,y,1.585),(.248,.26,1.07),'plaster')
 for y in [.095,H-.095]:box((.115,y,1.585),(.23,.19,1.07),'concrete')
part('Jendela_menerus',steel,(X,0,T),'Architecture',glazing,bev=.003)
def endcap(st):
 d=6+overhang
 # bidang tegak menutup celah di bawah tepi miring
 for y in [-.056,H+.056]:
  lo=E+.067;left=E+.386+(d*roof_pitch if st else 0);right=E+.386+(0 if st else d*roof_pitch)
  extr([(lo,0),(lo,d),(right,d),(left,0)][::-1],y,.11,1,'plaster')
 for i in [0,d]:
  h=.38+roof_pitch*(d-i if st else i)
  box((.045 if not i else d-.045,H/2,E+h/2),(.09,H,h),'plaster')
 for i in range(int(H/.22)+1):
  y=.02+i*.22
  if not web or i%3==0:box((d/2,y,E+.453+roof_pitch*d/2),(d*sqrt(1+roof_pitch**2),.041,.028),'sheet',M.Rotation(atan2(roof_pitch if st else -roof_pitch,1),3,'Y'))
for st,p,x in [(True,roof2,X),(False,roof1,U-overhang)]:
 part('Lis_Baja' if st else 'Lis_Putih',p,(x,0,0),'Architecture',partial(endcap,st),bev=.004,lod=True)
def lattice():
 d=6+overhang
 for j in range(8):
  x=.26+j*5.48/7
  box((x,H/2,.265),(.064,H,.09),'alloy')
  h=.352+(d-x)*roof_pitch
  if h>.323:box((x,H/2,(h+.31)/2),(.047,H,h-.31),'sheet')
 for i in range(26):
  y=.32+i*(H-.64)/25
  box((d/2,y,.18),(d-.16,.07,.08),'alloy')
  if i%5==0:
   box((d/2,y,.067),(d-.16,.127,.146),'alloy')
   for x in [.26,5.74]:
    box((x,y,.012),(.296,.28,.024),'sheet')
    if not web:
     for k in [-1,1]:disk(x+k*.091,y-.098,.024,.017,.014,'chrome',6)
 if not web:
  for i in range(85):
   box((d/2,(i+.5)*H/85,.35+d*roof_pitch/2),(d*sqrt(1+roof_pitch**2)-.19,.054,.04),'slate',M.Rotation(atan2(roof_pitch,1),3,'Y'))
part('Grid_rusuk_sambungan',roof2,(X,0,E),'Architecture',lattice,bev=.003,lod=True)
def spotlight():
 disk(0,0,-.075,.075,.029,'ink')
 box((0,0,-.093),(.098,.036,.065),'slate')
 rod((0,0,-.1),(.059,0,-.233),.065,'ink',24)
 rod((.059,0,-.233),(.061,0,-.239),.058,'chrome',24)
 rod((.061,0,-.239),(.062,0,-.242),.047,'diffuser',24)
for i in range(1,25,2):
 for j in [1,6]:
  part('Spot_%02d_%d'%(i,j),roof2,(X+.26+j*5.48/7,.32+i*(H-.64)/25,E+.14),'Fixtures',spotlight,pi if j>3 else 0,'Sorot',.001,True)
def fan():
 disk(0,0,-.081,.081,.09,'alloy',24,.119)
 disk(0,0,-.437,.38,.018,'chrome')
 disk(0,0,-.497,.091,.116,'alloy',32)
 ball((0,0,-.481),(.114,.114,.063),'alloy',20)
def rotor():
 for i in range(3):
  a=i*2*pi/3
  box((.381*cos(a),.381*sin(a),0),(.62,.134,.014),'alloy',M.Rotation(a,3,'Z')@M.Rotation(.13,3,'X'))
for j in [3,9,15,21]:
 o=part('Kipas_gantung_'+str(j),roof2,(X+2.78,.32+j*(H-.64)/25,E+.14),'Fixtures',fan,key='Hub',bev=.002,lod=True)
 part('Rotor_'+str(j),o,(0,0,-.46),'Fixtures',rotor,key='Rotor',bev=.005)
def down():
 disk(0,0,-.017,.017,.087,'white')
 disk(0,0,-.021,.005,.071,'chrome')
 disk(0,0,-.022,.003,.061,'diffuser')
for i in range(5):
 for j in range(8):part('Lampu_%d_%d'%(i,j),newroof,(-5.65+j*2.49,-D0+1.09+i*2.16,E+.22),'Fixtures',down,key='Tanam',lod=True)
# Tempat sementara untuk bidang belum terbukti
rearwall=obj('Bidang_sementara',col='Architecture')
cube('Bidang_gelap_B02',rearwall,(L-.99,H-.21,T+1.48),(1.35,.1,2.04),'void')
cube('Kuning_B02',rearwall,(L-2.18,H-.257,T+1.53),(1.02,.11,1.55),'ochre')
cube('Pijar_tepi',rearwall,(L-2.18,H-.195,T+1.53),(1.052,.07,1.58),'warm')
cube('Undak_sementara',rearwall,(L-2.34,H-.45,T+.078),(1.68,.57,.156),'tile')
def rack():
 for x in [-.96,.96]:box((x,0,1.1),(.066,.34,2.2),'wood')
 for i in range(5):
  z=.11+i*.51
  box((0,0,z),(1.91,.328,.047),'wood')
  if i>0:box((0,-.148,z-.028),(1.83,.015,.012),'warm')
  if i<4:
   for j in range(6):
    disk(-.74+j*.29,0,z+.024,.19+.065*((i+j)%3),.069,'sand' if j%3 else 'plaster')
part('Rak_R07',rearwall,(X+1.45,H-.36,T),'Fixtures',rack,bev=.005,lod=True)
def mirror():
 rod((0,.25,0),(0,0,0),.046,'ink')
 rod((0,.025,0),(0,-.014,0),.43,'ink',64)
 ball((0,-.013,0),(.405,.162,.405),'mirror',64 if not web else 12)
 pipe([(.418*cos(i*pi/32),-.032,.418*sin(i*pi/32)) for i in range(65)],.017,'alloy',10)
 for i in range(20):
  t=pi*(.15+.7*(i+.5)/20)
  box((.446*cos(t),-.073,.446*sin(t)),(.05,.195,.019),'slate',M.Rotation(pi/2-t,3,'Y'))
part('Cermin_cembung',steel,(L-.26,bays[1]-.34,2.37),'Fixtures',mirror,.32,lod=True)
# Konter dan baki, titik acuan lokal LANDMARK_CASHIER di lantai
cl=counter_length;cd=counter_depth;ch=counter_height
def bar():
 box((0,0,.067),(cl-.09,cd-.16,.134),'walnut')
 box((0,.015,(ch+.06)/2),(cl-.064,cd-.129,ch-.16),'wood')
 box((0,0,ch-.025),(cl+.068,cd,.05),'alloy')
 box((0,-cd/2+.045,ch-.061),(cl,.023,.021),'warm')
 for sg in [-1,1]:
  box((sg*(cl/2-.014),0,(ch-.05)/2),(.028,cd-.07,ch-.05),'wood')
 for i in range(7):
  dx=cl/7;x=dx*(i-3);yf=-cd/2+.06
  box((x,yf,ch/2),(dx-.038,.037,ch-.195),'wood')
  for j in [-1,1]:
   box((x+j*(dx/2-.012),yf-.016,(ch-.05)/2),(.016,.043,ch-.05),'edge')
  for z in [.084,ch-.087]:box((x,yf-.019,z),(dx-.041,.03,.024),'edge')
part('Kasir_tujuh_panel',K,(0,0,0),'Furniture',bar,bev=.003)
def rearbar():
 for i in range(6):
  box(((i-2.5)*1.2-.37,0,(eave_height+.22)/2),(1.191,.117,eave_height+.22),'alloy')
 box((-.38,-.074,1.995),(3.85,.053,.445),'chrome')
 box((-.38,-.107,1.995),(3.74,.019,.373),'frost')
 box((3.823,0,2.895),(1.17,.13,1.15),'plaster')
 box((3.851,.01,1.16),(1.12,.081,2.32),'void')
part('Panel_belakang_netral',K,(0,1.98,0),'Fixtures',rearbar,bev=.006)
def grid():
 d=3.6
 box((0,0,.08),(8.18,d,.16),'diffuser')
 for i in range(10):box(((i-4.5)*.9,0,.066),(.032,d+.028,.18),'alloy')
 for i in range(5):box((0,(i-2)*d/4,.066),(8.17,.03,.18),'alloy')
 for i in [-1,1]:box((0,i*(d/2+.013),.08),(8.19,.016,.023),'chrome')
part('Kisi_pijar',newroof,(cx+.038,cy,E+.06),'Fixtures',grid,pi/2,bev=.002)
def post():
 for z,h,r,m in [(0,.025,.163,'chrome'),(.025,.024,.145,'alloy'),(.049,.81,.029,'chrome'),(.859,.080,.044,'ink'),(.939,.011,.045,'chrome')]:
  disk(0,0,z,h,r,m,36)
for i,(x,y) in enumerate([(-.38*cl,-.5*cd-1.43),(-.084*cl,-.5*cd-1.43),(.235*cl,-.5*cd-1.43),(.235*cl,-.5*cd-3.02)]):
 part('Tiang_antre_'+str(i),K,(x,y,0),'Fixtures',post,key='Tiang',bev=.002,lod=True)
 if i:
  length=math.hypot(x-px,y-py)
  def strap():
   rail=[(length*j/12,.896-.074*sin(pi*j/12)) for j in range(13)]
   extr([(z,u) for u,z in rail]+[(z-.053,u) for u,z in rail[::-1]],0,.017,1,'ink')
  part('Sabuk_'+str(i),K,(px,py,0),'Fixtures',strap,atan2(y-py,x-px))
 px=x;py=y
part('Bangku_depan_kasir',K,(.36,-4.55,0),'Furniture',partial(bench,3.18,.45),bev=.005,lod=True)
def pump():
 disk(0,0,0,.197,.046,'amber')
 disk(0,0,.197,.052,.046,'amber',18,.021)
 disk(0,0,.249,.057,.02,'ink')
 box((.028,0,.31),(.091,.018,.015),'ink')
def bottle():
 disk(0,0,0,.157,.034,'glass')
 disk(0,0,.157,.042,.034,'glass',16,.015)
 disk(0,0,.199,.057,.015,'glass')
 disk(0,0,.256,.015,.018,'ochre')
def cup():
 disk(0,0,0,.096,.046,'sand',24,.06)
 disk(0,0,.096,.012,.063,'cream')
def terminal():
 box((0,0,.015),(.271,.191,.03),'slate')
 rod((0,0,.02),(0,0,.161),.031)
 for y,m,w,h in [(0,'ink',.31,.216),(-.023,'glass',.279,.176)]:
  box((0,y,.182),(w,.035 if not y else .011,h),m,M.Rotation(-.32,3,'X'))
for kind,fn,x,y,n,dx in [('POS',terminal,-1.66,-.02,2,.43),('Pompa',pump,-.68,.198,6,.148),('Botol',bottle,1.85,-.3,14,.104),('BotolB',bottle,1.85,-.171,14,.104)]:
 for i in range(n):part(kind+'_'+str(i),K,(x+dx*i,y,ch),'Fixtures',fn,key=fn.__name__,bev=.001,lod=True)
for j in range(3):
 for i in range(8-j):
  part('Tumpuk_%d_%d'%(j,i),K,(.536+i*.138+j*.069,-.155,ch+j*.108),'Fixtures',cup,key='Cup',bev=.001,lod=True)
def desk():
 disk(0,0,0,.026,.113,'ink')
 rod((0,.04,.023),(0,.041,.215),.018)
 rod((0,.086,.218),(0,-.072,.218),.055,'slate')
 for r in [.05,.119,.149]:
  pipe([(r*cos(a*pi/16),-.062,.218+r*sin(a*pi/16)) for a in range(33)],.004,'ink',6)
 for i in range(12 if not web else 6):
  a=i*pi/6
  rod((.025*cos(a),-.062,.218+.025*sin(a)),(.149*cos(a),-.062,.218+.149*sin(a)),.0025,'ink',6)
  if i%4==0:box((.073*cos(a),-.02,.218+.073*sin(a)),(.136,.009,.057),'ink',M.Rotation(-a,3,'Y'))
part('Kipas_meja',K,(-2.046,.134,ch),'Fixtures',desk,lod=True)
def tray():
 box((0,0,.006),(.429,.53,.012),'wood')
 for i in [-1,1]:
  box((i*.208,0,.042),(.013,.53,.06),'wood')
  # slot ZX
  extr(rr(.042,0,.06,.405,.009),i*.259,.012,1,'wood','edge',rr(.045,0,.021,.12,.01))
def loaves(v):
 for j in range(3):
  for k in [-1,1]:
   x=.095*k;y=(j-1)*.16
   ball((x,y,.074),(.088,.074,.063),'toast' if (j+k+v)%3 else 'cream',16)
   if not web:
    for i in [-1,0,1]:
     ball((x+i*.038,y,.123-.006*abs(i)),(.012,.043,.015),'sand')
    ball((x,y,.076),(.094,.079,.072),'wrap',10)
    for sg in [-1,1]:box((x,y+sg*.073,.081),(.165,.008,.022),'wrap',M.Rotation(.6,3,'X'))
for j in range(3):
 t=part('Baki_'+str(j),K,(-3.231+j*.461,-.105,ch),'Fixtures',tray,key='Baki',bev=.001,lod=True)
 part('Roti_ilustrasi_'+str(j),t,(0,0,0),'Fixtures',partial(loaves,j),key='Roti'+str(j%2),lod=True)
def lid():
 box((0,0,.036),(.425,.281,.072),'sand')
 for i in [-1,1]:
  box((0,i*.135,.097),(.427,.014,.054),'sand')
  box((i*.207,0,.097),(.014,.262,.054),'sand')
 for x in [-.125,0,.125]:disk(x,0,.072,.041,.052,'toast')
 if not web:box((0,0,.119),(.404,.262,.006),'wrap')
part('Kotak_bertutup',K,(-2.77,.302,ch),'Fixtures',lid,bev=.002,lod=True)
# Vegetasi. Cabang setiap tipe berakar pada batang dan mahkota bertingkat.
def tree(kind,seed):
 r=random.Random(seed);road=kind=='Jalan';cut=kind=='Pangkas'
 radius=.183 if road else .103 if cut else .074
 h=3.62 if road else 3.51 if cut else 4.4
 trunk=[V((0,0,0)),V((.01,-.01,.26)),V((-.078,.06,h*.48)),V((.074,.08,h*.71)),V((.03,-.041,h))]
 pipe(trunk,radius,'bark',14,[radius*i for i in [1.31,1,.79,.62,.32]])
 for j in range(5):
  a=j*pi*.4
  rod((0,0,.34),(radius*1.74*cos(a),radius*1.74*sin(a),.046),radius*.48,'bark',9,.033)
 def crown(p,size,i):
  m=['shadowleaf','leaf','leaf','lightleaf','leaf'][i%5]
  ball(p,(size*.84,size*.79,size*.66),m,6 if web else 10)
  if web:return
  for k in range(23):
   a=2*pi*r.random();z=r.uniform(-.85,.9)
   direction=V((cos(a),sin(a),z)).normalized()
   tip=p+direction*r.uniform(.55,.95)*size
   c=r.uniform(.21,.43)*size
   tone=r.choice([m,m,'shadowleaf' if z<0 else 'lightleaf','leaf'])
   ball(tip,(c,c*.83,c*.85),tone,8)
   for l in range(14):
    phi=r.uniform(0,2*pi)
    v=V((cos(phi),sin(phi),r.uniform(-1.2,.8))).normalized()
    pos=tip+v*c*.65;tip2=pos+v*(.118+.39*c)
    w=v.orthogonal().normalized()*.038;mid=(pos+tip2)*.5
    g.add([pos,mid+w,tip2,mid-w,mid-v.cross(w)*.46],[(0,1,4),(1,2,4),(2,3,4),(3,0,4),(3,2,1,0)],tone)
 for i in range(9 if not cut else 6):
  t=.07+i*.104
  a=2.4*i+.26
  o=trunk[2].lerp(trunk[3],t*2) if t<.5 else trunk[3].lerp(trunk[4],2*t-1)
  e=V((cos(a),sin(a),0))
  spread=(1.5 if road else .79 if cut else .54)*r.uniform(.69,1.18)*(1.1-t*.59)
  p=o+e*spread*.49+V((0,0,r.uniform(.21,.57)))
  q=o+e*spread+V((0,0,r.uniform(.72,1.52) if road else r.uniform(.46,.94)))
  rad=radius*(.52-.23*t)
  pipe([o,p,q],rad,'bark',10,[rad,rad*.76,rad*(.52 if cut else .21)])
  tail=p+V((-.41*e.y,.41*e.x,.38))
  rod(p,tail,rad*.51,'twig',8,rad*.32)
  if not cut:
   size=r.uniform(.75,1.13) if road else r.uniform(.29,.5)
   crown(q,size,i)
   if not web or i%3==1:crown(tail,.61*size,i+1)
  elif i in [0,4]:crown(tail,.185,i)
 if not cut:crown(trunk[-1],.95 if road else .42,3)
if not block:
 garden=obj('Pohon_halaman',col='Plants')
 street=obj('Pohon_jalan',col='Plants')
 for j,(x,y,z,kind,scale) in enumerate([(X+1.3,F+.97,0,'Jalan',1.17),(Y-1.63,F+1.13,0,'Jalan',1.06),(-2.89,-D0-.53,0,'Ramping',.83),(6.3,-D0-.55,0,'Ramping',.91),(U-.94,1.08,0,'Pangkas',1.02),(L+1.31,1.03,0,'Ramping',.94),(U-.41,6.52,G,'Ramping',1.16),(U-.41,12.86,G,'Ramping',.92),(L+.4,9.8,G,'Pangkas',.94),(L+4.89,H-1,0,'Pangkas',.91),(U-3.84,H-1,0,'Pangkas',.86)]):
  o=part('Tree_'+kind+'_'+str(j),street if y<0 else garden,(x,y,z),'Plants',partial(tree,kind,17 if kind=='Jalan' else 11),j*1.354,'Botani_'+kind,0,True)
  o.scale=(scale,scale,scale)
def motor():
 for y in [-.591,.591]:
  pts=[(0,y+.223*cos(i*pi/18),.28+.223*sin(i*pi/18)) for i in range(37)]
  pipe(pts,.057,'ink',10)
  rod((-.043,y,.28),(.043,y,.28),.17,'alloy',32)
  rod((-.05,y,.28),(.05,y,.28),.13,'slate',32)
  for sign in [-1,1]:
   rod((sign*.074,y,.28),(sign*.068,.435 if y>0 else -.23,.69),.024,'chrome')
   if y<0:continue
   rod((sign*.206,.459,1),(sign*.324,.513,1.226),.009)
   ball((sign*.324,.513,1.226),(.085,.039,.056),'ink')
 box((0,.049,.296),(.35,.739,.082),'slate')
 ball((0,-.368,.55),(.211,.489,.189),'sheet')
 ball((0,-.342,.727),(.199,.479,.084),'ink')
 box((0,.423,.63),(.313,.151,.68),'slate',M.Rotation(-.11,3,'X'))
 ball((0,.462,.929),(.231,.176,.134),'sheet')
 ball((0,.591,.937),(.141,.051,.081),'frost')
 rod((-.335,.446,.989),(.335,.446,.989),.027)
 rod((0,-.078,.28),(.206,-.123,.01),.014)
motos=obj('Motor_ilustrasi',col='Site')
for j,x in enumerate([-9,-7.85,-6.73,-5.55,3.6,4.73,8.2,9.45,10.7]):
 part('Motor_'+str(j),motos,(x,-D0-1.72+.22*sin(j*4),0),'Site',motor,.21+.138*cos(j*1.2),'Motor',.014,True)
# Cahaya interior untuk pengujian atap tertutup disediakan di finish.py
# Rangka galeri sisi dan tutup pelana teras depan
def gallery():
 for j in range(8):
  x=.26+j*5.48/7
  box((x,H/2,.265),(.064,H,.09),'alloy')
  h=.352+(x+overhang)*roof_pitch
  box((x,H/2,(h+.31)/2),(.047,H,h-.31),'sheet')
 for i in range(26):
  y=.32+i*(H-.64)/25
  box((3-overhang/2,y,.18),(6+overhang-.16,.07,.08),'alloy')
  if i%5==0:box((3-overhang/2,y,.067),(6+overhang-.16,.127,.146),'alloy')
part('Grid_galeri_dugaan',roof1,(U,0,E),'Architecture',gallery,bev=.002)
for j in range(1,25,2):
 part('Sorot_galeri_'+str(j),roof1,(U+1.04,.32+j*(H-.64)/25,E+.14),'Fixtures',spotlight,key='Sorot',lod=True)
def gable():
 extr([(-D0/2-.14,.29),(D0/2+.14,.29),(D0/2+.14,.37),(0,.38+roof_pitch*(D0/2+.14)),(-D0/2-.14,.37)],0,.102,2,'plaster')
for i,x in enumerate((X,Y)):part('Tutup_pelana_'+str(i),newroof,(x,-D0/2,E),'Architecture',gable,key='Gable',bev=.004)

# Alat bantu arah, alternatif v01 dari skema terdahulu
obj('Arah_masuk_Y',None,None,(0,-D0,0),'QA').empty_display_type='ARROWS'
cube('Alternatif_v01_Kasir',None,(U+4.5,H-2.05,.51),(7.1,.92,1.02),'clay','QA')
cube('Alternatif_v01_Akses',None,(0,.9,.03),(3.2,1.8,.06),'clay','QA')

