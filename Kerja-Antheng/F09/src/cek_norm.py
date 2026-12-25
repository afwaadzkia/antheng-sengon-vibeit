import bpy,numpy as np
from pathlib import Path
d=Path(__file__).resolve().parent.parent
assert bpy.app.background and not bpy.data.filepath
bpy.ops.wm.open_mainfile(filepath=str(d/'antheng-final-v08.blend'))
for k in ['NMAX','PCX2','CVO','R1','M3','Ninja']:
 me=bpy.data.meshes['Asli_'+k]
 def arr(x,wid,attr,t='f'):
  a=np.empty((len(x),wid),t)
  x.foreach_get(attr,a.ravel());return a
 face=me.polygons
 a=arr(face,1,'area').ravel()
 c=arr(face,3,'center')
 n=arr(face,3,'normal')
 ii=arr(face,1,'material_index','i').ravel()
 nn=arr(me.corner_normals,3,'vector')[arr(face,1,'loop_start','i').ravel()]
 print(k,len(a),a.min(),me.has_custom_normals,'facing+',np.sum(a*(c*n).sum(axis=1))/3,'flipped',np.mean((n*nn).sum(axis=1)<0))
 for j,m in enumerate(me.materials):
  mask=ii==j
  if mask.sum()==0:continue
  if k!='NMAX' and not k=='Ninja':continue
  p=next(x for x in m.node_tree.nodes if x.type=='BSDF_PRINCIPLED')
  print(m.name,mask.sum(),np.round(c[mask].min(axis=0),2),np.round(c[mask].max(axis=0),2),'mean', np.round(n[mask].mean(axis=0),2),'vert',np.round(nn[mask].mean(axis=0),2),'metal',p.inputs['Metallic'].default_value,'n',p.inputs['Normal'].is_linked,'t',p.inputs['Transmission Weight'].default_value)

