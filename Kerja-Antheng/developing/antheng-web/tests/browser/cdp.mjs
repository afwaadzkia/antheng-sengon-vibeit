// Pengendali Microsoft Edge lewat protokol DevTools. Tanpa paket tambahan.
import { spawn } from 'node:child_process'
import { existsSync, mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const candidates = [
  process.env.BROWSER_PATH,
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
]

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

export async function launch({ args = [], headless = true } = {}) {
  const path = candidates.find((p) => p && existsSync(p))
  if (!path) throw new Error('Peramban tidak ditemukan. Isi BROWSER_PATH.')
  const profile = mkdtempSync(join(tmpdir(), 'antheng-uji-'))
  const child = spawn(
    path,
    [
      ...(headless ? ['--headless=new'] : []),
      '--remote-debugging-port=0',
      `--user-data-dir=${profile}`,
      '--no-first-run',
      '--no-default-browser-check',
      '--disable-background-timer-throttling',
      '--disable-renderer-backgrounding',
      '--disable-backgrounding-occluded-windows',
      '--window-size=1440,900',
      ...args,
      'about:blank',
    ],
    { stdio: ['ignore', 'ignore', 'pipe'] },
  )
  // Edge ikut berhenti walau uji gagal di tengah jalan.
  process.on('exit', () => child.kill())
  const endpoint = await new Promise((resolve, reject) => {
    let log = ''
    const timer = setTimeout(() => reject(new Error('Peramban tidak menjawab\n' + log)), 20000)
    child.stderr.on('data', (chunk) => {
      log += chunk
      const match = /DevTools listening on (ws:\S+)/.exec(log)
      if (match) {
        clearTimeout(timer)
        resolve(match[1])
      }
    })
    child.on('exit', () => reject(new Error('Peramban berhenti lebih awal\n' + log)))
  })

  const socket = new WebSocket(endpoint)
  await new Promise((resolve, reject) => {
    socket.onopen = resolve
    socket.onerror = () => reject(new Error('Sambungan DevTools gagal'))
  })
  let id = 0
  const waiting = new Map()
  const handlers = new Set()
  socket.onmessage = ({ data }) => {
    const message = JSON.parse(data)
    if (message.id) {
      const { resolve, reject, method } = waiting.get(message.id) ?? {}
      waiting.delete(message.id)
      if (message.error) reject?.(new Error(`${method}: ${message.error.message}`))
      else resolve?.(message.result)
    } else for (const handler of handlers) handler(message)
  }
  const send = (method, params = {}, sessionId) =>
    new Promise((resolve, reject) => {
      const call = ++id
      // Halaman yang macet harus gagal cepat, bukan menggantung seluruh uji.
      const timer = setTimeout(() => {
        if (waiting.delete(call)) reject(new Error(`${method}: tidak dijawab dalam 12 detik`))
      }, 12000)
      timer.unref()
      waiting.set(call, { resolve, reject, method })
      socket.send(JSON.stringify({ id: call, method, params, sessionId }))
    })

  const { product } = await send('Browser.getVersion')

  /** Konteks terpisah seperti profil lain. Halaman dalam konteks sama berbagi IndexedDB. */
  async function context() {
    const { browserContextId } = await send('Target.createBrowserContext')
    return {
      page: (options) => page({ ...options, browserContextId }),
      close: () => send('Target.disposeBrowserContext', { browserContextId }),
    }
  }

  async function page({ width = 1440, height = 900, mobile = false, scale = 1, init, reducedMotion = false, browserContextId } = {}) {
    const { targetId } = await send('Target.createTarget', { url: 'about:blank', browserContextId, newWindow: true })
    const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true })
    const call = (method, params) => send(method, params, sessionId)
    const logs = []
    const requests = new Map()
    const listeners = new Map()
    handlers.add((m) => {
      if (m.sessionId !== sessionId) return
      if (m.method === 'Runtime.exceptionThrown') logs.push(`exception: ${m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text}`)
      if (m.method === 'Runtime.consoleAPICalled' && ['error', 'warning', 'assert'].includes(m.params.type))
        logs.push(`${m.params.type}: ${m.params.args.map((a) => a.value ?? a.description).join(' ')}`)
      if (m.method === 'Network.requestWillBeSent') requests.set(m.params.requestId, { url: m.params.request.url, bytes: 0, at: m.params.timestamp })
      if (m.method === 'Network.responseReceived') Object.assign(requests.get(m.params.requestId) ?? {}, { status: m.params.response.status, type: m.params.type })
      if (m.method === 'Network.loadingFinished') Object.assign(requests.get(m.params.requestId) ?? {}, { bytes: m.params.encodedDataLength })
      listeners.get(m.method)?.(m.params)
    })
    await Promise.all([call('Page.enable'), call('Runtime.enable'), call('Network.enable'), call('DOM.enable')])
    const resize = (w, h, m = mobile, s = scale) =>
      call('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: s, mobile: m })
    await resize(width, height)
    if (mobile) await call('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 })
    if (reducedMotion) await call('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] })
    if (init) await call('Page.addScriptToEvaluateOnNewDocument', { source: init })

    async function evaluate(expression) {
      const source = typeof expression === 'function' ? `(${expression})()` : expression
      const { result, exceptionDetails } = await call('Runtime.evaluate', { expression: source, awaitPromise: true, returnByValue: true, userGesture: true })
      if (exceptionDetails) throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text)
      return result.value
    }
    async function until(expression, what = expression, timeout = 10000) {
      const end = Date.now() + timeout
      let last
      while (Date.now() < end) {
        try {
          last = await evaluate(expression)
          if (last) return last
        } catch (error) {
          last = error.message
        }
        await sleep(50)
      }
      throw new Error(`Tidak tercapai: ${what}. Terakhir: ${last}`)
    }
    const goto = async (url) => {
      const loaded = new Promise((resolve) => listeners.set('Page.loadEventFired', resolve))
      // Perubahan hash saja tidak memuat dokumen baru.
      const { loaderId } = await call('Page.navigate', { url })
      if (loaderId) await Promise.race([loaded, sleep(15000).then(() => Promise.reject(new Error(`${url} tidak selesai dimuat`)))])
      await until(`document.querySelector('#root')?.childElementCount > 0`, 'aplikasi tergambar')
    }
    /** Mencari tombol, tautan atau masukan yang terlihat lewat nama aksesibelnya. */
    const locate = (name, scope = 'body') => /^[.#[]/.test(name) ? `document.querySelector(${JSON.stringify(name)})` : `(() => {
      const wanted = ${JSON.stringify(name)}
      const root = document.querySelector(${JSON.stringify(scope)})
      const text = (e) => (e.getAttribute('aria-label') ?? e.innerText ?? '').replace(/\\s+/g, ' ').trim()
      const all = [...(root?.querySelectorAll('button, a, summary, label') ?? [])].filter((e) => e.checkVisibility())
      return all.find((e) => text(e) === wanted) ?? all.find((e) => text(e).startsWith(wanted)) ?? null
    })()`
    const box = (expression) =>
      evaluate(`(() => { const e = ${expression}; if (!e) return null; const middle = () => { const r = e.getBoundingClientRect(); return document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2) }; const top = middle(); if (!top || !(e.contains(top) || top.closest('label') === e || top.contains(e))) e.scrollIntoView({ block: 'center', behavior: 'instant' }); const r = e.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2, w: r.width, h: r.height } })()`)
    async function clickAt(x, y) {
      const base = { x, y, button: 'left', clickCount: 1 }
      await call('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y })
      await call('Input.dispatchMouseEvent', { ...base, type: 'mousePressed' })
      await call('Input.dispatchMouseEvent', { ...base, type: 'mouseReleased' })
    }
    async function click(name, scope) {
      const target = locate(name, scope)
      await until(`!!${target}`, `tombol ${name}`)
      const at = await box(target)
      await clickAt(at.x, at.y)
      await sleep(30)
    }
    async function drag(from, to, steps = 8) {
      const at = (type, x, y, buttons) => call('Input.dispatchMouseEvent', { type, x, y, button: 'left', buttons, clickCount: 1 })
      await at('mousePressed', from[0], from[1], 1)
      for (let i = 1; i <= steps; i++) await at('mouseMoved', from[0] + ((to[0] - from[0]) * i) / steps, from[1] + ((to[1] - from[1]) * i) / steps, 1)
      await at('mouseReleased', to[0], to[1], 0)
      await sleep(30)
    }
    /** Hitungan milik halaman setelah sampah dibersihkan. */
    async function metrics() {
      await call('HeapProfiler.collectGarbage')
      await call('Performance.enable')
      const { metrics: all } = await call('Performance.getMetrics')
      return Object.fromEntries(all.map((m) => [m.name, m.value]))
    }
    async function fill(selector, value) {
      await until(`!!document.querySelector(${JSON.stringify(selector)})`, selector)
      await evaluate(`(() => { const e = document.querySelector(${JSON.stringify(selector)}); e.scrollIntoView({ block: 'center', behavior: 'instant' }); e.focus(); e.select?.() })()`)
      await call('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Delete', code: 'Delete', windowsVirtualKeyCode: 46 })
      await call('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Delete', code: 'Delete', windowsVirtualKeyCode: 46 })
      if (value) await call('Input.insertText', { text: value })
      await sleep(20)
    }
    const keys = { Tab: 9, Enter: 13, Space: 32, Escape: 27, ArrowDown: 40 }
    async function press(key, modifiers = 0) {
      const event = { key: key === 'Space' ? ' ' : key, code: key, windowsVirtualKeyCode: keys[key], modifiers }
      await call('Input.dispatchKeyEvent', { type: 'keyDown', ...event, ...(key === 'Enter' ? { text: '\r' } : key === 'Space' ? { text: ' ' } : {}) })
      await call('Input.dispatchKeyEvent', { type: 'keyUp', ...event })
      await sleep(20)
    }
    async function shot(file, { full = false } = {}) {
      const { writeFileSync } = await import('node:fs')
      // Tab di belakang tidak menggambar bingkai baru, jadi tangkapannya bisa menunggu selamanya.
      await call('Page.bringToFront')
      const { data } = await call('Page.captureScreenshot', { format: file.endsWith('.jpg') ? 'jpeg' : 'png', captureBeyondViewport: full, ...(full ? { clip: await evaluate(`({ x: 0, y: 0, width: innerWidth, height: document.documentElement.scrollHeight, scale: 1 })`) } : {}) })
      writeFileSync(file, Buffer.from(data, 'base64'))
    }
    return {
      call, evaluate, until, goto, click, clickAt, drag, metrics, fill, press, shot, resize, logs, requests, locate, box,
      on: (method, handler) => listeners.set(method, handler),
      text: (selector = 'body') => evaluate(`document.querySelector(${JSON.stringify(selector)})?.innerText ?? ''`),
      reload: async () => {
        const loaded = new Promise((resolve) => listeners.set('Page.loadEventFired', resolve))
        await call('Page.reload')
        await loaded
        await until(`document.querySelector('#root')?.childElementCount > 0`, 'aplikasi tergambar')
      },
      close: () => send('Target.closeTarget', { targetId }),
    }
  }

  return {
    product,
    context,
    async close() {
      await Promise.race([send('Browser.close').catch(() => {}), sleep(3000)])
      if (child.exitCode === null) child.kill()
      await sleep(300)
      try {
        rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 })
      } catch {
        // Folder sementara dibersihkan sistem.
      }
    },
  }
}
