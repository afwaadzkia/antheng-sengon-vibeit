import { useState } from 'react'
import { useAction } from '../../app/use-action.ts'
import { areaName } from '../../content/demo/venue.ts'
import { RESPONSE_SECONDS } from '../../domain/rules.ts'
import type { Booking } from '../../domain/types.ts'
import { ActionFeedback } from './ActionFeedback.tsx'
import { ReasonForm } from './ReasonForm.tsx'
import { TimeLeft } from './TimeLeft.tsx'

const REASONS = ['Kursi yang tersisa terpencar', 'Tempatnya baru saja terisi', 'Kasir sedang ramai']

interface Props {
  booking: Booking
  areaVersion: number
  now: number
  marked: boolean
  onMark: (on: boolean) => void
  onApproved: () => void
  onRejected: () => void
}

export function PendingCard({ booking, areaVersion, now, marked, onMark, onApproved, onRejected }: Props) {
  const [rejecting, setRejecting] = useState(false)
  const action = useAction()
  const target = { booking_id: booking.id, booking_version: booking.version }

  const approve = async () => {
    const outcome = await action.run({ type: 'approve', ...target, area_version: areaVersion, mark_confirmed: marked })
    if (outcome?.ok) onApproved()
  }
  const reject = async (reason: string) => {
    const outcome = await action.run({ type: 'reject', ...target, reason })
    if (outcome?.ok) onRejected()
  }

  return (
    <article className="request request--pending" aria-label={`Permintaan ${booking.ref}`}>
      <div className="request__top">
        <h3>
          {areaName(booking.area_id)} · {booking.party_size} orang
        </h3>
        <p>
          {booking.ref} · tiba sekitar {booking.eta_minutes} menit lagi
        </p>
      </div>
      <TimeLeft until={booking.respond_by} total={RESPONSE_SECONDS} now={now} label="untuk menjawab, batas" />
      <label className="check">
        <input type="checkbox" checked={marked} disabled={action.busy} onChange={(e) => onMark(e.target.checked)} />
        Tempat sudah saya tandai untuk seluruh rombongan
      </label>
      <ActionFeedback
        action={action}
        extra={marked ? 'Tandanya mungkin masih terpasang. Pastikan hasilnya sebelum melepas.' : ''}
      />
      {rejecting ? (
        <ReasonForm options={REASONS} submit="Tolak permintaan" busy={action.busy} onSubmit={(r) => void reject(r)} onCancel={() => setRejecting(false)} />
      ) : (
        <div className="actions">
          <button type="button" className="button" disabled={action.busy} onClick={() => void approve()}>
            {action.busy ? 'Menyimpan…' : 'Setujui 15 menit'}
          </button>
          <button type="button" className="button button--quiet" disabled={action.busy} onClick={() => setRejecting(true)}>
            Tolak
          </button>
        </div>
      )}
    </article>
  )
}
