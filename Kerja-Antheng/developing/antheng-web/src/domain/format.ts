import { toMs } from './clock.ts'
import type { Instant } from './types.ts'

const wib = (options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat('id-ID', { timeZone: 'Asia/Jakarta', hourCycle: 'h23', ...options })

const withSeconds = wib({ hour: '2-digit', minute: '2-digit', second: '2-digit' })

/** 18.40.00 WIB */
export const clockTime = (instant: Instant | number): string =>
  `${withSeconds.format(typeof instant === 'number' ? instant : toMs(instant))} WIB`

/** 10 menit 00 detik */
export function duration(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = String(totalSeconds % 60).padStart(2, '0')
  return minutes ? `${minutes} menit ${seconds} detik` : `${totalSeconds} detik`
}

export const rupiah = (value: number): string => `Rp${value.toLocaleString('id-ID')}`
