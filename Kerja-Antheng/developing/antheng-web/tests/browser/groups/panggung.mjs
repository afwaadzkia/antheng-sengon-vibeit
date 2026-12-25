// Panggung pembuka di berbagai rasio layar, dengan dan tanpa 3D.
import { frozenClock, request, toTop } from '../steps.mjs'

export const needs = ['demo']
const pause = (ms) => new Promise((ok) => setTimeout(ok, ms))

export default async function ({ urls, context, check, scenario, shot }) {
  const base = urls.demo
  // Panggung pembuka di layar pendek dan melintang: setiap tombol benar-benar bisa ditekan.
  const stages = [[320, 640], [320, 568], [360, 740], [390, 844], [844, 390], [720, 450], [768, 1024], [960, 540], [1280, 600], [1366, 650], [1440, 900], [1920, 1080]]
  const blocked = (p) => p.evaluate(`(() => {
    const box = (e) => e.getBoundingClientRect()
    const wrong = []
    for (const e of document.querySelectorAll('.stage button, .stage a')) {
      if (!e.checkVisibility({ visibilityProperty: true })) continue
      const r = box(e)
      const top = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)
      if (!top || !(e === top || e.contains(top))) wrong.push(e.innerText || e.getAttribute('aria-label'))
    }
    const text = [...document.querySelectorAll('.opening > *, .header > *, .tiles, .tools, .stage__foot')].filter((e) => e.checkVisibility({ visibilityProperty: true }))
    text.forEach((a, i) => text.slice(i + 1).forEach((b) => {
      const [p, q] = [box(a), box(b)]
      if (p.width && q.width && p.right - 1 > q.left && q.right - 1 > p.left && p.bottom - 1 > q.top && q.bottom - 1 > p.top) wrong.push((a.className || a.tagName) + ' × ' + (b.className || b.tagName))
    }))
    return wrong
  })()`)
  await scenario('U30', 'panggung di berbagai rasio', async () => {
    const p = await (await context()).page({ width: 1440, height: 900, reducedMotion: true, init: frozenClock() })
    await p.goto(base)
    await p.until(`document.querySelector('.stage__poster')?.complete`, 'poster')
    for (const [live, waiting] of [[false, false], [true, false], [true, true]]) {
      if (waiting) {
        await p.resize(1440, 900, false)
        await request(p)
        await toTop(p)
        await p.until(`!!document.querySelector('.active-bar') && !!document.querySelector('.tools')`, 'ringkasan aktif di panggung')
      } else if (live) {
        await p.click('Jelajahi 3D')
        await p.until(`!!document.querySelector('.stage__pins .pin') && !!document.querySelector('.tools')`, 'maket', 15000)
      }
      for (const [w, h] of stages) {
        await p.resize(w, h, false)
        await pause(260)
        const wrong = await blocked(p)
        check('U30', `panggung ${w}×${h}${live ? ' 3D' : ''}${waiting ? ' saat menunggu' : ''}: tidak ada yang bertumpuk`, wrong.length === 0, wrong.join('; '))
        await shot(p, `panggung${live ? '3d' : ''}${waiting ? 'tunggu' : ''}-${w}x${h}`)
      }
    }
  })
}
