import bpy,bmesh,math,numpy as np
from mathutils import Vector as V, Matrix as M
from pathlib import Path
import sys
assert bpy.app.background and not bpy.data.filepath
d=Path(__file__).resolve().parent.parent/'sketchfab'
def load(typ):
 bpy.ops.wm.read_factory_settings(use_empty=True)
 s=bpy.context.scene;D=bpy.data
 with D.libraries.load(str(d/(typ+'_flat.blend'))) as (a,b):b.meshes=['Geo_'+typ]
 me=b.meshes[0];me.use_fake_user=False;me.name='Asli_'+typ
 def pos(m):
  a=np.empty(len(m.vertices)*3,'f');m.vertices.foreach_get('co',a);return a.reshape(-1,3)
 def floor(m):
  p=pos(m)
  k=np.argmax(np.ptp(p,axis=0));left,right=[q[np.argmin(q[:,2])] for q in (p[p[:,k]<-.37],p[p[:,k]>.37])]
  print('TUMPUAN',typ,left,right,flush=True)
  ang=math.atan2(float(right[2]-left[2]),float(right[k]-left[k]))
  if abs(ang)<.13:m.transform(M.Rotation(ang*(-1 if k else 1),4,'X' if k else 'Y'))
  a=pos(m);a[:,2]=np.maximum(0,a[:,2]-a[abs(a[:,k])>.4,2].min());m.vertices.foreach_set('co',a.ravel());m.update()
 floor(me)
 for j,m in enumerate(list(me.materials)):
  sh=next((n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED'),None)
  if not sh:continue
  inp=sh.inputs
  if 'placa' in m.name.lower() or 'licence' in m.name.lower() or 'plate' in m.name.lower():
   mat=D.materials.new('Neutral_Panel');mat.use_nodes=True
   bs=next(t for t in mat.node_tree.nodes if t.type=='BSDF_PRINCIPLED');bs.inputs['Base Color'].default_value=(.026,.032,.036,1)
   me.materials[j]=mat;continue
  if typ=='NMAX':
   tr=m.node_tree
   print('MATERIAL',m.name,[n.image.name for n in tr.nodes if n.type=='TEX_IMAGE'],list(inp['Emission Color'].default_value),flush=True)
   tex=next((n for n in tr.nodes if n.type=='TEX_IMAGE' and 'emissive' in n.image.name.lower()),None)
   if tex:tr.links.new(tex.outputs[0],inp['Base Color'])
   elif not inp['Base Color'].is_linked:
    v=inp['Emission Color'].default_value[:3];v=[min(max(c,.008),.82) for c in v]
    inp['Base Color'].default_value=(*v,1)
   inp['Emission Strength'].default_value=0
   for key,val in [('Roughness',.34 if tex else .56),('Metallic',.23 if tex else .18)]:
    for ln in list(inp[key].links):tr.links.remove(ln)
    inp[key].default_value=val
  if typ=='CVO':
   inp['Coat Weight'].default_value=.33;inp['Coat Roughness'].default_value=.24
  if typ=='R1' and inp['Emission Strength'].default_value>2:inp['Emission Strength'].default_value=1
  if typ=='M3' and '015' in m.name:inp['Coat Weight'].default_value=.48
  m.diffuse_color=tuple(inp['Base Color'].default_value)
  if typ=='CVO':m.diffuse_color=(.171,.02,.022,1)
  m.name='SF_'+typ+'_'+m.name.replace('.','_')
 # Gunakan hanya gambar terpakai dan bersihkan nama file. Tidak ada tautan ke folder sumber.
 for i in D.images:
  if i.source=='FILE' and not i.packed_file:i.pack()
 if typ=='NMAX':
  # UV samping pada lembar foto sumber, potong sampel latar putih pada permukaan yang menjauh.
  coat=next(m for m in me.materials if 'motor_yamaha_nmax' in m.name and not m.name.endswith('_2'))
  tex=next(n for n in coat.node_tree.nodes if n.type=='TEX_IMAGE')
  tex.image.colorspace_settings.name='sRGB'
  sh=next(n for n in coat.node_tree.nodes if n.type=='BSDF_PRINCIPLED')
  tr=coat.node_tree
  mx=tr.nodes.new('ShaderNodeMixRGB');mx.inputs[0].default_value=.22;mx.inputs[2].default_value=(.28,.003,.01,1)
  tr.links.new(tex.outputs[0],mx.inputs[1]);tr.links.new(mx.outputs[0],sh.inputs['Base Color'])
  sh.inputs['Coat Weight'].default_value=.36
  for j,m in enumerate(list(me.materials)):
   bs=next(n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED')
   if m!=coat and not bs.inputs['Base Color'].is_linked:
    bs.inputs['Base Color'].default_value=(.018,.021,.024,1)
    if m.name.endswith('material_4'):bs.inputs['Base Color'].default_value=(.019,.031,.043,1);bs.inputs['Roughness'].default_value=.17
  for m,b,c in [('ban',(.009,.011,.014,1),.72),('jok',(.021,.023,.025,1),.59),('mika',(.39,.49,.53,1),.18),('rangka',(.046,.054,.061,1),.4)]:
   mat=D.materials.new('SF_NMAX_'+m);mat.use_nodes=True
   bs=next(n for n in mat.node_tree.nodes if n.type=='BSDF_PRINCIPLED');bs.inputs['Base Color'].default_value=b;bs.inputs['Roughness'].default_value=c
   if m=='mika':bs.inputs['Metallic'].default_value=.65
   me.materials.append(mat)
  if not me.uv_layers:me.uv_layers.new()
  me.uv_layers.active_index=0;me.uv_layers[0].active_render=True
  idx=list(me.materials).index(coat)
  for f in me.polygons:
   x,y,z=f.center;u=abs(x);r=math.hypot(y+.735,z-.24);rr=math.hypot(y-.635,z-.24)
   if (r<.26 or rr<.26) and u<.09 and min(r,rr)>.167:f.material_index=len(me.materials)-4
   elif z>.654 and y>-.118 and z>.686+.19*y and u<.222:f.material_index=len(me.materials)-3
   elif y<-.61 and .581<z<.741 and u<.15:f.material_index=len(me.materials)-2
   elif z<.29 and u<.24 and min(r,rr)>.24:f.material_index=len(me.materials)-1
   elif f.material_index==idx or (me.materials[f.material_index].name.endswith('material_1') and z>.28):
    f.material_index=idx
    for li in f.loop_indices:
     xx,yy,zz=me.vertices[me.loops[li].vertex_index].co
     me.uv_layers[0].data[li].uv=(min(.923,max(.112,.49-.451*yy)),min(.887,max(.16,.033+zz*.78)))
 if typ in ['NMAX','R1','PCX2','CVO','Ninja','M3']:
  low=me.copy()
  low.name='Ringkas_'+typ
  while low.color_attributes:low.color_attributes.remove(low.color_attributes[0])
  while low.uv_layers:low.uv_layers.remove(low.uv_layers[0])
  bm=bmesh.new();bm.from_mesh(low)
  bmesh.ops.remove_doubles(bm,verts=list(bm.verts),dist=.0006 if typ!='CVO' else .00015)
  bmesh.ops.dissolve_degenerate(bm,edges=list(bm.edges),dist=.00004)
  bmesh.ops.delete(bm,geom=[v for v in bm.verts if not v.link_faces],context='VERTS')
  bm.to_mesh(low);bm.free();low.update()
  ob=D.objects.new('Ringkas',low);s.collection.objects.link(ob)
  if low.has_custom_normals:
   bpy.context.view_layer.objects.active=ob
   bpy.ops.mesh.customdata_custom_splitnormals_clear()
  for k in low.attributes[:]:
   if not k.is_required and not k.is_internal and k.name not in ('material_index','position'):low.attributes.remove(k)
  mod=ob.modifiers.new('LOD','DECIMATE')
  mod.ratio=dict(M3=2900,Ninja=1950,CVO=3700,PCX2=2040,R1=2180,NMAX=2010)[typ]/len(low.polygons);mod.use_collapse_triangulate=True
  deps=bpy.context.evaluated_depsgraph_get();lite=D.meshes.new_from_object(ob.evaluated_get(deps))
  lite.name='LOD_'+typ
  for f in lite.polygons:f.use_smooth=True
  for e in lite.edges:e.use_edge_sharp=False
  floor(lite)
  if typ=='CVO':
   from mathutils.kdtree import KDTree
   # Albedo dan UV master tetap dari file sumber. Ambil warna terdekat untuk LOD jauh.
   im=next(i for i in D.images if 'baseColor' in i.name)
   w,h=im.size
   px=np.empty(w*h*4,'f');im.pixels.foreach_get(px);px=px.reshape(h,w,4)
   tree=KDTree(len(me.loops))
   for i,l in enumerate(me.loops):tree.insert(me.vertices[l.vertex_index].co,i)
   tree.balance()
   ca=lite.color_attributes.new(name='Lacquer',type='BYTE_COLOR',domain='POINT')
   lite.color_attributes.active_color=ca
   for i,v in enumerate(lite.vertices):
    _,li,_=tree.find(v.co);u,t=me.uv_layers.active.data[li].uv
    ca.data[i].color=px[int(t*h)%h,int(u*w)%w]
  print(typ,len(me.polygons),len(lite.polygons),flush=True)
  bpy.data.libraries.write(str(d/(typ+'_pbr.blend')),{me,lite},fake_user=True,compress=True)
for t in sys.argv[sys.argv.index('--')+1:]:load(t)
