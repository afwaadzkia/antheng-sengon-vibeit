// Dua pihak menekan tombol pada saat yang sama.
import { active, approve, areaOf, frozenClock, has, observe, openStaff, pick, readyToArrive, request, review, snapshot, tap } from '../steps.mjs'

export const needs = ['demo']
const NO_CHANNEL = ';delete globalThis.BroadcastChannel;'

export default async function ({ urls, context, check, scenario }) {
  const base = urls.demo
  const pages = async (...inits) => {
    const c = await context()
    return Promise.all(inits.map((extra) => c.page({ init: frozenClock() + extra })))
  }

  await Promise.all([
    scenario('U09', 'dua sesi berebut A', async () => {
      const [one, two] = await pages('', '')
      await one.goto(base)
      await two.goto(base)
      await Promise.all([review(one), review(two)])
      await Promise.all([tap(one, 'Kirim permintaan', '.booking'), tap(two, 'Kirim permintaan', '.booking')])
      await one.until(`!!document.querySelector('.ticket--pending, .booking .field__error, .locked')`, 'hasil satu')
      await two.until(`!!document.querySelector('.ticket--pending, .booking .field__error, .locked')`, 'hasil dua')
      const s = await snapshot(one)
      const cards = (await one.evaluate(`document.querySelectorAll('.ticket--pending').length`)) + (await two.evaluate(`document.querySelectorAll('.ticket--pending').length`))
      check('U09', 'dua sesi kirim bersamaan: satu alokasi, satu kartu', active(s).length === 1 && s.allocations.length === 1 && cards === 1, { aktif: active(s).length, cards })
      const loser = (await one.evaluate(`!!document.querySelector('.ticket--pending')`)) ? two : one
      check('U09', 'yang kalah mendapat penjelasan', /Staf sedang menangani|baru saja berubah/.test(await loser.text('.detail')))
      const winner = loser === one ? two : one
      await pick(winner, 'B')
      check('U09', 'sesi yang sama tidak bisa meminta area kedua', (await winner.text('.detail')).includes('Kamu masih punya satu permintaan berjalan') && !(await winner.evaluate(`!!document.querySelector('#jumlah')`)))
    }),
    scenario('U06', 'dua petugas, versi sama', async () => {
      const [one, two] = await pages('', NO_CHANNEL)
      await openStaff(one, base)
      await openStaff(two, base)
      await observe(one, 'A', 'Terbatas')
      await has(one, 'Area A disimpan')
      await observe(two, 'A', 'Penuh')
      await has(two, 'Ada pembaruan dari petugas lain')
      check('U06', 'petugas kedua diminta memeriksa ulang, data pertama bertahan', areaOf(await snapshot(two), 'area-a').status === 'limited')
    }),
    scenario('U05', 'satu area diperbarui', async () => {
      const [guest, staff] = await pages('', '')
      await guest.goto(base)
      await openStaff(staff, base)
      const before = await snapshot(guest)
      await observe(staff, 'B', 'Penuh')
      await guest.until(`document.querySelector('.tiles li:nth-child(2)').innerText.includes('Penuh')`, 'tab tamu ikut berubah')
      const s = await snapshot(guest)
      check('U05', 'tab tamu berubah, waktu cek area A tetap', areaOf(s, 'area-a').observed_at === areaOf(before, 'area-a').observed_at && areaOf(s, 'area-b').observed_at !== areaOf(before, 'area-b').observed_at)
      await pick(guest, 'B')
      check('U10', 'area penuh tidak bisa diajukan', (await guest.text('.detail')).includes('Area ini penuh'))
      await observe(staff, 'B', 'Tidak digunakan')
      await has(guest, 'Area ini sedang tidak digunakan', '.detail')
      check('U10', 'area ditutup tidak bisa diajukan', true)
      await pick(guest, 'A')
      await staff.click('Jeda permintaan baru')
      await has(guest, 'Permintaan baru sedang dijeda staf', '.detail')
      check('U10', 'penerimaan dijeda mengunci pengajuan', true)
    }),
    scenario('U10', 'area berubah saat ditinjau', async () => {
      const [guest, staff] = await pages('', '')
      await guest.goto(base)
      await openStaff(staff, base)
      await review(guest)
      await observe(staff, 'A', 'Penuh')
      await has(guest, 'Area ini penuh', '.detail')
      check('U10', 'area menjadi penuh saat ditinjau: tidak terkirim', active(await snapshot(guest)).length === 0)
    }),
    scenario('U17', 'batal sebelum dan sesudah disetujui', async () => {
      const [guest, staff] = await pages('', '')
      await guest.goto(base)
      await openStaff(staff, base)
      await request(guest)
      await guest.click('Batalkan permintaan', '.ticket')
      await guest.click('Ya, batalkan', '.ticket')
      await has(guest, 'Permintaan dibatalkan', '.ticket')
      let s = await snapshot(guest)
      check('U17', 'batal saat menunggu melepas alokasi tanpa cek ulang', s.allocations.length === 0 && !areaOf(s, 'area-a').needs_recheck)
      await request(guest)
      await approve(staff)
      await guest.until(`!!document.querySelector('.ticket--confirmed')`, 'disetujui')
      await guest.click('Batalkan reservasi', '.ticket')
      await guest.click('Ya, batalkan', '.ticket')
      await has(guest, 'Permintaan dibatalkan', '.ticket')
      s = await snapshot(guest)
      check('U17', 'batal setelah disetujui melepas alokasi dan mewajibkan cek ulang', s.allocations.length === 0 && areaOf(s, 'area-a').needs_recheck)
      await pick(guest, 'A')
      check('U10', 'area yang perlu cek ulang terkunci', (await guest.text('.detail')).includes('Belum bisa diajukan'))
    }),
    scenario('U11', 'tolak dan batal oleh staf', async () => {
      const [guest, staff] = await pages('', '')
      await guest.goto(base)
      await openStaff(staff, base)
      await request(guest)
      await staff.click('Tolak', '.request--pending')
      await staff.click('Tolak permintaan', '.request--pending')
      await has(staff, 'Pilih alasannya dulu')
      await staff.evaluate(`(() => { const e = document.querySelector('.reason select'); e.focus(); Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set.call(e, 'Kasir sedang ramai'); e.dispatchEvent(new Event('change', { bubbles: true })) })()`)
      await staff.click('Tolak permintaan', '.request--pending')
      await has(guest, 'Alasan staf: Kasir sedang ramai', '.ticket')
      const s = await snapshot(guest)
      check('U11', 'penolakan beralasan melepas alokasi tanpa kode', s.bookings.at(-1).status === 'rejected' && s.bookings.at(-1).code === null && s.allocations.length === 0)
    }),
    scenario('U18', 'batal dan tiba bersamaan', async () => {
      const [guest, staff] = await pages('', '')
      await guest.goto(base)
      await openStaff(staff, base)
      await request(guest)
      await approve(staff)
      await guest.until(`!!document.querySelector('.ticket--confirmed')`, 'disetujui')
      const code = await guest.text('.ticket__code strong')
      const before = areaOf(await snapshot(guest), 'area-a').version
      await guest.click('Batalkan reservasi', '.ticket')
      await readyToArrive(staff, code)
      await Promise.all([tap(guest, 'Ya, batalkan', '.ticket'), tap(staff, 'Ya, catat tiba')])
      await guest.until(`!document.querySelector('.ticket--confirmed')`, 'berakhir')
      const s = await snapshot(guest)
      const last = s.bookings.at(-1)
      check('U18', 'satu status akhir, satu pelepasan', ['arrived', 'cancelled'].includes(last.status) && s.allocations.length === 0 && areaOf(s, 'area-a').version === before + 1, { status: last.status, versi: [before, areaOf(s, 'area-a').version] })
    }),
    scenario('U08', 'hasil tulis tidak jelas', async () => {
      // Transaksi selesai, tetapi kabarnya tidak pernah sampai ke aplikasi.
      const lost = `;(() => { const d = Object.getOwnPropertyDescriptor(IDBTransaction.prototype, 'oncomplete'); Object.defineProperty(IDBTransaction.prototype, 'oncomplete', { ...d, set(f) { if (globalThis.__hilang && this.mode === 'readwrite') { globalThis.__hilang = false; return } d.set.call(this, f) } }) })();`
      const [guest] = await pages(lost)
      await guest.goto(base)
      await review(guest)
      await guest.evaluate(`globalThis.__hilang = true`)
      await guest.click('Kirim permintaan', '.booking')
      await guest.until(`document.body.innerText.includes('Penyimpanan belum terkonfirmasi') || !!document.querySelector('.ticket--pending')`, 'kabar tidak jelas', 9000)
      const admitted = !(await guest.evaluate(`!!document.querySelector('.ticket--pending')`))
      if (admitted) await guest.click('Kirim ulang permintaan yang sama', '.booking')
      await guest.until(`!!document.querySelector('.ticket--pending')`, 'kartu muncul')
      const s = await snapshot(guest)
      check('U08', 'kirim ulang dengan ID sama: satu alokasi dan satu catatan', s.bookings.length === 1 && s.allocations.length === 1 && Object.keys(s.actions).length === 1, { jujur: admitted, aksi: Object.keys(s.actions).length })
    }),
    scenario('U22', 'tanpa kanal', async () => {
      const [guest, staff] = await pages(NO_CHANNEL, NO_CHANNEL)
      await guest.goto(base)
      await openStaff(staff, base)
      await observe(staff, 'A', 'Terbatas')
      const begun = Date.now()
      await guest.until(`document.querySelector('.tiles li:nth-child(1)').innerText.includes('Terbatas')`, 'pembacaan berkala', 9000)
      check('U22', 'tanpa BroadcastChannel tab tamu menyusul lewat pembacaan berkala', true, `${((Date.now() - begun) / 1000).toFixed(1)} dtk`)
    }),
  ])
}
