# CC BY 4.0. Lihat ../sketchfab/kredit.md. Bentuk tetap prop diorama.
import bpy,bmesh,sys,math
from pathlib import Path
from mathutils import Matrix as M,Vector as V
import numpy as np
assert bpy.app.background and not bpy.data.filepath
d=Path(__file__).resolve().parent.parent/'sketchfab'
def clean(me):
 bm=bmesh.new();bm.from_mesh(me)
 bmesh.ops.remove_doubles(bm,verts=list(bm.verts),dist=.000014)
 bmesh.ops.dissolve_degenerate(bm,edges=list(bm.edges),dist=.000002)
 bmesh.ops.delete(bm,geom=[v for v in bm.verts if not v.link_faces],context='VERTS')
 bmesh.ops.delete(bm,geom=[e for e in bm.edges if not e.link_faces],context='EDGES')
 bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
 print('AUDIT',me.name,len(bm.faces),'batas',sum(e.is_boundary for e in bm.edges),'nol',sum(f.calc_area()<1e-11 for f in bm.faces))
 bm.to_mesh(me);bm.free();me.update()
def ground(me,typ):
 # Pose pada alas rata, koreksi kemiringan sepanjang roda
 k=1 if typ=='M3' else 0
 pts=np.empty(len(me.vertices)*3,np.float32);me.vertices.foreach_get('co',pts);pts=pts.reshape(-1,3)
 pts=pts[np.abs(pts[:,k])>np.max(pts[:,k])*.4]
 left,right=[v[v[:,2].argmin()] for v in [pts[pts[:,k]<0],pts[pts[:,k]>0]]]
 ang=math.atan2(float(right[2]-left[2]),float(right[k]-left[k]))
 print('kaki',typ,left,right,ang)
 if abs(ang)<.06:me.transform(M.Rotation(ang*(-1 if k else 1),4,'X' if k else 'Y'))
 me.transform(M.Translation((0,0,-min(v.co.z for v in me.vertices))))
for typ,tgt in [('M3',2250),('Ninja',1600),('CVO',2700)]:
 bpy.ops.wm.read_factory_settings(use_empty=True)
 s=bpy.context.scene;D=bpy.data
 with D.libraries.load(str(d/(typ+'_flat.blend'))) as (a,b):b.meshes=a.meshes
 me=b.meshes[0]
 if typ=='CVO':
  im=next(i for i in D.images if 'baseColor' in i.name)
  w,h=im.size
  ar=np.empty(w*h*4,np.float32);im.pixels.foreach_get(ar)
  uv=np.empty(len(me.loops)*2,np.float32);me.uv_layers.active.data.foreach_get('uv',uv)
  uv=uv.reshape(-1,3,2).mean(axis=1)
  rgb=ar.reshape(h,w,4)[(uv[:,1]*h).astype(int)%h,(uv[:,0]*w).astype(int)%w,:3]**.4545
  r,g,b=rgb.T
  palette=['ban','garni','alloy','merlot','pelana']
  ids=np.where(r>.46,2,np.where(r>.24,1,0))
  ids[(r>g*1.42)&(r>b*1.2)&(r>.125)]=3
  ids[(r>g*1.24)&(r>b*1.35)&(r>.125)&(g<.34)]=3
  co=np.empty(len(me.vertices)*3,np.float32);me.vertices.foreach_get('co',co)
  idx=np.empty(len(me.loops),np.int32);me.loops.foreach_get('vertex_index',idx)
  x,y,z=co.reshape(-1,3)[idx.reshape(-1,3)].mean(axis=1).T
  ids[(x>-.05)&(x<.58)&(z>.65)&(abs(y)<.23)&(ids!=3)]=4
  ids[((x>0.21)&(z<.52)&(abs(y)>.25)&(r>.38)&(r>g*1.07))|((x<.08)&(x>-.54)&(z>.63)&(r>.39)&(r>g*1.05))]=3
  print('warna',np.bincount(ids),np.median(rgb,axis=0))
 else:
  remap={'Material.002':'ban','Material.003':'ban','Material.015':'turmalin','Material.016':'ban','Material.017':'garni','Material.018':'rem','Material.019':'frost','Material.020':'kaca_mobil','Material.029':'chrome','bem2_color_black':'hijau','bem2_diffuse':'ban','bem2_headlight_halogen':'frost','bem2_metallic':'garni','bem2_taillights':'rem','bem2_windows':'kaca_mobil'}
  palette=list(dict.fromkeys(remap[m.name] for m in me.materials))
  ids=np.array([palette.index(remap[me.materials[f.material_index].name]) for f in me.polygons])
 me.materials.clear()
 for n in palette:me.materials.append(D.materials.new(n))
 me.polygons.foreach_set('material_index',ids.astype(np.int32))
 while me.uv_layers:me.uv_layers.remove(me.uv_layers[0])
 while me.color_attributes:me.color_attributes.remove(me.color_attributes[0])
 if me.has_custom_normals:
  tmp=D.objects.new('ClearNormals',me);s.collection.objects.link(tmp);bpy.context.view_layer.objects.active=tmp
  bpy.ops.mesh.customdata_custom_splitnormals_clear()
 clean(me);ground(me,typ)
 for f in me.polygons:f.use_smooth=True
 me.set_sharp_from_angle(angle=math.radians(43))
 me.name='SF_'+typ
 obj=D.objects.new(typ,me);s.collection.objects.link(obj)
 m=obj.modifiers.new('mobile','DECIMATE');m.ratio=min(1,tgt/len(me.polygons));m.use_collapse_triangulate=True
 deps=bpy.context.evaluated_depsgraph_get()
 low=D.meshes.new_from_object(obj.evaluated_get(deps))
 low.name=typ+'_web'
 clean(low);ground(low,typ)
 for e in low.edges:e.use_edge_sharp=False
 for f in low.polygons:f.use_smooth=True
 print(typ,len(me.polygons),len(low.polygons))
 bpy.data.libraries.write(str(d/(typ+'_modul.blend')),{me,low},fake_user=True,compress=True)

