import bpy,sys
from pathlib import Path
from mathutils.bvhtree import BVHTree
from mathutils import Vector as V
assert bpy.app.background and not bpy.data.filepath
d=Path(__file__).resolve().parent.parent
ver=sys.argv[-1]
bpy.ops.wm.open_mainfile(filepath=str(d/f'antheng-final-{ver}.blend'))
bpy.context.view_layer.update()
ns=[o for o in bpy.data.objects if o.type=='MESH' and o.name.startswith(('Motor_','Mobil_','Tree_Jalan','Tree_Ramping_2','Tree_Ramping_3','Dudukan_jalan'))]
bs={}
for o in ns:
 vs=[o.matrix_world@v.co for v in o.data.vertices]
 bs[o]=BVHTree.FromPolygons(vs,[p.vertices[:] for p in o.data.polygons])
 print(o.name,[tuple(round(f(v[j] for v in vs),4) for f in (min,max)) for j in range(3)])
for i,o in enumerate(ns):
 for n in ns[:i]:
  overlaps=bs[o].overlap(bs[n])
  if overlaps:print('BENTURAN',o.name,n.name,len(overlaps))
print('SELESAI')
