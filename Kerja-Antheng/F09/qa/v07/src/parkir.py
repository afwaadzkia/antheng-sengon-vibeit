# Hanya kendaraan ilustrasi berlisensi CC BY. Folder sumber privat. Tidak ada HIT.
for nama,warna,roughness,metallic_car in [('ban','1c2026',.74,.05),('pelana','241c1e',.56,0),('garni','3e464d',.31,.58),('kaca_mobil','243643',.14,.64),('merlot','97222d',.245,.58),('turmalin','14595e',.224,.47),('rem','ae261d',.25,.19),('hijau','72a92c',.3,.28)]:mat(nama,warna,roughness,metallic_car)
ma_cat=mat('cat_motor','852530',.29,.43)
paint=ma_cat.node_tree.nodes.new('ShaderNodeVertexColor');paint.layer_name='Lacquer'
ma_cat.node_tree.links.new(paint.outputs['Color'],shader(ma_cat).inputs['Base Color'])
for typ,places in [('CVO',[(3.84,2.15,1.31)]),('Ninja',[(5.8,2.06,-1.64),(-4.31,1.85,-1.95)]),('M3',[(-20.04,2.19,1.42)])]:
 path=src.parent/'sketchfab'/(typ+'_modul.blend')
 with D.libraries.load(str(path)) as (a,b):b.meshes=['SF_'+typ,typ+'_web']
 high,low=b.meshes
 for mesh in b.meshes:
  mesh.use_fake_user=False
  for idx,m in enumerate(list(mesh.materials)):
   m.use_fake_user=False
   mesh.materials[idx]=mats[m.name.split('.')[0]]
 proxies[high]=low
 for i,(x,y,angle) in enumerate(places):
  o=obj(('Mobil_' if typ=='M3' else 'Motor_')+typ+'_'+str(i),high,motos,(x,-D0-y,0),'Site',angle)
  o['kredit']='CC BY 4.0 | '+{'CVO':'Tulio Portela','Ninja':'stereokens10','M3':'SharkyStudios'}[typ]+' | Sketchfab / kredit.md'
for m in list(D.materials):
 if not m.users and m not in mats.values():D.materials.remove(m)

def stand_cvo():
 rod((-.016,-.125,.188),(.087,-.341,.009),.014,'garni')
 box((.087,-.341,.007),(.113,.061,.014),'garni')
part('Standar_bagger',D.objects['Motor_CVO_0'],(0,0,0),'Site',stand_cvo,bev=.001)
cpark=D.collections.new('KENDARAAN - ilustrasi')
s.collection.children.link(cpark)
for voertuig in [motos]+list(motos.children_recursive):
 C['Site'].objects.unlink(voertuig);cpark.objects.link(voertuig)

