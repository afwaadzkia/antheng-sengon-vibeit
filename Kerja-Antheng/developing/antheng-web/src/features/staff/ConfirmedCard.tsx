import { useState } from 'react'
import { useAction } from '../../app/use-action.ts'
import { areaName } from '../../content/demo/venue.ts'
import { HOLD_SECONDS } from '../../domain/rules.ts'
import type { Booking } from '../../domain/types.ts'
import { ActionFeedback } from './ActionFeedback.tsx'
import { ReasonForm } from './ReasonForm.tsx'
import { TimeLeft } from './TimeLeft.tsx'

const REASONS = ['Area terkena hujan', 'Tempatnya mendadak terpakai', 'Area harus ditutup']

interface Props {
  booking: Booking
  now: number
  onArrived: () => void
  onCancelled: () => void
}

export function ConfirmedCard({ booking, now, onArrived, onCancelled }: Props) {
  const [code, setCode] = useState('')
  const [step, setStep] = useState<'idle' | 'arrive' | 'cancel'>('idle')
  const action = useAction()
  const target = { booking_id: booking.id, booking_version: booking.version }
  if (!booking.hold_until) return null

  const arrive = async () => {
    const outcome = await action.run({ type: 'arrive', ...target, code })
    setStep('idle')
    if (outcome?.ok) onArrived()
  }
  const cancel = async (reason: string) => {
    const outcome = await action.run({ type: 'cancel_by_staff', ...target, reason })
    if (outcome?.ok) onCancelled()
  }

  return (
    <article className="request request--confirmed" aria-label={`Reservasi ${booking.ref}`}>
      <div className="request__top">
        <h3>
          {areaName(booking.area_id)} · {booking.party_size} orang
        </h3>
        <p>
          {booking.ref} · kode simulasi <strong className="request__code">{booking.code}</strong>
        </p>
      </div>
      <TimeLeft until={booking.hold_until} total={HOLD_SECONDS} now={now} label="lagi, ditahan sampai" />
      <form
        className="arrive"
        onSubmit={(event) => {
          event.preventDefault()
          setStep('arrive')
        }}
      >
        <label className="field">
          Kode dari layar tamu
          <input
            name="kode"
            autoComplete="off"
            autoCapitalize="characters"
            placeholder="AN-0000"
            value={code}
            disabled={action.busy}
            onChange={(e) => {
              setCode(e.target.value)
              setStep('idle')
              action.clear()
            }}
          />
        </label>
        {step !== 'arrive' && (
          <button type="submit" className="button" disabled={action.busy || !code.trim()}>
            Sudah tiba
          </button>
        )}
      </form>
      <ActionFeedback action={action} />
      {step === 'arrive' && (
        <div className="actions" role="group" aria-label="Konfirmasi kedatangan">
          <p>
            Catat rombongan {booking.party_size} orang sudah tiba dengan kode {code.trim().toUpperCase()}?
          </p>
          <button type="button" className="button" autoFocus disabled={action.busy} onClick={() => void arrive()}>
            {action.busy ? 'Menyimpan…' : 'Ya, catat tiba'}
          </button>
          <button type="button" className="button button--quiet" disabled={action.busy} onClick={() => setStep('idle')}>
            Tidak jadi
          </button>
        </div>
      )}
      {step === 'cancel' ? (
        <ReasonForm options={REASONS} submit="Batalkan reservasi" busy={action.busy} onSubmit={(r) => void cancel(r)} onCancel={() => setStep('idle')} />
      ) : (
        step === 'idle' && (
          <button type="button" className="link" onClick={() => setStep('cancel')}>
            Batalkan karena kendala
          </button>
        )
      )}
    </article>
  )
}
