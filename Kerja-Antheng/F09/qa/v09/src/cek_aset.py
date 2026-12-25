"""Audit tambahan hanya-baca atas geometri sumber dan hubungan tekstur."""
from pathlib import Path
import bpy, numpy as np, json
assert bpy.app.background and not bpy.data.filepath
d=Path(__file__).resolve().parent.parent
bpy.ops.wm.open_mainfile(filepath=str(d/'antheng-final-v09.blend'))
s=bpy.context.scene
out={}
for me in sorted({o.data for o in s.objects if o.type=='MESH' and o.name.startswith(('Tree_','Motor_','Mobil_'))},key=lambda me:me.name):
    me.calc_loop_triangles()
    nt=len(me.loop_triangles)
    ids=np.empty((nt,3),np.int32)
    me.loop_triangles.foreach_get('vertices',ids.ravel())
    nv=len(me.vertices)
    pts=np.empty((nv,3),np.float32)
    me.vertices.foreach_get('co',pts.ravel())
    assert np.isfinite(pts).all()
    xyz=pts[ids].astype(np.float64)
    area=.5*np.linalg.norm(np.cross(xyz[:,1]-xyz[:,0],xyz[:,2]-xyz[:,0]),axis=1)
    nzero=int((area<=1e-14).sum())
    del xyz
    und=np.sort(ids,axis=1).astype(np.uint64)
    key=(und[:,0]*nv+und[:,1])*nv+und[:,2]
    rep=nt-len(np.unique(key))
    del und,key
    a=ids.ravel()
    b=np.roll(ids,1,axis=1).ravel()
    e=np.minimum(a,b).astype(np.int64)*nv+np.maximum(a,b)
    _,ct=np.unique(e,return_counts=True)
    del e
    tx={}
    for mat in me.materials:
        if not mat or not mat.node_tree:continue
        for node in mat.node_tree.nodes:
            if node.type=='TEX_IMAGE' and node.image:
                im=node.image
                tx[im.name]=dict(px=list(im.size),espace=im.colorspace_settings.name,tertanam=bool(im.packed_file),tersambung=any(o.is_linked for o in node.outputs))
    uvc=[]
    for layer in me.uv_layers:
        uv=np.empty((len(me.loops),2),np.float32)
        layer.data.foreach_get('uv',uv.ravel())
        assert np.isfinite(uv).all()
        uvc.append([layer.name,float(uv.min()),float(uv.max())])
    out[me.name]=dict(titik=nv,segitiga=nt,luas_hampir_nol=nzero,ganda_indeks=rep,tepi_terbuka=int((ct==1).sum()),tepi_lebih_dua=int((ct>2).sum()),material=len(me.materials),peta=tx,uv=uvc)
    print(me.name,nt,nzero,rep,int((ct==1).sum()),int((ct>2).sum()),len(tx))
assert len(out)==8
(d/'qa/aset09.json').write_text(json.dumps(out,indent=2),encoding='utf8')

