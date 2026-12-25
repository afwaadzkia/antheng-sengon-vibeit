import { toInstant, toMs } from './clock.ts'
import { ETA, HOLD_SECONDS, PARTY, RESPONSE_SECONDS, withinWhole } from './rules.ts'
import { eligibility, findArea, isActive, isAreaStatus } from './selectors.ts'
import type {
  Actor,
  Booking,
  Command,
  Decision,
  FinalBookingStatus,
  Outcome,
  RejectCode,
  Snapshot,
} from './types.ts'

const KEEP_ACTIONS_MS = 24 * 60 * 60 * 1000
const KEEP_DONE = 30

/** Satu-satunya jalan keluar dari status aktif. Alokasi dilepas tepat sekali. */
function finish(
  draft: Snapshot,
  booking: Booking,
  status: FinalBookingStatus,
  by: Actor,
  at: number,
  reason: string | null = null,
): void {
  const held = draft.allocations.findIndex((a) => a.booking_id === booking.id)
  if (!isActive(booking) || held < 0) throw new Error(`Permintaan ${booking.id} sudah dilepas`)
  draft.allocations.splice(held, 1)
  const wasConfirmed = booking.status === 'confirmed'
  booking.status = status
  booking.version += 1
  booking.code = null
  booking.ended_at = toInstant(at)
  booking.ended_by = by
  booking.reason = reason
  if (wasConfirmed) requireRecheck(draft, booking.area_id)
}

function requireRecheck(draft: Snapshot, areaId: string): void {
  const area = findArea(draft, areaId)
  if (!area || area.needs_recheck) return
  area.needs_recheck = true
  area.version += 1
}

const isDue = (b: Booking, now: number): boolean =>
  (b.status === 'pending' && now >= toMs(b.respond_by)) ||
  (b.status === 'confirmed' && now >= toMs(b.hold_until ?? b.requested_at))

/** Menuntaskan tenggat yang sudah tiba. Pada detik yang sama, tenggat menang atas aksi. */
export function reconcile(snapshot: Snapshot, now: number): { snapshot: Snapshot; changed: boolean } {
  if (!snapshot.bookings.some((b) => isDue(b, now))) return { snapshot, changed: false }
  const draft = structuredClone(snapshot)
  for (const b of draft.bookings) {
    if (!isDue(b, now)) continue
    if (b.status === 'pending') finish(draft, b, 'unanswered', 'system', toMs(b.respond_by))
    else finish(draft, b, 'expired', 'system', toMs(b.hold_until ?? b.requested_at))
  }
  draft.revision += 1
  return { snapshot: draft, changed: true }
}

function fingerprintOf(command: Command): string {
  const { action_id: _, ...rest } = command
  return JSON.stringify(Object.entries(rest).sort(([a], [b]) => (a < b ? -1 : 1)))
}

/** Kode diturunkan dari action_id acak supaya keputusan tetap murni. */
function pickCode(draft: Snapshot, actionId: string): string {
  let hash = 0x811c9dc5
  for (const char of actionId) hash = Math.imul(hash ^ char.charCodeAt(0), 0x01000193) >>> 0
  const taken = new Set(draft.bookings.map((b) => b.code))
  for (let step = 0; step < 9000; step++) {
    const code = `AN-${1000 + ((hash + step) % 9000)}`
    if (!taken.has(code)) return code
  }
  throw new Error('Kode simulasi habis')
}

export const normalizeCode = (value: string): string => {
  const compact = value.toUpperCase().replace(/[\s-]/g, '')
  return compact.startsWith('AN') ? `AN-${compact.slice(2)}` : `AN-${compact}`
}

type Effect = { ok: true; booking_id?: string; area_id?: string } | { ok: false; code: RejectCode; booking_id?: string; area_id?: string }

function apply(draft: Snapshot, command: Command, now: number): Effect {
  const no = (code: RejectCode, ids: { booking_id?: string; area_id?: string } = {}): Effect => ({ ok: false, code, ...ids })

  switch (command.type) {
    case 'request': {
      const ids = { area_id: command.area_id }
      if (!command.session_id) return no('invalid_command', ids)
      if (!withinWhole(command.party_size, PARTY)) return no('party_size_invalid', ids)
      if (!withinWhole(command.eta_minutes, ETA)) return no('eta_invalid', ids)
      const allowed = eligibility(draft, command.area_id, command.session_id, now)
      if (!allowed.ok) return no(allowed.code, ids)
      if (findArea(draft, command.area_id)?.version !== command.area_version) return no('version_conflict', ids)
      const id = `minta-${command.action_id}`
      draft.bookings.push({
        id,
        ref: `P-${String(draft.next_ref++).padStart(2, '0')}`,
        session_id: command.session_id,
        area_id: command.area_id,
        party_size: command.party_size,
        eta_minutes: command.eta_minutes,
        status: 'pending',
        version: 1,
        requested_at: toInstant(now),
        respond_by: toInstant(now + RESPONSE_SECONDS * 1000),
        confirmed_at: null,
        hold_until: null,
        code: null,
        ended_at: null,
        ended_by: null,
        reason: null,
      })
      draft.allocations.push({ booking_id: id, area_id: command.area_id, session_id: command.session_id })
      return { ok: true, booking_id: id, ...ids }
    }

    case 'observe': {
      const ids = { area_id: command.area_id }
      const area = findArea(draft, command.area_id)
      if (!area) return no('area_not_found', ids)
      if (!isAreaStatus(command.status)) return no('invalid_command', ids)
      if (!area.active) return no('area_inactive', ids)
      if (area.version !== command.area_version) return no('version_conflict', ids)
      area.status = command.status
      area.observed_at = toInstant(now)
      area.needs_recheck = false
      area.version += 1
      return { ok: true, ...ids }
    }

    case 'set_intake': {
      if (typeof command.open !== 'boolean') return no('invalid_command')
      if (draft.intake.version !== command.intake_version) return no('version_conflict')
      draft.intake = { open: command.open, version: draft.intake.version + 1 }
      return { ok: true }
    }
  }

  const booking = draft.bookings.find((b) => b.id === command.booking_id)
  if (!booking) return no('booking_not_found', { booking_id: command.booking_id })
  const ids = { booking_id: booking.id, area_id: booking.area_id }
  if (command.type === 'cancel_by_guest' && booking.session_id !== command.session_id) return no('not_owner', ids)
  if (!isActive(booking)) {
    // Tanda sudah dipasang tetapi permintaan keburu berakhir. Area tidak boleh dibuka sebelum dilihat lagi.
    if (command.type === 'approve' && command.mark_confirmed === true) requireRecheck(draft, booking.area_id)
    return no('booking_ended', ids)
  }

  switch (command.type) {
    case 'approve': {
      if (booking.status !== 'pending') return no('booking_not_pending', ids)
      if (booking.version !== command.booking_version) return no('version_conflict', ids)
      if (command.mark_confirmed !== true) return no('mark_required', ids)
      const area = findArea(draft, booking.area_id)
      if (!area) return no('area_not_found', ids)
      if (!area.active) return no('area_inactive', ids)
      if (area.status === 'full') return no('area_full', ids)
      if (area.status === 'closed') return no('area_closed', ids)
      if (area.needs_recheck) return no('area_needs_recheck', ids)
      if (area.version !== command.area_version) return no('version_conflict', ids)
      booking.status = 'confirmed'
      booking.version += 1
      booking.code = pickCode(draft, command.action_id)
      booking.confirmed_at = toInstant(now)
      booking.hold_until = toInstant(now + HOLD_SECONDS * 1000)
      return { ok: true, ...ids }
    }

    case 'reject': {
      if (booking.status !== 'pending') return no('booking_not_pending', ids)
      if (booking.version !== command.booking_version) return no('version_conflict', ids)
      if (!command.reason.trim()) return no('reason_required', ids)
      finish(draft, booking, 'rejected', 'staff', now, command.reason.trim())
      return { ok: true, ...ids }
    }

    case 'cancel_by_guest': {
      if (booking.version !== command.booking_version) return no('version_conflict', ids)
      finish(draft, booking, 'cancelled', 'guest', now)
      return { ok: true, ...ids }
    }

    case 'cancel_by_staff': {
      if (booking.status !== 'confirmed') return no('booking_not_confirmed', ids)
      if (booking.version !== command.booking_version) return no('version_conflict', ids)
      if (!command.reason.trim()) return no('reason_required', ids)
      finish(draft, booking, 'cancelled', 'staff', now, command.reason.trim())
      return { ok: true, ...ids }
    }

    case 'arrive': {
      if (booking.status !== 'confirmed') return no('booking_not_confirmed', ids)
      if (booking.version !== command.booking_version) return no('version_conflict', ids)
      if (!booking.code || normalizeCode(command.code) !== booking.code) return no('code_mismatch', ids)
      finish(draft, booking, 'arrived', 'staff', now)
      return { ok: true, ...ids }
    }
  }
}

function prune(draft: Snapshot, now: number): void {
  for (const [id, record] of Object.entries(draft.actions))
    if (now - toMs(record.outcome.at) > KEEP_ACTIONS_MS) delete draft.actions[id]
  let extra = draft.bookings.filter((b) => !isActive(b)).length - KEEP_DONE
  if (extra > 0) draft.bookings = draft.bookings.filter((b) => isActive(b) || extra-- <= 0)
}

/**
 * Keputusan murni atas satu aksi. Urutannya tetap: tenggat, action_id, isi, versi, lalu efek.
 * Penolakan juga dicatat supaya ulangan ID yang sama tidak pernah berubah hasil.
 */
export function decide(snapshot: Snapshot, command: Command, now: number): Decision {
  const due = reconcile(snapshot, now)
  const fingerprint = fingerprintOf(command)
  const known = Object.hasOwn(due.snapshot.actions, command.action_id) ? due.snapshot.actions[command.action_id] : undefined

  if (known) {
    const same = known.fingerprint === fingerprint
    const outcome: Outcome = same
      ? known.outcome
      : { ok: false, type: command.type, at: toInstant(now), code: 'action_id_conflict' }
    return { snapshot: due.snapshot, outcome, changed: due.changed, replayed: same }
  }

  const draft = structuredClone(due.snapshot)
  const effect: Effect = command.action_id ? apply(draft, command, now) : { ok: false, code: 'invalid_command' }
  const outcome: Outcome = { type: command.type, at: toInstant(now), ...effect }
  if (command.action_id) draft.actions[command.action_id] = { fingerprint, outcome }
  prune(draft, now)
  draft.revision = snapshot.revision + 1
  return { snapshot: draft, outcome, changed: true, replayed: false }
}
