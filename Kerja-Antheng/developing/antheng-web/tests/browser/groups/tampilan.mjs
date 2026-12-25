// Ukuran layar, sasaran sentuh, kontras, keyboard dan pengurangan gerak.
import { approve, frozenClock, openStaff, pick, request } from '../steps.mjs'

export const needs = ['demo']
const pause = (ms) => new Promise((ok) => setTimeout(ok, ms))
const sizes = [
  { nama: '320', width: 320, height: 640, mobile: true },
  { nama: '390', width: 390, height: 844, mobile: true },
  { nama: '768', width: 768, height: 1024, mobile: true },
  { nama: '1440', width: 1440, height: 900 },
  { nama: 'zoom200', width: 720, height: 450 },
]

/** Dijalankan di halaman. Mengembalikan daftar masalah, bukan nilai lulus. */
const audit = (minimum) => `(() => {
  const shown = (e) => e.checkVisibility({ visibilityProperty: true, opacityProperty: true })
  const name = (e) => (e.getAttribute('aria-label') ?? e.innerText ?? '').trim().replace(/\\s+/g, ' ').slice(0, 40) || e.className || e.tagName
  const out = { melebar: document.documentElement.scrollWidth - document.documentElement.clientWidth, kecil: [], terpotong: [], keluar: [], kontras: [], tanpaAlt: [], idGanda: [], tanpaNama: [] }
  for (const e of document.querySelectorAll('button, a, input:not([type=checkbox]), select, .check')) {
    if (!shown(e)) continue
    const r = e.getBoundingClientRect()
    if (!name(e) && !e.labels?.length) out.tanpaNama.push(e.outerHTML.slice(0, 60))
    // Tautan di tengah kalimat dikecualikan, sama seperti WCAG 2.5.8.
    const inline = e.tagName === 'A' && getComputedStyle(e).display === 'inline' && e.closest('p, li').innerText.trim() !== e.innerText.trim()
    if (!inline && (r.height < ${minimum} - 0.5 || r.width < ${minimum} - 0.5)) out.kecil.push(name(e) + ' ' + Math.round(r.width) + '×' + Math.round(r.height))
    if (r.left < -1 || r.right > innerWidth + 1) out.keluar.push(name(e))
  }
  const rgb = (c) => { const m = c.match(/[\\d.]+/g)?.map(Number) ?? [0, 0, 0, 0]; return c.startsWith('color(srgb') ? [m[0] * 255, m[1] * 255, m[2] * 255, m[3] ?? 1] : [m[0], m[1], m[2], m[3] ?? 1] }
  const lum = ([r, g, b]) => { const f = (v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4); return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b) }
  const seen = new Set()
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
  for (let t = walk.nextNode(); t; t = walk.nextNode()) {
    const e = t.parentElement
    if (!t.textContent.trim() || seen.has(e) || !shown(e) || e.closest('.sr-only, .skip, script, style, [aria-hidden=true]')) continue
    seen.add(e)
    const s = getComputedStyle(e)
    if (s.overflow !== 'visible' && e.scrollWidth > e.clientWidth + 1 && s.textOverflow !== 'ellipsis' && e.clientWidth) out.terpotong.push(name(e))
    // Teks di atas gambar diperiksa lewat tangkapan layar.
    if (e.closest('.door__pick, .stage__foot, .stage__bar, .sign') || (e.closest('.stage') && !e.closest('.tiles, .pin, .card, .opening, .tools'))) continue
    let back = null
    let alpha = false
    for (let up = e; up && !back; up = up.parentElement) {
      const c = rgb(getComputedStyle(up).backgroundColor)
      if (c[3] === 1) back = c
      else if (c[3] > 0) alpha = true
    }
    if (alpha || e.closest(':disabled')) continue
    const [a, b] = [lum(rgb(s.color)), lum(back ?? [255, 255, 255])]
    const ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)
    const size = parseFloat(s.fontSize)
    const need = size >= 24 || (size >= 18.66 && Number(s.fontWeight) >= 700) ? 3 : 4.5
    if (ratio < need) out.kontras.push(name(e) + ' ' + ratio.toFixed(2))
  }
  out.tanpaAlt = [...document.images].filter((i) => !i.hasAttribute('alt')).map((i) => i.src)
  const ids = [...document.querySelectorAll('[id]')].map((e) => e.id)
  out.idGanda = ids.filter((id, i) => ids.indexOf(id) !== i)
  return out
})()`

export default async function ({ urls, context, check, scenario, shot }) {
  const base = urls.demo
  const clean = async (page, label, minimum = 44) => {
    const r = await page.evaluate(audit(minimum))
    const trouble = Object.entries(r).filter(([, v]) => (typeof v === 'number' ? v > 0 : v.length)).map(([k, v]) => `${k}: ${Array.isArray(v) ? v.slice(0, 5).join('; ') : v}`)
    check('U30', label, trouble.length === 0, trouble.join(' | '))
  }
  const show = async (page, selector, file) => {
    await page.evaluate(`document.querySelector(${JSON.stringify(selector)})?.scrollIntoView({ block: 'start', behavior: 'instant' })`)
    await pause(200)
    await page.evaluate(`Promise.all([...document.images].filter((i) => { const r = i.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight }).map((i) => i.decode().catch(() => {})))`)
    await shot(page, file)
  }

  await Promise.all(
    sizes.map(({ nama, ...size }) =>
      scenario('U30', nama, async () => {
        const c = await context()
        const guest = await c.page({ ...size, init: frozenClock() })
        const staff = await c.page({ ...size, init: frozenClock() })
        await guest.goto(base)
        await guest.until(`document.querySelectorAll('.doors .status').length === 2`, 'kondisi')
        await pause(400)
        await shot(guest, `${nama}-01-pembuka`)
        await clean(guest, `${nama}: halaman tamu`)
        await pick(guest, 'A')
        await guest.fill('#jumlah', '9')
        await guest.click('Lanjutkan', '.booking')
        await clean(guest, `${nama}: detail dengan galat isian`)
        await show(guest, '.doors', `${nama}-02-area`)
        await show(guest, '.booking', `${nama}-03-form`)
        await show(guest, '#menu', `${nama}-04-menu`)
        await show(guest, '#lokasi', `${nama}-05-lokasi`)
        await show(guest, '.footer', `${nama}-06-kaki`)
        await request(guest)
        await show(guest, '.ticket', `${nama}-07-menunggu`)
        await clean(guest, `${nama}: menunggu`)
        await openStaff(staff, base)
        await shot(staff, `${nama}-08-staf`)
        await clean(staff, `${nama}: staf menunggu`, 48)
        await approve(staff)
        await guest.until(`!!document.querySelector('.ticket--confirmed')`, 'disetujui')
        await clean(guest, `${nama}: disetujui`)
        await show(guest, '.ticket', `${nama}-09-disetujui`)
        await clean(staff, `${nama}: staf disetujui`, 48)
        await show(staff, '.request--confirmed', `${nama}-10-staf-disetujui`)
        await staff.evaluate(`[...document.querySelectorAll('.staff__tabs button')].at(-1).click()`)
        await clean(staff, `${nama}: staf area`, 48)
        await show(staff, '.staff__areas', `${nama}-11-staf-area`)
        // Ringkasan aktif tidak boleh menutupi kontrol yang sedang difokuskan.
        await guest.evaluate(`document.querySelector('.footer a:last-of-type').focus()`)
        await pause(150)
        const covered = await guest.evaluate(`(() => { const f = document.activeElement.getBoundingClientRect(); const b = document.querySelector('.active-bar')?.getBoundingClientRect(); return !!b && f.bottom > b.top && f.top < b.bottom && f.right > b.left && f.left < b.right })()`)
        check('U30', `${nama}: ringkasan aktif tidak menutupi fokus`, !covered)
        check('U30', `${nama}: konsol bersih`, guest.logs.length + staff.logs.length === 0, [...guest.logs, ...staff.logs])
      }),
    ),
  )
}
