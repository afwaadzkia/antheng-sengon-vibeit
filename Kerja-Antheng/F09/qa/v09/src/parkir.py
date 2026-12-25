# Semua motor diimpor dari Sketchfab melalui Blender MCP. Daftar perubahan di sketchfab/kredit.md
cpark=D.collections.new('KENDARAAN - ilustrasi')
s.collection.children.link(cpark)
motos=obj('Kendaraan_ilustrasi',col='Site')
C['Site'].objects.unlink(motos);cpark.objects.link(motos)
for nama,warna,roughness,metallic_car in [('ban','1c2026',.74,.05),('garni','3e464d',.31,.58),('kaca_mobil','243643',.14,.64),('turmalin','14595e',.224,.47),('rem','ae261d',.25,.19),('hijau','72a92c',.3,.28),('biru','203982',.26,.36),('abu','babac0',.31,.26)]:mat(nama,warna,roughness,metallic_car)
ma_cat=mat('cat_motor','852530',.29,.43)
paint=ma_cat.node_tree.nodes.new('ShaderNodeVertexColor');paint.layer_name='Lacquer'
ma_cat.node_tree.links.new(paint.outputs['Color'],shader(ma_cat).inputs['Base Color'])
def cat_ringan(t,n):
 n=n.lower()
 if t=='CVO':return 'cat_motor'
 if t=='M3':return {'015':'turmalin','016':'ban','017':'garni','018':'rem','019':'frost','020':'kaca_mobil','029':'chrome'}.get(n[-3:],'ban')
 if t=='Ninja':return 'hijau' if 'color_black' in n else 'garni' if 'metallic' in n else 'frost' if 'headlight' in n else 'rem' if 'tail' in n else 'ban'
 if t=='PCX2':
  if 'body' in n or 'azul' in n:return 'biru'
  if 'banco' in n or 'marrom' in n:return 'bark'
  if 'metal' in n or 'alumin' in n:return 'garni'
  if 'farol' in n:return 'frost'
  if 'lanterna' in n:return 'rem'
  return 'ban'
 if t=='R1':
  if 'fair' in n or 'body' in n or 'rim' in n or 'tank' in n:return 'biru'
  if 'mechanical' in n or 'chain' in n:return 'garni'
  return 'ban'
 if 'motor_yamaha' in n:return 'abu'
 if 'inox' in n or 'metal' in n:return 'garni'
 return 'ban'
exec(compile((src/'rapi.py').read_text(encoding='utf-8-sig'),'rapi.py','exec'))
exec(compile((src/'nmax_uv.py').read_text(encoding='utf-8-sig'),'nmax_uv.py','exec'))
def armada():
 for typ,credit,places in [('CVO','Tulio Portela',[(3.84,2.15,1.31)]),('Ninja','stereokens10',[(5.74,2.06,-1.64),(-4.31,1.85,-1.95)]),('M3','SharkyStudios',[(-20.04,2.19,1.42)]),('NMAX','arabacaruby20',[(-15.1,1.71,.14),(-7.95,1.75,.12),(9.20,1.63,.25)]),('R1','ejsnowy',[(-16.43,1.78,3.38),(-9.26,1.61,3.26),(7.79,1.97,3.43)]),('PCX2','DevanirGrau',[(-5.95,1.98,-1.39),(-2.93,1.99,-1.49),(10.52,1.84,-1.46)])]:
  path=src.parent/'sketchfab'/(typ+'_pbr.blend')
  with D.libraries.load(str(path)) as (a,b):b.meshes=['Asli_'+typ,'LOD_'+typ]
  high,low=b.meshes
  high.use_fake_user=False;low.use_fake_user=False
  if typ=='NMAX':panel_yamaha(high)
  if typ in ('PCX2','NMAX','Ninja'):high=rapikan(high,typ)
  cat_parkir(high,typ)
  if typ=='R1':
   for mh in high.materials:
    if 'Windshield' in mh.name or mh.name.endswith('_Glass'):
     sb=shader(mh)
     sb.inputs['Base Color'].default_value=(.028,.053,.071,1)
     sb.inputs['Roughness'].default_value=.126
     sb.inputs['Transmission Weight'].default_value=.48
     sb.inputs['IOR'].default_value=1.41
  for idx,m in enumerate(list(low.materials)):
   low.materials[idx]=mats[cat_ringan(typ,m.name)]
  proxies[high]=low
  for i,(x,y,angle) in enumerate(places):
   o=obj(('Mobil_' if typ=='M3' else 'Motor_')+typ.replace('PCX2','PCX')+'_'+str(i),high,motos,(x,-D0-y,0),'Site',angle)
   o['kredit']='CC BY 4.0 | '+credit+' | Sketchfab / kredit.md'
   C['Site'].objects.unlink(o);cpark.objects.link(o)
armada()
