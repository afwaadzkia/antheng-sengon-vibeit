// Pemeriksaan aset demo v10b dengan modul bawaan Node. Tidak membuka koneksi.
import fs from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'

const home = path.dirname(fileURLToPath(import.meta.url))
const root = path.join(home, 'antheng-web/public-demo')
const text = file => fs.readFileSync(file,'utf8').replace(/^\uFEFF/,'')
const json = p => JSON.parse(text(path.join(root,p)))
const sha = bytes => createHash('sha256').update(bytes).digest('hex')
const inventory = JSON.parse(text(path.join(home,'acuan/berkas-demo.json')))
const list = fs.readdirSync(root,{recursive:true,withFileTypes:true}).filter(f=>!f.isDirectory()).map(f=>{
  assert(f.isFile() && !f.isSymbolicLink())
  return path.relative(root,path.join(f.parentPath,f.name)).split(path.sep).join('/')
}).sort()
assert.deepEqual(list,Object.keys(inventory).sort(),'Isi public-demo berbeda dari paket v10b')
for(const f of list){
  const b = fs.readFileSync(path.join(root,f))
  assert.equal(b.length,inventory[f].bytes,f)
  assert.equal(sha(b),inventory[f].sha256,f)
  if(f.endsWith('.webp')){
    assert.equal(b.toString('ascii',0,4),'RIFF')
    assert.equal(b.toString('ascii',8,12),'WEBP')
  }
}
const scene=json('scene.json'), catalog=json('katalog.json')
assert.equal(scene.version,10)
assert.equal(scene.mode,'demo')
assert(scene.illustrative && catalog.illustrative && catalog.manifest==='scene.json')
assert.equal(scene.model,'models/antheng-v10b.glb')
assert.equal(scene.poster,'models/antheng-v10.webp')
assert.equal(catalog.credits,'sketchfab/kredit.md')
assert(list.includes(catalog.credits) && list.includes(scene.poster))
const images=catalog.images.flatMap(im=>{
  assert(im.alt && im.id)
  if(im.area_id)assert(scene.areas.some(a=>a.area_id===im.area_id))
  return im.sources.map(s=>{
    assert.equal(inventory[s.src]?.bytes,s.bytes)
    assert.equal(s.width*3,s.height*4)
    return s.src
  })
})
assert.deepEqual(images.sort(),list.filter(f=>f.startsWith('images/')))
const b=fs.readFileSync(path.join(root,scene.model))
assert.equal(b.toString('ascii',0,4),'glTF')
assert.equal(b.readUInt32LE(4),2)
assert.equal(b.readUInt32LE(8),b.length)
assert(b.length<=3000000)
const size=b.readUInt32LE(12)
const g=JSON.parse(b.toString('utf8',20,20+size))
assert([...g.buffers,...g.images].every(v=>!('uri' in v)))
const bin=b.subarray(28+size)
function node(name){
  const matches=g.nodes.filter(n=>n.name===name)
  assert.equal(matches.length,1,name)
  return matches[0]
}
assert.deepEqual(scene.areas.map(a=>[a.area_id,a.group_node,a.hit_node]),[['area-a','AREA_A','HIT_A'],['area-b','AREA_B','HIT_B']])
assert.equal(scene.roof_node,'ROOF_MAIN')
assert.deepEqual(node(scene.roof_node).translation,[0,0,-11])
assert(scene.landmarks.length===1 && scene.landmarks[0].node==='LANDMARK_CASHIER' && scene.landmarks[0].bookable===false)
node('LANDMARK_CASHIER')
// Baca posisi dan indeks kedua bidang HIT khusus revisi v10b.
function accessor(idx){
  const a=g.accessors[idx],v=g.bufferViews[a.bufferView]
  const [method,bytes]=({5121:['readUInt8',1],5123:['readUInt16LE',2],5125:['readUInt32LE',4],5126:['readFloatLE',4]})[a.componentType]
  const n=({SCALAR:1,VEC3:3})[a.type]
  assert(n && !a.sparse && !v.buffer)
  const offset=(v.byteOffset||0)+(a.byteOffset||0)
  return Array.from({length:a.count},(_,i)=>Array.from({length:n},(_,k)=>bin[method](offset+i*(v.byteStride||n*bytes)+k*bytes)))
}
const tris=scene.areas.map(a=>{
  node(a.group_node)
  const hit=node(a.hit_node)
  assert(g.scenes[g.scene??0].nodes.includes(g.nodes.indexOf(hit)) && !hit.rotation && !hit.matrix && !hit.scale)
  const faces=[]
  for(const p of g.meshes[hit.mesh].primitives){
    assert.equal(p.mode??4,4)
    const pos=accessor(p.attributes.POSITION).map(pt=>pt.map((x,k)=>x+hit.translation[k]))
    const ix=accessor(p.indices).flat()
    for(let k=0;k<ix.length;k+=3)faces.push(ix.slice(k,k+3).map(i=>pos[i]))
  }
  assert.equal(faces.length,80)
  return {id:a.area_id,faces}
})
function inspect(x,z){
  const sign=(a,b)=>(b[0]-a[0])*(z-a[2])-(b[2]-a[2])*(x-a[0])
  const hits=tris.filter(({faces})=>faces.some(([a,b,c])=>{
    const s=[sign(a,b),sign(b,c),sign(c,a)]
    return s.every(k=>k<1e-6)||s.every(k=>k>-1e-6)
  }))
  assert(hits.length<=1)
  return hits[0]?.id??'-'
}
const cases=text(path.join(home,'acuan/qa/ray-impor.csv')).trim().split(/\r?\n/).slice(1)
assert.equal(cases.length,194)
for(const row of cases){
  const [name,x,y,want]=row.split(',')
  assert.equal(inspect(Number(x),-Number(y)),want,name)
}
const diff=(a,b)=>a.map((x,k)=>x-b[k])
const dot=(a,b)=>a.reduce((s,x,k)=>s+x*b[k],0)
const norm=a=>a.map(t=>t/Math.hypot(...a))
const cross=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x]
const cam=catalog.camera, forward=norm(diff(cam.target,cam.position))
const right=norm(cross(forward,cam.up)),up=cross(right,forward)
for(const p of catalog.poster.pins){
  node(p.node)
  const [x,,z]=p.world
  assert.equal(inspect(x,z),p.area_id??'-')
  const d=diff(p.world,cam.target)
  const uv=[0.5+dot(d,right)/cam.width,0.5-dot(d,up)/cam.height]
  assert(Math.hypot(...diff(uv,p.uv))<0.00001,'Periksa proyeksi '+p.node)
}
console.log('Aset v10b cocok.',list.length,'berkas.',images.length,'varian gambar dan 1 poster.',b.length,'byte GLB.')
console.log('6 node unik. 194/194 sampel vertikal. 3/3 pin sesuai proyeksi kamera, kasir pasif.')
console.log('Pengujian ini hanya membaca berkas lokal. Uji WebGL, dua tab dan build perlu dijalankan di aplikasi.')
