import { useCallback, useEffect, useRef, useState } from 'react'
import { areaGuides } from '../content/demo/venue.ts'
import { problemText } from '../content/demo/messages.ts'
import { guestSession } from '../data/session.ts'
import type { View } from '../data/store.ts'
import { reconcile } from '../domain/decide.ts'
import { eligibility, findArea, isActive, latestBookingOf, observeArea } from '../domain/selectors.ts'
import { AreaSection } from '../features/areas/AreaSection.tsx'
import type { AreaState } from '../features/areas/area-state.ts'
import { ActiveBar } from '../features/booking/ActiveBar.tsx'
import { BookingCard } from '../features/booking/BookingCard.tsx'
import { useBookingNews } from '../features/booking/use-booking-news.ts'
import type { SceneAssets } from '../features/scene/assets.ts'
import { Stage } from '../features/tour/Stage.tsx'
import { Footer } from '../features/venue/Footer.tsx'
import { StaffLink } from '../features/venue/StaffLink.tsx'
import { Location } from '../features/venue/Location.tsx'
import { Menu } from '../features/venue/Menu.tsx'
import { demoStore } from './demo-store.ts'

const DISMISSED = 'antheng-demo-ditutup'

function readDismissed(): string | null {
  try {
    return sessionStorage.getItem(DISMISSED)
  } catch {
    return null
  }
}

export function GuestPage({ view, now, assets }: { view: View; now: number; assets: SceneAssets | null }) {
  const [session] = useState(guestSession)
  const [selectedAreaId, setSelectedAreaId] = useState<string | null>(null)
  const [dismissed, setDismissed] = useState(readDismissed)
  const card = useRef<HTMLElement>(null)

  // Tenggat dihitung ulang tiap tampil, jadi kode lama tidak pernah terlihat walau penyimpanan belum sempat menuntaskannya.
  const snapshot = view.snapshot && reconcile(view.snapshot, now).snapshot
  const latest = snapshot && latestBookingOf(snapshot, session)
  const booking = latest && (isActive(latest) || latest.id !== dismissed) ? latest : null
  const readable = snapshot && !view.problem ? snapshot : null

  const areas = areaGuides.map((guide): AreaState => {
    const area = readable && findArea(readable, guide.id)
    if (!readable || !area) return { guide, observation: null, permission: null, version: 0 }
    return {
      guide,
      observation: observeArea(area, now, readable.ttl_seconds),
      permission: eligibility(readable, guide.id, session, now),
      version: area.version,
    }
  })

  const news = useBookingNews(booking, now)
  const selectArea = useCallback((id: string | null) => setSelectedAreaId(id), [])
  const showCard = useCallback(() => {
    card.current?.scrollIntoView({ block: 'start' })
    card.current?.focus({ preventScroll: true })
  }, [])

  const dismiss = () => {
    if (!booking) return
    setDismissed(booking.id)
    try {
      sessionStorage.setItem(DISMISSED, booking.id)
    } catch {
      // Hanya memengaruhi tampilan kartu yang sudah selesai.
    }
    document.getElementById('area')?.focus()
  }

  // Tautan langsung seperti #menu dibuka sebelum React sempat menggambar tujuannya.
  useEffect(() => {
    const id = decodeURIComponent(location.hash.slice(1))
    if (id) document.getElementById(id)?.scrollIntoView()
  }, [])

  const goToArea = useCallback((id: string | null) => {
    if (id) setSelectedAreaId(id)
    document.getElementById(id ? 'area-pilihan' : 'area')?.scrollIntoView({ block: 'start' })
    document.getElementById('area')?.focus({ preventScroll: true })
  }, [])

  return (
    <div className={booking && isActive(booking) ? 'guest guest--waiting' : 'guest'} id="atas">
      <a className="skip" href="#area">
        Lewati ke pilihan area
      </a>
      <main id="isi" tabIndex={-1}>
        <Stage assets={assets} areas={areas} selectedAreaId={selectedAreaId} selectArea={selectArea} goToArea={goToArea} />

        <section id="area" className="area" tabIndex={-1} aria-labelledby="judul-area">
          <div className="wrap">
            {view.problem && (
              <div className="notice notice--error" role="alert">
                <p>
                  <strong>{problemText[view.problem].title}.</strong> {problemText[view.problem].body}
                </p>
                <button type="button" className="button button--quiet" onClick={() => void demoStore.refresh()}>
                  Coba lagi
                </button>
              </div>
            )}
            {booking && (
              <BookingCard
                ref={card}
                booking={booking}
                now={now}
                lastRead={view.problem ? view.readAt : null}
                onDismiss={dismiss}
                onChooseOther={() => {
                  setSelectedAreaId(areaGuides.find((a) => a.id !== booking.area_id)?.id ?? null)
                  document.getElementById('area-pilihan')?.scrollIntoView({ block: 'start' })
                }}
              />
            )}
            <AreaSection
              areas={areas}
              loading={!view.snapshot && !view.problem}
              selectedAreaId={selectedAreaId}
              selectArea={selectArea}
              session={session}
              onSent={showCard}
              onShowBooking={booking && isActive(booking) ? showCard : null}
            />
            <StaffLink />
          </div>
        </section>

        <Menu />
        <Location />
      </main>
      <Footer />
      {booking && isActive(booking) && <ActiveBar booking={booking} now={now} card={card} onOpen={showCard} />}
      <div className="sr-only" role="status" aria-live="polite">
        {news}
      </div>
    </div>
  )
}
