// Uji peramban nyata. Pakai: node tests/browser/run.mjs [kelompok...] [--bukti folder]
// Membutuhkan hasil build di dist/ dan Microsoft Edge atau Chrome. Server uji berjalan di porta sendiri.
import { createServer as createHttp } from 'node:http'
import { mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs'
import { extname, join, normalize } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { createServer, preview } from 'vite'
import { launch } from './cdp.mjs'

const root = fileURLToPath(new URL('../..', import.meta.url))
const args = process.argv.slice(2)
const evidenceAt = args.indexOf('--bukti')
const evidence = evidenceAt >= 0 ? args.splice(evidenceAt, 2)[1] : null
if (evidence) mkdirSync(evidence, { recursive: true })

const folder = join(root, 'tests/browser/groups')
const known = readdirSync(folder).map((f) => f.replace('.mjs', ''))
const wrong = args.find((a) => !known.includes(a))
if (wrong) throw new Error(`Kelompok ${wrong} tidak ada. Pilihan: ${known.join(', ')}`)
const wanted = args.length ? args : known
const groups = await Promise.all(wanted.map(async (name) => ({ name, ...(await import(pathToFileURL(join(folder, `${name}.mjs`)).href)) })))
const needs = new Set(groups.flatMap((g) => g.needs))

const closing = []
const urls = {}
for (const [mode, port] of [['demo', 4273], ['guide', 4274]]) {
  if (!needs.has(mode)) continue
  statSync(join(root, 'dist', mode, 'index.html'))
  const server = await preview({ root, mode, logLevel: 'error', preview: { port } })
  closing.push(() => server.close())
  urls[mode] = `http://localhost:${port}/`
}
if (needs.has('dev')) {
  const server = await createServer({ root, mode: 'demo', logLevel: 'error', cacheDir: 'node_modules/.vite-uji', server: { port: 4275, watch: null } })
  await server.listen()
  closing.push(() => server.close())
  urls.dev = 'http://localhost:4275/'
}
if (needs.has('subfolder')) {
  // Hosting statis di subfolder, tanpa pengaturan server apa pun.
  const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.glb': 'model/gltf-binary', '.woff': 'font/woff', '.md': 'text/markdown' }
  const server = createHttp((request, response) => {
    const path = new URL(request.url, 'http://x').pathname
    const inside = path.startsWith('/coba/warkop/') ? normalize(decodeURIComponent(path.slice(13)) || 'index.html') : null
    try {
      if (inside === null || inside.startsWith('..')) throw new Error('di luar')
      const body = readFileSync(join(root, 'dist/demo', inside))
      response.writeHead(200, { 'content-type': types[extname(inside)] ?? 'application/octet-stream' }).end(body)
    } catch {
      response.writeHead(404).end('404')
    }
  })
  await new Promise((ok) => server.listen(4276, 'localhost', ok))
  closing.push(() => new Promise((ok) => { server.closeAllConnections(); server.close(ok) }))
  urls.subfolder = 'http://localhost:4276/coba/warkop/'
}

const browser = await launch()
const results = []
const queue = [...groups]
const started = Date.now()

async function worker() {
  for (let group = queue.shift(); group; group = queue.shift()) {
    const { name } = group
    const contexts = []
    const begun = Date.now()
    const check = (id, text, ok, detail = '') => {
      results.push({ kelompok: name, id, uji: text, lulus: Boolean(ok), rincian: typeof detail === 'string' ? detail : JSON.stringify(detail) })
      if (!ok) console.log(`  GAGAL ${name} ${id} ${text} ${typeof detail === 'string' ? detail : JSON.stringify(detail)}`)
    }
    const context = async () => {
      const c = await browser.context()
      contexts.push(c)
      return c
    }
    const shot = (page, file) => (evidence ? page.shot(join(evidence, `${file}.jpg`)) : Promise.resolve())
    /** Skenario mandiri: kegagalan satu skenario tidak menghentikan yang lain. */
    const scenario = async (id, text, body) => {
      try {
        await body()
      } catch (error) {
        check(id, text, false, error.message.split('\n')[0])
      }
    }
    try {
      await group.default({ urls, context, check, shot, scenario, evidence })
    } catch (error) {
      check('-', 'kelompok berhenti', false, error.stack)
    }
    for (const c of contexts) await c.close().catch(() => {})
    const own = results.filter((r) => r.kelompok === name)
    console.log(`${name}: ${own.filter((r) => r.lulus).length}/${own.length} dalam ${((Date.now() - begun) / 1000).toFixed(1)} dtk`)
  }
}
// Tiga jalur cukup cepat tanpa membuat pengukuran saling mengganggu.
await Promise.all([worker(), worker(), worker()])
await browser.close()
for (const close of closing) await close()

const failed = results.filter((r) => !r.lulus)
console.log(`${results.length - failed.length} lulus, ${failed.length} gagal, ${((Date.now() - started) / 1000).toFixed(0)} dtk, ${browser.product}`)
if (evidence) writeFileSync(join(evidence, `peramban-${args.length ? args.join('-') : 'semua'}.json`), JSON.stringify({ waktu: new Date().toISOString(), peramban: browser.product, results }, null, 1))
process.exit(failed.length ? 1 : 0)
