// Keyboard, pengurangan gerak, menu dan tombol kembali.
import { active, frozenClock, has, request, review, snapshot } from '../steps.mjs'

export const needs = ['demo']
const pause = (ms) => new Promise((ok) => setTimeout(ok, ms))

export default async function ({ urls, context, check, scenario, shot }) {
  const base = urls.demo
  await scenario('U30', 'hanya keyboard', async () => {
    const p = await (await context()).page({ width: 1200, height: 800, init: frozenClock() })
    await p.goto(base)
    await p.until(`document.querySelectorAll('.doors .status').length === 2`, 'kondisi')
    await p.press('Tab')
    check('U30', 'Tab pertama menawarkan lompatan ke pilihan area', (await p.evaluate(`document.activeElement.innerText`)).includes('Lewati ke pilihan area'))
    await p.press('Enter')
    await pause(200)
    const tabTo = async (test, limit = 40) => {
      for (let i = 0; i < limit; i++) {
        await p.press('Tab')
        const state = await p.evaluate(`(() => { const e = document.activeElement; const r = e.getBoundingClientRect(); const s = getComputedStyle(e); return { ok: (${test})(e), cincin: s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) >= 2, tampak: r.bottom > 0 && r.top < innerHeight, nama: e.innerText || e.id } })()`)
        if (!state.cincin || !state.tampak) throw new Error(`fokus tidak terlihat pada ${state.nama}`)
        if (state.ok) return
      }
      throw new Error('kontrol tidak tercapai dengan Tab')
    }
    await tabTo(`(e) => e.matches('.door__pick')`)
    await p.press('Space')
    await tabTo(`(e) => e.id === 'eta'`)
    await p.call('Input.insertText', { text: '7' })
    await p.press('Enter')
    await p.until(`!!document.querySelector('.booking__summary')`, 'tinjauan')
    await tabTo(`(e) => e.innerText === 'Kirim permintaan'`, 3)
    await p.press('Enter')
    await p.until(`document.activeElement?.id === 'permintaan'`, 'fokus pindah ke kartu')
    check('U30', 'pengajuan selesai hanya dengan keyboard, fokus selalu terlihat', active(await snapshot(p))[0]?.eta_minutes === 7)
  })

  await scenario('U30', 'pengurangan gerak', async () => {
    const p = await (await context()).page({ width: 1200, height: 800, reducedMotion: true })
    await p.goto(base)
    await p.click('Jelajahi 3D')
    await p.until(`!!document.querySelector('.stage__scene[data-ready]')`, 'siap', 15000)
    await p.until(`!!document.querySelector('.stage__pins .pin')`, 'tanpa intro', 1500)
    const moving = await p.evaluate(`document.getAnimations().length`)
    await p.evaluate(`scrollTo({ top: document.querySelector('.tour').offsetHeight * 0.3, behavior: 'instant' })`)
    await pause(200)
    const partial = await p.evaluate(`[...document.querySelectorAll('.stage__still')].filter((f) => Number(f.style.opacity) > 0.01 && Number(f.style.opacity) < 0.99).length`)
    check('U30', 'pengurangan gerak: tanpa intro, tanpa animasi, kamera berpindah langsung', moving === 0 && partial === 0, { moving, partial })
  })

  await scenario('U29', 'menu', async () => {
    const p = await (await context()).page({ width: 390, height: 844, mobile: true, init: frozenClock() })
    await p.goto(base)
    await request(p)
    const all = await p.evaluate(`document.querySelectorAll('.dish').length`)
    const names = await p.evaluate(`[...document.querySelectorAll('.filters button')].map((b) => b.innerText)`)
    const counts = {}
    for (const n of names) {
      await p.evaluate(`[...document.querySelectorAll('.filters button')].find((b) => b.innerText === ${JSON.stringify(n)}).click()`)
      counts[n] = await p.evaluate(`document.querySelectorAll('.dish').length`)
      if (counts[n] === 0) {
        await has(p, 'Belum ada contoh menu', '#menu')
        await shot(p, 'menu-kosong')
        await p.click('Lihat semua menu', '#menu')
        check('U29', 'kategori kosong punya jalan kembali', (await p.evaluate(`document.querySelectorAll('.dish').length`)) === all)
      }
    }
    check('U29', 'setiap kategori menyaring dan Semua memulihkan', counts.Semua === all && names.some((n) => counts[n] === 0), counts)
    await p.click('Semua', '.filters')
    const empty = await p.evaluate(`(() => { for (const b of document.querySelectorAll('.dish button')) { if (b.getAttribute('aria-expanded') === 'false') b.click(); } return true })()`)
    for (let i = 1; i <= all; i++) {
      await p.evaluate(`(() => { const b = document.querySelector('.dish:nth-child(${i}) button'); if (b.getAttribute('aria-expanded') === 'false') b.click() })()`)
      if ((await p.text('#menu')).includes('Isi seporsinya belum dicatat')) break
    }
    check('U29', 'detail tanpa catatan isi mengatakannya terus terang', empty && (await p.text('#menu')).includes('Isi seporsinya belum dicatat'))
    check('U29', 'kartu permintaan tetap ada', (await p.text('.ticket')).includes('Staf sedang mengecek'))
    check('U28', 'menu dan harga berlabel simulasi', (await p.text('#menu')).includes('Contoh menu dan harga simulasi'))
    const problem = await p.evaluate(`(async () => { Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: () => Promise.reject(new Error('ditolak')) } }); return true })()`)
    await p.click('Salin alamat', '#lokasi')
    await has(p, 'Salin manual dari kolom ini', '#lokasi')
    check('U01', 'salin alamat punya cadangan manual, tanpa tombol rute tebakan', problem && !(await p.text('#lokasi')).includes('Buka rute'))
  })

  await scenario('U30', 'tombol kembali', async () => {
    const p = await (await context()).page({ width: 1200, height: 800 })
    await p.goto(base)
    await review(p)
    await p.click('Ubah', '.booking')
    await p.click('Lihat menu', '.detail')
    await p.until(`location.hash === '#menu'`, 'menu')
    await p.evaluate(`history.back()`)
    await p.until(`location.hash === ''`, 'kembali')
    check('U30', 'tombol kembali mempertahankan area dan isian', (await p.evaluate(`document.querySelector('#jumlah')?.value`)) === '4')
  })
}
