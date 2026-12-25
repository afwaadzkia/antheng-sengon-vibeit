# Siklus master dan salinan ringan. Semua peta asli Poly Haven disimpan di luar sumber aplikasi.
import numpy as np
lib=src.parent/'polyhaven'
def surface_image(file,isdata=False):
 im=D.images.load(str(file),check_existing=True)
 im.name=file.parent.name+'_'+file.name if file.parent.name!='textures' else file.name
 if isdata:im.colorspace_settings.name='Non-Color'
 if not im.packed_file:im.pack()
 return im
def textured(ma,files,scale=1,tint=None,foliage=False):
 tr=ma.node_tree;sh=shader(ma);link=tr.links.new
 def new(t,x,y):
  o=tr.nodes.new('ShaderNode'+t);o.location=(x,y);return o
 coord=new('TexCoord',-1390,0).outputs['UV']
 if scale!=1:
  mp=new('VectorMath',-1190,0);mp.operation='SCALE';mp.inputs['Scale'].default_value=scale
  link(coord,mp.inputs[0]);coord=mp.outputs[0]
 for j,f in enumerate(files):
  tex=new('TexImage',-950,400-370*j);tex.image=surface_image(f,j!=0);link(coord,tex.inputs[0])
  if j==0:
   col=tex.outputs[0]
   if tint:
    mix=new('MixRGB',-475,440);mix.blend_type='MULTIPLY';mix.inputs[0].default_value=1
    mix.inputs[2].default_value=(*tint,1);link(col,mix.inputs[1]);col=mix.outputs[0]
   link(col,sh.inputs['Base Color'])
   if foliage:
    link(tex.outputs[1],sh.inputs['Alpha'])
    sh.inputs['Subsurface Weight'].default_value=0
    trans=new('BsdfTranslucent',-180,480);link(col,trans.inputs['Color'])
    blend=new('MixShader',460,490);blend.inputs[0].default_value=.21
    link(sh.outputs[0],blend.inputs[1]);link(trans.outputs[0],blend.inputs[2])
    link(blend.outputs[0],next(n for n in tr.nodes if n.type=='OUTPUT_MATERIAL').inputs[0])
  if j==1:
   normal=new('NormalMap',-396,-225);normal.inputs['Strength'].default_value=.65 if foliage else (.76 if ma.name=='pebble' else .33);link(tex.outputs[0],normal.inputs['Color']);link(normal.outputs[0],sh.inputs['Normal'])
  if j==2:
   val=tex.outputs[0]
   if 'arm_' in str(f):
    sep=new('SeparateColor',-528,-482);link(val,sep.inputs[0]);val=sep.outputs[1]
   rough=new('Math',-279,-437);rough.operation='MULTIPLY_ADD'
   rough.inputs[1].default_value=.49;rough.inputs[2].default_value=sh.inputs['Roughness'].default_value*.46
   link(val,rough.inputs[0]);link(rough.outputs[0],sh.inputs['Roughness'])
def pokok(name,level):
 webmode=level=='web';road='jacaranda' in name
 co=[];faces=[];uvs=[];ids=[];ml=[];offset=0
 for j,k in enumerate(['trunk','branches','leaves']):
  with np.load(lib/name/(k+'_'+level+'.npz')) as z:
   a,b,c=z['co'],z['uv'],z['tri']
  if k=='trunk':
   lower=a[:,2].min()
   basepos=np.median(a[a[:,2]<lower+(.22 if road else .08),:2],axis=0)
  a[:,:2]-=basepos;a[:,2]-=lower
  if k!='leaves':
   # Hapus segitiga yang berimpit setelah penurunan geometri
   cc=np.sort(c,axis=1).astype('int64')
   ss=len(a)+1; _,idx=np.unique((cc[:,0]*ss+cc[:,1])*ss+cc[:,2],return_index=True);c=c[np.sort(idx)]
  keep=np.sum(np.cross(a[c[:,1]]-a[c[:,0]],a[c[:,2]]-a[c[:,0]])**2,axis=1)>1e-20
  c=c[keep]
  take,remap=np.unique(c.flatten(),return_inverse=True)
  a=a[take];b=b[take];c=remap.reshape(-1,3)
  co.append(a);faces.append(c+offset);offset+=len(a);uvs.append(b);ids.append(np.full(len(c),j,'i'))
  pref=name+('_'+k if road or k=='leaves' else '_branch' if k=='branches' else '')
  if not webmode:
   leaf=k=='leaves'
   ma=mat('PH_'+name+'_'+k,'62803c' if leaf else '6c5846',.67 if leaf else .83)
   textured(ma,[lib/name/'textures'/(pref+'_'+suffix+'_1k.jpg') for suffix in ('diff','nor_gl','arm')],foliage=leaf)
   ml.append(ma)
  else:ml.append(mats['leaf' if k=='leaves' else 'bark'])
 xyz=np.vstack(co);tri=np.vstack(faces).astype('i')
 me=D.meshes.new('PH_'+name+'_'+level)
 me.vertices.add(len(xyz));me.vertices.foreach_set('co',xyz.ravel())
 me.loops.add(tri.size);me.loops.foreach_set('vertex_index',tri.ravel())
 me.polygons.add(len(tri));me.polygons.foreach_set('loop_start',np.arange(0,tri.size,3,dtype='i'))
 for ma in ml:me.materials.append(ma)
 me.polygons.foreach_set('material_index',np.concatenate(ids));me.polygons.foreach_set('use_smooth',np.ones(len(tri),dtype=bool))
 me.update(calc_edges=True)
 if not webmode:
  uv=me.uv_layers.new();uv.data.foreach_set('uv',np.vstack(uvs)[tri.flatten()].astype('f').ravel())
 me.update()
 return me,float(xyz[:,2].max())
def taman():
 garden=obj('Pohon_halaman',col='Plants');street=obj('Pohon_jalan',col='Plants')
 trees={}
 for t in ['jacaranda_tree','tree_small_02']:
  h,maxz=pokok(t,'master');low,lz=pokok(t,'web')
  low.transform(M.Diagonal((maxz/lz,maxz/lz,maxz/lz,1)))
  proxies[h]=low;trees[t]=(h,maxz)
 # Rotasi mengikuti arah cabang dan tepi naungan
 for j,(x,y,z,kind,ht,a) in enumerate([(ix+1.28,F+.6,0,'Jalan',7.9,3.28),(Y-1.47,F+.58,0,'Jalan',7.25,.84),(-6.77,-D0-.49,0,'Ramping',3.32,.12),(6.64,-D0-.43,0,'Ramping',3.19,.44),(U-1.19,1.85,0,'Pangkas',3.74,3.48),(L+1.31,1.03,0,'Ramping',3.1,2.1),(U-.51,9.32,G,'Ramping',4.15,3.87),(U-.51,17.81,G,'Ramping',3.53,3.74),(L+.48,9.8,G,'Pangkas',3.51,1.34),(L+4.89,H-1,0,'Pangkas',3.39,-.26),(U-3.84,H-1,0,'Pangkas',4.12,-.88)]):
  data,mx=trees['jacaranda_tree' if j<2 else 'tree_small_02']
  o=obj('Tree_'+kind+'_'+str(j),data,street if y<0 else garden,(x,y,z),'Plants',a)
  mul=ht/mx
  sxy=mul*(.85 if j<2 else .53 if kind=='Ramping' else .67)
  o.scale=(sxy,sxy,mul)
taman()
phm={
 'wood':('teak_veneer',.91,(.82,.67,.54)), 'pebble':('gravel_floor_02',.66,(.85,.82,.78)),
 'concrete':('brushed_concrete_04',.4,(2.12,2.28,2.47)), 'plaster':('white_plaster_02',.53,(1.92,1.97,2.18)),
 'white':('white_plaster_02',.94,(2.32,2.54,2.93)), 'tile':('concrete_floor_03',.78,(1.54,1.98,2.51)),
 'tile2':('concrete_floor_03',.52,(1.49,1.87,2.24)), 'tile3':('concrete_floor_03',.71,(1.65,2.16,2.56)),
 'sheet':('metal_plate_02',.085,(.47,.69,.86)),
 'edge':('cherry_veneer',.81,(.94,.84,.68)),
 'slate':('american_walnut_veneer',.85,(.27,.36,.44))}
# Geometri primer berskala meter, tekstur dapat diganti secara independen
for nm,(keyname,sc,tone) in phm.items():
 textured(mats[nm],[lib/keyname/f for f in ('Diffuse.jpg','nor_gl.jpg','Rough.jpg')],sc,tone)

# Lingkungan asli hanya untuk cahaya siang dan pantulan di master.
tw=s.world.node_tree
sky=tw.nodes.new('ShaderNodeTexEnvironment');sky.location=(-760,255);sky.image=surface_image(lib/'kloofendal_48d_partly_cloudy_puresky.hdr')
sw=tw.nodes.new('ShaderNodeMixRGB');sw.inputs[0].default_value=.48
sw.inputs[1].default_value=(.93,.94,.99,1);sw.location=(-430,145)
tw.links.new(sky.outputs[0],sw.inputs[2]);tw.links.new(sw.outputs[0],bg.inputs[0])
bg.inputs[1].default_value=.61

