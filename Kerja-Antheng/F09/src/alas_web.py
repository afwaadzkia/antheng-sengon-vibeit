"""Koreksi hanya geometri ringan setelah simulasi blok kaki lurus disederhanakan."""
import bpy, json
from pathlib import Path
from mathutils import Matrix
d=Path(__file__).resolve().parent.parent
assert bpy.app.background and not bpy.data.filepath
file=d/'antheng-web-v10b.blend'
model=d/'models/antheng-v10b.glb'
assert not file.exists() and not model.exists()
bpy.ops.wm.open_mainfile(filepath=str(d/'antheng-web-v10.blend'))
s=bpy.context.scene
data={}
for n in ('Kursi_U11_00_1','Tinggi_U11_00'):
 ob=bpy.data.objects[n]
 me=ob.data
 bottom=min(v.co.z for v in me.vertices)
 assert 0<bottom<.002
 me.transform(Matrix.Translation((0,0,-bottom)))
 me.update()
 data[me.name]=dict(dz=-bottom,minimum=min(v.co.z for v in me.vertices),salinan=sum(o.data==me for o in s.objects))
bpy.context.view_layer.update()
bpy.ops.wm.save_as_mainfile(filepath=str(file),compress=True)
bpy.ops.object.select_all(action='DESELECT')
for o in s.objects:
 if o.users_collection[0].name not in ('Camera','Lighting','QA','Ref_Private'):o.select_set(True)
bpy.ops.export_scene.gltf(filepath=str(model),export_format='GLB',use_selection=True,export_yup=True,export_animations=False,export_extras=False,export_cameras=False,export_lights=False,export_apply=False,export_image_format='JPEG',export_jpeg_quality=86)
data['byte']=model.stat().st_size
(d/'qa/alas10.json').write_text(json.dumps(data,indent=2))
print(data)

