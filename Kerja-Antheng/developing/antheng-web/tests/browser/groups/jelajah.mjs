// Tur dan siklus hidup kanvas di hasil build serta di server pengembangan.
import { frozenClock, pick, request, snapshot, toTop } from '../steps.mjs'

export const needs = ['demo', 'dev']
const pause = (ms) => new Promise((ok) => setTimeout(ok, ms))
const canvases = (p) => p.evaluate(`document.querySelectorAll('canvas').length`)
const ready = (p) => p.until(`!!document.querySelector('.stage__scene[data-ready]')`, 'model siap', 15000)

export default async function ({ urls, context, check, scenario, shot }) {
  const cycles = (label, url) =>
    scenario('U26', label, async () => {
      const p = await (await context()).page({ width: 1100, height: 720, reducedMotion: true })
      await p.goto(url)
      const round = async () => {
        await p.click('Jelajahi 3D')
        await ready(p)
        const during = await canvases(p)
        await p.click('Kembali ke ilustrasi')
        await pause(150)
        return [during, await canvases(p)]
      }
      const first = await round()
      const settled = async () => {
        // Pengumpulan sampah pertama kadang masih menyisakan penampil yang baru dilepas.
        await pause(600)
        await p.metrics()
        return p.metrics()
      }
      const base = await settled()
      const counts = [first]
      for (let i = 0; i < 4; i++) counts.push(await round())
      const last = await settled()
      check('U26', `${label}: lima kali buka-tutup, 1 kanvas saat aktif dan 0 sesudahnya`, counts.every(([on, off]) => on === 1 && off === 0), counts.map((c) => c.join('→')).join(' '))
      check('U26', `${label}: listener dan simpul tidak bertambah`, last.JSEventListeners - base.JSEventListeners <= 5 && last.Nodes - base.Nodes <= 60, `listener ${base.JSEventListeners}→${last.JSEventListeners}, simpul ${base.Nodes}→${last.Nodes}, heap ${(base.JSHeapUsedSize / 1e6).toFixed(1)}→${(last.JSHeapUsedSize / 1e6).toFixed(1)} MB`)
      check('U26', `${label}: konsol bersih`, p.logs.length === 0, p.logs.slice(0, 2))
    })

  await cycles('build', urls.demo)
  await cycles('dev', urls.dev)

  await scenario('U26', 'buka lalu tutup seketika', async () => {
    const p = await (await context()).page({ width: 1100, height: 720 })
    await p.goto(urls.demo)
    for (let i = 0; i < 5; i++) {
      await p.click('Jelajahi 3D')
      await p.click('Batal', '.dock')
    }
    await pause(1500)
    check('U26', 'lima kali batal cepat tidak menyisakan kanvas', (await canvases(p)) === 0 && p.logs.length === 0, p.logs)
  })

  await scenario('U25', 'tur penuh saat ada permintaan', async () => {
    const p = await (await context()).page({ width: 390, height: 844, mobile: true, init: frozenClock() })
    await p.goto(urls.demo)
    await request(p)
    const before = (await snapshot(p)).revision
    await toTop(p)
    await p.click('Jelajahi 3D')
    await ready(p)
    await p.until(`!!document.querySelector('.stage__pins .pin')`, 'intro selesai', 9000)
    await p.click('Putar ke kanan')
    await p.click('Tutup atap')
    await p.click('Buka atap')
    await p.click('Atur ulang')
    await p.click('Pilih Area B, ', '.stage__pins')
    await p.until(`document.querySelector('.card')?.innerText.includes('Area B')`, 'kartu B')
    const travel = await p.evaluate(`document.querySelector('.tour').offsetHeight - document.querySelector('.stage').offsetHeight`)
    const seen = []
    for (let i = 1; i <= 8; i++) {
      await p.evaluate(`scrollTo({ top: ${(travel * i) / 8}, behavior: 'instant' })`)
      await p.until(`document.querySelector('.stops [aria-current]') && document.querySelectorAll('.stops li')[${i}].querySelector('button').hasAttribute('aria-current')`, `perhentian ${i}`)
      await pause(120)
      seen.push(await p.evaluate(`({ judul: document.querySelector('.dock h2')?.innerText, gambar: [...document.querySelectorAll('.stage__still')].filter((f) => Number(f.style.opacity) > 0.99).length })`))
    }
    check('U25', 'delapan perhentian tampil dengan judul dan satu gambar penuh', seen.every((s) => s.judul && s.gambar === 1), seen.map((s) => s.judul).join(', '))
    await pick(p, 'B')
    const s = await snapshot(p)
    check('U25', 'kamera, atap, penanda dan tur tidak membuat atau mengubah permintaan', s.revision === before && s.bookings.length === 1 && (await p.text('.ticket')).includes('Area A'))
    check('U25', 'konsol bersih', p.logs.length === 0, p.logs)
  })

  await scenario('U26', 'kinerja', async () => {
    const p = await (await context()).page({ width: 1440, height: 900 })
    await p.goto(urls.demo)
    const begun = Date.now()
    await p.click('Jelajahi 3D')
    await ready(p)
    const open = Date.now() - begun
    await p.until(`!!document.querySelector('.stage__pins .pin')`, 'intro selesai', 9000)
    const frames = await p.evaluate(`(async () => {
      const travel = document.querySelector('.tour').offsetHeight - document.querySelector('.stage').offsetHeight
      const gaps = []
      let last = performance.now()
      for (let i = 0; i <= 240; i++) {
        scrollTo({ top: (travel * i) / 240, behavior: 'instant' })
        await new Promise(requestAnimationFrame)
        const now = performance.now()
        gaps.push(now - last)
        last = now
      }
      gaps.sort((a, b) => a - b)
      return { median: gaps[120], p95: gaps[228], maks: gaps.at(-1) }
    })()`)
    check('U26', 'menggulir seluruh tur tetap lancar', frames.p95 < 50, `siap ${open} ms, bingkai median ${frames.median.toFixed(1)} ms, p95 ${frames.p95.toFixed(1)} ms, maks ${frames.maks.toFixed(0)} ms`)
    await shot(p, 'jelajah-akhir-1440')
  })
}
