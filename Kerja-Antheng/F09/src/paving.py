from pathlib import Path
import bpy
from mathutils import Vector as V
assert bpy.app.background and not bpy.data.filepath
d=Path(__file__).resolve().parent.parent
bpy.ops.wm.open_mainfile(filepath=str(d/'antheng-final-v10.blend'))
s=bpy.context.scene
p=bpy.context.preferences.addons['cycles'].preferences;p.compute_device_type='OPTIX';p.get_devices()
for dev in p.devices:dev.use=dev.type=='OPTIX'
s.cycles.device='GPU';s.cycles.samples=16;s.cycles.use_denoising=True
s.render.image_settings.file_format='PNG';s.render.resolution_percentage=100;s.render.resolution_x=900;s.render.resolution_y=850
cam=bpy.data.objects['CAM_COURT'];s.camera=cam
cam.location=(-14.52,18.93,1.13);cam.rotation_euler=(V((8,18.86,-.56))-cam.location).to_track_quat('-Z','Y').to_euler()
cam.data.lens=29
s.render.filepath=str(d/'qa'/'TT-H01-recul.png');bpy.ops.render.render(write_still=True)
