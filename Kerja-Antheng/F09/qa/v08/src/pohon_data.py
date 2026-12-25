from pathlib import Path
import json,numpy as np
base=Path(__file__).resolve().parent.parent/'polyhaven'
def arrays(n):
 d=base/n
 g=json.loads((d/(n+'.gltf')).read_bytes())
 f=np.memmap(d/(n+'.bin'),mode='r',dtype='uint8')
 def read(k):
  a=g['accessors'][k];b=g['bufferViews'][a['bufferView']]
  return np.frombuffer(f,dtype={5126:'<f4',5125:'<u4',5123:'<u2'}[a['componentType']],offset=b.get('byteOffset',0)+a.get('byteOffset',0),count=a['count']*{'SCALAR':1,'VEC2':2,'VEC3':3}[a['type']]).reshape(a['count'],-1)
 for p in g['meshes'][0]['primitives']:
  a=p['attributes']
  mat=g['materials'][p['material']]
  yield mat['name'],read(a['POSITION']),read(a['TEXCOORD_0']),read(p['indices']).reshape(-1,3)
if __name__=='__main__':
 for n in ('jacaranda_tree','tree_small_02','island_tree_01'):
  for name,pt,uv,f in arrays(n):
   print(name,pt.shape,f.shape,pt.min(axis=0).round(3),pt.max(axis=0).round(3))
   if 'leaves' in name:print(f[:9].ravel(),uv.min(axis=0),uv.max(axis=0))

