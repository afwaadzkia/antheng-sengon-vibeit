"""Validasi lintasan dan penutup, pengukuran koordinat simulasi di dua berkas terpisah."""
import bpy, math, json
from mathutils import Vector as V
from pathlib import Path
assert bpy.app.background and not bpy.data.filepath
d=Path(__file__).resolve().parent.parent
def calc(file):
 bpy.ops.wm.open_mainfile(filepath=str(file))
 s=bpy.context.scene;D=bpy.data
 bpy.context.view_layer.update()
 obs=D.objects
 assert not any(o.matrix_world.to_3x3().determinant()<0 for o in s.objects if o.type=='MESH')
 loose=[]
 for me in {o.data for o in s.objects if o.type=='MESH'}:
  import numpy as np
  idx=np.empty(len(me.loops),dtype=np.int32);me.loops.foreach_get('vertex_index',idx)
  used=np.count_nonzero(np.bincount(idx,minlength=len(me.vertices)))
  if used!=len(me.vertices):loose.append([me.name,int(len(me.vertices)-used)])
 r=obs['ROOF_MAIN']
 def height(x,y,group):
  ret=[]
  for ob in group:
   if ob.type!='MESH':continue
   inv=ob.matrix_world.inverted()
   a,b,c,k=ob.ray_cast(inv@V((x,y,10)),inv.to_3x3()@V((0,0,-1)))
   if a:ret.append([round((ob.matrix_world@b).z,4),ob.name])
  return max(ret,default=[None,None])
 samples={'utama depan':(3,4),'kasir':(-15.79,5.81),'dapur':(-21.2,5),'balik tangga':(-13.52,11.69),'koridor':(-20.47,12),'selasar':(-15.5,15.4),'ruang tamu':(-23.48,17.23),'semi belakang':(4.21,28.56),'outdoor':(0,18.1),'parkir':(1,-1)}
 roof={k:height(x,y,r.children_recursive) for k,(x,y) in samples.items()}
 for k,(z,n) in roof.items():assert (z is None)==(k in ('outdoor','parkir')),(k,z,n)
 stairs=[]
 a=math.radians(31)
 for t in [-.17,.16,.48,.78]:
  x=-13.42-math.sin(a)*t;y=11.73+math.cos(a)*t
  group=list(obs['Turun_kasir_ke_selasar'].children_recursive)+[obs['Jalur_turun']]
  stairs.append([round(x,3),round(y,3),*height(x,y,group)])
 assert [p[2] for p in stairs]==[0,-.16,-.32,-.48],stairs
 return dict(atap=roof,urutan_turun=stairs,titik_lepas=loose,skala_negatif=0)
out={p.name:calc(p) for p in [d/'antheng-final-v10.blend',d/'qa/impor-v10b.blend']}
(d/'qa/arah.json').write_text(json.dumps(out,indent=2))
print(out)
