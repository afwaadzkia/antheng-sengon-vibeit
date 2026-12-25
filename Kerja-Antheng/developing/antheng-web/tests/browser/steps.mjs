// Langkah yang dipakai bersama oleh kelompok uji.
export const START = '2026-12-26T11:40:00.000Z' // 18.40.00 WIB, contoh pada acuan reservasi

/** Mengganti Date di halaman. Semua tab satu konteks membaca jam beku yang sama. */
export const frozenClock = (start = START) => `(() => {
  const Real = Date
  const key = 'uji-jam'
  const now = () => { try { const v = localStorage.getItem(key); return v === null ? Real.now() : Number(v) } catch { return Real.now() } }
  try { if (localStorage.getItem(key) === null) localStorage.setItem(key, '${Date.parse(start)}') } catch {}
  globalThis.Date = class extends Real {
    constructor(...a) { if (a.length) super(...a); else super(now()) }
    static now() { return now() }
  }
})()`

export const setClock = (page, at) => page.evaluate(`localStorage.setItem('uji-jam', '${typeof at === 'number' ? at : Date.parse(at)}')`)
export const after = (seconds, from = START) => Date.parse(from) + seconds * 1000

export const snapshot = (page) =>
  page.evaluate(`new Promise((ok, no) => {
    const open = indexedDB.open('antheng-demo', 1)
    open.onerror = () => no(open.error)
    open.onsuccess = () => {
      const get = open.result.transaction('state').objectStore('state').get('demo-v1')
      get.onsuccess = () => { open.result.close(); ok(get.result ?? null) }
      get.onerror = () => no(get.error)
    }
  })`)

export const active = (s) => s.bookings.filter((b) => b.status === 'pending' || b.status === 'confirmed')
export const areaOf = (s, id) => s.areas.find((a) => a.id === id)

export const pick = (page, mark) => page.click(`.door:nth-child(${mark === 'A' ? 1 : 2}) .door__pick`)

export async function review(page, { mark = 'A', party = 4, eta = 10 } = {}) {
  await pick(page, mark)
  await page.fill('#jumlah', String(party))
  await page.fill('#eta', String(eta))
  await page.click('Lanjutkan', '.booking')
  await page.until(`!!document.querySelector('.booking__summary')`, 'tinjauan')
}

export async function send(page) {
  await page.click('Kirim permintaan', '.booking')
  await page.until(`!!document.querySelector('.ticket--pending')`, 'kartu menunggu')
}

export async function request(page, options) {
  await review(page, options)
  await send(page)
}

export const staffUrl = (base) => `${base}#staf-simulasi`

export async function openStaff(page, base) {
  await page.goto(staffUrl(base))
  await page.until(`!!document.querySelector('.control')`, 'panel staf')
}

export async function approve(staff) {
  await staff.until(`!!document.querySelector('.request--pending .check input')`, 'permintaan masuk')
  if (!(await staff.evaluate(`document.querySelector('.request--pending .check input').checked`))) await staff.click('.request--pending .check input')
  await staff.click('Setujui 15 menit')
}

export async function readyToArrive(staff, code) {
  await staff.fill('[name=kode]', code)
  await staff.click('Sudah tiba', '.request--confirmed')
  await staff.until(`!!document.querySelector('[aria-label="Konfirmasi kedatangan"]')`, 'konfirmasi tiba')
}

export async function arrive(staff, code) {
  await readyToArrive(staff, code)
  await staff.click('Ya, catat tiba')
}

/** Menekan tombol di dua tab sedekat mungkin. */
export const tap = (page, name, scope) => page.evaluate(`${page.locate(name, scope)}.click()`)

export const observe = (staff, mark, label) => staff.click(label, `[aria-label="Catat kondisi Area ${mark}"]`)

export const has = (page, text, scope) => page.until(`(document.querySelector(${JSON.stringify(scope ?? 'body')})?.innerText ?? '').includes(${JSON.stringify(text)})`, `teks "${text}"`)

/** Kembali ke maket dan menunggu isinya selesai disusun ulang, supaya klik berikutnya tidak meleset. */
export async function toTop(page) {
  await page.evaluate(`scrollTo({ top: 0, behavior: 'instant' })`)
  await page.until(`document.querySelector('.stage').dataset.at === 'model' && document.querySelector('.stops li button').hasAttribute('aria-current')`, 'panggung di maket')
  await page.evaluate(`new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok)))`)
}
