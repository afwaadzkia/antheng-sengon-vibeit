# Semua perubahan berada di salinan proses baru. Pustaka Sketchfab asli tidak ditulis.
import numpy as np
def rapikan(me,key):
    nt=len(me.polygons)
    assert len(me.loops)==nt*3
    def rows(data,name,size,dtype='f'):
        arr=np.empty((len(data),size),dtype)
        data.foreach_get(name,arr.ravel())
        return arr
    v=rows(me.vertices,'co',3)
    f=rows(me.loops,'vertex_index',1,'i').reshape(-1,3)
    idx=np.unique(v,axis=0,return_inverse=True)[1].reshape(-1)
    a,b,c=np.sort(idx[f],axis=1).astype(np.int64).T
    ss=len(v)
    unique=(a*ss+b)*ss+c
    # NMAX menyimpan pasangan luar dan dalam pada posisi yang sama. Pertahankan lapisan luar.
    if key=='NMAX':take=nt-1-np.unique(unique[::-1],return_index=True)[1]
    else:take=np.unique(unique,return_index=True)[1]
    sel=np.sort(take)
    pts=v[f[sel]].astype(np.float64)
    area=np.cross(pts[:,1]-pts[:,0],pts[:,2]-pts[:,0])
    keep=np.linalg.norm(area,axis=1)>2.e-14
    sel=sel[keep]
    print('Bersih',key,nt,len(take),len(sel),np.sum(pts[:,0]*area)/6,flush=True)
    origins,remap=np.unique(f[sel].ravel(),return_inverse=True)
    h=D.meshes.new('periksa_'+key)
    h.vertices.add(len(origins));h.vertices.foreach_set('co',v[origins].ravel())
    h.loops.add(len(sel)*3);h.loops.foreach_set('vertex_index',remap.astype('i').ravel())
    h.polygons.add(len(sel));h.polygons.foreach_set('loop_start',np.arange(0,len(sel)*3,3,'i'))
    for m in me.materials:h.materials.append(m)
    h.polygons.foreach_set('material_index',rows(me.polygons,'material_index',1,'i')[sel].ravel())
    h.polygons.foreach_set('use_smooth',rows(me.polygons,'use_smooth',1,bool)[sel].ravel())
    h.update(calc_edges=True)
    for lyr in me.uv_layers:
        uv=h.uv_layers.new(name=lyr.name)
        uv.data.foreach_set('uv',rows(lyr.data,'uv',2).reshape(nt,3,2)[sel].ravel())
        uv.active_render=lyr.active_render
    if me.uv_layers:h.uv_layers.active_index=me.uv_layers.active_index
    if me.has_custom_normals:
        ns=rows(me.corner_normals,'vector',3).reshape(nt,3,3)[sel]
        fac=rows(h.polygons,'normal',3)
        wrong=(ns*fac[:,None,:]).sum(axis=2)<0.
        ns[wrong]=np.broadcast_to(fac[:,None,:],ns.shape)[wrong]
        h.normals_split_custom_set(ns.reshape(-1,3))
    h.update()
    D.meshes.remove(me)
    h.name='Asli_'+key
    return h

def cat_parkir(me,key):
    for m in me.materials:
        b=shader(m).inputs
        if key=='NMAX':
            if m.name.endswith(('material_3_4','LightGray_1','material_39','material_18')):
                b['Metallic'].default_value=.86
                b['Base Color'].default_value=(.37,.39,.42,1)
                b['Roughness'].default_value=.26
            if m.name.endswith(('material_4','mika')):
                b['Coat Weight'].default_value=.42
                b['Coat Roughness'].default_value=.11
        if key=='Ninja':
            if m.name.endswith('color_black'):
                b['Coat Weight'].default_value=.51
                b['Coat Roughness'].default_value=.21
                b['Roughness'].default_value=.26
            if m.name.endswith('windows'):
                b['Transmission Weight'].default_value=.28
                b['Roughness'].default_value=.12
                b['IOR'].default_value=1.47
        if (key=='PCX2' and m.name.endswith('Body')) or (key=='R1' and 'Fair' in m.name):
            b['Coat Weight'].default_value=.52
            b['Coat Roughness'].default_value=.16

