import { decide } from '../../src/domain/decide.ts'
import { seedSnapshot } from '../../src/domain/seed.ts'
import { toMs } from '../../src/domain/clock.ts'
import type { Area, Booking, Command, Decision, Snapshot } from '../../src/domain/types.ts'
import fixture from '../../src/content/demo/areas.simulasi.json' with { type: 'json' }

/** 18.40.00 WIB, jam mulai pada contoh tetap. */
export const T0 = toMs('2026-12-25T11:40:00Z')
export const seconds = (n: number) => n * 1000

export const freshSeed = (now = T0): Snapshot => seedSnapshot(fixture, now, 'uji')

let counter = 0
export const nextId = () => `uji-${++counter}`

type Without<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never
type Loose = Without<Command, 'action_id'> & { action_id?: string }

export function run(snapshot: Snapshot, command: Loose, now: number): Decision {
  return decide(snapshot, { action_id: nextId(), ...command } as Command, now)
}

export const area = (s: Snapshot, id = 'area-a'): Area => s.areas.find((a) => a.id === id)!
export const booking = (s: Snapshot, index = 0): Booking => s.bookings[index]!

export function ask(
  snapshot: Snapshot,
  now: number,
  over: Partial<{ session_id: string; area_id: string; party_size: number; eta_minutes: number; action_id: string }> = {},
): Decision {
  const area_id = over.area_id ?? 'area-a'
  return run(
    snapshot,
    {
      type: 'request',
      session_id: 'tamu-1',
      party_size: 4,
      eta_minutes: 10,
      ...over,
      area_id,
      area_version: snapshot.areas.find((a) => a.id === area_id)?.version ?? 0,
    },
    now,
  )
}

export function approve(snapshot: Snapshot, now: number, over: { index?: number; mark?: boolean; action_id?: string } = {}) {
  const b = booking(snapshot, over.index)
  return run(
    snapshot,
    {
      type: 'approve',
      ...(over.action_id ? { action_id: over.action_id } : {}),
      booking_id: b.id,
      booking_version: b.version,
      area_version: area(snapshot, b.area_id).version,
      mark_confirmed: over.mark ?? true,
    },
    now,
  )
}

export function arrive(snapshot: Snapshot, now: number, code?: string, index = 0) {
  const b = booking(snapshot, index)
  return run(
    snapshot,
    { type: 'arrive', booking_id: b.id, booking_version: b.version, code: code ?? b.code ?? '' },
    now,
  )
}

export function observe(snapshot: Snapshot, now: number, status: Area['status'], id = 'area-a') {
  return run(snapshot, { type: 'observe', area_id: id, area_version: area(snapshot, id).version, status: status! }, now)
}

/** Permintaan masuk di T0, disetujui 60 detik kemudian. */
export function confirmed(): Snapshot {
  return approve(ask(freshSeed(), T0).snapshot, T0 + seconds(60)).snapshot
}
