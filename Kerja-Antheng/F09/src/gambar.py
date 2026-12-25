"""Periksa citra tertanam berdasarkan sumber aktual di objek master."""
import bpy, json, hashlib, collections
from pathlib import Path
assert bpy.app.background and not bpy.data.filepath
d=Path(__file__).resolve().parent.parent
bpy.ops.wm.open_mainfile(filepath=str(d/'antheng-final-v10.blend'))
s=bpy.context.scene
materials=set(m for o in s.objects if o.type=='MESH' and o.users_collection[0].name not in ('QA','Ref_Private') for m in o.data.materials if m)
used=collections.defaultdict(list)
for m in [*materials,s.world]:
 if m.node_tree:
  for n in m.node_tree.nodes:
   if n.type in ('TEX_IMAGE','TEX_ENVIRONMENT') and n.image and any(p.is_linked for p in n.outputs):
    used[n.image.name].append(m.name)
allim=[i for i in bpy.data.images if i.source=='FILE' and i.type=='IMAGE']
imgs={}
for i in allim:
 assert i.packed_file and i.size[0] and i.size[1]
 imgs[i.name]=dict(bahan=sorted(set(used[i.name])),sha256=hashlib.sha256(i.packed_file.data).hexdigest(),resolusi=list(i.size),warna=i.colorspace_settings.name)
result=dict(tertanam=len(allim),dengan_node=sum(bool(x['bahan']) for x in imgs.values()),isi_unik=len(set(x['sha256'] for x in imgs.values())),bahan=len(materials),tanpa_node=[x for x,v in imgs.items() if not v['bahan']])
print(result)
result['detail']=imgs
(d/'qa/tekstur10.json').write_text(json.dumps(result,indent=2),encoding='utf8')

