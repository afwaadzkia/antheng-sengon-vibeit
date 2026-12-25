/** Instan UTC dalam ISO 8601. Tampilan memakai Asia/Jakarta. */
export type Instant = string

export type AppMode = 'guide' | 'demo'

export type AreaStatus = 'open' | 'limited' | 'full' | 'closed'
export type EffectiveStatus = AreaStatus | 'unknown'

export interface Area {
  id: string
  name: string
  /** Pengamatan terakhir staf. Bisa rusak atau kosong, lihat observeArea di selectors. */
  status: AreaStatus | null
  observed_at: Instant | null
  version: number
  needs_recheck: boolean
  active: boolean
}

export type ActiveBookingStatus = 'pending' | 'confirmed'
export type FinalBookingStatus = 'rejected' | 'unanswered' | 'cancelled' | 'arrived' | 'expired'
export type BookingStatus = ActiveBookingStatus | FinalBookingStatus
export type Actor = 'guest' | 'staff' | 'system'

export interface Booking {
  id: string
  /** Nomor yang dibaca staf. Bukan kode kedatangan. */
  ref: string
  session_id: string
  area_id: string
  party_size: number
  eta_minutes: number
  status: BookingStatus
  version: number
  requested_at: Instant
  respond_by: Instant
  confirmed_at: Instant | null
  hold_until: Instant | null
  /** Hanya terisi selama confirmed. */
  code: string | null
  ended_at: Instant | null
  ended_by: Actor | null
  reason: string | null
}

export interface Allocation {
  booking_id: string
  area_id: string
  session_id: string
}

export interface Intake {
  open: boolean
  version: number
}

export type Command =
  | {
      type: 'request'
      action_id: string
      session_id: string
      area_id: string
      area_version: number
      party_size: number
      eta_minutes: number
    }
  | {
      type: 'approve'
      action_id: string
      booking_id: string
      booking_version: number
      area_version: number
      mark_confirmed: boolean
    }
  | { type: 'reject'; action_id: string; booking_id: string; booking_version: number; reason: string }
  | {
      type: 'cancel_by_guest'
      action_id: string
      booking_id: string
      booking_version: number
      session_id: string
    }
  | {
      type: 'cancel_by_staff'
      action_id: string
      booking_id: string
      booking_version: number
      reason: string
    }
  | { type: 'arrive'; action_id: string; booking_id: string; booking_version: number; code: string }
  | { type: 'observe'; action_id: string; area_id: string; area_version: number; status: AreaStatus }
  | { type: 'set_intake'; action_id: string; intake_version: number; open: boolean }

export type CommandType = Command['type']

export type RejectCode =
  | 'action_id_conflict'
  | 'invalid_command'
  | 'version_conflict'
  | 'party_size_invalid'
  | 'eta_invalid'
  | 'intake_paused'
  | 'session_busy'
  | 'area_not_found'
  | 'area_inactive'
  | 'area_unknown'
  | 'area_full'
  | 'area_closed'
  | 'area_busy'
  | 'area_needs_recheck'
  | 'booking_not_found'
  | 'booking_ended'
  | 'booking_not_pending'
  | 'booking_not_confirmed'
  | 'not_owner'
  | 'mark_required'
  | 'reason_required'
  | 'code_mismatch'

export type Outcome =
  | { ok: true; type: CommandType; at: Instant; booking_id?: string; area_id?: string }
  | { ok: false; type: CommandType; at: Instant; code: RejectCode; booking_id?: string; area_id?: string }

export interface ActionRecord {
  fingerprint: string
  outcome: Outcome
}

export interface Snapshot {
  schema: 1
  mode: 'demo'
  /** Berganti saat demo diatur ulang, supaya revisi lama tidak dibandingkan lintas demo. */
  epoch: string
  revision: number
  created_at: Instant
  ttl_seconds: number
  next_ref: number
  intake: Intake
  areas: Area[]
  bookings: Booking[]
  allocations: Allocation[]
  actions: Record<string, ActionRecord>
}

export interface Decision {
  snapshot: Snapshot
  outcome: Outcome
  /** Snapshot perlu ditulis. */
  changed: boolean
  /** Hasil pertama dari action_id yang sama, tanpa efek kedua. */
  replayed: boolean
}
