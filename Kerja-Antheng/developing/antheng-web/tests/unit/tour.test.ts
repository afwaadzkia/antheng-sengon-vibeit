import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { LAST_STOP, coverBox, descent, modelBox, poseAt, stillAt, stopIds, stopPoses } from '../../src/features/tour/path.ts'

const close = (a: number, b: number, e = 1e-6) => Math.abs(a - b) <= e

test('kamera berhenti tepat di pose render selama jeda', () => {
  stopIds.forEach((id, i) => {
    for (const p of [i + 1 - 0.09, i + 1, i + 1 + 0.09]) {
      if (p < 1 || p > LAST_STOP) continue
      const at = poseAt(p)
      const want = stopPoses[id]
      at.position.forEach((n, k) => assert.ok(close(n, want.position[k]!), `${id} ${p}`))
      assert.ok(close(at.yaw, want.yaw) && close(at.pitch, want.pitch) && close(at.fov, want.fov), id)
    }
  })
})

test('jalur menyambung tanpa lompatan dan tetap setinggi mata', () => {
  let last = poseAt(1)
  for (let p = 1; p <= LAST_STOP; p += 0.004) {
    const at = poseAt(p)
    const step = Math.hypot(...at.position.map((n, k) => n - last.position[k]!))
    assert.ok(step < 0.4, `langkah ${step.toFixed(2)} m di ${p.toFixed(2)}`)
    assert.ok(Math.abs(at.yaw - last.yaw) < 5, `putaran di ${p.toFixed(2)}`)
    assert.ok(at.position[1] > 0.7 && at.position[1] < 2, `tinggi ${at.position[1]} di ${p.toFixed(2)}`)
    last = at
  }
})

test('jalur tidak menembus tiang selasar dan deret tiang teras', () => {
  // Pusat tiang dibaca dari denah atas, dalam koordinat glTF.
  const posts = [13.7, 15.8, 17.9, 20, 22.3, 24.3, 26.6, 28.8].map((y) => [-13.4, -y])
  for (let p = 1; p <= LAST_STOP; p += 0.002) {
    const [x, , z] = poseAt(p).position
    for (const [px, pz] of posts) assert.ok(Math.hypot(x - px!, z - pz!) > 0.35, `tiang ${pz} di ${p.toFixed(2)}`)
  }
})

test('selalu ada gambar penuh di mode gambar, dan render hanya saat diam di mode 3D', () => {
  for (let p = 1; p <= LAST_STOP; p += 0.01) {
    const layers = stopIds.map((_, i) => stillAt(p, i + 1, false).opacity)
    assert.ok(layers.some((o) => o === 1), `kosong di ${p.toFixed(2)}`)
  }
  assert.equal(stillAt(2, 2, true).opacity, 1)
  assert.equal(stillAt(2.25, 2, true).opacity, 0)
  assert.equal(stillAt(2.75, 3, true).opacity, 0)
  assert.equal(descent(0), 0)
  assert.equal(descent(1), 1)
})

test('penanda dan labelnya muat di layar ponsel', () => {
  // Pasangan fokus dan posisi penanda dari stops.ts, yang mengimpor gambar sehingga tidak bisa dimuat Node.
  const source = readFileSync(new URL('../../src/features/tour/stops.ts', import.meta.url), 'utf8')
  const pairs = [...source.matchAll(/focus: ([\d.]+),\s+spot: \{ uv: \[([\d.]+), ([\d.]+)\]/g)].map((m) => m.slice(1).map(Number))
  assert.equal(pairs.length, 4)
  for (const [w, h] of [[320, 534], [390, 810], [768, 990], [1440, 866]] as const)
    for (const [focus, u, v] of pairs) {
      const b = coverBox(w, h, focus)
      const x = b.left + u! * b.width
      const y = b.top + v! * b.height
      assert.ok(x > 26 && x + 112 < w && y > 80 && y < h * 0.8 && !(w > 900 && x < 500 && y > h - 270), `penanda ${u} di ${w}x${h}: ${x.toFixed()},${y.toFixed()}`)
    }
})

test('bingkai gambar menutup layar dan maket tetap terlihat di ponsel', () => {
  for (const [w, h] of [[320, 568], [390, 808], [768, 988], [1440, 864], [2560, 1300]] as const) {
    for (const f of [0, 0.36, 0.5, 1]) {
      const b = coverBox(w, h, f)
      assert.ok(b.left <= 0 && b.top <= 0 && b.left + b.width >= w - 1e-6 && b.top + b.height >= h - 1e-6)
      assert.ok(close(b.width / b.height, 4 / 3))
    }
    const m = modelBox(w, h)
    for (const [u, v] of [[0.486668, 0.616616], [0.340891, 0.499738]] as const) {
      const x = m.left + u * m.width
      const y = m.top + v * m.height
      assert.ok(x > 24 && x < w - 24 && y > 90 && y < h - 24, `pin di luar layar ${w}x${h}`)
    }
  }
})
