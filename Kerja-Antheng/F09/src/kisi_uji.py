from pathlib import Path
import bpy,sys
assert bpy.app.background and not bpy.data.filepath
d=Path(__file__).resolve().parent.parent
bpy.ops.wm.open_mainfile(filepath=str(d/'antheng-final-v10.blend'))
s=bpy.context.scene;D=bpy.data
s.render.engine='CYCLES'
p=bpy.context.preferences.addons['cycles'].preferences;p.compute_device_type='OPTIX';p.get_devices()
for dev in p.devices:dev.use=dev.type=='OPTIX'
s.cycles.device='GPU';s.cycles.samples=10;s.cycles.max_bounces=5;s.cycles.use_denoising=True
im=D.images.new('Grid_QA',width=512,height=512);im.generated_type='COLOR_GRID'
for a in ['wood','pebble','concrete']:
 for n in D.materials[a].node_tree.nodes:
  if n.type=='TEX_IMAGE' and 'Diffuse' in n.image.name:n.image=im
s.render.image_settings.file_format='PNG';s.render.resolution_percentage=100;s.render.resolution_x=800;s.render.resolution_y=600
for n in ['PANEL','DETAIL','AKSON_TANGGA']:
 for ob in D.objects['ROOF_MAIN'].children_recursive:ob.hide_render=n=='AKSON_TANGGA'
 s.camera=D.objects['CAM_'+n]
 s.render.filepath=str(d/'qa'/('GRID_'+n+'.png'));bpy.ops.render.render(write_still=True)
print('OK. Dalam memori saja')
