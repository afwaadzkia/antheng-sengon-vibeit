import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { parseCatalog, parseManifest } from '../../src/features/scene/manifest.ts'
import { LICENSE_URL, polyhaven, polyhavenLicense, vehicles } from '../../src/content/demo/credits.ts'
import { menu, menuCategories } from '../../src/content/demo/menu.ts'
import { areaGuides } from '../../src/content/demo/venue.ts'
import { guideContent } from '../../src/content/guide.ts'

const root = new URL('../../', import.meta.url)
const text = (path: string) => readFileSync(new URL(path, root), 'utf8').replace(/^\uFEFF/, '')
const scene = () => JSON.parse(text('public-demo/scene.json'))
const catalogue = () => JSON.parse(text('public-demo/katalog.json'))

test('manifest dan katalog cocok dengan ID area dan gambar yang dipakai', () => {
  const manifest = parseManifest(scene())
  const catalog = parseCatalog(catalogue())
  assert.deepEqual(manifest.areas.map((a) => a.areaId), areaGuides.map((a) => a.id))
  assert.equal(manifest.model, 'models/antheng-v10b.glb')
  for (const image of catalog.images.values())
    for (const s of image.sources) assert.ok(existsSync(new URL(`public-demo/${s.src}`, root)), s.src)
})

test('jalur yang keluar dari manifest ditolak', () => {
  for (const bad of ['https://contoh.test/a.glb', '//contoh.test/a.glb', '/a.glb', '../a.glb', 'a/../../b.glb', 'C:\\a.glb', 'javascript:1'])
    assert.throws(() => parseManifest({ ...scene(), model: bad }), bad)
  assert.throws(() => parseManifest({ ...scene(), version: 1 }))
  assert.throws(() => parseCatalog({ ...catalogue(), poster: { ...catalogue().poster, pins: [{ node: 'HIT_A', area_id: 'area-a', uv: [2, 0], world: [0, 0, 0] }] } }))
})

test('kredit di layar memuat semua karya dan tautan dari kredit.md', () => {
  const source = text('public-demo/sketchfab/kredit.md')
  const shown = new Set([LICENSE_URL, polyhavenLicense, ...vehicles.map((v) => v.url), ...polyhaven.map((p) => p.url)])
  const linked = new Set([...source.matchAll(/\]\((https:[^)]+)\)/g)].map((m) => m[1]!))
  assert.deepEqual([...shown].sort(), [...linked].sort())
  for (const v of vehicles) assert.ok(source.includes(v.title) && source.includes(v.author), v.title)
})

test('menu contoh memakai kategori yang ada dan harga bulat', () => {
  assert.equal(new Set(menu.map((m) => m.id)).size, menu.length)
  for (const item of menu) {
    assert.ok((menuCategories as readonly string[]).includes(item.category))
    assert.match(item.name, /Contoh$/)
    for (const v of [...item.variants, ...item.extras]) assert.ok(Number.isInteger(v.price) && v.price > 0)
  }
})

test('guide belum memuat informasi yang belum disetujui', () => {
  for (const [key, value] of Object.entries(guideContent)) assert.equal(value, null, key)
})
