// Build guide tidak mengenal simulasi, apa pun isi URL atau penyimpanannya.
export const needs = ['guide', 'demo', 'subfolder']

export default async function ({ urls, context, check, scenario, shot }) {
  const c = await context()
  await scenario('U01', 'guide tidak bisa berubah menjadi demo', async () => {
    const p = await c.page({ width: 390, height: 844, mobile: true, init: `try { for (const k of ['mode', 'demo', 'app-mode', 'antheng-demo']) localStorage.setItem(k, 'demo') } catch {}` })
    for (const tail of ['', '#staf-simulasi', '?mode=demo', '?demo=1#staf-simulasi', '#%73taf-simulasi']) {
      // Dokumen kosong dulu, supaya hash diuji sebagai alamat yang baru dibuka.
      await p.call('Page.navigate', { url: 'about:blank' })
      await p.goto(urls.guide + tail)
      const text = await p.text()
      check('U01', `guide "${tail || '/'}" hanya berisi info`, text.includes('Panduan ini sedang disiapkan') && !/staf|simulasi|setujui 15|antheng/i.test(text) && !(await p.evaluate(`!!document.querySelector('form, input, .ribbon')`)), text.slice(0, 80))
    }
    check('U01', 'tanpa tautan rute selama tujuan belum terverifikasi', (await p.evaluate(`[...document.querySelectorAll('a')].filter((a) => /maps|goo\\.gl|http/.test(a.getAttribute('href'))).length`)) === 0)
    check('U02', 'guide tidak membuat basis data demo', !(await p.evaluate(`indexedDB.databases().then((d) => d.some((x) => x.name === 'antheng-demo'))`)))
    check('U02', 'guide tidak meminta aset demo', ![...p.requests.values()].some((r) => /scene\.json|katalog|glb|webp|SceneCanvas/.test(r.url)))
    await shot(p, 'guide-390')
    const wide = await c.page()
    await wide.goto(urls.guide)
    await shot(wide, 'guide-1440')
  })
  await scenario('U02', 'berkas yang tidak ada', async () => {
    const p = await c.page()
    await p.goto(urls.guide)
    const codes = await p.evaluate(`Promise.all(['staf-simulasi', 'models/antheng-v10b.glb', 'katalog.json', 'src/app/DemoApp.tsx'].map((u) => fetch(u).then((r) => r.status)))`)
    check('U02', 'aset demo dijawab 404 oleh guide', codes.every((s) => s === 404), codes)
  })
  await scenario('U31', 'subfolder', async () => {
    const p = await (await context()).page()
    await p.goto(urls.subfolder)
    await p.until(`document.querySelector('.stage__poster')?.complete && document.querySelectorAll('.doors .status').length === 2`, 'demo di subfolder')
    await p.click('Jelajahi 3D')
    await p.until(`!!document.querySelector('.stage__scene[data-ready]')`, '3D di subfolder', 15000)
    const lost = [...p.requests.values()].filter((r) => r.status >= 400 || !r.url.startsWith(urls.subfolder)).map((r) => r.url).filter((u) => !u.startsWith('data:') && !u.startsWith('blob:') && !u.endsWith('favicon.ico'))
    check('U31', 'seluruh berkas termuat relatif di /coba/warkop/', lost.length === 0, lost)
  })
}
