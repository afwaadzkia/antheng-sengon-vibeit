// Yang rusak hanya bagian itu. Daftar, menu dan pengajuan harus tetap bisa dipakai.
import { active, frozenClock, has, observe, openStaff, pick, request, review, snapshot, toTop } from '../steps.mjs'

export const needs = ['demo']
const FAIL_3D = 'Tampilan 3D belum bisa dibuka. Pilih area lewat daftar di bawah.'

export default async function ({ urls, context, check, scenario, shot }) {
  const base = urls.demo
  const page = async (options = {}) => (await context()).page({ width: 1200, height: 800, ...options })
  const guideWorks = async (p) => {
    await pick(p, 'B')
    const detail = await p.text('.detail')
    await p.click('Kopi', '.filters')
    return detail.includes('Patokan dari pintu') && (await p.evaluate(`document.querySelectorAll('.dish').length`)) > 0
  }

  await Promise.all([
    scenario('U21', 'IndexedDB diblokir', async () => {
      const p = await page({ init: `Object.defineProperty(globalThis, 'indexedDB', { get() { throw new DOMException('ditolak', 'SecurityError') } })` })
      await p.goto(base)
      await has(p, 'Penyimpanan peramban tidak bisa dipakai')
      const works = await guideWorks(p)
      const text = await p.text()
      check('U21', 'penyimpanan diblokir: panduan jalan, tanpa status rekaan, tanpa form', works && !text.includes('Longgar') && !(await p.evaluate(`!!document.querySelector('#jumlah')`)))
      await shot(p, 'gagal-penyimpanan')
      const s = await page({ init: `Object.defineProperty(globalThis, 'indexedDB', { get() { throw new DOMException('ditolak', 'SecurityError') } })` })
      await s.goto(`${base}#staf-simulasi`)
      await has(s, 'Penyimpanan peramban tidak bisa dipakai')
      check('U21', 'panel staf menjelaskan hal yang sama', !(await s.evaluate(`!!document.querySelector('.control')`)))
    }),
    scenario('U21', 'gagal tulis', async () => {
      const p = await page({ init: `(() => { const put = IDBObjectStore.prototype.put; IDBObjectStore.prototype.put = function (...a) { if (globalThis.__penuh) throw new DOMException('penuh', 'QuotaExceededError'); return put.apply(this, a) } })()` })
      await p.goto(base)
      await review(p)
      await p.evaluate(`globalThis.__penuh = true`)
      await p.click('Kirim permintaan', '.booking')
      await has(p, 'Belum tersimpan', '.booking')
      check('U21', 'gagal tulis tidak mengaku berhasil', active(await snapshot(p)).length === 0 && !(await p.evaluate(`!!document.querySelector('.ticket')`)))
      await p.evaluate(`globalThis.__penuh = false`)
      await p.click('Kirim ulang permintaan yang sama', '.booking')
      await p.until(`!!document.querySelector('.ticket--pending')`, 'terkirim')
      check('U21', 'kirim ulang setelah pulih menghasilkan satu permintaan', active(await snapshot(p)).length === 1)
    }),
    scenario('U21', 'rekaman rusak', async () => {
      const c = await context()
      const p = await c.page()
      await p.goto(base)
      await p.until(`document.querySelectorAll('.doors .status').length === 2`, 'awal')
      await p.evaluate(`new Promise((ok) => { const o = indexedDB.open('antheng-demo', 1); o.onsuccess = () => { const t = o.result.transaction('state', 'readwrite'); t.objectStore('state').put({ schema: 1, mode: 'demo', areas: 'rusak' }, 'demo-v1'); t.oncomplete = () => { o.result.close(); ok() } } })`)
      await p.reload()
      await has(p, 'Data simulasi di perangkat ini rusak')
      check('U21', 'rekaman rusak tidak diganti diam-diam', (await snapshot(p)).areas === 'rusak' && !(await p.text()).includes('Longgar'))
      const s = await c.page()
      await s.goto(`${base}#staf-simulasi`)
      await has(s, 'Data simulasi di perangkat ini rusak')
      await s.click('Atur ulang data simulasi')
      await s.click('Ya, atur ulang')
      await s.until(`!!document.querySelector('.control')`, 'pulih')
      await p.until(`document.querySelectorAll('.doors .status').length === 2 && !document.body.innerText.includes('rusak')`, 'tab tamu pulih')
      check('U21', 'atur ulang dari tab staf memulihkan kedua tab', true)
    }),
    scenario('U23', 'GLB terputus', async () => {
      const p = await page({ init: frozenClock() })
      await p.call('Network.setBlockedURLs', { urls: ['*.glb'] })
      await p.goto(base)
      await p.click('Jelajahi 3D')
      await has(p, FAIL_3D, '.dock')
      check('U23', 'GLB gagal: pesan jelas, tanpa kanvas', (await p.evaluate(`document.querySelectorAll('canvas').length`)) === 0)
      await shot(p, 'gagal-3d')
      await request(p)
      check('U23', 'pengajuan lewat daftar selesai saat 3D gagal', active(await snapshot(p)).length === 1)
      await p.call('Network.setBlockedURLs', { urls: [] })
      await toTop(p)
      await p.click('Coba lagi', '.dock')
      try {
        await p.until(`!!document.querySelector('.stage__scene[data-ready]')`, '3D pulih', 12000)
      } catch (error) {
        throw new Error(`${error.message} | ${await p.evaluate(`document.querySelector('.stage').dataset.at + ' ' + scrollY + ' ' + document.querySelector('.dock').innerText`)} | ${p.logs.join(' ; ')}`.replaceAll('\n', ' '))
      }
      check('U23', 'Coba lagi membuka 3D tanpa menghilangkan permintaan', (await p.evaluate(`!!document.querySelector('.ticket--pending')`)))
    }),
    scenario('U23', 'WebGL mati', async () => {
      const p = await page({ init: `(() => { const get = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (kind, ...a) { return /webgl/.test(kind) ? null : get.call(this, kind, ...a) } })()` })
      await p.goto(base)
      await p.click('Jelajahi 3D')
      await has(p, FAIL_3D, '.dock')
      check('U23', 'WebGL mati: daftar dan menu jalan', await guideWorks(p))
    }),
    scenario('U23', 'konteks WebGL hilang', async () => {
      const p = await page()
      await p.goto(base)
      await p.click('Jelajahi 3D')
      await p.until(`!!document.querySelector('.stage__scene[data-ready]')`, 'siap', 15000)
      await p.evaluate(`document.querySelector('canvas').getContext('webgl2').getExtension('WEBGL_lose_context').loseContext()`)
      await has(p, FAIL_3D, '.dock')
      check('U23', 'konteks hilang di tengah jalan ditangani', (await p.evaluate(`document.querySelectorAll('canvas').length`)) === 0)
    }),
    scenario('U23', 'poster, katalog, manifest', async () => {
      const p = await page()
      await p.call('Network.setBlockedURLs', { urls: ['*antheng-v10*.webp'] })
      await p.goto(base)
      await p.until(`document.querySelector('.stage__poster')?.hidden === true`, 'poster gagal')
      check('U23', 'poster rusak: penanda disembunyikan, daftar jalan', !(await p.evaluate(`!!document.querySelector('.stage__pins')`)) && (await guideWorks(p)))
      const q = await page()
      await q.call('Network.setBlockedURLs', { urls: ['*katalog.json', '*scene.json'] })
      await q.goto(base)
      const works = await guideWorks(q)
      await pick(q, 'A')
      await q.until(`!!document.querySelector('#jumlah')`, 'form')
      check('U23', 'katalog dan manifest hilang: daftar, menu, form jalan tanpa tombol 3D', works && !(await q.text('.opening')).includes('Jelajahi 3D'))
    }),
    scenario('U23', 'jaringan lambat dan batal cepat', async () => {
      const p = await page()
      await p.goto(base)
      await p.call('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 200_000, uploadThroughput: 90_000 })
      await p.click('Jelajahi 3D')
      await has(p, 'Memuat model 3D', '.dock')
      await pick(p, 'A')
      await p.until(`!!document.querySelector('#jumlah')`, 'form saat memuat')
      check('U23', 'jaringan lambat: ada kemajuan dan form tetap bisa dipakai', true, await p.text('.dock__load'))
      await toTop(p)
      await p.evaluate(`document.querySelector('.card__close')?.click()`)
      await p.click('Batal', '.dock')
      await p.call('Network.emulateNetworkConditions', { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 })
      await new Promise((ok) => setTimeout(ok, 1500))
      check('U26', 'dibatalkan saat mengunduh: tidak ada kanvas yang muncul belakangan', (await p.evaluate(`document.querySelectorAll('canvas').length`)) === 0 && p.logs.length === 0, p.logs)
    }),
    scenario('U21', 'staf tetap jalan setelah atur ulang', async () => {
      const p = await page()
      await openStaff(p, base)
      await observe(p, 'A', 'Penuh')
      await has(p, 'Area A disimpan')
      await p.click('Atur ulang data simulasi')
      await p.click('Tidak jadi')
      const kept = (await snapshot(p)).areas[0].status
      await p.click('Atur ulang data simulasi')
      await p.click('Ya, atur ulang')
      await has(p, 'Data simulasi diatur ulang')
      check('U21', 'atur ulang hanya berjalan setelah dikonfirmasi', kept === 'full' && (await snapshot(p)).areas[0].status === 'open')
    }),
  ])
}
