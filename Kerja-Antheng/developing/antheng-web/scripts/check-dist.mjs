// Memeriksa isi dist sebelum dibagikan. Gagal berarti build tidak boleh dipakai.
import { createHash } from 'node:crypto'
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { extname, join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('..', import.meta.url))
const filesIn = (dir) =>
  readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((e) => e.isFile())
    .map((e) => relative(dir, join(e.parentPath, e.name)).replaceAll('\\', '/'))
const read = (dir, file) => readFileSync(join(dir, file), 'utf8')
const isText = (file) => ['.html', '.js', '.css', '.json', '.md'].includes(extname(file))
const hash = (path) => createHash('sha256').update(readFileSync(path)).digest('hex')

const problems = []
const expect = (ok, text) => {
  if (!ok) problems.push(text)
}

const guide = join(root, 'dist/guide')
const demo = join(root, 'dist/demo')
for (const dir of [guide, demo])
  if (!existsSync(join(dir, 'index.html'))) {
    console.error(`${relative(root, dir)} belum ada. Jalankan npm run build:demo dan npm run build:guide.`)
    process.exit(1)
  }

// Guide: hanya halaman, gaya, skrip dan huruf. Tidak satu pun kata milik simulasi.
const guideFiles = filesIn(guide)
for (const file of guideFiles) {
  expect(['.html', '.js', '.css', '.woff'].includes(extname(file)), `guide memuat ${file}`)
  if (!isText(file)) continue
  const text = read(guide, file)
  for (const word of ['simulasi', 'staf-', 'antheng', 'Sungkono', 'Sengon', 'WebGLRenderer', 'BroadcastChannel', 'indexedDB', 'hold_until', 'katalog.json'])
    expect(!text.toLowerCase().includes(word.toLowerCase()), `guide ${file} memuat "${word}"`)
}

// Demo: aset yang diizinkan persis sama dengan sumbernya, Three.js terpisah dari muatan awal.
const demoFiles = filesIn(demo)
const source = filesIn(join(root, 'public-demo'))
for (const file of source) expect(demoFiles.includes(file) && hash(join(demo, file)) === hash(join(root, 'public-demo', file)), `aset ${file} hilang atau berubah`)
for (const file of demoFiles)
  expect(source.includes(file) || file === 'index.html' || /^assets\/[\w-]+-[\w-]{8}\.(js|css|webp|woff)$/.test(file), `demo memuat berkas tak dikenal ${file}`)
const entry = read(demo, 'index.html').match(/src="\.\/(assets\/[^"]+\.js)"/)?.[1]
expect(entry, 'skrip utama demo tidak relatif')
if (entry) {
  expect(!read(demo, entry).includes('WebGLRenderer'), 'Three.js ikut muatan awal')
  expect(read(demo, entry).includes('Simulasi · Tidak memesan tempat di warung'), 'pita simulasi hilang')
}
expect(demoFiles.filter((f) => f.endsWith('.glb')).every((f) => statSync(join(demo, f)).size <= 3_000_000), 'GLB lebih dari 3 MB')

// Berlaku untuk keduanya.
for (const [name, dir, files] of [['guide', guide, guideFiles], ['demo', demo, demoFiles]]) {
  for (const file of files) {
    expect(!/\.(blend|map|env|csv|log|zip|py|ts|tsx)\d*$|^\./.test(file), `${name} memuat ${file}`)
    if (!isText(file)) continue
    const text = read(dir, file)
    expect(!/[A-Z]:[\\/](?:Users|Antheng)|Kerja-Antheng|node_modules\//.test(text), `${name} ${file} memuat jalur lokal`)
    expect(!/[\w.+-]+@(?:gmail|yahoo|outlook|hotmail)\.|BEGIN [A-Z ]*PRIVATE KEY|AIza[\w-]{30}|sk-[A-Za-z0-9]{20}/.test(text), `${name} ${file} memuat kontak atau kunci`)
    expect(!/(?:maps\.app\.goo\.gl|google\.com\/maps)/.test(text), `${name} ${file} memuat pin peta yang belum disetujui`)
  }
  expect(!/(?:src|href)="\//.test(read(dir, 'index.html')), `${name} memakai jalur absolut`)
  const size = files.reduce((sum, f) => sum + statSync(join(dir, f)).size, 0)
  console.log(`${name}: ${files.length} berkas, ${(size / 1e6).toFixed(2)} MB`)
}

for (const p of problems) console.error(`MASALAH ${p}`)
console.log(problems.length ? `${problems.length} masalah` : 'Isi kedua build sesuai')
process.exit(problems.length ? 1 : 0)
