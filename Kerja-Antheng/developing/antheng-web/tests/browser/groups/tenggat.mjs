// Batas waktu tepat di detiknya. Tiap kasus memakai profil sendiri.
import { active, after, approve, areaOf, arrive, frozenClock, has, observe, openStaff, pick, request, setClock, snapshot } from '../steps.mjs'

export const needs = ['demo']

export default async function ({ urls, context, check, scenario, shot }) {
  const base = urls.demo
  const pair = async () => {
    const c = await context()
    const guest = await c.page({ init: frozenClock() })
    const staff = await c.page({ init: frozenClock() })
    await guest.goto(base)
    await openStaff(staff, base)
    return { c, guest, staff }
  }
  const status = async (page) => (await snapshot(page)).bookings.at(-1)?.status

  await Promise.all([
    scenario('U04', 'laporan 599 dan 600 detik', async () => {
      const { guest } = await pair()
      const checked = Date.parse(areaOf(await snapshot(guest), 'area-a').observed_at)
      await setClock(guest, checked + 599_000)
      await pick(guest, 'A')
      await guest.until(`!!document.querySelector('#jumlah')`, 'form terbuka')
      check('U04', 'detik 599 masih segar dan bisa diajukan', (await guest.text('.detail__state')).includes('Longgar'))
      await setClock(guest, checked + 600_000)
      await has(guest, 'Belum bisa diajukan', '.detail')
      check('U04', 'detik 600 menjadi belum ada info dan terkunci', (await guest.text('.detail__state')).includes('Belum ada info terbaru') && !(await guest.evaluate(`!!document.querySelector('#jumlah')`)))
      await setClock(guest, checked + 900_000)
      await has(guest, 'Kondisi belum diperbarui. Kamu tetap bisa melihat area.')
      check('U04', 'semua basi: ringkasan jujur tanpa status pengganti', true)
    }),
    scenario('U12', 'setuju detik 119', async () => {
      const { guest, staff } = await pair()
      await request(guest)
      await setClock(guest, after(119))
      await approve(staff)
      await guest.until(`!!document.querySelector('.ticket--confirmed')`, 'disetujui')
      const b = active(await snapshot(guest))[0]
      check('U12', 'detik 119 disetujui dengan 900 detik penuh', Date.parse(b.hold_until) - Date.parse(b.confirmed_at) === 900_000 && (await guest.text('.ticket__clock')).includes('15 menit 00 detik'))
    }),
    scenario('U12', 'setuju detik 120', async () => {
      const { guest, staff } = await pair()
      await request(guest)
      await staff.click('.request--pending .check input')
      await setClock(guest, after(120))
      await has(guest, 'Belum ada jawaban dalam 2 menit', '.ticket')
      await has(staff, 'Lepas tanda di Area A')
      const b = (await snapshot(staff)).bookings.at(-1)
      check('U12', 'detik 120 menjadi tidak dijawab, tanpa kode, tombol setuju hilang', b.status === 'unanswered' && b.code === null && !(await staff.evaluate(`!!document.querySelector('.request--pending')`)), b.status)
      check('U12', 'staf diingatkan melepas tanda yang telanjur dipasang', true)
      await shot(staff, 'tenggat-tanda-telanjur')
      await shot(guest, 'tenggat-tidak-dijawab')
    }),
    scenario('U16', 'tiba detik 899', async () => {
      const { guest, staff } = await pair()
      await request(guest)
      await approve(staff)
      await guest.until(`!!document.querySelector('.ticket--confirmed')`, 'disetujui')
      const code = await guest.text('.ticket__code strong')
      await setClock(guest, after(899))
      await arrive(staff, code)
      await has(guest, 'Kedatangan tercatat', '.ticket')
      check('U16', 'detik 899 sah', (await status(guest)) === 'arrived')
    }),
    scenario('U16', 'tiba detik 900', async () => {
      const { guest, staff } = await pair()
      await request(guest)
      await approve(staff)
      await guest.until(`!!document.querySelector('.ticket--confirmed')`, 'disetujui')
      const code = await guest.text('.ticket__code strong')
      await setClock(guest, after(781))
      await guest.until(`document.querySelector('[role=status][aria-live]').innerText.length > 0`, 'pengumuman dua menit')
      check('U32', 'pembaca layar diberi tahu dua menit tersisa', (await guest.text('.sr-only[aria-live]')).includes('menit'), await guest.text('.sr-only[aria-live]'))
      await setClock(guest, after(900))
      await has(guest, 'Waktu 15 menit berakhir', '.ticket')
      await staff.until(`!document.querySelector('.request--confirmed')`, 'kartu staf hilang')
      const s = await snapshot(guest)
      check('U16', 'detik 900 kedaluwarsa, kode hilang dari kartu, alokasi lepas', s.bookings.at(-1).status === 'expired' && !(await guest.text('.ticket')).includes(code) && s.allocations.length === 0 && areaOf(s, 'area-a').needs_recheck)
    }),
    scenario('U19', 'tutup semua tab', async () => {
      const { c, guest, staff } = await pair()
      await request(guest)
      await approve(staff)
      await guest.until(`!!document.querySelector('.ticket--confirmed')`, 'disetujui')
      const code = await guest.text('.ticket__code strong')
      await Promise.all([guest.close(), staff.close()])
      const again = await c.page({ init: frozenClock(new Date(after(901)).toISOString()) + `;localStorage.setItem('uji-jam', '${after(901)}')` })
      await openStaff(again, base)
      const s = await snapshot(again)
      check('U19', 'dibuka lagi setelah tenggat: sudah kedaluwarsa, kode tidak tampil', s.bookings.at(-1).status === 'expired' && !(await again.text()).includes(code) && s.allocations.length === 0)
      await observe(again, 'A', 'Longgar')
      const next = await c.page({ init: frozenClock() })
      await next.goto(base)
      await request(next)
      check('U20', 'setelah cek ulang, tab baru bisa mengajukan lagi', active(await snapshot(next)).length === 1)
    }),
  ])
}
