"""Audit interior U11. Uji lintasan dan kontak pada master dan GLB yang dibuka kembali."""
import bpy,sys,json,math,collections
from pathlib import Path
from mathutils import Vector as V
assert bpy.app.background and not bpy.data.filepath
d=Path(__file__).resolve().parent.parent
def run(path):
    bpy.ops.wm.open_mainfile(filepath=str(path))
    bpy.context.view_layer.update()
    s=bpy.context.scene
    inside=bpy.data.objects['Interior_opsional_U11']
    roof=bpy.data.objects['ROOF_MAIN']
    act=bpy.data.objects['LANDMARK_CASHIER']
    assert not set(inside.children_recursive)&set(roof.children_recursive)
    allobs=[o for o in s.objects if o.type=='MESH' and not o.name.startswith(('HIT_','Alternatif_','Studio','Arah_','Batas_uji'))]
    def aabb(o):
        corners=[o.matrix_world@V(c)for c in o.bound_box]
        return [[min(c[i]for c in corners),max(c[i]for c in corners)] for i in range(3)]
    boxes={o:aabb(o) for o in allobs}
    solids={o:b for o,b in boxes.items() if o.name.startswith(('Sofa_U11','Meja_U11','Kursi_U11','Tinggi_U11','Gerabah_','Table_','Chair_','Tiang_antre','Kolom_sel_','Column_Steel','Tiang_depan'))}
    bad=[];feet={}
    for o,b in solids.items():
        if o.name.startswith(('Sofa_U11','Meja_U11','Kursi_U11','Tinggi_U11','Gerabah_')):
            ground=0 if 'Sudut_putih' in o.name else -.36 if 'Teras_baja' in o.name else -.48
            feet[o.name]=round(b[2][0]-ground,5)
            for p,bb in solids.items():
                if o==p:continue
                if all(min(u[1],v[1])-max(u[0],v[0])>.001 for u,v in zip(b,bb)):bad.append((o.name,p.name))
    cases=[]
    def sight(a,b,label):
        delta=V(b)-V(a);dist=delta.length
        hit=[]
        for o,box in boxes.items():
            if any(max(a[k],b[k])<box[k][0] or min(a[k],b[k])>box[k][1] for k in range(3)):continue
            inv=o.matrix_world.inverted()
            ok,loc,_,_=o.ray_cast(inv@V(a),inv.to_3x3()@delta)
            if ok and (o.matrix_world@loc-V(a)).length < dist:hit.append(o.name)
        cases.append(dict(tes=label,a=a,b=b,penghalang=hit))
    for h in [.13,.45,.83,1.25,1.67,1.98]:
        z=round(h-.48,3)
        for y in [22.36,22.6,22.83,23.04,23.27]:
            sight((-15.15,y,z),(-21.9,y,z),'ambang')
        for x in [-22.39,-21.86,-21.28]:
            sight((x,13.85,z),(x,29.84,z),'dalam')
        for x in [-16.12,-15.58,-15.11]:
            sight((x,13.5,z),(x,29.52,z),'selasar')
    obs=[i for i in cases if i['penghalang']]
    print(path.name,'Lintasan',len(cases),len(obs),'Kontak',len(feet),'Irisan',bad,'simpangan',max(map(abs,feet.values())),flush=True)
    print('Penghalang',obs[:3],flush=True)
    return dict(kontak=feet,irisan=bad,lintasan=cases,terhalang=obs,atap=len(roof.children_recursive),pengisi=len(inside.children_recursive))
out={f.name:run(f)for f in [d/'antheng-final-v10.blend',d/'qa/impor-v10b.blend']}
(d/'qa/interior10.json').write_text(json.dumps(out,indent=2),encoding='utf-8')

