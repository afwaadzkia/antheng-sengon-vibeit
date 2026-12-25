import numpy as np,bpy
from pathlib import Path
assert bpy.app.background and not bpy.data.filepath
d=Path(__file__).resolve().parent.parent
bpy.ops.wm.open_mainfile(filepath=str(d/'antheng-final-v09.blend'))
for k in ['NMAX','Ninja','PCX2','R1','CVO','M3']:
 m=bpy.data.meshes['Asli_'+k];n=len(m.polygons)
 assert n*3==len(m.loops)
 verts=np.empty((len(m.vertices),3),'f');m.vertices.foreach_get('co',verts.ravel())
 _,i=np.unique(verts,axis=0,return_inverse=True)
 faces=np.empty((n,3),'i');m.loops.foreach_get('vertex_index',faces.ravel())
 a,b,c=np.sort(i[faces],axis=1).T;ss=len(i)
 _,idx,ct=np.unique((a*ss+b)*ss+c,return_index=True,return_counts=True)
 print(k,n, len(idx), np.unique(ct,return_counts=True),idx[:7])
 if k=='NMAX':
  xyz=verts[faces[np.sort(idx)]]
  print(np.sum(np.cross(xyz[:,1]-xyz[:,0],xyz[:,2]-xyz[:,0])*xyz[:,0])/6)
  print(np.mean(np.sum(np.cross(xyz[:,1]-xyz[:,0],xyz[:,2]-xyz[:,0])[:,:1]*xyz[:,0,:1],axis=1)>0))

