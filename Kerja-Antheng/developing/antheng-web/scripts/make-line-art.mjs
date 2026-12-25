// Membuat ulang gambar denah garis dari GLB. Perlu `npm run dev` yang sedang berjalan dan ffmpeg.
import { execFileSync } from 'node:child_process'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { launch } from '../tests/browser/cdp.mjs'

const browser = await launch()
const page = await (await browser.context()).page()
await page.goto(process.argv[2] ?? 'http://localhost:5173/')
const { png, segments, ms } = await page.evaluate(`import('/scripts/line-art.ts').then((m) => m.draw(1600, 1200))`)
await browser.close()
const folder = mkdtempSync(join(tmpdir(), 'antheng-garis-'))
writeFileSync(join(folder, 'garis.png'), Buffer.from(png.split(',')[1], 'base64'))
execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-i', join(folder, 'garis.png'), '-vf', 'scale=1600:1200:flags=lanczos,format=yuv420p', '-c:v', 'libwebp', '-quality', '62', '-compression_level', '6', 'src/assets/tur/denah-garis.webp'])
rmSync(folder, { recursive: true })
console.log({ segments, ms: Math.round(ms) })
