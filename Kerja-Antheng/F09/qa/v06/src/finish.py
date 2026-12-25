import bmesh,collections
def visible(o):
 return o.users_collection[0].name not in ('Camera','Lighting','Ref_Private','QA')
def check():
 rows=[]
 for me in set(o.data for o in s.objects if o.type=='MESH' and visible(o)):
  bm=bmesh.new();bm.from_mesh(me)
  bad=sum(not e.is_manifold for e in bm.edges)
  rev=sum(e.is_manifold and not e.is_contiguous for e in bm.edges)
  zero=sum(f.calc_area()<1e-11 for f in bm.faces)
  dup=len(bm.faces)-len({tuple(sorted(tuple(round(f,6) for f in v.co) for v in face.verts)) for face in bm.faces})
  # volume bertanda untuk tiap komponen
  neg=0
  for fa in bm.faces:
   if fa.tag:continue
   todo=[fa];vol=0
   while todo:
    ff=todo.pop()
    if ff.tag:continue
    ff.tag=True
    vol+=ff.normal.dot(ff.verts[0].co)*ff.calc_area()/3
    for e in ff.edges:
     for f in e.link_faces:
      if not f.tag:todo.append(f)
   if vol< -1e-9:neg+=1
  rows.append([me.name,len(bm.faces),bad,rev,zero,dup,neg])
  if bad+rev+zero+dup+neg:print('TOPO',rows[-1],flush=True)
  bm.free()
 with open(qa/('topologi-'+mode+'.csv'),'w',newline='') as f:
  w=csv.writer(f);w.writerow(['Mesh','Muka','Tepi terbuka atau nonmanifold','Arah tepi','Luas nol','Ganda','Volume negatif']);w.writerows(sorted(rows))
def export(file):
 bpy.ops.object.select_all(action='DESELECT')
 for o in s.objects:
  if visible(o):o.select_set(True)
 bpy.ops.export_scene.gltf(filepath=str(file),export_format='GLB',use_selection=True,export_yup=True,export_animations=False,export_extras=False,export_cameras=False,export_lights=False,export_apply=False,export_image_format='JPEG',export_jpeg_quality=86)
 print('GLB',file.stat().st_size,flush=True)
def lite():
 for o in list(s.objects):
  if o.type!='MESH' or not visible(o):continue
  if o.name.startswith('Alur_'):
   D.objects.remove(o,do_unlink=True);continue
  o.modifiers.clear()
  if o.data in proxies:
   if proxies[o.data]==None:D.objects.remove(o,do_unlink=True);continue
   o.data=proxies[o.data]
 for m in ['wood','concrete','pebble']:
  tr=mats[m].node_tree
  for n in list(tr.nodes):
   if n.type=='BUMP':tr.nodes.remove(n)
 for me in list(D.meshes):
  if me.users==0:D.meshes.remove(me)
for n in ['Ref_Private','QA']:C[n].hide_viewport=True
bpy.context.view_layer.update()
if mode=='tesparkir':
 check()
 for n in ['PARKIR','MOBIL','CVO','PARKIR_DUA','PINTU_SERONG']:render(n,'cek06_'+n,840,8,False,qa)
 lite();export(qa/'taman06.glb')
 for n in ['PARKIR','MOBIL']:render(n,'lite06_'+n,760,7,False,qa)
elif mode=='tesatap':
 for n in ['ISO','DAPUR','TANGGA','PONDASI','AKSON_TANGGA','ATAP','ARAH_TURUN']:render(n,'test06_'+n,800,7,n=='AKSON_TANGGA',qa)
elif mode=='undak':
 for n in ['TOP','AKSON_TANGGA','ARAH_TURUN','TANGGA','CASHIER','ISO']:render(n,'undak_'+n,840,6,n in ['ISO','TOP','AKSON_TANGGA'],qa)
elif mode=='pintu':
 for n in ['PINTU','ENTRY','KELUAR','ISO']:render(n,'cek_'+n,832,7,n=='ISO',qa)
elif mode=='lihat':
 for n in ['ISO','TOP','SELASAR','COURT','CASHIER','STEEL','SAMBUNG','DALAM','TAPAK','WHITE']:render(n,'v04_'+n,960,9,n in ['ISO','TOP','TAPAK'],qa)
elif mode=='diagnose':
 check();lite();export(qa/'uji.glb')
else:exec(compile((src/'deliver.py').read_text(encoding='utf-8-sig'),'deliver.py','exec'))
