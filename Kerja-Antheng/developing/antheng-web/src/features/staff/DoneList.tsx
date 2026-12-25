import { areaName } from '../../content/demo/venue.ts'
import { clockTime } from '../../domain/format.ts'
import type { Booking } from '../../domain/types.ts'

function outcome(b: Booking): string {
  switch (b.status) {
    case 'arrived':
      return 'Sudah tiba'
    case 'rejected':
      return `Ditolak. ${b.reason ?? ''}`
    case 'unanswered':
      return 'Tidak dijawab dalam 2 menit'
    case 'expired':
      return 'Batas 15 menit terlewati'
    default:
      return b.ended_by === 'staff' ? `Dibatalkan staf. ${b.reason ?? ''}` : 'Dibatalkan tamu'
  }
}

export const DoneList = ({ bookings }: { bookings: Booking[] }) =>
  bookings.length ? (
    <ul className="done">
      {bookings.slice(0, 8).map((b) => (
        <li key={b.id}>
          <span>
            {b.ref} · {areaName(b.area_id)} · {b.party_size} orang
          </span>
          <strong>{outcome(b)}</strong>
          {b.ended_at && <span className="time">{clockTime(b.ended_at)}</span>}
        </li>
      ))}
    </ul>
  ) : (
    <p className="staff__empty">Belum ada yang selesai.</p>
  )
