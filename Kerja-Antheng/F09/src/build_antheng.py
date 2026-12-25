"""Produksi privat Antheng. Jalankan hanya lewat Blender --background --factory-startup."""
import bpy,sys,math,random,json,csv,os
from math import sin,cos,pi,radians,sqrt,atan2,ceil
from mathutils import Vector as V,Matrix as M
from mathutils.geometry import tessellate_polygon
from pathlib import Path
assert bpy.app.background and not bpy.data.filepath and not bpy.data.is_dirty
src=Path(__file__).resolve().parent
root=src.parents[1]
args=sys.argv[sys.argv.index('--')+1:]
mode=args[0]
block=mode in ('block','test')
stage=root/('F03' if block else 'F09')
out=stage/("preview-"+args[1] if block else "preview")
if mode=='block':out.mkdir(exist_ok=True)
qa=root/'F09'/'qa'
ver=args[1] if len(args)>1 else 'v02'
if not block:
 out=out/ver
 out.mkdir(exist_ok=True)
master=stage/('antheng-'+('blockout' if block else 'final')+'-'+ver+'.blend')
webfile=stage/f'antheng-web-{ver}.blend'
glb=stage/'models'/f'antheng-{ver}.glb'
if mode!='test':
 assert not master.exists() and (block or not webfile.exists() and not glb.exists()),'Gunakan versi baru'
bpy.ops.wm.read_factory_settings(use_empty=True)
D=bpy.data
s=bpy.context.scene
s.name='Antheng · Studi Sengon '+ver
s.unit_settings.system='METRIC'
s.render.engine='CYCLES'
s.cycles.max_bounces=6
s.cycles.use_denoising=True
s.cycles.use_adaptive_sampling=True
s.cycles.adaptive_threshold=.045
s.cycles.sample_clamp_indirect=4
s.render.image_settings.color_mode='RGB'
s.render.resolution_percentage=100
s.render.use_persistent_data=True
s.render.use_stamp=False
s.view_settings.view_transform='AgX'
s.view_settings.look='AgX - Medium High Contrast'
s.world=D.worlds.new('Langit')
s.world.use_nodes=True
bg=next(n for n in s.world.node_tree.nodes if n.type=='BACKGROUND')
bg.inputs[0].default_value=(.87,.92,1,1)
bg.inputs[1].default_value=.55
def gpu():
 c=bpy.context.preferences.addons['cycles'].preferences
 c.compute_device_type='OPTIX'
 c.get_devices()
 for d in c.devices:d.use=d.type=='OPTIX'
 if any(d.use for d in c.devices):s.cycles.device='GPU'
gpu()
C={}
for name in 'Site Architecture Furniture Fixtures Plants Guide Pick Camera Lighting Ref_Private QA'.split():
 c=D.collections.new(name);s.collection.children.link(c);C[name]=c
for name in ['Ref_Private','QA']:C[name].hide_render=True;C[name].hide_viewport=True
def obj(n,data=None,p=None,xyz=(0,0,0),col='Guide',rz=0):
 o=D.objects.new(n,data); C[col].objects.link(o)
 o.parent=p;o.location=xyz;o.rotation_euler.z=rz
 if data is None:o.empty_display_size=.25
 return o
A=obj('AREA_A');B=obj('AREA_B');R=obj('ROOF_MAIN');K=obj('LANDMARK_CASHIER')
ctrl=obj('CTRL_SITE',col='QA')
P=json.loads((src/'parameter.json').read_text(encoding='utf-8-sig'))
if mode=='test':P['bay_spacing']+=.15
globals().update(P)
for k,v in P.items():ctrl[k]=v
ctrl['metode']='Dugaan dalam meter. Ubah parameter.json dan bangun revisi baru.'
L=-court_width/2-entry_offset;U=L+court_width
H=court_depth+walkway_width*2;X=-H/2-entry_offset;Y=X+H;back=court_width+6;gx=X-walk_depth;ix=gx-room_depth
T=terrace_level; E=eave_height+T; W=Y-X;mid=(X+Y)/2
D0=front_depth
cut=kitchen_depth-D0
cx=X-kitchen_span+counter_offset;cy=-5.19
K.location=(cx,cy,0);K.rotation_euler.z=pi/2
G=-gravel_inset
f=entry_width/2;J=walkway_width;F=-parking_depth-D0
# Orientasi lokal halaman melalui rotasi -90 derajat. Ruang utama tetap pada ambang asli.
def court(x,y):
 return (X+y,U-x)
arch=obj('Putih',col='Architecture');steel=obj('Baja',col='Architecture')
roof1=obj('Plafon',p=R,col='Architecture');roof2=obj('Rangka',p=R,col='Architecture')
access=obj('Ambang_sementara',col='Site')
mats={}
def color(x):return tuple((int(x[i:i+2],16)/255)**2.2 for i in (0,2,4))+(1,)
def mat(n,h,rough=.62,metal=0,emit=0):
 m=D.materials.new(n);mats[n]=m;m.use_nodes=True
 b=next(q for q in m.node_tree.nodes if q.type=='BSDF_PRINCIPLED')
 b.inputs['Base Color'].default_value=m.diffuse_color=color(h)
 b.inputs['Roughness'].default_value=rough;b.inputs['Metallic'].default_value=metal
 if emit:b.inputs['Emission Color'].default_value=color(h);b.inputs['Emission Strength'].default_value=emit
 return m
for name,h in dict(clay='cccac6',base='AD8A71',foundation='89776a',tile='c4bcad',tile2='bdb7a9',tile3='cbc4b9',concrete='b8b2a7',plaster='e4ded3',white='f4f1e7',pebble='908579',grout='756e63',bark='61432c',twig='886547',leaf='558246',lightleaf='9fb84d',shadowleaf='305949',ochre='efab14',sand='dab484',walnut='87402b',toast='c87532',cream='f3cd8b',void='343333',neutral='f9f1df').items():mat(name,h,.81)
for n,h,r,m in [('wood','a35a3f',.43,0),('edge','efbc80',.48,0),('ink','232932',.4,0),('slate','353d44',.43,0),('sheet','424a50',.44,.52),('alloy','b6c1c6',.33,.67),('chrome','d8dcdd',.2,1),('mirror','e0edfa',.06,1),('frost','97a8a9',.24,.4),('glass','597677',.13,.38),('amber','80452a',.21,.1)]:mat(n,h,r,m)
mat('warm','ffca74',.3,0,2);mat('diffuser','fff2da',.31,0,1.5)
web=False;cache={};proxies={};items=[];rects={'A':[],'B':[]}
class Mesh:
 def __init__(self):self.v=[];self.f=[];self.ms=[];self.sm=[]
 def add(self,v,faces,m,smooth=False):
  a=len(self.v); self.v.extend(tuple(u) for u in v)
  for face in faces:
   self.f.append(tuple(a+i for i in face));self.ms.append(m);self.sm.append(smooth)
 def bake(self,n):
  if n in ('Motor','Lite_Motor','Stool','Lite_Stool','Chair_Metal','Lite_Chair_Metal') or 'Botani_' in n:
   if 'Motor' in n:
    zmin=min(pt[2] for pt in self.v);self.v=[(x,y,z-zmin) for x,y,z in self.v]
   else:self.v=[(x,y,max(z,0)) for x,y,z in self.v]
  me=D.meshes.new(n);me.from_pydata(self.v,[],self.f);me.update()
  ml=list(dict.fromkeys(self.ms))
  for k in ml:me.materials.append(mats[k])
  for poly,m,sm in zip(me.polygons,self.ms,self.sm):
   poly.material_index=ml.index(m);poly.use_smooth=sm
  if not block and any(m in ('pebble','wood','concrete','white','tile','tile2','tile3','sheet','ink','slate','edge','plaster') for m in ml):
   uv=me.uv_layers.new()
   for q,m in zip(me.polygons,self.ms):
    if m not in ('pebble','wood','concrete','white','tile','tile2','tile3','sheet','ink','slate','edge','plaster'):continue
    axis=max(range(3),key=lambda i:abs(q.normal[i]))
    a,b=[i for i in range(3) if i!=axis]
    for l in q.loop_indices:
     pt=me.vertices[me.loops[l].vertex_index].co
     uv.data[l].uv=(pt[a]/1.25,pt[b]/1.25)
  return me
def part(n,p,xyz,col,fn,rz=0,key=None,bev=0,lod=False):
 global g,web
 key=key or n
 if key not in cache:
  g=Mesh();fn();me=g.bake(key);cache[key]=me
  if lod and not block:
   web=True;g=Mesh();fn();proxies[me]=g.bake('Lite_'+key) if g.v else None;web=False
 o=obj(n,cache[key],p,xyz,col,rz)
 if bev:
  mod=o.modifiers.new('Bibir','BEVEL');mod.width=bev;mod.segments=2;mod.harden_normals=True
 return o
def box(c,d,m,rot=None):
 x,y,z=[i/2 for i in d]; assert min(x,y,z)>0,(c,d)
 v=[(a*x,b*y,t*z) for t in (-1,1) for a,b in [(-1,-1),(1,-1),(1,1),(-1,1)]]
 g.add([V(c)+(rot@V(u) if rot else V(u)) for u in v],[(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],m)
def cube(n,p,c,d,m,col='Architecture',bev=.006,rz=0):
 return part(n,p,c,col,lambda:box((0,0,0),d,m),rz,str((d,m)),bev)
def pipe(path,r,m,N=12,rs=None):
 pts=list(map(V,path)); N=min(N,6) if web else N
 vs=[];fs=[]
 for j,u in enumerate(pts):
  t=(pts[min(j+1,len(pts)-1)]-pts[max(j-1,0)]).normalized()
  a=t.orthogonal().normalized() if j==0 else (a-t*a.dot(t)).normalized()
  b=t.cross(a)
  for i in range(N):
   an=i*2*pi/N;vs.append(u+(a*cos(an)+b*sin(an))*(r if rs is None else rs[j]))
   if j:
    k=(j-1)*N+i;l=(j-1)*N+(i+1)%N
    fs.append((k,l,l+N,k+N))
 g.add(vs,fs+[tuple(reversed(range(N))),tuple(range(len(vs)-N,len(vs)))],m,True)
 # datarkan tutup pipa
 g.sm[-2:]=[False,False]
def rod(a,b,r,m='ink',N=12,r2=None):pipe([a,b],r,m,N,[r,r if r2==None else r2])
def disk(x,y,z,h,r,m,N=24,r2=None):rod((x,y,z),(x,y,z+h),r,m,N,r2)
def ball(c,scale,m,n=12):
 if web:n=min(n,6)
 rings=n//2;v=[V(c)+V((0,0,-scale[2]))];fs=[]
 for j in range(1,rings):
  t=pi*j/rings
  for i in range(n):
   a=2*pi*i/n;v.append(V(c)+V((scale[0]*sin(t)*cos(a),scale[1]*sin(t)*sin(a),-scale[2]*cos(t))))
   k=1+(j-1)*n+i;l=1+(j-1)*n+(i+1)%n
   if j==1:fs.append((0,l,k))
   else:fs.append((k-n,l-n,l,k))
   if j==rings-1:fs.append((k,l,1+n*(rings-1)))
 v.append(V(c)+V((0,0,scale[2])));g.add(v,fs,m,True)
def slab(n,x1,x2,y1,y2,z,b,m,par=None):return cube(n,par,((x1+x2)/2,(y1+y2)/2,z-b/2),(x2-x1,y2-y1,b),m,'Site',.009)
slab('Potongan_diorama',ix,Y,F-.65,back,-.27-front_rise,.42,'base').modifiers[0].width=.09
slab('Tanah',ix,Y,F,back,-.1-front_rise,.17,'foundation')
slab('Pondasi_depan',ix,Y,F,0,-.1,front_rise,'concrete')
slab('Pondasi_saluran',ix,Y,F-.65,F,-.27,front_rise,'foundation')
cube('Bibir_pondasi',None,((X+Y)/2,.005,-.018),(W,.027,.036),'tile','Site',.003)
slab('Parkir',ix,Y,F,-D0,-.035,.065,'grout')
slab('Teras_depan',X,Y,-D0,0,0,.1,'concrete')
newroof=obj('Putih_depan',p=R,col='Architecture')
front=obj('Fasad_sketsa',col='Architecture')
def segment(n,p,a,b,z,h,w,m,col='Site'):
 x,y=a;u,v=b
 return cube(n,p,((x+u)/2,(y+v)/2,z+h/2),(math.hypot(u-x,v-y),w,h),m,col,.005,atan2(v-y,u-x))
s1=(f,-D0+.12);s2=(-f,-D0+.12)
s3=(f-entry_run,-D0+entry_rise+.12);s4=(-f-entry_run*.46,-D0+entry_rise*.46+.12)
mat('Panel_susu','c0c5c8',.3,.48)
mat('Panel_susu_B','b6bec3',.34,.43)
mat('Profil_pintu','818a90',.27,.79)
gate=obj('Pintu_serong_F08',p=access,col='Architecture')
for i,(a,b,count) in enumerate([(s1,s3,3),(s2,s4,2),(s4,(X,s4[1]),4)]):
 for j in range(count):
  left=V(a).lerp(V(b),j/count);right=V(a).lerp(V(b),(j+1)/count)
  segment('Lembar_pintu_%d_%d'%(i,j),gate,left,right,.065,entry_height-.132,.055,'Panel_susu_B' if j%2 else 'Panel_susu')
  if not block:
   for k in range(1,26):
    p=left.lerp(right,k/26)
    cube('Alur_%d_%d_%02d'%(i,j,k),gate,(*p,entry_height/2),(.008,.06,entry_height-.14),'Panel_susu','Architecture',.001,atan2(b[1]-a[1],b[0]-a[0]))
 for j in range(count+1):
  if i==2 and j==0:continue
  pt=V(a).lerp(V(b),j/count)
  cube('Tiang_akses_%d_%d'%(i,j),gate,(*pt,entry_height/2),(.065,.087,entry_height),'Profil_pintu')
 for zc in (0,entry_height-.067):
  segment('Profil_%d_%s'%(i,zc),gate,a,b,zc,.067,.085,'alloy','Architecture')
# Sambungan di atas ujung kisi. Jalur pada tinggi mata tetap kosong.
for j in range(2):
 x=-f-3.66+1.83*j
 cube('Bibir_kisi_'+str(j),gate,(x+.915,-D0+.12,(entry_height+screen_height)/2),(1.825,.065,entry_height-screen_height),'Panel_susu')
 cube('Sambungan_atas_'+str(j),gate,(x,-D0+.12,(entry_height+screen_height)/2),(.047,.084,entry_height-screen_height),'Profil_pintu')
cube('Profil_memanjang',gate,(-f-1.83,-D0+.12,entry_height-.032),(3.66,.091,.064),'alloy')
if block:
 for i,(x1,x2) in enumerate([(X,-f),(f,Y)]):cube('Pagar_polos_'+str(i),front,((x1+x2)/2,-D0+.12,(screen_height+.38)/2),(x2-x1,.12,screen_height-.38),'plaster')
for side in [0,1]:
 y=-.23 if side else -D0+.33
 for sg in [-1,1]:
  a=(f+.22)*sg
  for i in range(4):
   x=a+sg*i*(W/2-f-.51)/3
   if sg==-1 and i==3:continue
   cube('Tiang_depan_%d_%d_%d'%(side,sg,i),front,(x,y,E/2),(column_size,column_size,E),'concrete')
 cube('Balok_depan_'+str(side),newroof,(mid-kitchen_span/2,y,E+.11),(W+kitchen_span,.22,.22),'plaster')
cube('Plafon_putih',newroof,(mid,-D0/2-.06,E+.267),(W+.14,D0+.12,.094),'white')
for j in [-1,1]:
 half=D0/2+.14
 objroof=cube('Bidang_putih_'+str(j),newroof,(mid,-D0/2+j*half/2,E+.39+roof_pitch*half/2),(W+.24,half*sqrt(1+roof_pitch**2),.083),'sheet')
 objroof.rotation_euler.x=-j*atan2(roof_pitch,1)
 cube('Lis_muka_'+str(j),newroof,(mid,-D0/2+j*(half-.045),E+.225),(W+.16,.083,.42),'white')
 if not block:
  def skin():
   for i in range(1,117 if not web else 39):
    box((W*(i/(117 if not web else 39)-.5),0,.049),(.041,half*sqrt(1+roof_pitch**2),.024),'sheet')
  part('Rusuk_depan_'+str(j),objroof,(0,0,0),'Architecture',skin,key='Rusuk',lod=True)
cube('Tutup_sisi',front,(Y-.08,-D0/2,E/2),(.16,D0,E),'wood')
slab('Lintasan_muka',L,U,0,J,-.035,.065,'grout',access)
slab('Lintasan_ujung',L,U,H-J,H,-.035,.065,'grout')
slab('Halaman',L,U,J,H-J,G,.10+G,'pebble')
slab('Lantai_baja',L-6,L,0,H,T,.1+T,'concrete')
slab('Lantai_galeri',gx,X,cut,back,0,.1,'concrete')
slab('Lantai_dalam',ix,gx,cut,back,0,.1,'tile')
slab('Bibir_jalan',ix,Y,F-.65,F-.34,-.04,.23,'concrete')
slab('Dasar_saluran',ix,Y,F-.34,F,-.22,.05,'void')
slab('Ambang_saluran',-f,f,F-.34,F,0,.09,'tile',access)
for i,(x1,x2) in enumerate([(X,-f),(f,Y)]):
 cube('Alas_pagar_'+str(i),None,((x1+x2)/2,-D0+.12,.19),(x2-x1,.2,.38),'plaster')
cube('Batas_akhir',None,((L-6+U)/2,H-.075,1.31),(court_width+6,.15,2.62),'plaster')
if block:cube('Sisi_jendela',steel,(L-5.89,H/2,1.81),(.22,H,3.38),'plaster')
bays=[.32+i*bay_spacing for i in range(int((H-.64)/bay_spacing)+1)]
if H-bays[-1]>.8:bays.append(H-.32)
cols=[]
for wing,par,x1,x2,roof in [('Steel',steel,L-6,L,roof2)]:
 for k,x in enumerate([x1+.26,x2-.26]):
  for i,y in enumerate(bays):
   if par==steel and k==0 and not block:continue
   cols.append(cube(f'Column_{wing}_{k}_{i:02}',par,(x,y,T+eave_height/2),(column_size,column_size,eave_height),'concrete'))
  cube('Beam_'+wing+str(k),roof,(x,H/2,E+.11),(.21,H,.22),'plaster')
 a=roof_pitch*(1 if par==steel else -1)
 edge=overhang if par==steel else -overhang
 d=x2-x1+overhang
 z=E+.4+d*abs(a)/2
 o=cube('Skin_'+wing,roof,((x1+x2+edge)/2,H/2,z),(d*sqrt(1+a*a),H+.24,.09),'sheet')
 o.rotation_euler.y=atan2(a,1)
 
exec(compile((src/'selasar.py').read_text(encoding='utf-8-sig'),'selasar.py','exec'))
if block:
 cube('Konter',K,(0,0,counter_height/2),(counter_length,counter_depth,counter_height),'wood','Furniture')
def layout():
 for i in range(5):
  x=(L+U)/2+(i-2)*(2.12+aisle_gap)
  for j in range(8):
   y=H/2+(j-3.5)*row_pitch+(.54 if j>3 else -.54)
   if abs(x-(L+U)/2)+.79>court_width/2 or y<J+1 or y>H-J-1:continue
   group('Outdoor',*court(x,y),G,-pi/2,i,j)
 for i,(kind,x) in enumerate([('Metal',L-5.04),('Panel',L-1.43)]):
  for j in range(9):
   y=1.57+j*row_pitch
   if y>H-2.48:continue
   group(kind,*court(x,y),T,-pi/2,i+5,j)
 for j in range(9):
  y=cut+1.5+j*row_pitch
  if y>back-1.2 or j==3:continue
  group('OutdoorB',gx+1.57,y,0,0,7,j)
 for i,(kind,y,start,num) in enumerate([('Bench',-1.68,-1.31,6),('Panel',-5.05,-1.31,6),('Panel',-8.55,3.65,4)]):
  for j in range(num):
   x=start+j*row_pitch
   if x<Y-1.1:group(kind,x,y,0,pi/2,i+10,j)
def group(kind,x,y,z,a,i,j):
 par=A if kind=='Outdoor' else B
 name=f'{kind}_{i:02}_{j:02}'
 dx,dy=(.65,1.01) if kind!='Bench' else (1.13,.83)
 if kind=='Metal':dx=.45
 if kind!='Bench' and a:dx,dy=dy,dx
 if kind=='OutdoorB':kind='Outdoor'
 rects['A' if par==A else 'B'].append((x-dx,x+dx,y-dy,y+dy,z+.012-(front_rise if y>0 else 0)))
 if block:
  cube('Table_'+name,par,(x,y,z+table_height/2),(1.08,.56,table_height),'clay','Furniture',rz=a)
  for sign in [-1,1]:cube('Seat_'+name+str(sign),par,(x-sign*.73*sin(a),y+sign*.73*cos(a),z+seat_height/2),(1.04,.46,seat_height),'clay','Furniture',rz=a)
 else:furniture(kind,x,y,z,a,name,par)
if not block:exec(compile((src/'detail.py').read_text(encoding='utf-8-sig'),'detail.py','exec'))
layout()
for label,rect in rects.items():
 def hit():
  for l,r,b,t,h in rect:g.add([(l,b,h),(r,b,h),(r,t,h),(l,t,h)],[(0,1,2,3)],'clay')
 o=part('HIT_'+label,None,(0,0,0),'Pick',hit);o.display_type='WIRE';o.hide_render=True
if block:
 for i,(x,y) in enumerate([(L+1,1),(U-1,1),(L+.65,H-1),(U-.65,H-1),(X+2,F+.5),(Y-2,F+.5)]):
  part('Pohon_'+str(i),None,(x,y,0),'Plants',lambda:(disk(0,0,0,3,.115,'clay'),ball((0,0,3.7),(.65,.65,1.3),'clay')))
 cube('Pagar_ujung',None,((L+U)/2,H-.14,2.84),(5,.15,.54),'clay')
# Sketsa keseluruhan dari tim mengikat arah teras pada denah.
for o in list(s.objects):
 n=o.name
 if o==steel or o==roof2 or n.startswith(('Lintasan_','Halaman','Paving_1','Paving_2','Batu_tepi','Batas_akhir','Pohon_halaman','Roster_','Stool_','Penanda_halaman','Papan_dua','Pagar_ujung','Pohon_0','Pohon_1','Pohon_2','Pohon_3','Bidang_sementara','Lantai_baja')):
  x,y=court(o.location.x,o.location.y)
  o.location.x=x;o.location.y=y;o.rotation_euler.z-=pi/2
# Ambang dan lantai utama tetap di Z0. Turunkan pelataran dan struktur yang menapaknya.
for o in list(s.objects):
 n=o.name
 if o in (steel,roof2,arch,roof1,inside,rinside) or n.startswith(('Lintasan_','Halaman','Paving_1','Paving_2','Batu_tepi','Batas_akhir','Pohon_halaman','Roster_','Stool_','Penanda_halaman','Papan_dua','Pagar_ujung','Pohon_0','Pohon_1','Pohon_2','Pohon_3','Bidang_sementara','Lantai_baja','Lantai_galeri','Lantai_dalam')):
  o.location.z-=front_rise+(T if o in (arch,roof1,inside,rinside) else 0)
 elif o.parent in (A,B) and o.location.y>0:o.location.z-=front_rise
if mode=='test':
 print('REVISI',bays,[(o.name,tuple(o.location)) for o in cols])
 assert all(.14<o.location.y<H-.14 and abs(o.location.z+eave_height/2-E)<.001 for o in cols)
 print('OK perubahan bentang');sys.exit(0)
# Sumbu ambang lokal berada pada y=0 di file akhir
for o in list(s.objects):
 if o.parent is None:o.location.y+=D0
def cam(n,loc,target,lens=32,ortho=0):
 data=D.cameras.new(n);o=obj('CAM_'+n,data,None,loc,'Camera')
 o.rotation_euler=(V(target)-V(loc)).to_track_quat('-Z','Y').to_euler()
 o.location.y+=D0;data.lens=lens;data.clip_end=250
 if ortho:data.type='ORTHO';data.ortho_scale=ortho
 return o
target=V(((ix+Y)/2,(F+back-.65)/2,1.24))
az=radians(34);el=radians(38)
iso=cam('ISO',target+65*V((sin(az)*cos(el),cos(az)*cos(el),sin(el))),target,32,63)
cam('TOP',(target.x,target.y,50),(target.x,target.y,0),32,54).rotation_euler.z=pi
cam('DEPAN_ATAS',(target.x,-3.6,48),(target.x,-3.6,0),32,41).rotation_euler.z=pi
cam('DAPUR',(-7.82,4.4,8.21),(cx,-3.9,1.22),30)
cam('TAPAK',target+55*V((.51,-.62,.6)),target,32,64)
cam('FRONT',(target.x,-D0-37,2.35),(target.x,-D0,1.67),30)
cam('ENTRY',(0,-D0-.21,1.55),(-6.2,-6.64,1.24),24)
cam('PINTU',(-8.32,-D0-14.2,1.37),(-2.54,-D0+.88,1.93),65)
cam('PINTU_SERONG',(5.41,-D0-4.51,1.65),(-1.19,-D0+.68,1.53),28)
cam('KELUAR',(-4.47,-D0+4.25,1.55),(.53,-D0,1.4),26)
cam('COURT',(-.46,.21,1.68),(-.56,17,-.27),26)
cam('WHITE',(-3.3,-3.4,1.47),(12,-3.52,1.42),26)
cam('STEEL',(L-3.28,.65,T+1.55),(L-3.25,16,1.77),25)
cam('CASHIER',(cx+5.96,cy,1.38),(cx,cy,1.66),24)
cam('CORNER',(U-1.1,5,1.5),(L-5,H-2,1.55),28)
cam('K06',(-6.21,-1.62,1.27),(cx,cy+1.52,1.6),25)
cam('DETAIL',(-1.46,2.42,.78),(0,H/2-3.5*row_pitch-.54,.36),42)
cam('PANEL',(2.65,-6.91,.89),(1.17,-5.05,.4),34)
cam('JOINT',(L-1.23,bays[1]-.8,2.23),(L-.26,bays[1],E+.22),32)
cam('TRAY',(cx+1.23,cy-2.42,1.78),(cx+.12,cy-2.75,1.09),36)
cam('MIRROR',(L+.93,bays[1]-1.67,1.85),(L-.16,bays[1]-.22,2.43),38)
cam('SIGN',(f+3.5,3.85,1.45),(f+1.3,.9,1.18),46)
for n in ('COURT','STEEL','CORNER','DETAIL','JOINT','MIRROR','SIGN'):
 camobj=D.objects['CAM_'+n];u,v=court(camobj.location.x,camobj.location.y-D0)
 camobj.location.x=u;camobj.location.y=v+D0
 camobj.rotation_euler.z-=pi/2;camobj.location.z-=front_rise
cam('TANGGA',(X-2.91,cut+1.31,.93),(X-.5,.37,.2),31)
cam('ARAH_TURUN',(X+1.45,-2.32,1.59),(X-.93,1.16,-.26),28)
cam('AKSON_TANGGA',(X+3.2,cut+4.41,6.23),(X-1.5,-.45,.08),32)
cam('AKSES_KM',(X-.59,1.69,1.32),(ix+.27,1.08,.93),26)
cam('PONDASI',(-.14,2.6,.75),(1.76,-.59,.14),32)
cam('SAMBUNG',(cx+6.91,-2.21,1.57),(X-1.41,3.85,.61),28)
cam('SELASAR',(X-2.01,cut+.38,1.6-front_rise),(X-2.45,back,T+1.29),28)
cam('DALAM',(gx-2.83,cut+.62,T+1.55-front_rise),(gx-.87,back-1,T+1.28),26)
cam('ATAP',(X+9,10.8,12.65),(X-1.1,3.5,2.6),29)
cam('NAUNGAN',(X+6.9,4.8,1.77),(X-1.6,3.31,1.58),26)
cam('PARKIR',(1.36,F-.39,1.09),(4.34,-D0-2.09,.63),35)
cam('MOBIL',(-16.42,F-.39,1.21),(-20.24,-D0-2.07,.66),28)
cam('KENDARAAN',(-11.87,F-6.64,4.44),(-11.3,-D0-1.66,.74),16)
closeCVO=cam('CVO_PROFIL',(-.63,-D0-2.19,1.03),(3.82,-D0-2.22,.59),50)
closeCVO.data.dof.use_dof=True;closeCVO.data.dof.focus_distance=4.36;closeCVO.data.dof.aperture_fstop=3.5
cam('CVO',(1.65,F-.15,.83),(3.91,-D0-2.1,.56),46)
cam('PARKIR_TIMUR',(5.4,F-.16,1.26),(8.97,-D0-1.76,.69),32)
cam('TAMAN',(X+1.24,6.02,2.03),(-7.9,13.72,1.45),31)
cam('PARKIR_DUA',(-3.58,F-.27,1.31),(-7.6,-D0-1.76,.78),30)
def light(n,typ,loc,tgt,power,size,col):
 d=D.lights.new(n,typ);d.energy=power;d.color=col
 if typ=='SUN':d.angle=size
 else:d.size=size
 o=obj(n,d,None,loc,'Lighting');o.rotation_euler=(V(tgt)-V(loc)).to_track_quat('-Z','Y').to_euler()
 return o
sun=light('Pagi','SUN',(9,-9,13),(0,0,0),4.25,.11,(1,.865,.69))
fill=light('Pantul','AREA',(13,-3,18),(1,9,0),2200,14,(1,.88,.75))
key=light('Kisi','AREA',(cx+.62,cy+D0,E-.22),(cx+.62,cy+D0,0),162,4,(1,.82,.61))
for j in range(2):
 for i in range(5):
  x,y=(X-2.86,kitchen_depth+(i+.5)*(back-cut)/5) if j else (X+(i+.5)*H/5,D0+back-2.86)
  light('Pantul_teras_%d_%d'%(j,i),'AREA',(x,y,E-.34-front_rise),(x,y,0),115 if not j else 93,3.35,(1,.94,.84))
for i in range(7):
 y=kitchen_depth+1.04+i*(back-cut-2.08)/6
 light('Pantul_indoor_%d'%i,'AREA',((ix+gx)/2,y,E-.08-front_rise-T),((ix+gx)/2,y,0),149,4,(1,.94,.87))
for i in range(4):
 for j in range(2):
  x=-4+4.51*i;y=2.52+5.2*j
  light('Pantul_depan_%d_%d'%(i,j),'AREA',(x,y,E-.16),(x,y,0),92,4,(1,.94,.87))
for i in range(3):
 x=X-2-i*4
 light('Pantul_akses_'+str(i),'AREA',(x,D0+1,E-.12),(x,D0+.8,0),67,1.65,(1,.89,.76))
light('Pantul_akses_dapur','AREA',(X-2.2,D0-2.28,E-.12),(X-2.2,D0-2.28,0),109,2.35,(1,.91,.8))
for i in range(2):
 light('Pantul_akses_kasir_'+str(i),'AREA',(-13,2.4+4.7*i,E-.29),(-13,2.4+4.7*i,0),95,3.4,(1,.93,.83))
stagefloor=cube('Studio',None,(0,0,-.715-front_rise),(500,500,.05),'neutral','Lighting',0)
if not block:
 for i,x in enumerate((-17,-7,2.3,8.9)):
  o=light('Pantul_jalan_'+str(i),'AREA',(x-1.3,-5.2,3.9),(x,-1.9,.75),191 if i!=2 else 165,4.9,(.91,.96,1.))
  o.data.shape='RECTANGLE';o.data.size_y=2.7
 hero=cam('BAGGER',(1.01,-D0-4.74,.92),(3.75,-D0-2.23,.54),50)
 hero.data.dof.use_dof=True;hero.data.dof.focus_distance=3.57;hero.data.dof.aperture_fstop=3.8
 cam('SKUTER',(-4.76,-D0-4.82,1.16),(-8.39,-D0-1.85,.61),46)
 
if not block:exec(compile((src/'ruang.py').read_text(encoding='utf-8-sig'),'ruang.py','exec'))
def roofstate(opened):
 for lamp in C['Lighting'].objects:
  if lamp.name.startswith(('Pantul_depan','Pantul_teras','Pantul_indoor','Pantul_akses','Kisi')):lamp.hide_render=opened
 for o in R.children_recursive:
  o.hide_render=opened
  o.hide_set(opened)
def render(n,file,width=960,samples=12,opened=False,folder=out):
 roofstate(opened);s.camera=D.objects['CAM_'+n];s.cycles.samples=samples
 s.render.resolution_x=width;s.render.resolution_y=int(width*.75)
 s.render.filepath=str(folder/(file+'.png'));s.render.image_settings.file_format='PNG'
 print('RENDER',file,flush=True);bpy.ops.render.render(write_still=True)
def save(path):
 s.camera=iso;s.render.resolution_x=1600;s.render.resolution_y=1200;s.cycles.samples=36
 s.render.filepath='//preview/ulang.png'
 for ar in bpy.context.screen.areas if bpy.context.screen else []:
  if ar.type=='VIEW_3D':
   sp=ar.spaces.active;sp.region_3d.view_perspective='CAMERA';sp.overlay.show_overlays=False;sp.shading.color_type='MATERIAL';sp.shading.show_cavity=True;sp.shading.cavity_type='BOTH';sp.region_3d.view_camera_zoom=6
 bpy.ops.wm.save_as_mainfile(filepath=str(path),compress=True)
if block:
 if '--cpu-blok' in args:
  s.cycles.device='CPU';s.render.threads_mode='FIXED';s.render.threads=4
 bpy.context.view_layer.material_override=mats['clay']
 save(master)
 render("ISO","ATAP",800,6,False)
 for n in ['ISO','TOP','DEPAN_ATAS','TANGGA','PONDASI','ENTRY','FRONT','COURT','CORNER','STEEL','CASHIER','WHITE']:render(n,n,800,6,n in ['ISO','TOP','DEPAN_ATAS'])
else:exec(compile((src/'finish.py').read_text(encoding='utf-8-sig'),'finish.py','exec'))
