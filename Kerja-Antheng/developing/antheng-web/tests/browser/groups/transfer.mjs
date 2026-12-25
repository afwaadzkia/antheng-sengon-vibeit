// Muatan dingin, cache dimatikan. Server uji tidak memampatkan, jadi angkanya batas atas.
export const needs = ['demo']
const kb = (n) => `${(n / 1000).toFixed(0)} KB`

export default async function ({ urls, context, check, scenario }) {
  const measure = (name, options) =>
    scenario('U31', name, async () => {
      const p = await (await context()).page(options)
      await p.call('Network.setCacheDisabled', { cacheDisabled: true })
      const total = () => [...p.requests.values()].reduce((sum, r) => sum + r.bytes, 0)
      const heavy = () => [...p.requests.values()].filter((r) => /\.glb|SceneCanvas/.test(r.url))
      await p.goto(urls.demo)
      await p.until(`document.querySelector('.stage__poster')?.complete`, 'poster')
      await new Promise((ok) => setTimeout(ok, 1200))
      const first = total()
      const biggest = [...p.requests.values()].sort((a, b) => b.bytes - a.bytes).slice(0, 4).map((r) => `${r.url.split('/').pop()} ${kb(r.bytes)}`)
      check('U31', `${name}: muatan awal ≤ 1 MB tanpa GLB dan Three.js`, first <= 1_000_000 && heavy().length === 0, `${kb(first)}; ${biggest.join(', ')}`)
      await p.click('Jelajahi 3D')
      await p.until(`!!document.querySelector('.stage__scene[data-ready]')`, 'siap', 15000)
      await new Promise((ok) => setTimeout(ok, 500))
      const glb = heavy().find((r) => r.url.endsWith('.glb'))
      const opened = total()
      check('U31', `${name}: GLB ≤ 3 MB, total setelah klik ≤ 5 MB`, glb?.bytes <= 3_000_000 && opened <= 5_000_000, `GLB ${kb(glb?.bytes ?? 0)}, total ${kb(opened)}`)
      const travel = await p.evaluate(`document.querySelector('.tour').offsetHeight - document.querySelector('.stage').offsetHeight`)
      for (let i = 1; i <= 8; i++) {
        await p.evaluate(`scrollTo({ top: ${(travel * i) / 8}, behavior: 'instant' })`)
        await new Promise((ok) => setTimeout(ok, 250))
      }
      await p.evaluate(`scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' })`)
      await new Promise((ok) => setTimeout(ok, 700))
      check('U31', `${name}: seluruh halaman dan tur`, true, `total ${kb(total())}`)
    })
  await measure('ponsel 390', { width: 390, height: 844, mobile: true, scale: 2 })
  await measure('desktop 1440', { width: 1440, height: 900 })
}
