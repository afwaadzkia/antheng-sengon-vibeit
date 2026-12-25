import bpy,numpy as np
from pathlib import Path
d=Path(__file__).resolve().parent.parent
for n in ['NMAX','R1','PCX2']:
 with bpy.data.libraries.load(str(d/'sketchfab'/(n+'_flat.blend'))) as (a,b):b.meshes=['Geo_'+n]
 me=b.meshes[0]
 print(n,[l.name for l in me.uv_layers])
 v=np.zeros((len(me.vertices)*3,),'f');me.vertices.foreach_get('co',v);v=v.reshape(-1,3)
 inds=np.array([f.material_index for f in me.polygons])
 verts=np.array([f.vertices[0] for f in me.polygons])
 for k,m in enumerate(me.materials):
  if (inds==k).sum()<50:continue
  vv=v[verts[inds==k]]
  print(m.name,len(vv),vv.min(0).round(2),vv.max(0).round(2))
  if n=='NMAX' and 'motor_' in m.name:
   for t in m.node_tree.nodes:
    if t.type=='TEX_IMAGE':
     im=t.image
     (d/'qa'/im.name).write_bytes(im.packed_file.data)
     print([(l.from_node.type,l.to_node.type,l.from_socket.name,l.to_socket.name) for l in m.node_tree.links])

