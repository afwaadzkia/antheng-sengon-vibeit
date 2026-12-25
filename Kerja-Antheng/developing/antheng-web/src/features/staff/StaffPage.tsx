import { useEffect, useRef, useState } from 'react'
import { demoStore } from '../../app/demo-store.ts'
import { useAction } from '../../app/use-action.ts'
import { problemText, staffReject } from '../../content/demo/messages.ts'
import { areaGuides, areaName } from '../../content/demo/venue.ts'
import type { View } from '../../data/store.ts'
import { clockTime } from '../../domain/format.ts'
import { reconcile } from '../../domain/decide.ts'
import { findArea, staffQueues } from '../../domain/selectors.ts'
import type { Booking } from '../../domain/types.ts'
import { AreaControl } from './AreaControl.tsx'
import { ConfirmedCard } from './ConfirmedCard.tsx'
import { DoneList } from './DoneList.tsx'
import { PendingCard } from './PendingCard.tsx'

type Tab = 'pending' | 'confirmed' | 'done' | 'areas'

export interface StaffNote {
  text: string
  recheck?: boolean
}

export function StaffPage({ view, now }: { view: View; now: number }) {
  const [tab, setTab] = useState<Tab>('pending')
  const [note, setNote] = useState<StaffNote | null>(null)
  // Permintaan yang tandanya sudah dicentang di layar ini. Tidak ikut tersimpan.
  const [marked, setMarked] = useState<ReadonlySet<string>>(new Set())
  const [asking, setAsking] = useState(false)
  const noteBox = useRef<HTMLParagraphElement>(null)
  const intake = useAction()

  // Dua tab demo harus mudah dibedakan di bilah peramban.
  useEffect(() => {
    const guest = document.title
    document.title = 'Staf simulasi · Warkop Antheng'
    return () => {
      document.title = guest
    }
  }, [])

  useEffect(() => {
    if (note) noteBox.current?.focus({ preventScroll: false })
  }, [note])

  const snapshot = view.snapshot && reconcile(view.snapshot, now).snapshot
  const queues = snapshot ? staffQueues(snapshot) : { pending: [], confirmed: [], done: [] }
  // Tanda sudah dipasang, tetapi permintaan berakhir sebelum disetujui.
  const stranded = queues.done.filter((b) => marked.has(b.id) && b.confirmed_at === null)

  const mark = (id: string, on: boolean) =>
    setMarked((old) => {
      const next = new Set(old)
      if (on) next.add(id)
      else next.delete(id)
      return next
    })

  const finished = (booking: Booking, text: string, next: Tab, recheck = false) => {
    setNote({ text: `${booking.ref} · ${text}`, recheck })
    setTab(next)
  }

  const reset = async () => {
    const problem = await demoStore.reset()
    setAsking(false)
    setMarked(new Set())
    if (!problem) setNote({ text: `Data simulasi diatur ulang ${clockTime(Date.now())}.` })
  }

  const tabs: { id: Tab; label: string }[] = [
    { id: 'pending', label: `Menunggu ${queues.pending.length}` },
    { id: 'confirmed', label: `Disetujui ${queues.confirmed.length}` },
    { id: 'done', label: 'Selesai' },
    { id: 'areas', label: 'Area' },
  ]

  return (
    <div className="staff" data-tab={tab}>
      <header className="staff__head">
        <div className="wrap">
          <div className="staff__title">
            <h1>Staf simulasi</h1>
            <p>Peran contoh untuk demo, bukan akun petugas sungguhan.</p>
          </div>
          <p className="staff__now">{clockTime(now)}</p>
          <a className="link staff__guest" href="#atas">
            Halaman tamu
          </a>
          {snapshot && (
            <section className="intake" aria-labelledby="judul-intake" data-open={snapshot.intake.open || undefined}>
              <div>
                <h2 id="judul-intake">{snapshot.intake.open ? 'Permintaan baru diterima' : 'Permintaan baru dijeda'}</h2>
                <p>Permintaan yang sudah berjalan tetap diproses saat dijeda.</p>
                {intake.savedAt && <p className="intake__saved">Tersimpan {clockTime(intake.savedAt)}</p>}
                {intake.rejected && <p className="field__error">{staffReject(intake.rejected)}</p>}
                {intake.problem && <p className="field__error">{problemText[intake.problem].body}</p>}
              </div>
              <button
                type="button"
                className="button button--quiet"
                disabled={intake.busy}
                onClick={() => void intake.run({ type: 'set_intake', intake_version: snapshot.intake.version, open: !snapshot.intake.open })}
              >
                {snapshot.intake.open ? 'Jeda permintaan baru' : 'Terima permintaan lagi'}
              </button>
            </section>
          )}
        </div>
      </header>

      <main className="wrap staff__body" id="isi">
        {view.problem && (
          <div className="notice notice--error" role="alert">
            <p>
              <strong>{problemText[view.problem].title}.</strong> {problemText[view.problem].body}
            </p>
            {snapshot && <p className="time">Terakhir terbaca {clockTime(view.readAt)}. Isi di bawah mungkin sudah berubah.</p>}
            <button type="button" className="button button--quiet" onClick={() => void demoStore.refresh()}>
              Periksa lagi
            </button>
          </div>
        )}

        {stranded.map((b) => (
          <div key={b.id} className="notice notice--error" role="alert">
            <p>
              <strong>Lepas tanda di {areaName(b.area_id)}.</strong> {b.ref} berakhir sebelum disetujui, tetapi tandanya sudah kamu pasang.
              Lepas tandanya, lihat area sekali lagi, lalu ketuk kondisi yang terlihat.
            </p>
            <div className="actions">
              <button type="button" className="button" onClick={() => setTab('areas')}>
                Cek area
              </button>
              <button type="button" className="button button--quiet" onClick={() => mark(b.id, false)}>
                Tanda sudah dilepas
              </button>
            </div>
          </div>
        ))}

        {note && (
          <div className="staff__note">
            <p ref={noteBox} tabIndex={-1} role="status">
              {note.text}
            </p>
            {note.recheck && (
              <button type="button" className="button button--quiet" onClick={() => setTab('areas')}>
                Cek area
              </button>
            )}
          </div>
        )}

        <div className="staff__tabs" role="group" aria-label="Pilih tampilan">
          {tabs.map((t) => (
            <button key={t.id} type="button" aria-pressed={t.id === tab} onClick={() => setTab(t.id)}>
              {t.label}
            </button>
          ))}
        </div>

        <div className="staff__grid">
          <div className="staff__queues">
            <section data-panel="pending" aria-labelledby="judul-menunggu">
              <h2 id="judul-menunggu">Menunggu</h2>
              {queues.pending.length ? (
                queues.pending.map((b) => (
                  <PendingCard
                    key={b.id}
                    booking={b}
                    areaVersion={snapshot ? (findArea(snapshot, b.area_id)?.version ?? 0) : 0}
                    now={now}
                    marked={marked.has(b.id)}
                    onMark={(on) => mark(b.id, on)}
                    onApproved={() => finished(b, 'Disetujui. Cocokkan kode saat tamu tiba.', 'confirmed')}
                    onRejected={() => finished(b, 'Ditolak. Tidak ada tempat yang ditahan.', 'done')}
                  />
                ))
              ) : (
                <p className="staff__empty">Belum ada permintaan. Ajukan satu dari tab tamu.</p>
              )}
            </section>
            <section data-panel="confirmed" aria-labelledby="judul-disetujui">
              <h2 id="judul-disetujui">Disetujui</h2>
              {queues.confirmed.length ? (
                queues.confirmed.map((b) => (
                  <ConfirmedCard
                    key={b.id}
                    booking={b}
                    now={now}
                    onArrived={() => finished(b, 'Kedatangan tercatat. Lepas tanda, lalu cek ulang area.', 'done', true)}
                    onCancelled={() => finished(b, 'Dibatalkan. Bantu tamu mencari pilihan lain, lepas tanda, lalu cek ulang area.', 'done', true)}
                  />
                ))
              ) : (
                <p className="staff__empty">Tidak ada tempat yang sedang ditahan.</p>
              )}
            </section>
            <section data-panel="done" aria-labelledby="judul-selesai">
              <h2 id="judul-selesai">Selesai</h2>
              <DoneList bookings={queues.done} />
            </section>
          </div>

          <section data-panel="areas" className="staff__areas" aria-labelledby="judul-kondisi">
            <h2 id="judul-kondisi">Kondisi area</h2>
            <p>Ketuk setelah melihat area. Jika tetap sama, ketuk statusnya lagi.</p>
            {areaGuides.map((guide) => {
              const area = snapshot && findArea(snapshot, guide.id)
              return area ? (
                <AreaControl
                  key={guide.id}
                  guide={guide}
                  area={area}
                  ttlSeconds={snapshot.ttl_seconds}
                  held={snapshot.allocations.some((a) => a.area_id === guide.id)}
                  now={now}
                />
              ) : null
            })}
          </section>
        </div>

        <section className="staff__reset" aria-labelledby="judul-reset">
          <h2 id="judul-reset">Mulai simulasi dari awal</h2>
          <p>Menghapus permintaan dan kondisi contoh di peramban ini saja.</p>
          {asking ? (
            <div className="actions" role="group" aria-label="Konfirmasi atur ulang">
              <button type="button" className="button button--danger" onClick={() => void reset()}>
                Ya, atur ulang
              </button>
              <button type="button" className="button button--quiet" autoFocus onClick={() => setAsking(false)}>
                Tidak jadi
              </button>
            </div>
          ) : (
            <button type="button" className="button button--quiet" onClick={() => setAsking(true)}>
              Atur ulang data simulasi
            </button>
          )}
        </section>
      </main>
    </div>
  )
}
