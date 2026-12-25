// Memangkas TTF berlisensi OFL ke huruf Latin yang dipakai, lalu mengemasnya sebagai WOFF.
// ID glif dipertahankan, glif lain dikosongkan. Tabel name berisi hak cipta dan lisensi ikut disalin.
import { readFileSync, writeFileSync } from 'node:fs'
import { deflateSync } from 'node:zlib'
const [, , input, output] = process.argv
const f = readFileSync(input)
const tables = new Map()
for (let i = 0; i < f.readUInt16BE(4); i++) {
  const o = 12 + i * 16
  tables.set(f.toString('latin1', o, o + 4), f.subarray(f.readUInt32BE(o + 8), f.readUInt32BE(o + 8) + f.readUInt32BE(o + 12)))
}
const names = {}
{
  const n = tables.get('name'), base = n.readUInt16BE(4)
  for (let i = 0; i < n.readUInt16BE(2); i++) {
    const o = 6 + i * 12, id = n.readUInt16BE(o + 6), at = base + n.readUInt16BE(o + 10), len = n.readUInt16BE(o + 8)
    if (n.readUInt16BE(o) === 3) names[id] = Buffer.from(n.subarray(at, at + len)).swap16().toString('utf16le')
  }
}
if (!/Open Font License/i.test(names[13] ?? '')) throw new Error('Lisensi bukan OFL: ' + names[13])
const wanted = new Set([0x2013, 0x2014, 0x2018, 0x2019, 0x201c, 0x201d, 0x2026, 0x2212, 0x2192, 0x2191, 0x2193, 0x2190])
for (let c = 0x20; c < 0x180; c++) wanted.add(c)
const cmap = tables.get('cmap'), glyphs = new Set([0]), kept = []
for (let i = 0; i < cmap.readUInt16BE(2); i++) {
  const t = cmap.subarray(cmap.readUInt32BE(4 + i * 8 + 4))
  if (cmap.readUInt16BE(4 + i * 8) !== 3 || t.readUInt16BE(0) !== 4) continue
  const n = t.readUInt16BE(6) / 2
  for (const c of wanted)
    for (let s = 0; s < n; s++) {
      if (c > t.readUInt16BE(14 + s * 2)) continue
      const start = t.readUInt16BE(16 + n * 2 + s * 2)
      if (c < start) break
      const delta = t.readUInt16BE(16 + n * 4 + s * 2), ro = 16 + n * 6 + s * 2, r = t.readUInt16BE(ro)
      const g = r ? t.readUInt16BE(ro + r + (c - start) * 2) : c
      const id = g ? (g + delta) & 0xffff : 0
      if (id) glyphs.add(id), kept.push([c, id])
      break
    }
  break
}
const long = tables.get('head').readInt16BE(50) === 1, loca = tables.get('loca'), glyf = tables.get('glyf')
const count = tables.get('maxp').readUInt16BE(4)
const at = (g) => (long ? loca.readUInt32BE(g * 4) : loca.readUInt16BE(g * 2) * 2)
for (const g of glyphs) {
  let p = at(g)
  if (p === at(g + 1) || glyf.readInt16BE(p) >= 0) continue
  for (p += 10; ; ) {
    const flags = glyf.readUInt16BE(p)
    glyphs.add(glyf.readUInt16BE(p + 2))
    p += 4 + (flags & 1 ? 4 : 2) + (flags & 8 ? 2 : flags & 0x40 ? 4 : flags & 0x80 ? 8 : 0)
    if (!(flags & 0x20)) break
  }
}
const parts = [], next = Buffer.alloc((count + 1) * 4)
let size = 0
for (let g = 0; g < count; g++) {
  next.writeUInt32BE(size, g * 4)
  if (!glyphs.has(g)) continue
  const b = glyf.subarray(at(g), at(g + 1)), pad = (4 - (b.length % 4)) % 4
  parts.push(b, Buffer.alloc(pad)); size += b.length + pad
}
next.writeUInt32BE(size, count * 4)
const head = Buffer.from(tables.get('head')); head.writeInt16BE(1, 50)
// cmap baru, format 4, satu segmen per karakter berurutan.
kept.sort((a, b) => a[0] - b[0])
const seg = [...kept.map(([c, g]) => [c, c, (g - c) & 0xffff]), [0xffff, 0xffff, 1]], k = seg.length
const sub = Buffer.alloc(16 + k * 8); sub.writeUInt16BE(4, 0); sub.writeUInt16BE(sub.length, 2); sub.writeUInt16BE(k * 2, 6)
const e = Math.floor(Math.log2(k)); sub.writeUInt16BE(2 ** (e + 1), 8); sub.writeUInt16BE(e, 10); sub.writeUInt16BE(k * 2 - 2 ** (e + 1), 12)
seg.forEach(([a, b, d], i) => { sub.writeUInt16BE(b, 14 + i * 2); sub.writeUInt16BE(a, 16 + k * 2 + i * 2); sub.writeUInt16BE(d, 16 + k * 4 + i * 2) })
const cm = Buffer.concat([Buffer.from([0, 0, 0, 1, 0, 3, 0, 1, 0, 0, 0, 12]), sub])
const out = { 'OS/2': tables.get('OS/2'), cmap: cm, glyf: Buffer.concat(parts), head, hhea: tables.get('hhea'), hmtx: tables.get('hmtx'), loca: next, maxp: tables.get('maxp'), name: tables.get('name'), post: Buffer.concat([Buffer.from([0, 3, 0, 0]), tables.get('post').subarray(4, 32)]) }
const sum = (b) => { let s = 0; const p = Buffer.concat([b, Buffer.alloc((4 - (b.length % 4)) % 4)]); for (let i = 0; i < p.length; i += 4) s = (s + p.readUInt32BE(i)) >>> 0; return s }
const tags = Object.keys(out).sort(), dir = [], data = []
let offset = 44 + tags.length * 20, total = 12 + tags.length * 16
for (const tag of tags) {
  const raw = out[tag], z = deflateSync(raw, { level: 9 }), use = z.length < raw.length ? z : raw, d = Buffer.alloc(20)
  d.write(tag, 0, 'latin1'); d.writeUInt32BE(offset, 4); d.writeUInt32BE(use.length, 8); d.writeUInt32BE(raw.length, 12); d.writeUInt32BE(sum(raw), 16)
  const pad = (4 - (use.length % 4)) % 4
  dir.push(d); data.push(use, Buffer.alloc(pad)); offset += use.length + pad; total += (raw.length + 3) & ~3
}
const h = Buffer.alloc(44); h.write('wOFF', 0); h.writeUInt32BE(0x00010000, 4); h.writeUInt32BE(offset, 8); h.writeUInt16BE(tags.length, 12); h.writeUInt32BE(total, 16)
writeFileSync(output, Buffer.concat([h, ...dir, ...data]))
console.log(output.split(/[\\/]/).pop(), offset, 'byte', kept.length, 'karakter |', names[0], '|', names[14])
