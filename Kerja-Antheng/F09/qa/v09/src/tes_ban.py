import bpy,sys
from pathlib import Path
from mathutils.bvhtree import BVHTree
from mathutils import Vector as V
assert bpy.app.background and not bpy.data.filepath
d=Path(__file__).resolve().parent.parent
ver=sys.argv[-1]
bpy.ops.wm.open_mainfile(filepath=str(d/f'antheng-final-{ver}.blend'))
bpy.context.view_layer.update()
import numpy as np
ns=[o for o in bpy.data.objects if o.type=='MESH' and o.name.startswith(('Motor_','Mobil_','Tree_Jalan','Tree_Ramping_2','Tree_Ramping_3','Dudukan_jalan'))]
bs={}
for o in ns:
 m=o.data;arr=np.empty(len(m.vertices)*3,'f');m.vertices.foreach_get('co',arr)
 vs=arr.reshape(-1,3)@np.array(o.matrix_world)[:3,:3].T+np.array(o.matrix_world.translation)
 m.calc_loop_triangles();tri=np.empty(len(m.loop_triangles)*3,'i');m.loop_triangles.foreach_get('vertices',tri)
 ids=tri.reshape(-1,3)
 if o.name.startswith('Tree_'):ids=ids[vs[ids,2].min(axis=1)<1.48]
 bs[o]=BVHTree.FromPolygons(vs.tolist(),ids.tolist(),all_triangles=True)
 print(o.name,vs.min(0).round(4),vs.max(0).round(4),flush=True)
for i,o in enumerate(ns):
 for n in ns[:i]:
  overlaps=bs[o].overlap(bs[n])
  if overlaps:print('BENTURAN',o.name,n.name,len(overlaps))
print('SELESAI')
