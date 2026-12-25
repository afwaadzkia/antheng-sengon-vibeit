import test, { describe } from 'node:test'
import assert from 'node:assert/strict'
import { decide, reconcile } from '../../src/domain/decide.ts'
import { eligibility, observeArea } from '../../src/domain/selectors.ts'
import { toMs } from '../../src/domain/clock.ts'
import flow from '../fixtures/alur.simulasi.json' with { type: 'json' }
import { T0, approve, area, arrive, ask, booking, confirmed, freshSeed, observe, run, seconds } from './helpers.ts'

const failed = (d: ReturnType<typeof run>, code: string) => {
  assert.equal(d.outcome.ok, false)
  assert.equal(!d.outcome.ok && d.outcome.code, code)
}

describe('pengajuan', () => {
  test('U07 jumlah orang dan perkiraan tiba harus bilangan bulat dalam batas', () => {
    for (const n of [1, 4]) assert.equal(ask(freshSeed(), T0, { party_size: n }).outcome.ok, true, `jumlah ${n}`)
    for (const n of [1, 15]) assert.equal(ask(freshSeed(), T0, { eta_minutes: n }).outcome.ok, true, `eta ${n}`)
    for (const n of [0, 5, 2.5, -1, NaN, Infinity, '3', null] as number[])
      failed(ask(freshSeed(), T0, { party_size: n }), 'party_size_invalid')
    for (const n of [0, 16, 7.5, NaN, '10', null] as number[])
      failed(ask(freshSeed(), T0, { eta_minutes: n }), 'eta_invalid')
  })

  test('tersimpan sebagai pending 120 detik, tanpa kode, dengan satu alokasi', () => {
    const { snapshot } = ask(freshSeed(), T0)
    const b = booking(snapshot)
    assert.equal(b.status, 'pending')
    assert.equal(toMs(b.respond_by) - toMs(b.requested_at), 120_000)
    assert.equal(b.respond_by, new Date(flow.request.respond_by).toISOString())
    assert.equal(b.code, null)
    assert.equal(b.hold_until, null)
    assert.equal(snapshot.allocations.length, 1)
  })

  test('U04 laporan 599 detik masih segar, 600 detik menjadi unknown dan terkunci', () => {
    const s = freshSeed()
    const seen = toMs(area(s).observed_at!)
    assert.equal(observeArea(area(s), seen + seconds(599), s.ttl_seconds).status, 'open')
    assert.equal(observeArea(area(s), seen + seconds(600), s.ttl_seconds).status, 'unknown')
    assert.equal(ask(s, seen + seconds(599)).outcome.ok, true)
    failed(ask(s, seen + seconds(600)), 'area_unknown')
  })

  test('laporan hilang, rusak atau dari masa depan dianggap unknown', () => {
    for (const patch of [
      { observed_at: null },
      { observed_at: 'kemarin' },
      { observed_at: new Date(T0 + 60_000).toISOString() },
      { status: null },
      { status: 'sepi' as never },
      { needs_recheck: true },
    ]) {
      const s = freshSeed()
      Object.assign(area(s), patch)
      assert.equal(observeArea(area(s), T0, s.ttl_seconds).status, 'unknown', JSON.stringify(patch))
      failed(ask(s, T0), 'area_unknown')
    }
  })

  test('U10 ditolak saat penuh, ditutup, nonaktif atau dijeda, permintaan lama tetap ada', () => {
    const base = ask(freshSeed(), T0, { area_id: 'area-b', session_id: 'tamu-2' }).snapshot
    failed(ask(observe(base, T0, 'full').snapshot, T0), 'area_full')
    failed(ask(observe(base, T0, 'closed').snapshot, T0), 'area_closed')
    const off = structuredClone(base)
    area(off).active = false
    failed(ask(off, T0), 'area_inactive')
    const paused = run(base, { type: 'set_intake', intake_version: base.intake.version, open: false }, T0).snapshot
    const refused = ask(paused, T0)
    failed(refused, 'intake_paused')
    assert.equal(booking(refused.snapshot).status, 'pending')
    assert.equal(refused.snapshot.allocations.length, 1)
  })

  test('U09 dua sesi berebut A dan satu sesi meminta dua area hanya menghasilkan satu alokasi', () => {
    const first = ask(freshSeed(), T0).snapshot
    const other = ask(first, T0, { session_id: 'tamu-2' })
    failed(other, 'area_busy')
    const twice = ask(first, T0, { area_id: 'area-b' })
    failed(twice, 'session_busy')
    assert.equal(other.snapshot.allocations.length, 1)
    assert.equal(twice.snapshot.allocations.length, 1)
    assert.equal(ask(first, T0, { session_id: 'tamu-2', area_id: 'area-b' }).outcome.ok, true)
  })

  test('versi area yang berubah setelah ditinjau meminta keputusan baru', () => {
    const s = freshSeed()
    const seen = area(s).version
    const changed = observe(s, T0, 'limited').snapshot
    failed(
      run(changed, { type: 'request', session_id: 'x', area_id: 'area-a', area_version: seen, party_size: 2, eta_minutes: 5 }, T0),
      'version_conflict',
    )
  })

  test('alasan terkunci di layar sama dengan keputusan transaksi', () => {
    const s = freshSeed()
    assert.deepEqual(eligibility(s, 'area-a', 'tamu-1', T0), { ok: true })
    const pending = ask(s, T0).snapshot
    assert.deepEqual(eligibility(pending, 'area-b', 'tamu-1', T0), { ok: false, code: 'session_busy' })
    assert.deepEqual(eligibility(pending, 'area-a', 'tamu-2', T0), { ok: false, code: 'area_busy' })
  })
})

describe('action_id', () => {
  test('U08 kirim ulang yang identik mengembalikan hasil pertama tanpa efek kedua', () => {
    const first = ask(freshSeed(), T0, { action_id: 'sama' })
    const again = decide(
      first.snapshot,
      { type: 'request', action_id: 'sama', session_id: 'tamu-1', area_id: 'area-a', area_version: 1, party_size: 4, eta_minutes: 10 },
      T0 + seconds(5),
    )
    assert.equal(again.replayed, true)
    assert.equal(again.changed, false)
    assert.deepEqual(again.outcome, first.outcome)
    assert.equal(again.snapshot.bookings.length, 1)
    assert.equal(again.snapshot.allocations.length, 1)
  })

  test('ID sama dengan isi berbeda ditolak dan hasil pertama tidak tertimpa', () => {
    const first = ask(freshSeed(), T0, { action_id: 'sama' })
    const other = ask(first.snapshot, T0, { action_id: 'sama', party_size: 2 })
    failed(other, 'action_id_conflict')
    assert.deepEqual(other.snapshot.actions['sama']!.outcome, first.outcome)
    assert.equal(other.snapshot.bookings.length, 1)
  })

  test('ulangan keputusan yang pernah ditolak tidak berubah menjadi berhasil', () => {
    const s = ask(freshSeed(), T0).snapshot
    const refused = approve(s, T0 + seconds(10), { mark: false, action_id: 'staf' })
    failed(refused, 'mark_required')
    const again = approve(refused.snapshot, T0 + seconds(11), { mark: false, action_id: 'staf' })
    assert.equal(again.replayed, true)
    failed(again, 'mark_required')
    failed(approve(refused.snapshot, T0 + seconds(11), { mark: true, action_id: 'staf' }), 'action_id_conflict')
  })

  test('ulangan setelah tenggat tetap menampilkan keadaan terkini', () => {
    const first = ask(freshSeed(), T0, { action_id: 'sama' })
    const again = ask(first.snapshot, T0 + seconds(120), { action_id: 'sama' })
    assert.equal(again.replayed, true)
    assert.equal(again.changed, true)
    assert.equal(booking(again.snapshot).status, 'unanswered')
  })
})

describe('keputusan staf', () => {
  test('U11 setuju tanpa tanda gagal, lalu tolak dengan alasan melepas alokasi tanpa kode', () => {
    const s = ask(freshSeed(), T0).snapshot
    const noMark = approve(s, T0 + seconds(5), { mark: false })
    failed(noMark, 'mark_required')
    const b = booking(noMark.snapshot)
    failed(run(noMark.snapshot, { type: 'reject', booking_id: b.id, booking_version: b.version, reason: '  ' }, T0 + seconds(6)), 'reason_required')
    const no = run(noMark.snapshot, { type: 'reject', booking_id: b.id, booking_version: b.version, reason: 'Kursi terpencar' }, T0 + seconds(6))
    assert.equal(booking(no.snapshot).status, 'rejected')
    assert.equal(booking(no.snapshot).reason, 'Kursi terpencar')
    assert.equal(booking(no.snapshot).code, null)
    assert.equal(no.snapshot.allocations.length, 0)
    assert.equal(area(no.snapshot).needs_recheck, false)
  })

  test('U12 setuju di detik 119 mendapat 900 detik penuh, detik 120 menjadi unanswered', () => {
    const s = ask(freshSeed(), T0).snapshot
    const yes = approve(s, T0 + seconds(119))
    const b = booking(yes.snapshot)
    assert.equal(b.status, 'confirmed')
    assert.equal(toMs(b.hold_until!) - toMs(b.confirmed_at!), 900_000)
    assert.equal(toMs(b.confirmed_at!), T0 + seconds(119))
    assert.match(b.code!, /^AN-\d{4}$/)

    const late = approve(s, T0 + seconds(120))
    failed(late, 'booking_ended')
    assert.equal(booking(late.snapshot).status, 'unanswered')
    assert.equal(late.snapshot.allocations.length, 0)
    assert.equal(booking(late.snapshot).code, null)
  })

  test('area penuh, ditutup, nonaktif atau perlu cek ulang tidak bisa disetujui', () => {
    const s = ask(freshSeed(), T0).snapshot
    failed(approve(observe(s, T0, 'full').snapshot, T0 + 1), 'area_full')
    failed(approve(observe(s, T0, 'closed').snapshot, T0 + 1), 'area_closed')
    const off = structuredClone(s)
    area(off).active = false
    failed(approve(off, T0 + 1), 'area_inactive')
    const recheck = structuredClone(s)
    area(recheck).needs_recheck = true
    failed(approve(recheck, T0 + 1), 'area_needs_recheck')
  })

  test('kondisi yang berubah di tab lain meminta staf menilai ulang', () => {
    const s = ask(freshSeed(), T0).snapshot
    const b = booking(s)
    const changed = observe(s, T0 + 1, 'limited').snapshot
    failed(
      run(changed, { type: 'approve', booking_id: b.id, booking_version: b.version, area_version: area(s).version, mark_confirmed: true }, T0 + 2),
      'version_conflict',
    )
  })

  test('tanda yang telanjur terpasang saat persetujuan gagal mewajibkan cek ulang', () => {
    const s = ask(freshSeed(), T0).snapshot
    const late = approve(s, T0 + seconds(120), { mark: true })
    failed(late, 'booking_ended')
    assert.equal(area(late.snapshot).needs_recheck, true)
    const untouched = approve(s, T0 + seconds(120), { mark: false })
    assert.equal(area(untouched.snapshot).needs_recheck, false)
  })

  test('kode unik di antara permintaan yang tercatat', () => {
    let s = confirmed()
    s = ask(s, T0 + seconds(61), { session_id: 'tamu-2', area_id: 'area-b' }).snapshot
    s = approve(s, T0 + seconds(62), { index: 1 }).snapshot
    assert.notEqual(booking(s, 0).code, booking(s, 1).code)
  })
})

describe('kedatangan dan akhir', () => {
  test('U15 kode salah, benar, lalu diulang hanya mencatat satu kedatangan', () => {
    const s = confirmed()
    const wrong = arrive(s, T0 + seconds(90), 'AN-0000')
    failed(wrong, 'code_mismatch')
    assert.equal(booking(wrong.snapshot).status, 'confirmed')
    const code = booking(s).code!
    const right = arrive(wrong.snapshot, T0 + seconds(91), ` ${code.toLowerCase()} `)
    assert.equal(right.outcome.ok, true)
    assert.equal(booking(right.snapshot).status, 'arrived')
    assert.equal(booking(right.snapshot).code, null)
    failed(arrive(right.snapshot, T0 + seconds(92), code), 'booking_ended')
  })

  test('U16 tiba detik 899 sah, detik 900 kedaluwarsa', () => {
    const s = confirmed()
    const start = T0 + seconds(60)
    assert.equal(booking(arrive(s, start + seconds(899)).snapshot).status, 'arrived')
    const late = arrive(s, start + seconds(900))
    failed(late, 'booking_ended')
    assert.equal(booking(late.snapshot).status, 'expired')
    assert.equal(booking(late.snapshot).code, null)
    assert.equal(late.snapshot.allocations.length, 0)
    assert.equal(area(late.snapshot).needs_recheck, true)
  })

  test('contoh tetap 18.40, 18.41, 18.55.59 dan 18.56 WIB', () => {
    const s = approve(ask(freshSeed(), toMs(flow.request.requested_at)).snapshot, toMs(flow.approval.confirmed_at)).snapshot
    assert.equal(toMs(booking(s).hold_until!), toMs(flow.approval.hold_until))
    for (const kase of flow.independent_cases) {
      const at = toMs(kase.at)
      const b = booking(s)
      const next =
        kase.action === 'arrive'
          ? arrive(s, at)
          : run(s, { type: 'cancel_by_guest', booking_id: b.id, booking_version: b.version, session_id: b.session_id }, at)
      assert.equal(booking(next.snapshot).status, kase.expected, `${kase.action} ${kase.at}`)
    }
  })

  test('U17 batal saat pending dan sesudah confirmed melepas alokasi', () => {
    const pending = ask(freshSeed(), T0).snapshot
    const cancel = (s: typeof pending, now: number, session_id = 'tamu-1') =>
      run(s, { type: 'cancel_by_guest', booking_id: booking(s).id, booking_version: booking(s).version, session_id }, now)
    failed(cancel(pending, T0 + 1, 'orang-lain'), 'not_owner')
    const early = cancel(pending, T0 + 1).snapshot
    assert.deepEqual([booking(early).status, booking(early).ended_by, early.allocations.length], ['cancelled', 'guest', 0])
    assert.equal(area(early).needs_recheck, false)
    const later = cancel(confirmed(), T0 + seconds(100)).snapshot
    assert.deepEqual([booking(later).status, later.allocations.length, booking(later).code], ['cancelled', 0, null])
    assert.equal(area(later).needs_recheck, true)
  })

  test('batal dari layar lama setelah staf menyetujui meminta keputusan baru', () => {
    const pending = ask(freshSeed(), T0).snapshot
    const yes = approve(pending, T0 + seconds(30)).snapshot
    failed(
      run(yes, { type: 'cancel_by_guest', booking_id: booking(yes).id, booking_version: booking(pending).version, session_id: 'tamu-1' }, T0 + seconds(31)),
      'version_conflict',
    )
  })

  test('staf membatalkan karena kendala harus menulis alasan', () => {
    const s = confirmed()
    const base = { type: 'cancel_by_staff', booking_id: booking(s).id, booking_version: booking(s).version } as const
    failed(run(s, { ...base, reason: '' }, T0 + seconds(90)), 'reason_required')
    const done = run(s, { ...base, reason: 'Area bocor' }, T0 + seconds(90)).snapshot
    assert.deepEqual([booking(done).status, booking(done).ended_by, booking(done).reason], ['cancelled', 'staff', 'Area bocor'])
    assert.equal(area(done).needs_recheck, true)
  })

  test('U18 batal dan tiba dari versi yang sama menghasilkan satu akhir dan satu pelepasan', () => {
    const s = confirmed()
    const b = booking(s)
    const cancel = { type: 'cancel_by_guest', booking_id: b.id, booking_version: b.version, session_id: b.session_id } as const
    const come = { type: 'arrive', booking_id: b.id, booking_version: b.version, code: b.code! } as const
    for (const [one, two, want] of [[cancel, come, 'cancelled'], [come, cancel, 'arrived']] as const) {
      const first = run(s, one, T0 + seconds(120))
      const second = run(first.snapshot, two, T0 + seconds(120))
      failed(second, 'booking_ended')
      assert.equal(booking(second.snapshot).status, want)
      assert.equal(second.snapshot.allocations.length, 0)
      assert.equal(area(second.snapshot).version, area(first.snapshot).version)
    }
  })

  test('U14 laporan basi dan jeda sesudah persetujuan tidak menghapus komitmen', () => {
    let s = confirmed()
    s = run(s, { type: 'set_intake', intake_version: s.intake.version, open: false }, T0 + seconds(70)).snapshot
    const now = T0 + seconds(60 + 899)
    const view = reconcile(s, now)
    assert.equal(observeArea(area(view.snapshot), now, s.ttl_seconds).status, 'unknown')
    assert.equal(booking(view.snapshot).status, 'confirmed')
    assert.equal(booking(view.snapshot).code, booking(s).code)
    assert.equal(arrive(s, now).outcome.ok, true)
  })

  test('U20 area tetap terkunci sampai ada pengamatan baru', () => {
    const done = arrive(confirmed(), T0 + seconds(90)).snapshot
    failed(ask(done, T0 + seconds(91), { session_id: 'tamu-2' }), 'area_unknown')
    const checked = observe(done, T0 + seconds(95), 'limited').snapshot
    assert.equal(ask(checked, T0 + seconds(96), { session_id: 'tamu-2' }).outcome.ok, true)
  })

  test('tenggat diselesaikan sebelum aksi baru dan ikut disimpan walau aksi ditolak', () => {
    const s = ask(freshSeed(), T0).snapshot
    const refused = ask(s, T0 + seconds(120), { party_size: 9 })
    failed(refused, 'party_size_invalid')
    assert.equal(refused.changed, true)
    assert.equal(booking(refused.snapshot).status, 'unanswered')
    assert.equal(booking(refused.snapshot).ended_at, booking(s).respond_by)
    assert.equal(ask(s, T0 + seconds(120)).outcome.ok, true)
  })
})

describe('pengamatan', () => {
  test('U05 satu area diperbarui tanpa menyegarkan area lain', () => {
    const s = freshSeed()
    const next = observe(s, T0 + seconds(30), 'open').snapshot
    assert.equal(toMs(area(next).observed_at!), T0 + seconds(30))
    assert.deepEqual(area(next, 'area-b'), area(s, 'area-b'))
  })

  test('U06 dua penyimpanan dari versi yang sama, hanya satu berhasil', () => {
    const s = freshSeed()
    const v = area(s).version
    const one = run(s, { type: 'observe', area_id: 'area-a', area_version: v, status: 'full' }, T0)
    const two = run(one.snapshot, { type: 'observe', area_id: 'area-a', area_version: v, status: 'open' }, T0)
    assert.equal(one.outcome.ok, true)
    failed(two, 'version_conflict')
    assert.equal(area(two.snapshot).status, 'full')
  })

  test('membuka kembali penerimaan tidak menyegarkan laporan', () => {
    const s = freshSeed()
    const off = run(s, { type: 'set_intake', intake_version: s.intake.version, open: false }, T0).snapshot
    const on = run(off, { type: 'set_intake', intake_version: off.intake.version, open: true }, T0 + seconds(5)).snapshot
    assert.deepEqual(on.areas, s.areas)
    failed(run(on, { type: 'set_intake', intake_version: s.intake.version, open: false }, T0 + seconds(6)), 'version_conflict')
  })
})

test('masukan tidak dimutasi dan revisi naik satu per keputusan', () => {
  const s = freshSeed()
  const copy = structuredClone(s)
  const next = ask(s, T0)
  assert.deepEqual(s, copy)
  assert.equal(next.snapshot.revision, s.revision + 1)
})
