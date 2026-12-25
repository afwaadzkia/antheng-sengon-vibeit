"""Jendela tinjauan ruang indoor. Kamera lokal saja, tanpa menyimpan berkas."""
import bpy
from pathlib import Path
from datetime import datetime
def show_profile():
    win=bpy.context.window_manager.windows[0]
    screen=win.screen
    sc=win.scene
    if not sc.objects.get('CAM_NUANSA'):
        return None
    area=next(a for a in screen.areas if a.type=='VIEW_3D')
    space=area.spaces.active
    space.use_local_camera=True
    space.camera=sc.objects['CAM_NUANSA']
    space.region_3d.view_perspective='CAMERA'
    space.region_3d.view_camera_zoom=2
    space.overlay.show_overlays=False
    opts=bpy.context.preferences.addons['cycles'].preferences
    opts.compute_device_type='OPTIX'
    opts.get_devices()
    for dev in opts.devices:dev.use=dev.type=='OPTIX'
    if any(d.use for d in opts.devices):
        sc.cycles.device='GPU'
        sc.cycles.preview_samples=12
        sc.cycles.use_preview_denoising=True
        space.shading.type='RENDERED'
    else:
        space.shading.type='MATERIAL'
    area.tag_redraw()
    log=Path(__file__).resolve().parent.parent/'qa/jendela10.log'
    log.write_text(f'{datetime.now().isoformat()}\n{bpy.app.version_string}\n{Path(bpy.data.filepath).name}\nKamera lokal {space.camera.name}\nKamera adegan {sc.camera.name}\nMode {space.shading.type}\n',encoding='utf8')
    return None
bpy.app.timers.register(show_profile,first_interval=0.85)

