import { toInstant, toMs } from './clock.ts'
import type { Area, AreaStatus, Snapshot } from './types.ts'

export interface AreaFixture {
  mode: string
  as_of: string
  ttl_seconds: number
  intake_open: boolean
  areas: {
    id: string
    name: string
    status: string
    observed_at: string
    version: number
    needs_recheck: boolean
    active: boolean
  }[]
}

/**
 * Isi awal demo. Umur tiap laporan contoh terhadap `as_of` dipertahankan
 * relatif ke jam inisialisasi, jadi tanggal contoh tidak membuatnya langsung basi.
 */
export function seedSnapshot(fixture: AreaFixture, now: number, epoch: string, revision = 1): Snapshot {
  if (fixture.mode !== 'demo') throw new Error('Data contoh harus bermode demo')
  const asOf = toMs(fixture.as_of)
  const areas = fixture.areas.map(
    (a): Area => ({
      id: a.id,
      name: a.name,
      status: a.status as AreaStatus,
      observed_at: toInstant(now - (asOf - toMs(a.observed_at))),
      version: a.version,
      needs_recheck: a.needs_recheck,
      active: a.active,
    }),
  )
  return {
    schema: 1,
    mode: 'demo',
    epoch,
    revision,
    created_at: toInstant(now),
    ttl_seconds: fixture.ttl_seconds,
    next_ref: 1,
    intake: { open: fixture.intake_open, version: 1 },
    areas,
    bookings: [],
    allocations: [],
    actions: {},
  }
}
