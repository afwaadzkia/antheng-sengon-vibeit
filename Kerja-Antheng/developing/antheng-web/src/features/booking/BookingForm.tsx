import { useEffect, useRef } from 'react'
import type { AreaGuide } from '../../content/demo/venue.ts'
import { guestReject, problemText } from '../../content/demo/messages.ts'
import { ETA, PARTY } from '../../domain/rules.ts'
import type { AreaState } from '../areas/area-state.ts'
import type { BookingDraft } from './use-booking-draft.ts'

interface Props {
  state: AreaState
  draft: BookingDraft
  reviewedArea: AreaGuide | null
  onBackToReviewed: () => void
}

export function BookingForm({ state, draft, reviewedArea, onBackToReviewed }: Props) {
  const { guide } = state
  const partyInput = useRef<HTMLInputElement>(null)
  const etaInput = useRef<HTMLInputElement>(null)
  const reviewBox = useRef<HTMLDivElement>(null)
  const { review, action } = draft
  const reviewing = review !== null

  useEffect(() => {
    if (reviewing) reviewBox.current?.focus({ preventScroll: true })
  }, [reviewing])

  const begin = () => {
    const wrong = draft.startReview(guide.id)
    if (wrong === 'party') partyInput.current?.focus()
    if (wrong === 'eta') etaInput.current?.focus()
  }

  const step = (by: number) => {
    const current = Number.parseInt(draft.party, 10)
    const next = Number.isFinite(current) ? current + by : PARTY.min
    draft.setParty(String(Math.min(PARTY.max, Math.max(PARTY.min, next))))
  }

  const feedback = action.problem ? (
    <p className="field__error" role="alert">
      <strong>{problemText[action.problem].title}.</strong> {problemText[action.problem].body}
    </p>
  ) : action.rejected ? (
    <p className="field__error" role="alert">
      {guestReject(action.rejected)}
    </p>
  ) : null

  if (review && review.areaId !== guide.id) {
    return (
      <div className="booking" ref={reviewBox} tabIndex={-1}>
        <p>
          <strong>Kamu pindah ke {guide.name}.</strong> Isian tadi ditinjau untuk {reviewedArea?.name ?? 'area lain'}, jadi tinjau ulang
          sebelum mengirim.
        </p>
        <div className="actions">
          <button type="button" className="button" onClick={begin}>
            Tinjau untuk {guide.name}
          </button>
          <button type="button" className="button button--quiet" onClick={onBackToReviewed}>
            Kembali ke {reviewedArea?.name ?? 'area tadi'}
          </button>
        </div>
      </div>
    )
  }

  if (review) {
    return (
      <div className="booking" ref={reviewBox} tabIndex={-1} aria-label="Tinjau permintaan">
        <p className="booking__summary">
          {guide.name} · {review.party} orang · Perjalanan sekitar {review.eta} menit
        </p>
        <p>Staf akan mengecek tempat. Waktu 15 menit dimulai setelah disetujui.</p>
        {feedback}
        <div className="actions">
          <button type="button" className="button" disabled={action.busy} onClick={() => void draft.send(state.version)}>
            {action.busy ? 'Mengirim…' : action.problem ? 'Kirim ulang permintaan yang sama' : 'Kirim permintaan'}
          </button>
          <button type="button" className="button button--quiet" disabled={action.busy} onClick={draft.edit}>
            Ubah
          </button>
        </div>
      </div>
    )
  }

  return (
    <form
      className="booking"
      noValidate
      onSubmit={(event) => {
        event.preventDefault()
        begin()
      }}
    >
      <h4>Ajukan tempat di {guide.name}</h4>
      {feedback}
      <div className="field">
        <label htmlFor="jumlah">Berapa orang?</label>
        <span className="stepper">
          <button type="button" aria-label="Kurangi jumlah orang" onClick={() => step(-1)}>
            −
          </button>
          <input
            id="jumlah"
            ref={partyInput}
            inputMode="numeric"
            autoComplete="off"
            value={draft.party}
            onChange={(e) => draft.setParty(e.target.value)}
            aria-invalid={draft.errors.party ? true : undefined}
            aria-describedby="jumlah-info"
          />
          <button type="button" aria-label="Tambah jumlah orang" onClick={() => step(1)}>
            +
          </button>
        </span>
        <span id="jumlah-info" className={draft.errors.party ? 'field__error' : 'field__hint'}>
          {draft.errors.party ?? `Maksimal ${PARTY.max} orang`}
        </span>
      </div>
      <div className="field">
        <label htmlFor="eta">Tiba berapa menit lagi?</label>
        <span className="field__unit">
          <input
            id="eta"
            ref={etaInput}
            inputMode="numeric"
            autoComplete="off"
            value={draft.eta}
            onChange={(e) => draft.setEta(e.target.value)}
            aria-invalid={draft.errors.eta ? true : undefined}
            aria-describedby="eta-info"
          />
          menit
        </span>
        <span id="eta-info" className={draft.errors.eta ? 'field__error' : 'field__hint'}>
          {draft.errors.eta ?? `Antara ${ETA.min} dan ${ETA.max} menit`}
        </span>
      </div>
      <button type="submit" className="button">
        Lanjutkan
      </button>
    </form>
  )
}
