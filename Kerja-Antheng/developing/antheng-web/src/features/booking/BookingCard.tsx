import { useState, type ReactNode, type Ref } from 'react'
import { demoStore } from '../../app/demo-store.ts'
import { useAction } from '../../app/use-action.ts'
import { guestReject, problemText } from '../../content/demo/messages.ts'
import { areaName, venue } from '../../content/demo/venue.ts'
import { clockTime, duration } from '../../domain/format.ts'
import { WARNING_SECONDS } from '../../domain/rules.ts'
import { isActive, remainingSeconds } from '../../domain/selectors.ts'
import type { Booking } from '../../domain/types.ts'
import { StaffLink } from '../venue/StaffLink.tsx'

interface Props {
  ref: Ref<HTMLElement>
  booking: Booking
  now: number
  /** Terisi bila keadaan terbaru sedang tidak bisa dibaca. */
  lastRead: number | null
  onDismiss: () => void
  onChooseOther: () => void
}

function ending(booking: Booking): { title: string; body: string; again: string } {
  switch (booking.status) {
    case 'arrived':
      return { title: 'Kedatangan tercatat', body: 'Silakan ikuti petunjuk staf.', again: '' }
    case 'rejected':
      return {
        title: 'Belum ada tempat yang cukup untuk rombonganmu',
        body: booking.reason ? `Alasan staf: ${booking.reason}.` : 'Staf tidak menemukan tempat yang pas.',
        again: 'Pilih area lain',
      }
    case 'unanswered':
      return { title: 'Belum ada jawaban dalam 2 menit', body: 'Tempat belum dipesan. Kamu bisa mengajukan lagi.', again: 'Lihat area lain' }
    case 'expired':
      return {
        title: 'Waktu 15 menit berakhir',
        body: 'Tempat sudah dilepas dan kodenya tidak berlaku lagi.',
        again: 'Lihat area lain',
      }
    default:
      return booking.ended_by === 'staff'
        ? {
            title: 'Staf membatalkan karena kendala',
            body: `${booking.reason ? `Alasan: ${booking.reason}. ` : ''}Tanyakan pilihan lain ke kasir atau lihat area lain di sini.`,
            again: 'Lihat area lain',
          }
        : { title: 'Permintaan dibatalkan', body: 'Kamu yang membatalkan. Tempat sudah dilepas.', again: 'Lihat area lain' }
  }
}

export function BookingCard({ ref, booking, now, lastRead, onDismiss, onChooseOther }: Props) {
  const [asking, setAsking] = useState(false)
  const [checkedAt, setCheckedAt] = useState<number | null>(null)
  const action = useAction()
  const confirmed = booking.status === 'confirmed'
  const summary = `${areaName(booking.area_id)} · ${booking.party_size} orang`

  const cancel = async () => {
    await action.run({
      type: 'cancel_by_guest',
      booking_id: booking.id,
      booking_version: booking.version,
      session_id: booking.session_id,
    })
    setAsking(false)
  }

  let body: ReactNode
  if (booking.status === 'pending') {
    const left = remainingSeconds(booking.respond_by, now)
    body = (
      <>
        <h2>Staf sedang mengecek</h2>
        <p className="ticket__line">
          {summary} · perkiraan {booking.eta_minutes} menit
        </p>
        <p>Tempat belum disisihkan. Biarkan halaman ini terbuka.</p>
        <p className="ticket__clock">
          <strong>{duration(left)}</strong>
          <span>Batas jawaban {clockTime(booking.respond_by)}</span>
        </p>
      </>
    )
  } else if (confirmed && booking.hold_until && booking.code) {
    const left = remainingSeconds(booking.hold_until, now)
    body = (
      <>
        <h2>Tempatmu sudah disiapkan</h2>
        <p className="ticket__line">{summary}</p>
        <p className="ticket__code">
          <span>Kode simulasi</span>
          <strong>{booking.code}</strong>
        </p>
        <p className="ticket__clock" data-closing={left <= WARNING_SECONDS || undefined}>
          <strong>{duration(left)}</strong>
          <span>Tunjukkan kode ke kasir sebelum {clockTime(booking.hold_until)}</span>
        </p>
        <p>{venue.toCashier}</p>
      </>
    )
  } else {
    const end = ending(booking)
    body = (
      <>
        <h2>{end.title}</h2>
        <p className="ticket__line">{summary}</p>
        <p>{end.body}</p>
        <div className="actions">
          {end.again ? (
            <button type="button" className="button" onClick={onChooseOther}>
              {end.again}
            </button>
          ) : (
            <a className="button" href="#menu">
              Lihat menu
            </a>
          )}
          <button type="button" className="button button--quiet" onClick={onDismiss}>
            Tutup
          </button>
        </div>
      </>
    )
  }

  return (
    <article ref={ref} id="permintaan" className={`ticket ticket--${booking.status}`} tabIndex={-1} aria-label="Permintaanmu">
      {body}
      {lastRead !== null && <p className="field__error">Belum tersinkron. Terakhir terbaca {clockTime(lastRead)}.</p>}
      {action.problem && (
        <p className="field__error" role="alert">
          <strong>{problemText[action.problem].title}.</strong> {problemText[action.problem].body}
        </p>
      )}
      {action.rejected && isActive(booking) && (
        <p className="field__error" role="alert">
          {guestReject(action.rejected)}
        </p>
      )}
      {isActive(booking) &&
        (asking ? (
          <div className="actions" role="group" aria-label="Konfirmasi pembatalan">
            <p>{confirmed ? 'Batalkan reservasi ini? Kodenya langsung tidak berlaku.' : 'Batalkan permintaan ini?'}</p>
            <button type="button" className="button button--danger" disabled={action.busy} onClick={() => void cancel()}>
              {action.busy ? 'Membatalkan…' : 'Ya, batalkan'}
            </button>
            <button type="button" className="button button--quiet" autoFocus disabled={action.busy} onClick={() => setAsking(false)}>
              Tidak jadi
            </button>
          </div>
        ) : (
          <div className="actions">
            <button type="button" className="button button--quiet" onClick={() => setAsking(true)}>
              {confirmed ? 'Batalkan reservasi' : 'Batalkan permintaan'}
            </button>
            <button
              type="button"
              className="button button--quiet"
              onClick={() => void demoStore.refresh().then(() => setCheckedAt(demoStore.getView().problem ? null : Date.now()))}
            >
              Cek lagi
            </button>
            {checkedAt !== null && (
              <span className="time" role="status">
                Diperiksa {clockTime(checkedAt)}
              </span>
            )}
          </div>
        ))}
      {booking.status === 'pending' && <StaffLink />}
    </article>
  )
}
