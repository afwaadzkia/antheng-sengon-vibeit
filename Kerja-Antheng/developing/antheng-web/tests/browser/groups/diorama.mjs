// Bidang pilih pada GLB dan pada kamera yang sesungguhnya dipakai.
import { readFileSync } from 'node:fs'

export const needs = ['dev']
const samples = readFileSync(new URL('../../fixtures/ray-impor.csv', import.meta.url), 'utf8')
  .trim()
  .split(/\r?\n/)
  .slice(1)
  .map((line) => line.split(','))
  .map(([zona, x, y, harapan]) => ({ zona, x: Number(x), y: Number(y), harapan: harapan === '-' ? null : harapan }))

export default async function ({ urls, context, check, scenario, shot }) {
  const p = await (await context()).page({ width: 1280, height: 860 })
  await p.goto(urls.dev)

  await scenario('U24', 'sinar tegak', async () => {
    // Kolom Blender x,y menjadi x,−y di Three.js, ditembak ke −Y dari atas.
    const got = await p.evaluate(`(async () => {
      const { Raycaster, Vector3 } = await import('/@id/three')
      const { GLTFLoader } = await import('/@id/three/addons/loaders/GLTFLoader.js')
      const { scene } = await new GLTFLoader().loadAsync('/models/antheng-v10b.glb')
      scene.updateMatrixWorld(true)
      const targets = ['HIT_A', 'HIT_B'].map((name) => scene.getObjectByName(name))
      const ray = new Raycaster()
      return ${JSON.stringify(samples)}.map((s) => {
        ray.set(new Vector3(s.x, 60, -s.y), new Vector3(0, -1, 0))
        const hit = ray.intersectObjects(targets, true)[0]
        let node = hit?.object ?? null
        while (node && !targets.includes(node)) node = node.parent
        return { id: node ? (node.name === 'HIT_A' ? 'area-a' : 'area-b') : null, tinggi: hit?.point.y ?? null }
      })
    })()`)
    samples.forEach((s, i) => (s.tinggi = got[i].tinggi))
    const wrong = samples.filter((s, i) => got[i].id !== s.harapan)
    check('U24', `${samples.length} titik sinar tegak sesuai acuan`, wrong.length === 0 && samples.length === 194, `${samples.length - wrong.length}/${samples.length} ${wrong.slice(0, 5).map((w) => w.zona).join(' ')}`)
  })

  await scenario('U24', 'kamera miring', async () => {
    // Penampil yang sama dengan aplikasi, dipasang di atas halaman yang bisa digulir.
    await p.evaluate(`(async () => {
      const [{ createViewer }, { loadSceneAssets, besideManifest }] = await Promise.all([import('/src/features/scene/viewer.ts'), import('/src/features/scene/assets.ts')])
      const { catalog, manifest } = await loadSceneAssets()
      const host = document.createElement('div')
      host.id = 'uji'
      host.style.cssText = 'position:absolute;z-index:99;left:40px;top:160px;width:1100px;height:640px;background:#ddd'
      document.body.append(host)
      globalThis.__pilih = []
      const viewer = createViewer({ host, modelUrl: besideManifest(manifest.model), manifest, camera: catalog.camera, reducedMotion: () => true,
        onPick: (id) => __pilih.push(id), onProgress() {}, onFrame: (place) => (globalThis.__letak = place), onIntroEnd() {}, onLost() {} })
      await viewer.ready
      globalThis.__uji = { viewer, host, catalog, manifest }
    })()`)
    const probe = async () => {
      await new Promise((ok) => setTimeout(ok, 250))
      return p.evaluate(`(() => {
        const box = __uji.host.querySelector('canvas').getBoundingClientRect()
        return ${JSON.stringify(samples.map((s) => [s.x, s.tinggi ?? 0.1, -s.y]))}.map((w) => {
          const at = __letak(w)
          return at ? __uji.viewer.areaAt(box.left + at.left, box.top + at.top) : null
        })
      })()`)
    }
    const compare = async (label) => {
      const got = await probe()
      const inside = samples.map((s, i) => ({ ...s, got: got[i] })).filter((s) => s.harapan)
      const outside = samples.map((s, i) => ({ ...s, got: got[i] })).filter((s) => !s.harapan)
      const wrongIn = inside.filter((s) => s.got !== s.harapan)
      const wrongOut = outside.filter((s) => s.got)
      check('U24', `${label}: titik di area terbaca benar, patokan tidak memilih apa pun`, wrongIn.length === 0 && wrongOut.length === 0, `${inside.length - wrongIn.length}/${inside.length} area, ${outside.length - wrongOut.length}/${outside.length} bukan area ${[...wrongIn, ...wrongOut].slice(0, 6).map((w) => `${w.zona}:${w.got}`).join(' ')}`)
    }
    await compare('kamera awal')
    await p.evaluate(`__uji.viewer.turn(60)`)
    await compare('kamera diputar 60°')
    await p.evaluate(`__uji.viewer.zoom(1.4)`)
    await p.evaluate(`__uji.viewer.zoom(1 / 1.4)`)
    await p.evaluate(`scrollTo({ top: 120, behavior: 'instant' })`)
    await compare('setelah halaman digulir')
    await p.evaluate(`Object.assign(__uji.host.style, { width: '520px', height: '700px' })`)
    await compare('setelah kanvas menjadi tegak')
    await p.evaluate(`Object.assign(__uji.host.style, { width: '1100px', height: '640px' }); __uji.viewer.reset()`)
    await new Promise((ok) => setTimeout(ok, 300))

    // Klik sungguhan lewat perangkat masukan.
    const spot = (s) => p.evaluate(`(() => { const b = __uji.host.querySelector('canvas').getBoundingClientRect(); const a = __letak([${s.x}, ${s.tinggi ?? 0.1}, ${-s.y}]); return [b.left + a.left, b.top + a.top] })()`)
    const picked = () => p.evaluate(`__pilih.splice(0)`)
    for (const id of ['area-a', 'area-b']) {
      const [x, y] = await spot(samples.find((s) => s.harapan === id))
      await p.clickAt(x, y)
      check('U24', `ketuk ${id} di model memilih ${id}`, (await picked()).join() === id)
      await new Promise((ok) => setTimeout(ok, 450))
    }
    const pins = await p.evaluate(`__uji.manifest.landmarks.length`)
    for (const name of ['Kasir', 'Antre', 'Dapur', 'Tangga', 'Luar']) {
      const s = samples.find((one) => one.zona === name)
      const [x, y] = await spot(s)
      await p.clickAt(x, y)
    }
    check('U24', 'ketuk Kasir, antrean, dapur, tangga dan luar tidak memilih area', (await picked()).length === 0, `${pins} patokan`)
    const [ax, ay] = await spot(samples.find((s) => s.harapan === 'area-a'))
    await p.drag([ax, ay], [ax + 90, ay + 20])
    check('U26', 'menyeret kamera tidak dianggap klik', (await picked()).length === 0)
    await p.evaluate(`__uji.viewer.reset()`)
    await new Promise((ok) => setTimeout(ok, 300))
    const touch = (type, ...points) => p.call('Input.dispatchTouchEvent', { type, touchPoints: points.map(([x, y], id) => ({ x, y, id })) })
    await touch('touchStart', [ax, ay])
    await touch('touchStart', [ax, ay], [ax + 60, ay])
    await touch('touchEnd')
    await touch('touchStart', [ax, ay])
    await touch('touchCancel')
    check('U26', 'cubitan dan sentuhan yang dibatalkan tidak memilih', (await picked()).length === 0)
    await touch('touchStart', [ax, ay])
    await touch('touchEnd')
    check('U26', 'ketukan jari tunggal memilih satu kali', (await picked()).join() === 'area-a')

    // Atap tertutup menghalangi yang di bawahnya, halaman terbuka tetap bisa dipilih.
    await p.evaluate(`__uji.viewer.setRoofOpen(false)`)
    const closed = await probe()
    const under = samples.filter((s, i) => s.harapan === 'area-b' && closed[i])
    check('U24', 'atap tertutup: klik tidak menembus ke teras, tidak ada area tertukar', under.length < samples.filter((s) => s.harapan === 'area-b').length / 2 && samples.every((s, i) => !closed[i] || closed[i] === s.harapan), `${under.length}/87 titik B masih terlihat dari celah`)
    await shot(p, 'diorama-atap-tertutup')
    await p.evaluate(`__uji.viewer.setRoofOpen(true)`)
    await compare('atap dibuka lagi')
    await p.evaluate(`__uji.viewer.dispose(); __uji.host.remove()`)
    check('U26', 'penampil dilepas tanpa kanvas tersisa', (await p.evaluate(`document.querySelectorAll('canvas').length`)) === 0)
  })
}
