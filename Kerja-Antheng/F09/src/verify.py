"""Pemeriksaan terisolasi, mulai dengan --background --factory-startup."""
import bpy,sys,struct,json,csv,math,collections
from mathutils import Vector as V
from pathlib import Path
assert bpy.app.background and not bpy.data.filepath
d=Path(__file__).resolve().parent.parent;q=d/'qa'
manifest=json.loads((d/'scene.json').read_text(encoding='utf-8-sig'))
model=d/manifest['model'];v='v%02d'%manifest['version']
tag_web=model.stem.split('-')[-1]
master=d/f'antheng-final-{v}.blend';raw=model.read_bytes()
assert struct.unpack_from('<4sII',raw)==(b'glTF',2,len(raw))
gl=json.loads(raw[20:20+struct.unpack_from('<I',raw,12)[0]])
names=[x['name'] for x in gl['nodes']]
assert len(names)==len(set(names))
def tris(m):
 return sum(gl['accessors'][p['indices']]['count']//3 for p in m['primitives'])
contracts=['AREA_A','AREA_B','HIT_A','HIT_B','ROOF_MAIN','LANDMARK_CASHIER']
assert all(names.count(k)==1 for k in contracts)
assert not any('uri' in item for item in gl['images']+gl['buffers'])
assert not any(t in json.dumps(gl).encode() for t in [b':\\',b'file://',b'http:',b'https:',b'AFWA',b'Ref_Private',b'Alternatif_',b'TikTok',b'Instagram',b'users/',b'Users/'])
assert not gl.get('cameras') and not gl.get('animations')
assert manifest['mode']=='demo' and manifest['illustrative'] is True and manifest['landmarks']==[dict(label='Kasir',node='LANDMARK_CASHIER',bookable=False)]
assert [a['area_id'] for a in manifest['areas']]==['area-a','area-b']
assert [a['group_node'] for a in manifest['areas']]==contracts[:2]
assert [a['hit_node'] for a in manifest['areas']]==contracts[2:4]
assert manifest['roof_node']==contracts[4]
metrics={'versi':v,'bytes':len(raw),'MB':len(raw)/1e6,'nodes':len(names),'mesh':len(gl['meshes']),'primitif_unik':sum(len(m['primitives']) for m in gl['meshes']),'material':len(gl['materials']),'tri_unik':sum(map(tris,gl['meshes'])),'tri_tampil':sum(tris(gl['meshes'][n['mesh']]) for n in gl['nodes'] if 'mesh' in n),'images':gl['images'],'extensions':gl.get('extensionsUsed'),'kontrak':{k:names.count(k) for k in contracts}}
def log(n,o):
 (q/(n+'.json')).write_text(json.dumps(o,indent=2,ensure_ascii=False),encoding='utf8')
log('glb',metrics)
print('METRIK',metrics,flush=True)
log('daftar-node',names)
def pick(label):
 bpy.context.view_layer.update()
 D=bpy.data;hits=[D.objects[n] for n in contracts[2:4]]
 assert all(o.type=='MESH' and o.data.polygons and all(p.normal.z>.99 for p in o.data.polygons) for o in hits)
 def cast(x,y):
  ids=[]
  for i,o in enumerate(hits):
   pt=o.matrix_world.inverted()@V((x,y,9))
   if o.ray_cast(pt,V((0,0,-1)))[0]:ids.append(manifest['areas'][i]['area_id'])
  return ','.join(ids) or '-'
 cases=[]
 def trial(n,x,y,e):
  a=cast(x,y)
  cases.append([n,round(x,4),round(y,4),e,a,'lulus' if e==a else 'gagal'])
 for x,y,id in [(-1.78,18,'area-a'),(1.17,5.95,'area-b')]:
  for j,(a,b) in enumerate([(0,0),(-.954,.59),(.954,.59),(-.954,-.59),(.954,-.59)]):
   trial(id+'-'+str(j),x+a,y+b,id)
 for n,x,y in [('Kasir',-15.79,5.81),('Antre',-13.9,5.81),('Masuk',0,.14),('Pintu',-2,1.39),('Luar',30,-1),('Dapur',-21,5),('Koridor',-21,12.03),('Tangga',-13.5,11.86),('Tangga_bawah',-13.67,12.14),('CVO',3.84,-2.15),('BMW',-20.04,-2.19),('Ninja',5.8,-2.06),('Ruang dalam',-22,18),('Sofa indoor',-24.92,16.84),('Meja indoor',-24.023,16.835),('Ambang indoor',-19.1,22.82),('Kursi jendela',-20.13,17.8),('Bangku ujung selasar',-15.72,30.44),('Jalur selasar',-15,19),('Melintang',0,18),('Parkir',0,-2),('Lorong belakang',-11.43,29.04)]:
  trial(n,x,y,'-')
 for n,x,y in [('Belakang',-11.43,30.04),('Selasar',-17.43,14.7)]:
  trial(n,x,y,'area-b')
 for i,o in enumerate(hits):
  for j,p in enumerate(o.data.polygons):
   pt=o.matrix_world@p.center
   trial(o.name+'-'+str(j),pt.x,pt.y,manifest['areas'][i]['area_id'])
   vs=[o.matrix_world@o.data.vertices[k].co for k in p.vertices]
   assert not (min(p.x for p in vs)<-13 and min(p.y for p in vs)<13.2),o
 with open(q/f'ray-{label}.csv','w',newline='') as f:
  w=csv.writer(f);w.writerow(['zona','x','y','harapan','aktual','status']);w.writerows(cases)
 failed=[a for a in cases if a[-1]=='gagal']
 print('RAY',label,len(cases),failed,flush=True)
 return [len(cases),failed]
def inspect(tag):
 D=bpy.data;s=bpy.context.scene
 bpy.context.view_layer.update()
 k=D.objects['LANDMARK_CASHIER'];r=D.objects['ROOF_MAIN']
 assert all(n in D.objects for n in contracts)
 for name in ['Skin_Steel','Penutup_sel','Dapur_tutup','Tutup_indoor','Kanopi_bordes','Bidang_putih_1']:
  assert D.objects[name] in r.children_recursive
 def bottom(obj):
  return min((obj.matrix_world@V(v)).z for v in obj.bound_box)
 def top(obj):
  return max((obj.matrix_world@V(v)).z for v in obj.bound_box)
 zz=[round(top(D.objects[n]),3) for n in ('Bordes_ujung_kasir','Anak_tangga_1','Anak_tangga_2','Jalur_turun')]
 assert zz==[0,-.16,-.32,-.48],zz
 print('Elevasi',tag,zz)
 for k0 in ['Motor_Ninja_0','Motor_Ninja_1','Motor_CVO_0','Mobil_M3_0']:
  assert abs(bottom(D.objects[k0]))<.001
 print('Ban dan atap',tag,'OK')
 assert set(k.children_recursive).isdisjoint(r.children_recursive)
 assert not any(o.name.startswith(('Tiang_antre','Column_','HIT_','Dapur_pemisah')) for o in r.children_recursive)
 assert any(o.name.startswith('Kipas_gantung') for o in r.children_recursive)
 assert all(D.objects.get(n) is not None for n in ('Interior_opsional_U11','Meja_U11_00','Sofa_U11_00','Relief_bukit_konsep_U11','Meja_jendela_U11','Bilah_muka_kasir','Kredensa_kasir_U11','Ambang_cahaya_U11'))
 assert D.objects['Kap_U11_00'] in r.children_recursive
 assert D.objects['Meja_U11_00'] not in r.children_recursive
 assert D.objects['Interior_opsional_U11'].parent is None
 assert all(D.objects[h].parent==None for h in contracts[2:4])
 assert not any('HIT_' in o.name for o in k.children_recursive)
 metrics={'versi':bpy.app.version_string,'scene':s.name,'anak_atap':len(r.children_recursive),'kasir':list(k.matrix_world.translation),'objek':len(s.objects),'bahan':[m.name for m in D.materials if m.users],'tekstur':[(i.name,list(i.size),bool(i.packed_file)) for i in D.images if i.type=='IMAGE' and i.source=='FILE'],'ray':pick(tag)}
 pa,pb=[D.objects[n].children_recursive for n in contracts[:2]]
 shared=set(o.data for o in pa)&set(o.data for o in pb)
 assert shared
 common=next(me for me in shared if me and me.materials)
 a=next(o for o in pa if o.data==common);b=next(o for o in pb if o.data==common)
 orig=b.material_slots[0].material
 a.material_slots[0].link='OBJECT';a.material_slots[0].material=orig.copy()
 assert b.material_slots[0].material==orig and a.material_slots[0].material!=orig
 a.material_slots[0].link='DATA'
 metrics['isolasi_sorot']=[a.name,b.name]
 assert all(x[2] for x in metrics['tekstur'])
 if tag!='impor':
  assert s.camera.name=='CAM_ISO' and s.camera.data.type=='ORTHO'
  metrics['kamera']=[o.name for o in s.objects if o.type=='CAMERA']
  if tag=='master':
   assert not bpy.context.view_layer.layer_collection.children['ATAP - tampilkan atau sembunyikan'].hide_viewport
   assert not any(o.hide_get() or o.hide_render for o in r.children_recursive if o.type=='MESH')
   log('kamera',{o.name:dict(lokasi=list(o.location),euler=list(o.rotation_euler),mm=o.data.lens,ortho=o.data.ortho_scale) for o in s.objects if o.type=='CAMERA'})
 log('cek-'+tag,metrics)
for file,tag in [(d.parent/'F03'/'antheng-blockout-v11.blend','blok'),(master,'master'),(d/f'antheng-web-{tag_web}.blend','web')]:
 bpy.ops.wm.open_mainfile(filepath=str(file))
 if tag=='blok':
  assert all(n in bpy.data.objects for n in contracts)
  log('blok',dict(objects=len(bpy.data.objects),cam=bpy.context.scene.camera.name,roof=len(bpy.data.objects['ROOF_MAIN'].children_recursive)))
 else:inspect(tag)
bpy.ops.wm.read_factory_settings(use_empty=True)
assert not bpy.data.objects
bpy.ops.import_scene.gltf(filepath=str(model))
D=bpy.data;s=bpy.context.scene
inspect('impor')
assert (D.objects['LANDMARK_CASHIER'].matrix_world.translation-V((-15.79,5.81,0))).length<.001
assert abs(max((D.objects['Teras_depan'].matrix_world@v.co).z for v in D.objects['Teras_depan'].data.vertices))<.0001
for n in contracts[2:4]:
 o=D.objects[n];o.hide_render=True;o.display_type='WIRE'
if not (q/f'impor-{tag_web}.blend').exists():bpy.ops.wm.save_as_mainfile(filepath=str(q/f'impor-{tag_web}.blend'),compress=True)
if '--data-only' in sys.argv:sys.exit(0)
# Kamera studio diambil setelah impor mandiri dan pengujian mesh.
with D.libraries.load(str(master)) as (a,b):
 b.collections=['Camera','Lighting'];b.worlds=['Langit']
for c in b.collections:s.collection.children.link(c)
s.world=b.worlds[0];s.render.engine='CYCLES'
s.view_settings.view_transform='AgX';s.view_settings.look='AgX - Medium High Contrast'
pref=bpy.context.preferences.addons['cycles'].preferences;pref.compute_device_type='OPTIX';pref.get_devices()
for dev in pref.devices:dev.use=dev.type=='OPTIX'
s.cycles.device='GPU';s.cycles.samples=15;s.cycles.use_denoising=True;s.cycles.max_bounces=6
def draw(name,cam,w):
 s.camera=D.objects['CAM_'+cam];s.render.image_settings.file_format='PNG';s.render.resolution_percentage=100;s.render.resolution_x=w;s.render.resolution_y=w*3//4;s.render.filepath=str(q/(name+'.png'));bpy.ops.render.render(write_still=True)
for o in D.objects['ROOF_MAIN'].children_recursive:o.hide_render=True
for o in D.collections['Lighting'].objects:
 if o.name.startswith(('Pantul_','Kisi')) and not o.name.startswith('Pantul_jalan_'):o.hide_render=True
draw('GLB_ISO','ISO',1600)
draw('GLB_TOP','TOP',1120)
for k,c in [('HIT_A',(.015,.35,.72,1)),('HIT_B',(.88,.16,.05,1))]:
 o=D.objects[k];o.hide_render=False;o.location.z+=1.03
 m=D.materials.new(k);m.use_nodes=True
 sh=next(n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED')
 sh.inputs['Base Color'].default_value=c;sh.inputs['Emission Color'].default_value=c;sh.inputs['Emission Strength'].default_value=.35
 o.data.materials.clear();o.data.materials.append(m)
draw('HIT','TOP',1320)
print('QA DONE')
