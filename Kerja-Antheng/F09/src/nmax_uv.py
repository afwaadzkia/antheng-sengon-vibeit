# Pakai koordinat seniman pada panel. UV ban dan pelek yang tercampur diberi material terpisah.
def panel_yamaha(me):
    awalmat=set(D.materials)
    awalimg=set(D.images)
    with D.libraries.load(str(src.parent/'sketchfab/NMAX_flat.blend')) as (a,b):
        b.meshes=['Geo_NMAX']
    raw=b.meshes[0]
    assert len(me.loops)==len(raw.loops) and len(me.polygons)==len(raw.polygons)
    mi=np.empty(len(raw.polygons),'i');raw.polygons.foreach_get('material_index',mi)
    uv=np.empty((len(raw.loops),2),'f');raw.uv_layers[0].data.foreach_get('uv',uv.ravel())
    mapped=np.empty_like(uv);me.uv_layers[0].data.foreach_get('uv',mapped.ravel())
    ind=raw.materials.find('motor_yamaha_nmax')
    assert ind>=0
    panel=np.repeat(mi==ind,3)
    mapped[panel]=uv[panel]
    me.uv_layers[0].data.foreach_set('uv',mapped.ravel())
    D.meshes.remove(raw)
    for baru in set(D.materials)-awalmat:
        if not baru.users:D.materials.remove(baru)
    for baru in set(D.images)-awalimg:
        if not baru.users:D.images.remove(baru)
    names=[m.name for m in me.materials]
    def idx(n):
        return names.index('SF_NMAX_'+n)
    bc=idx('motor_yamaha_nmax');br=idx('motor_yamaha_nmax_2')
    for f in me.polygons:
        x,y,z=f.center;u=abs(x)
        r=min(math.hypot(y+.735,z-.239),math.hypot(y-.635,z-.237))
        if f.material_index in (bc,br,idx('ban')):
            if r<.165 and u<.086:f.material_index=idx('material_3_4')
            elif r<.239 and u<.089:f.material_index=idx('ban')
            elif y<-.52 and .239<=r<.305 and z>.33 and u<.092:
                f.material_index=bc
                for li in f.loop_indices:
                    yy=me.vertices[me.loops[li].vertex_index].co.y
                    me.uv_layers[0].data[li].uv=(.825+.15*(yy+.75),.405)
            elif f.material_index==br:f.material_index=idx('rangka')
            elif y<-.62 and z<.55 and z>.47 and u<.084:f.material_index=bc
    for m in me.materials:
        if m.name=='SF_NMAX_motor_yamaha_nmax':
            mix=next(n for n in m.node_tree.nodes if n.type=='MIX_RGB')
            mix.inputs[0].default_value=.085
        if m.name=='SF_NMAX_material_4':
            sh=shader(m);sh.inputs['Transmission Weight'].default_value=.31
            sh.inputs['Base Color'].default_value=(.007,.014,.022,1)
            sh.inputs['Roughness'].default_value=.22

