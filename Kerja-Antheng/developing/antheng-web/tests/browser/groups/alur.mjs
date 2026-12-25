// Satu kunjungan lengkap di dua tab, memakai jam contoh 18.40 WIB dari acuan.
import { active, after, approve, areaOf, arrive, frozenClock, has, observe, openStaff, pick, review, send, setClock, snapshot, START } from '../steps.mjs'

export const needs = ['demo']

export default async function ({ urls, context, check, shot }) {
  const base = urls.demo
  const c = await context()
  const guest = await c.page({ init: frozenClock() })
  const staff = await c.page({ init: frozenClock() })
  await guest.goto(base)
  await guest.until(`document.querySelectorAll('.doors .status').length === 2`, 'kondisi area')

  // U03 daftar, detail dan isian selalu menunjuk area yang sama.
  for (const mark of ['A', 'B']) {
    await pick(guest, mark)
    const seen = await guest.evaluate(`({
      judul: document.querySelector('#judul-detail').innerText,
      isian: document.querySelector('.booking h4').innerText,
      daftar: [...document.querySelectorAll('.door__pick')].map((e) => e.getAttribute('aria-pressed')).join(),
      foto: document.querySelector('.door[data-chosen] img').alt })`)
    check('U03', `memilih Area ${mark} dari daftar`, seen.judul.startsWith(`Area ${mark}`) && seen.isian.endsWith(`Area ${mark}`) && seen.daftar === (mark === 'A' ? 'true,false' : 'false,true') && seen.foto, seen)
  }

  // U07 batas isian.
  await pick(guest, 'A')
  for (const [field, info, wrong] of [['#jumlah', '#jumlah-info', ['0', '5', '2,5', '2.5', '', 'dua']], ['#eta', '#eta-info', ['0', '16', '1.5', '']]]) {
    for (const value of wrong) {
      await guest.fill('#jumlah', '4')
      await guest.fill('#eta', '10')
      await guest.fill(field, value)
      await guest.click('Lanjutkan', '.booking')
      const got = await guest.evaluate(`({ pesan: document.querySelector('${info}').innerText, salah: document.querySelector('${field}').getAttribute('aria-invalid'), fokus: document.activeElement?.id })`)
      check('U07', `${field} "${value}" ditolak di dekat kolom`, got.salah === 'true' && `#${got.fokus}` === field, got)
    }
  }
  for (const [party, eta] of [[1, 1], [4, 15]]) {
    await review(guest, { mark: 'A', party, eta })
    check('U07', `${party} orang dan ${eta} menit diterima`, (await guest.text('.booking__summary')).includes(`${party} orang`))
    await guest.click('Ubah', '.booking')
  }

  // U32 mulai: 18.40.00 mengajukan.
  await review(guest, { mark: 'A', party: 4, eta: 10 })
  await shot(guest, 'alur-1-tinjau')
  await send(guest)
  const pending = await guest.text('.ticket')
  check('U32', 'menunggu tanpa kode, batas jawaban 18.42.00 WIB', pending.includes('18.42.00 WIB') && !/AN-\d{4}/.test(pending), pending.replace(/\n/g, ' '))
  await openStaff(staff, base)
  await has(staff, 'P-01')
  await shot(staff, 'alur-2-staf-menunggu')

  // U11 tanpa tanda.
  await staff.click('Setujui 15 menit')
  await has(staff, 'Tandai dulu tempat')
  check('U11', 'setuju tanpa centang ditolak dan permintaan tetap menunggu', active(await snapshot(staff))[0]?.status === 'pending')

  await setClock(guest, after(60))
  await approve(staff)
  await staff.until(`!!document.querySelector('.request--confirmed')`, 'disetujui')
  await guest.until(`!!document.querySelector('.ticket--confirmed')`, 'kartu disetujui')
  const code = await guest.evaluate(`document.querySelector('.ticket__code strong').innerText`)
  const card = await guest.text('.ticket')
  check('U32', 'kode sama di dua tab, batas 18.56.00 WIB, sisa 15 menit penuh', /^AN-\d{4}$/.test(code) && (await staff.text('.request__code')) === code && card.includes('18.56.00 WIB') && card.includes('15 menit 00 detik'), card.replace(/\n/g, ' '))
  await shot(guest, 'alur-3-disetujui')
  await shot(staff, 'alur-4-staf-disetujui')

  // U25 melihat menu dan area lain tidak menyentuh reservasi.
  const before = await snapshot(guest)
  await pick(guest, 'B')
  await guest.click('Lihat menu', '.detail')
  await guest.until(`!!document.querySelector('.active-bar')`, 'ringkasan aktif')
  const bar = await guest.text('.active-bar')
  check('U25', 'pilih B dan buka menu tidak mengubah reservasi A', (await snapshot(guest)).revision === before.revision && bar.includes('Area A') && !bar.includes(code), bar)
  await guest.click('.active-bar')
  await guest.until(`document.activeElement?.id === 'permintaan'`, 'kembali ke kartu')
  check('U25', 'ringkasan mengembalikan ke kartu dengan kode yang sama', (await guest.text('.ticket__code strong')) === code)

  // U13 muat ulang sesudah 300 detik.
  await setClock(guest, after(360))
  await guest.reload()
  await guest.until(`!!document.querySelector('.ticket--confirmed')`, 'kartu pulih')
  const later = await guest.text('.ticket__clock')
  check('U13', 'muat ulang pada detik 300: sisa 10 menit, batas tetap 18.56.00', later.includes('10 menit 00 detik') && later.includes('18.56.00 WIB'), later.replace(/\n/g, ' '))

  // U14 laporan basi dan jeda.
  await setClock(guest, after(700))
  await staff.click('Jeda permintaan baru')
  await has(staff, 'Permintaan baru dijeda')
  await guest.until(`document.querySelector('.doors').innerText.includes('Belum ada info terbaru')`, 'laporan basi')
  check('U14', 'laporan basi dan jeda tidak menghapus kode', (await guest.text('.ticket__code strong')) === code)

  // U15 kode salah, benar, lalu diulang.
  await arrive(staff, 'AN-0000')
  await has(staff, 'Kode tidak cocok')
  check('U15', 'kode salah tidak mencatat kedatangan', active(await snapshot(staff))[0]?.status === 'confirmed')
  await arrive(staff, code)
  await has(guest, 'Kedatangan tercatat', '.ticket')
  const done = await snapshot(staff)
  check('U15', 'kode benar mencatat satu kedatangan dan melepas alokasi', done.bookings.filter((b) => b.status === 'arrived').length === 1 && done.allocations.length === 0 && !(await staff.evaluate(`!!document.querySelector('[name=kode]')`)))
  await shot(staff, 'alur-5-staf-selesai')

  // U20 dan U10 area terkunci sampai dicek ulang.
  check('U20', 'area wajib dicek ulang setelah tamu tiba', areaOf(done, 'area-a').needs_recheck === true && (await staff.text('.control')).includes('Perlu cek ulang'))
  await staff.click('Terima permintaan lagi')
  await has(staff, 'Permintaan baru diterima')
  await pick(guest, 'A')
  await has(guest, 'Belum bisa diajukan', '.detail')
  check('U20', 'membuka penerimaan saja belum membuka area', !(await guest.evaluate(`!!document.querySelector('#jumlah')`)))
  await observe(staff, 'A', 'Longgar')
  await guest.until(`!!document.querySelector('#jumlah')`, 'form terbuka lagi')
  check('U20', 'cek ulang membuka pengajuan baru', true)

  for (const [name, page] of [['tamu', guest], ['staf', staff]]) {
    const place = await page.evaluate(`location.href + document.title`)
    check('U32', `pita simulasi tampil dan kode tidak ada di URL ${name}`, (await page.text('.ribbon')).includes('Simulasi · Tidak memesan tempat di warung') && !place.includes(code))
    check('U32', `konsol ${name} bersih`, page.logs.length === 0, page.logs.join(' | '))
  }
  check('U32', 'jam awal sesuai contoh', START.endsWith('11:40:00.000Z'))
}
