import { useEffect, useState, type RefObject } from 'react'
import { areaName } from '../../content/demo/venue.ts'
import { duration } from '../../domain/format.ts'
import { deadlineOf, remainingSeconds } from '../../domain/selectors.ts'
import type { Booking } from '../../domain/types.ts'

interface Props {
  booking: Booking
  now: number
  card: RefObject<HTMLElement | null>
  onOpen: () => void
}

/** Ringkasan tanpa kode. Hilang saat kartu lengkap sudah terlihat. */
export function ActiveBar({ booking, now, card, onOpen }: Props) {
  const [cardVisible, setCardVisible] = useState(true)
  useEffect(() => {
    if (!card.current) return
    const observer = new IntersectionObserver(([entry]) => setCardVisible(entry?.isIntersecting ?? false), { threshold: 0.2 })
    observer.observe(card.current)
    return () => observer.disconnect()
  }, [card])

  const deadline = deadlineOf(booking)
  if (cardVisible || !deadline) return null
  return (
    <button type="button" className="active-bar" onClick={onOpen}>
      <span>
        <strong>{areaName(booking.area_id)}</strong> · {booking.status === 'pending' ? 'Menunggu staf' : 'Disetujui'}
      </span>
      <span className="time">sisa {duration(remainingSeconds(deadline, now))}</span>
    </button>
  )
}
