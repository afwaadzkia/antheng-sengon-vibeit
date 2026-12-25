import test, { describe } from 'node:test'
import assert from 'node:assert/strict'
import { createRepository } from '../../src/data/repository.ts'
import { createDemoStore } from '../../src/data/store.ts'
import { StorageError, type StateStore } from '../../src/data/storage.ts'
import type { RevisionChannel } from '../../src/data/channel.ts'
import { parseSnapshot } from '../../src/domain/validate.ts'
import { observeArea } from '../../src/domain/selectors.ts'
import { clockTime, duration } from '../../src/domain/format.ts'
import { parseWhole } from '../../src/domain/input.ts'
import type { Command, Snapshot } from '../../src/domain/types.ts'
import fixture from '../../src/content/demo/areas.simulasi.json' with { type: 'json' }
import { T0, area, booking, confirmed, freshSeed, seconds } from './helpers.ts'

function world() {
  let raw: unknown
  let queue: Promise<unknown> = Promise.resolve()
  let writes = 0
  let broken: StorageError | null = null
  let now = T0
  let ids = 0
  const peers = new Set<(revision: number) => void>()
  const messages: unknown[] = []
  const store: StateStore = {
    read: async () => {
      if (broken) throw broken
      return structuredClone(raw)
    },
    update(decide) {
      const job = queue.then(() => {
        if (broken) throw broken
        const { write, value } = decide(structuredClone(raw))
        if (write !== undefined) {
          raw = structuredClone(write)
          writes++
        }
        return value
      })
      queue = job.catch(() => {})
      return job
    },
    close() {},
  }
  const channel = (): RevisionChannel => ({
    live: true,
    announce: (revision) => {
      messages.push(revision)
      for (const p of peers) p(revision)
    },
    listen: (fn) => {
      peers.add(fn)
      return () => peers.delete(fn)
    },
    close() {},
  })
  const clock = { now: () => now }
  const tab = () => createRepository({ store, channel: channel(), clock, fixture, newId: () => `e${++ids}` })
  return {
    tab,
    clock,
    messages,
    set: (value: unknown) => (raw = value),
    get: () => raw as Snapshot,
    writes: () => writes,
    at: (value: number) => (now = value),
    fail: (error: StorageError | null) => (broken = error),
  }
}

const request = (over: Partial<Extract<Command, { type: 'request' }>> = {}): Command => ({
  type: 'request',
  action_id: 'a1',
  session_id: 'tamu-1',
  area_id: 'area-a',
  area_version: 1,
  party_size: 4,
  eta_minutes: 10,
  ...over,
})

describe('repositori', () => {
  test('mengisi awal sekali dan mempertahankan umur laporan contoh', async () => {
    const w = world()
    w.at(T0 + seconds(86_400 * 9))
    const [one, two] = await Promise.all([w.tab().readSnapshot(), w.tab().readSnapshot()])
    assert.equal(w.writes(), 1)
    assert.equal(one.epoch, two.epoch)
    assert.equal(w.clock.now() - Date.parse(area(one).observed_at!), 120_000)
    assert.equal(w.clock.now() - Date.parse(area(one, 'area-b').observed_at!), 60_000)
    w.at(w.clock.now() + seconds(500))
    const later = await w.tab().readSnapshot()
    assert.equal(observeArea(area(later), w.clock.now(), later.ttl_seconds).status, 'unknown')
    assert.equal(w.writes(), 1)
  })

  test('U09 dua tab yang mengirim bersamaan hanya mendapat satu alokasi', async () => {
    const w = world()
    await w.tab().readSnapshot()
    const both = await Promise.all([
      w.tab().execute(request()),
      w.tab().execute(request({ action_id: 'a2', session_id: 'tamu-2' })),
    ])
    assert.deepEqual(both.map((d) => d.outcome.ok), [true, false])
    assert.equal(w.get().allocations.length, 1)
  })

  test('U08 kirim ulang ID yang sama dari tab lain tidak menulis lagi', async () => {
    const w = world()
    await w.tab().execute(request())
    const before = w.writes()
    const again = await w.tab().execute(request())
    assert.equal(again.replayed, true)
    assert.equal(w.writes(), before)
  })

  test('U19 pembacaan pertama setelah tenggat menuntaskannya lebih dulu', async () => {
    const w = world()
    w.set(confirmed())
    w.at(T0 + seconds(60 + 900))
    const s = await w.tab().readSnapshot()
    assert.deepEqual([booking(s).status, booking(s).code, s.allocations.length], ['expired', null, 0])
    assert.equal(booking(w.get()).status, 'expired')
  })

  test('kanal hanya membawa nomor revisi', async () => {
    const w = world()
    await w.tab().execute(request())
    assert.ok(w.messages.length > 0)
    for (const m of w.messages) assert.equal(typeof m, 'number')
  })

  test('rekaman rusak tidak diganti diam-diam, pengaturan ulang eksplisit memulihkan', async () => {
    const w = world()
    w.set({ revision: 7, schema: 1, mode: 'demo', areas: [] })
    await assert.rejects(w.tab().readSnapshot(), (e) => e instanceof StorageError && e.problem === 'corrupt')
    await assert.rejects(w.tab().execute(request()), StorageError)
    assert.equal(w.writes(), 0)
    const fresh = await w.tab().reset(0)
    assert.equal(fresh.revision, 8)
    assert.ok(parseSnapshot(w.get()))
  })
})

describe('store tampilan', () => {
  test('U21 gagal tulis dilaporkan sebagai masalah dan keadaan lama bertahan', async () => {
    const w = world()
    const store = createDemoStore(() => w.tab(), w.clock)
    await store.refresh()
    const before = store.getView().snapshot
    w.fail(new StorageError('failed'))
    assert.deepEqual(await store.execute(request()), { kind: 'problem', problem: 'failed' })
    assert.equal(store.getView().problem, 'failed')
    assert.equal(store.getView().snapshot, before)
    w.fail(null)
    const retry = await store.execute(request())
    assert.equal(retry.kind === 'done' && retry.outcome.ok, true)
    assert.equal(store.getView().problem, null)
  })

  test('U22 bacaan lama yang selesai belakangan tidak menimpa revisi baru', async () => {
    const w = world()
    const slow = w.tab()
    let release = () => {}
    const old = await slow.readSnapshot()
    let first = true
    const store = createDemoStore(
      () => ({
        ...slow,
        readSnapshot: async () => {
          if (!first) return slow.readSnapshot()
          first = false
          await new Promise<void>((r) => (release = r))
          return old
        },
      }),
      w.clock,
    )
    const pending = store.refresh()
    await store.execute(request())
    release()
    await pending
    assert.equal(store.getView().snapshot!.bookings.length, 1)
  })
})

test('snapshot sah lolos validasi, yang janggal ditolak', () => {
  assert.ok(parseSnapshot(freshSeed()))
  assert.ok(parseSnapshot(confirmed()))
  const cases: [string, (s: Snapshot) => void][] = [
    ['kode pada status akhir', (s) => Object.assign(booking(s), { status: 'arrived' })],
    ['alokasi hilang', (s) => s.allocations.splice(0)],
    ['tenggat rusak', (s) => Object.assign(booking(s), { hold_until: 'nanti' })],
    ['mode lain', (s) => Object.assign(s, { mode: 'pilot' })],
  ]
  for (const [name, spoil] of cases) {
    const s = structuredClone(confirmed())
    spoil(s)
    assert.equal(parseSnapshot(s), null, name)
  }
  for (const raw of [null, [], 'x', 1, {}]) assert.equal(parseSnapshot(raw), null)
  const odd = freshSeed()
  area(odd).observed_at = 'rusak'
  assert.ok(parseSnapshot(odd), 'laporan rusak ditangani per area')
})

test('format jam WIB, durasi dan angka masukan', () => {
  assert.equal(clockTime('2026-12-25T11:40:00Z'), '18.40.00 WIB')
  assert.equal(clockTime('2026-12-25T17:00:05Z'), '00.00.05 WIB')
  assert.equal(duration(600), '10 menit 00 detik')
  assert.equal(duration(59), '59 detik')
  assert.deepEqual(parseWhole(' 4 '), { ok: true, value: 4 })
  for (const bad of ['2,5', '2.5', '1e1', '-1', '٣', 'dua']) assert.deepEqual(parseWhole(bad), { ok: false, why: 'not_whole' })
  assert.deepEqual(parseWhole('  '), { ok: false, why: 'empty' })
})
