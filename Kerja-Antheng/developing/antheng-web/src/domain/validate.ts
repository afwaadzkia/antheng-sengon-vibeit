import { toMs } from './clock.ts'
import { isActive } from './selectors.ts'
import type { Booking, Snapshot } from './types.ts'

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v)
const isCount = (v: unknown): v is number => typeof v === 'number' && Number.isInteger(v) && v >= 0
const isText = (v: unknown): v is string => typeof v === 'string' && v.length > 0
const isInstant = (v: unknown): v is string => typeof v === 'string' && Number.isFinite(toMs(v))
const isNullable = (v: unknown, check: (x: unknown) => boolean): boolean => v === null || check(v)

const STATUSES = ['pending', 'confirmed', 'rejected', 'unanswered', 'cancelled', 'arrived', 'expired']

/** Laporan area yang rusak tidak menggagalkan snapshot. observeArea menampilkannya sebagai unknown. */
function isArea(v: unknown): boolean {
  return (
    isObject(v) &&
    isText(v.id) &&
    isText(v.name) &&
    isCount(v.version) &&
    typeof v.needs_recheck === 'boolean' &&
    typeof v.active === 'boolean' &&
    'status' in v &&
    'observed_at' in v
  )
}

function isBooking(v: unknown): boolean {
  if (!isObject(v)) return false
  const base =
    isText(v.id) &&
    isText(v.ref) &&
    isText(v.session_id) &&
    isText(v.area_id) &&
    isCount(v.party_size) &&
    isCount(v.eta_minutes) &&
    isCount(v.version) &&
    STATUSES.includes(v.status as string) &&
    isInstant(v.requested_at) &&
    isInstant(v.respond_by) &&
    isNullable(v.confirmed_at, isInstant) &&
    isNullable(v.hold_until, isInstant) &&
    isNullable(v.code, isText) &&
    isNullable(v.ended_at, isInstant)
  if (!base) return false
  // Kode dan batas tiba hanya sah selama confirmed.
  return v.status === 'confirmed' ? isInstant(v.hold_until) && isText(v.code) : v.code === null
}

/** Mengembalikan null bila rekaman tidak bisa dipercaya. Pemanggil tidak boleh menggantinya diam-diam. */
export function parseSnapshot(raw: unknown): Snapshot | null {
  if (!isObject(raw) || raw.schema !== 1 || raw.mode !== 'demo') return null
  if (!isText(raw.epoch) || !isCount(raw.revision) || !isCount(raw.ttl_seconds) || !isCount(raw.next_ref)) return null
  if (!isObject(raw.intake) || typeof raw.intake.open !== 'boolean' || !isCount(raw.intake.version)) return null
  if (!isObject(raw.actions)) return null
  const { areas, bookings, allocations } = raw
  if (!Array.isArray(areas) || !areas.length || !areas.every(isArea)) return null
  if (!Array.isArray(bookings) || !bookings.every(isBooking)) return null
  if (!Array.isArray(allocations)) return null
  const active = (bookings as Booking[]).filter(isActive)
  const matched = active.every((b) =>
    allocations.some((a) => isObject(a) && a.booking_id === b.id && a.area_id === b.area_id && a.session_id === b.session_id),
  )
  if (!matched || allocations.length !== active.length) return null
  return raw as unknown as Snapshot
}
