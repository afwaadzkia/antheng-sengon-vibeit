import { useEffect, useRef, useState } from 'react'
import { areaName } from '../../content/demo/venue.ts'
import { WARNING_SECONDS } from '../../domain/rules.ts'
import { deadlineOf, remainingSeconds } from '../../domain/selectors.ts'
import type { Booking, BookingStatus } from '../../domain/types.ts'

const lines: Record<BookingStatus, (b: Booking) => string> = {
  pending: (b) => `Permintaan ${areaName(b.area_id)} terkirim. Staf sedang mengecek, tempat belum disisihkan.`,
  confirmed: (b) => `Permintaan ${areaName(b.area_id)} disetujui. Kamu punya 15 menit untuk menunjukkan kode di kasir.`,
  rejected: () => 'Permintaan ditolak staf.',
  unanswered: () => 'Belum ada jawaban dalam 2 menit. Tempat belum dipesan.',
  cancelled: (b) => (b.ended_by === 'staff' ? 'Staf membatalkan karena kendala.' : 'Permintaan dibatalkan.'),
  arrived: () => 'Kedatangan tercatat.',
  expired: () => 'Waktu 15 menit berakhir. Tempat sudah dilepas.',
}

/** Hanya perubahan penting dan dua menit terakhir. Tidak ada pengumuman tiap detik. */
export function useBookingNews(booking: Booking | null, now: number): string {
  const [news, setNews] = useState('')
  const seen = useRef<string | null>(null)
  const key = booking ? `${booking.id}:${booking.status}` : null
  const deadline = booking?.status === 'confirmed' ? deadlineOf(booking) : null
  const closing = deadline !== null && remainingSeconds(deadline, now) <= WARNING_SECONDS

  useEffect(() => {
    if (key === seen.current) return
    const first = seen.current === null
    seen.current = key
    // Saat halaman baru dibuka, status akhir yang lama tidak perlu diumumkan.
    if (booking && !(first && booking.ended_at)) setNews(lines[booking.status](booking))
  }, [key, booking])

  useEffect(() => {
    if (closing) setNews('Sisa waktu dua menit atau kurang. Tunjukkan kode di kasir.')
  }, [closing])

  return news
}
