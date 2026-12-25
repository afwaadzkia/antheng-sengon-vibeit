# Salin sebagai satu mesh per kendaraan, pusat di lantai, material terpisah
import bpy,bmesh,sys,math
from pathlib import Path
from mathutils import Vector as V,Matrix as M
from math import pi
assert bpy.app.background and not bpy.data.filepath
d=Path(__file__).resolve().parent.parent/'sketchfab'
for typ in ('PCX','NMAX','R1'):
 bpy.ops.wm.read_factory_settings(use_empty=True)
 s=bpy.context.scene;D=bpy.data
 with D.libraries.load(str(d/f'{typ}.blend')) as (a,b):b.objects=a.objects
 for o in b.objects:
  s.collection.objects.link(o);o.use_fake_user=False;o.hide_set(False)
 bpy.context.view_layer.update()
 objs=[o for o in b.objects if o.type=='MESH']
 for m in D.materials:
  if not m.node_tree:continue
  sh=next((t for t in m.node_tree.nodes if t.type=='BSDF_PRINCIPLED'),None)
  if not sh:continue
  print(typ,m.name,[round(i,3) for i in sh.inputs['Base Color'].default_value],sh.inputs['Metallic'].default_value,sh.inputs['Roughness'].default_value)
 for o in objs:
  mat=o.matrix_world.copy()
  o.parent=None;o.matrix_world=M.Identity(4)
  o.data.transform(mat);o.select_set(True)
  print(o.name,tuple(round(sum(v.co[k] for v in o.data.vertices)/len(o.data.vertices),3) for k in range(3)))
 bpy.context.view_layer.objects.active=objs[0];bpy.ops.object.join()
 o=objs[0];o.name=typ;me=o.data;me.name='Geo_'+typ
 xyz=[v.co for v in me.vertices]
 mi=V(tuple(min(v[j] for v in xyz) for j in range(3)));ma=V(tuple(max(v[j] for v in xyz) for j in range(3)))
 me.transform(M.Translation(-V(((mi.x+ma.x)/2,(mi.y+ma.y)/2,mi.z))))
 print('DIM',typ,ma-mi)
 for rot in [0]:
  from bpy_extras.object_utils import world_to_camera_view
  s.world=D.worlds.new('Temp');s.world.color=(1.22,1.22,1.22)
  sun=D.lights.new('Sun','SUN');sun.energy=4.5;lamp=D.objects.new('Sun',sun);s.collection.objects.link(lamp);lamp.rotation_euler=(.8,.3,.3)
  s.render.engine='CYCLES';s.cycles.samples=3;s.cycles.use_denoising=True
  ca=D.cameras.new('Camera');cam=D.objects.new('Camera',ca);s.collection.objects.link(cam);s.camera=cam;ca.type='ORTHO';ca.ortho_scale=max(ma-mi)*1.16
  cam.location=(4,-6,3);cam.rotation_euler=(V((0,0,(ma.z-mi.z)*.47))-cam.location).to_track_quat('-Z','Y').to_euler()
  s.render.resolution_x=620;s.render.resolution_y=420;s.render.resolution_percentage=100
  s.render.filepath=str(d/(typ+'.png'));bpy.ops.render.render(write_still=True)
 bpy.data.libraries.write(str(d/(typ+'_flat.blend')),{me},fake_user=True,compress=True)

