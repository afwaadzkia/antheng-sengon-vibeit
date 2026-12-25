import { useRef, useState } from 'react'
import { CHANGES, guestReject, statusText, unknownText } from '../../content/demo/messages.ts'
import { clockTime } from '../../domain/format.ts'
import { BookingForm } from '../booking/BookingForm.tsx'
import { useBookingDraft } from '../booking/use-booking-draft.ts'
import { stops } from '../tour/stops.ts'
import type { AreaState } from './area-state.ts'
import { StatusChip } from './StatusChip.tsx'

interface Props {
  areas: AreaState[]
  loading: boolean
  selectedAreaId: string | null
  selectArea: (id: string | null) => void
  session: string
  onSent: () => void
  onShowBooking: (() => void) | null
}

/** Dua pintu besar. Yang dipilih melebar, isian muncul tepat di bawahnya. */
export function AreaSection({ areas, loading, selectedAreaId, selectArea, session, onSent, onShowBooking }: Props) {
  const draft = useBookingDraft(session, onSent)
  const heading = useRef<HTMLHeadingElement>(null)
  const [angles, setAngles] = useState<Record<string, number>>({})
  const selected = areas.find((a) => a.guide.id === selectedAreaId) ?? null
  const reported = areas.filter((a) => a.observation)
  const allUnknown = reported.length > 0 && reported.every((a) => a.observation?.status === 'unknown')

  const showOther = () => {
    const other = areas.find((a) => a.guide.id !== selectedAreaId)
    if (!other) return
    selectArea(other.guide.id)
    heading.current?.focus()
  }

  return (
    <div className="chooser" id="area-pilihan">
      <div className="chooser__head">
        <h2 id="judul-area">Bisa duduk bareng di mana?</h2>
        <p>
          {allUnknown
            ? 'Kondisi belum diperbarui. Kamu tetap bisa melihat area.'
            : 'Pilih satu, lihat kondisinya, lalu ajukan untuk rombonganmu.'}
        </p>
      </div>

      <ul className="doors" aria-label="Daftar area" data-open={selectedAreaId ? '' : undefined}>
        {areas.map(({ guide, observation }) => {
          const chosen = guide.id === selectedAreaId
          const views = stops.filter((s) => s.spot?.areaId === guide.id)
          const view = views[angles[guide.id] ?? 0] ?? views[0]
          return (
            <li key={guide.id} className="door" data-chosen={chosen || undefined}>
              {view && (
                <img
                  key={view.id}
                  src={view.large}
                  srcSet={`${view.small} 960w, ${view.large} 1920w`}
                  sizes="(min-width: 900px) 60vw, 100vw"
                  width={1920}
                  height={1440}
                  alt={view.alt}
                  loading="lazy"
                  decoding="async"
                  style={{ objectPosition: `${view.focus * 100}% 60%` }}
                />
              )}
              <button type="button" className="door__pick" aria-pressed={chosen} onClick={() => selectArea(guide.id)}>
                <span className="door__mark" aria-hidden="true">
                  {guide.mark}
                </span>
                <span className="door__text">
                  <span className="door__name">{guide.name}</span>
                  <span>
                    {guide.kind}. {guide.cover}.
                  </span>
                  <span className="door__state">
                    {observation ? (
                      <>
                        <StatusChip status={observation.status} />
                        {observation.checkedAt && observation.status !== 'unknown' && <span>Dicek {clockTime(observation.checkedAt)}</span>}
                      </>
                    ) : (
                      <span>{loading ? 'Membaca kondisi…' : 'Kondisi belum bisa dibaca'}</span>
                    )}
                  </span>
                </span>
              </button>
              {views.length > 1 && (
                <span className="door__views" role="group" aria-label={`Sudut pandang ${guide.name}`}>
                  {views.map((v, i) => (
                    <button
                      key={v.id}
                      type="button"
                      aria-pressed={v === view}
                      onClick={() => {
                        setAngles((old) => ({ ...old, [guide.id]: i }))
                        selectArea(guide.id)
                      }}
                    >
                      {v.title}
                    </button>
                  ))}
                </span>
              )}
            </li>
          )
        })}
      </ul>

      {selected ? (
        <article className="detail" aria-labelledby="judul-detail">
          <div className="detail__facts">
            <h3 id="judul-detail" ref={heading} tabIndex={-1}>
              {selected.guide.name}
              <span>{selected.guide.kind}</span>
            </h3>
            {selected.observation ? (
              <div className="detail__state">
                <StatusChip status={selected.observation.status} />
                {selected.observation.checkedAt && (
                  <span className="time">
                    {selected.observation.status === 'unknown' ? 'Terakhir dicek' : 'Dicek'} {clockTime(selected.observation.checkedAt)}
                  </span>
                )}
                <p>
                  {selected.observation.why && `${unknownText[selected.observation.why]} `}
                  {statusText[selected.observation.status].guest}
                </p>
              </div>
            ) : (
              <p>Kondisi belum bisa dibaca. Patokan dan ilustrasi tetap bisa dilihat.</p>
            )}
            <div>
              <h4>Patokan dari pintu</h4>
              <p>{selected.guide.landmark}</p>
            </div>
            <p className="detail__caution">{CHANGES}</p>
            <div className="actions">
              <button type="button" className="button button--quiet" onClick={showOther}>
                Lihat area lain
              </button>
              <a className="button button--quiet" href="#menu">
                Lihat menu
              </a>
              <button type="button" className="link" onClick={() => selectArea(null)}>
                Lihat semua area
              </button>
            </div>
          </div>

          {onShowBooking ? (
            <div className="booking booking--note">
              <p>{guestReject('session_busy')}</p>
              <button type="button" className="button" onClick={onShowBooking}>
                Lihat permintaanku
              </button>
            </div>
          ) : selected.permission?.ok ? (
            <BookingForm
              state={selected}
              draft={draft}
              reviewedArea={areas.find((a) => a.guide.id === draft.review?.areaId)?.guide ?? null}
              onBackToReviewed={() => draft.review && selectArea(draft.review.areaId)}
            />
          ) : (
            <div className="booking booking--note locked">
              <svg viewBox="0 0 16 16" aria-hidden="true">
                <path d="M5 7V5a3 3 0 0 1 6 0v2m-8 0h10v7H3z" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
              </svg>
              <p>
                <strong>Belum bisa diajukan.</strong>{' '}
                {selected.permission ? guestReject(selected.permission.code) : 'Penyimpanan demo belum bisa dibaca di peramban ini.'}
              </p>
            </div>
          )}
        </article>
      ) : (
        <p className="chooser__hint">Belum ada area terpilih.</p>
      )}
    </div>
  )
}
