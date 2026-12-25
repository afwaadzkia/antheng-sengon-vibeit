"""Render sudut tur dalam ukuran layar penuh dari master v10. Master hanya dibaca, tidak pernah disimpan."""
import bpy, sys, time
from pathlib import Path
here = Path(__file__).resolve().parent
master = here.parent.parent / 'F09/antheng-final-v10.blend'
before = (master.stat().st_size, master.stat().st_mtime_ns)
prefs = bpy.context.preferences.addons['cycles'].preferences
prefs.compute_device_type = 'OPTIX'
prefs.get_devices()
for d in prefs.devices: d.use = d.type == 'OPTIX'
bpy.ops.wm.open_mainfile(filepath=str(master))
s = bpy.context.scene
s.cycles.device = 'GPU'
s.render.use_persistent_data = True
s.render.resolution_percentage = 100
s.render.resolution_x, s.render.resolution_y = 1920, 1440
s.render.image_settings.file_format = 'PNG'
for name in sys.argv[sys.argv.index('--') + 1:]:
    out = here / 'png' / f'{name}.png'
    if out.exists(): continue
    s.camera = bpy.data.objects['CAM_' + name]
    s.cycles.samples = 40
    s.render.filepath = str(out)
    t = time.time()
    bpy.ops.render.render(write_still=True)
    print('SELESAI', name, round(time.time() - t), 'detik', flush=True)
assert before == (master.stat().st_size, master.stat().st_mtime_ns), 'Master berubah'
print('MASTER UTUH', flush=True)
