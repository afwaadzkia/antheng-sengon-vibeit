import bpy, numpy as np
from pathlib import Path
assert bpy.app.background and not bpy.data.filepath
d=Path(__file__).resolve().parent.parent
with bpy.data.libraries.load(str(d/'sketchfab/NMAX_flat.blend')) as (a,b):b.meshes=['Geo_NMAX']
me=b.meshes[0]
for lyr in me.uv_layers:
 uv=np.empty((len(me.loops),2),'f');lyr.data.foreach_get('uv',uv.ravel())
 mat=np.empty(len(me.polygons),'i');me.polygons.foreach_get('material_index',mat)
 xyz=np.empty((len(me.vertices),3),'f');me.vertices.foreach_get('co',xyz.ravel())
 idx=np.empty(len(me.loops),'i');me.loops.foreach_get('vertex_index',idx)
 for i,m in enumerate(me.materials):
  if 'motor_yamaha_nmax' not in m.name:continue
  where=np.repeat(mat==i,3)
  u=uv[where]
  x=xyz[idx[where]]
  print(m.name,len(u),lyr.name,u.min(axis=0),u.max(axis=0),len(np.unique(u,axis=0)),x.min(axis=0),x.max(axis=0))
  print(np.hstack((x,u))[::len(x)//9].round(3))

