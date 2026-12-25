# Simpan master sebelum mengurangi detail. Seluruh pekerjaan dalam proses terisolasi.
def log(name,data):
 (qa/(name+'.json')).write_text(json.dumps(data,indent=2,ensure_ascii=False),encoding='utf8')
def metric():
 meshes=[o.data for o in s.objects if visible(o) and o.type=='MESH']
 tri={me:sum(len(p.vertices)-2 for p in me.polygons) for me in set(meshes)}
 return dict(objek=len(meshes),mesh=len(tri),tris_dasar_unik=sum(tri.values()),tris_dasar_tampil=sum(tri[k] for k in meshes),bahan=len(set(m for me in meshes for m in me.materials)),gambar={i.name:list(i.size) for i in D.images if i.packed_file})
def contact():
 data=[];boxes=[]
 for o in s.objects:
  if o.type!='MESH' or not visible(o):continue
  if not o.name.startswith(('Table_','Chair_','Stool_','Tiang_antre','Tiang_depan','Tiang_akses','Tree_','Column_','Papan_dua','Dudukan_jalan','Bangku_depan','Mobil_','Motor_','Kasir_tujuh')):continue
  lo=min(v.co.z for v in o.data.vertices)*o.scale.z+o.matrix_world.translation.z
  x,y,z=o.matrix_world.translation
  expected=0
  if o.name.startswith(('Tree_','Table_','Chair_','Column_')):
   if y>D0+court_width and x>=X:expected=T
   elif X+J<x<Y-J and D0<y<D0+court_width:expected=G
  if y>D0:expected-=front_rise
  data.append([o.name,x,y,expected,lo,round(lo-expected,6)])
  if o.name.startswith(('Chair_','Table_','Column_','Tiang_depan','Stool_','Papan_dua','Tiang_antre','Bangku_depan','Kasir_tujuh','Mobil_','Motor_')):
   bb=[o.matrix_world@V(c) for c in o.bound_box]
   boxes.append((o.name,[(min(v[i] for v in bb),max(v[i] for v in bb)) for i in range(3)]))
 with open(qa/'kontak.csv','w',newline='') as f:
  w=csv.writer(f);w.writerow(['objek','x','y','lantai','kaki','selisih']);w.writerows(data)
 overlap=[]
 for i,(na,a) in enumerate(boxes):
  for nb,b in boxes[i+1:]:
   if all(min(r,v)-max(l,u)>.001 for (l,r),(u,v) in zip(a,b)):overlap.append((na,nb))
 log('cek-kontak',dict(n=len(data),beda=[r for r in data if abs(r[-1])>.001],irisan=overlap))
def rig():
 orig=R.location.copy();col=cols[1];fan=D.objects['Kipas_gantung_3']
 def z(o):return round(o.matrix_world.translation.z,3)
 def state():
  bpy.context.view_layer.update()
  return {o.name:(z(o),o.hide_render) for o in [fan,col,D.objects['Ceiling'] if 'Ceiling' in D.objects else D.objects['Plafon_putih'],D.objects['Kisi_pijar'],D.objects['Kasir_tujuh_panel'],D.objects['HIT_A'],D.objects['HIT_B']]}
 roofstate(False);data=[state()];R.location.z+=6;data.append(state());R.location=orig;roofstate(True);data.append(state());roofstate(False)
 log('gerak-atap',data)
def uvcheck():
 out=[]
 for me in {o.data for o in s.objects if o.type=='MESH' and visible(o)}:
  if not me.uv_layers:continue
  u=me.uv_layers.active.data;rat=[]
  for f in me.polygons:
   if me.materials[f.material_index].name not in ('pebble','wood','concrete'):continue
   for i,l in enumerate(f.loop_indices):
    q=f.loop_indices[i-1];w=(me.vertices[me.loops[l].vertex_index].co-me.vertices[me.loops[q].vertex_index].co).length
    if w>.00001:rat.append((u[l].uv-u[q].uv).length/w)
  if rat:out.append([me.name,round(min(rat),4),round(max(rat),4)])
 log('uv',out)
def night():
 for cn in list(bg.inputs[0].links):s.world.node_tree.links.remove(cn)
 sun.data.energy=.14;fill.data.energy=73;bg.inputs[0].default_value=(.12,.18,.36,1);bg.inputs[1].default_value=.23
 for o in C['Lighting'].objects:
  if o.name.startswith('Pantul_'):o.data.energy*=.39;o.data.color=(1,.71,.46)
 key.data.energy=190
 for m,w in [('warm',7),('diffuser',4)]:shader(mats[m]).inputs['Emission Strength'].default_value=w
 for i in range(3):
  for x in [L+.4,U-.4]:
   x,y=court(x,3+8.6*i);y+=D0
   light('Sorot_malam','AREA',(x,y,3.09),(x*.66,y,0),68,1,(1,.8,.52))
 render('NUANSA','MALAM_INDOOR',1460,27)
 render('SELASAR','MALAM_GALERI',1200,20)
 render('CASHIER','MALAM_KASIR',1120,24)
 render('COURT','MALAM_HALAMAN',1120,24)
 render('ISO','MALAM',1200,24)
check();contact();rig();uvcheck()
log('master',metric())
if mode=='audit':sys.exit(0)
roofstate(False)
switch=D.collections.new('ATAP - tampilkan atau sembunyikan')
s.collection.children.link(switch)
for col in ['Architecture','Fixtures']:
 sub=D.collections.new('Atap_'+col)
 switch.children.link(sub)
 for ob in R.children_recursive:
  if ob.users_collection[0].name==col:
   C[col].objects.unlink(ob);sub.objects.link(ob)
s['PETUNJUK']='Simulasi · Tidak memesan tempat di warung. ATAP untuk visibilitas. ROOF_MAIN untuk mengangkat Z. Kajian ruang dalam masih sementara.'
s['REFERENSI']='Sketsa posisi tim 25-12-2026, TT-H01 H02 T01 T03 K01. Parameter di src/parameter.json'
bpy.context.view_layer.update()
vlay=bpy.context.view_layer.layer_collection.children[switch.name]
vlay.hide_viewport=False
save(master)
vlay.hide_viewport=False
bpy.context.view_layer.update()
lite()
log('ringan',metric())
save(webfile)
export(glb)
if mode=='final':
 bpy.ops.wm.open_mainfile(filepath=str(master))
 s=bpy.context.scene;D=bpy.data
 R=D.objects['ROOF_MAIN'];C=D.collections;mats=D.materials
 sun=D.objects['Pagi'];fill=D.objects['Pantul'];key=D.objects['Kisi']
 bg=next(n for n in s.world.node_tree.nodes if n.type=='BACKGROUND')
 gpu()
 bpy.context.view_layer.layer_collection.children['ATAP - tampilkan atau sembunyikan'].hide_viewport=False
 render('ISO','TERBUKA',1600,38,True)
 s.render.image_settings.file_format='WEBP';s.render.image_settings.quality=95
 D.images['Render Result'].save_render(str(glb.with_suffix('.webp')),scene=s)
 render('ISO','TERTUTUP',1600,28)
 for n in ['NUANSA','DUDUK','JENDELA','RELIEF','AMBANG_INDOOR','CASA','MEJA_KOPI','SUDUT_TERAS','GALERI','RINCIAN','BATAS_DAPUR','DALAM']:
  render(n,n,1600 if n in ('NUANSA','DUDUK','DALAM') else 1200,24 if n in ('NUANSA','DUDUK','DALAM') else 15)
 render('BAGGER','BAGGER',1800,32)
 render('SKUTER','SKUTER',1280,24)
 render('CVO','CVO',1600,24)
 render('CVO_PROFIL','CVO_PROFIL',1600,32)
 for n in ['DEPAN_ATAS','TOP','ATAP','NAUNGAN','PARKIR','MOBIL','PARKIR_TIMUR','PARKIR_DUA','TAMAN','TANGGA','ARAH_TURUN','AKSON_TANGGA','PONDASI','AKSES_KM','PINTU','PINTU_SERONG','ENTRY','KELUAR','TAPAK','DAPUR','CASHIER','WHITE','STEEL','COURT','DETAIL','PANEL','TRAY','MIRROR','JOINT','SIGN','FRONT','CORNER','SAMBUNG','SELASAR','K06']:
  render(n,n,1280 if n in ['DEPAN_ATAS','TOP','TAPAK','AKSON_TANGGA'] else 1000,13,n in ['DEPAN_ATAS','TOP','TAPAK','AKSON_TANGGA'])
 night()
else:print('Gunakan mode final untuk render')
# Mulai lagi dari checkpoint siang lewat proses ekspor tersendiri bila diperlukan.

