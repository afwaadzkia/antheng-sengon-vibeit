import { toMs } from './clock.ts'
import { FUTURE_TOLERANCE_MS } from './rules.ts'
import type { Area, AreaStatus, Booking, EffectiveStatus, Instant, RejectCode, Snapshot } from './types.ts'

const REPORTED: readonly string[] = ['open', 'limited', 'full', 'closed'] satisfies AreaStatus[]
export const isAreaStatus = (value: unknown): value is AreaStatus =>
  typeof value === 'string' && REPORTED.includes(value)

export type UnknownReason = 'missing' | 'invalid' | 'recheck' | 'stale'

export interface Observation {
  status: EffectiveStatus
  why?: UnknownReason
  /** Hanya ada bila jam laporan bisa dipercaya. */
  checkedAt?: Instant
}

/** Status yang boleh ditampilkan. Laporan ≥ ttl, rusak, atau perlu cek ulang menjadi unknown. */
export function observeArea(area: Area, now: number, ttlSeconds: number): Observation {
  if (area.observed_at == null || area.status == null) return { status: 'unknown', why: 'missing' }
  const seen = toMs(area.observed_at)
  if (!Number.isFinite(seen) || !isAreaStatus(area.status) || seen - now > FUTURE_TOLERANCE_MS)
    return { status: 'unknown', why: 'invalid' }
  if (area.needs_recheck) return { status: 'unknown', why: 'recheck' }
  if (now - seen >= ttlSeconds * 1000) return { status: 'unknown', why: 'stale', checkedAt: area.observed_at }
  return { status: area.status, checkedAt: area.observed_at }
}

export const isActive = (booking: Booking): boolean =>
  booking.status === 'pending' || booking.status === 'confirmed'

/** Batas yang berlaku sekarang. Tidak ada setelah permintaan berakhir. */
export function deadlineOf(booking: Booking): Instant | null {
  if (booking.status === 'pending') return booking.respond_by
  if (booking.status === 'confirmed') return booking.hold_until
  return null
}

export const findArea = (snapshot: Snapshot, id: string): Area | undefined =>
  snapshot.areas.find((a) => a.id === id)

export type Eligibility = { ok: true } | { ok: false; code: RejectCode }

/** Syarat pengajuan. Dipakai layar dan transaksi supaya alasannya selalu sama. */
export function eligibility(snapshot: Snapshot, areaId: string, sessionId: string, now: number): Eligibility {
  const no = (code: RejectCode): Eligibility => ({ ok: false, code })
  const area = findArea(snapshot, areaId)
  if (!area) return no('area_not_found')
  if (snapshot.allocations.some((a) => a.session_id === sessionId)) return no('session_busy')
  if (!snapshot.intake.open) return no('intake_paused')
  if (!area.active) return no('area_inactive')
  if (snapshot.allocations.some((a) => a.area_id === areaId)) return no('area_busy')
  const { status } = observeArea(area, now, snapshot.ttl_seconds)
  if (status === 'unknown') return no('area_unknown')
  if (status === 'full') return no('area_full')
  if (status === 'closed') return no('area_closed')
  return { ok: true }
}

/** Permintaan terakhir milik satu sesi. Layar tamu tidak pernah menerima milik sesi lain. */
export function latestBookingOf(snapshot: Snapshot, sessionId: string): Booking | null {
  return snapshot.bookings.findLast((b) => b.session_id === sessionId) ?? null
}

const byInstant = (pick: (b: Booking) => Instant | null) => (a: Booking, b: Booking) =>
  toMs(pick(a) ?? '') - toMs(pick(b) ?? '')

export function staffQueues(snapshot: Snapshot) {
  const of = (status: Booking['status']) => snapshot.bookings.filter((b) => b.status === status)
  return {
    pending: of('pending').sort(byInstant((b) => b.respond_by)),
    confirmed: of('confirmed').sort(byInstant((b) => b.hold_until)),
    done: snapshot.bookings.filter((b) => !isActive(b)).sort(byInstant((b) => b.ended_at)).reverse(),
  }
}

export function nextDeadline(snapshot: Snapshot): number | null {
  const all = snapshot.bookings.map(deadlineOf).filter((d) => d != null).map(toMs)
  return all.length ? Math.min(...all) : null
}

/** Dibulatkan ke atas supaya angka 0 baru muncul tepat pada tenggat. */
export const remainingSeconds = (deadline: Instant, now: number): number =>
  Math.max(0, Math.ceil((toMs(deadline) - now) / 1000))
