import { clockTime, duration } from '../../domain/format.ts'
import { remainingSeconds } from '../../domain/selectors.ts'

interface Props {
  until: string
  total: number
  now: number
  label: string
}

/** Sisa waktu dibaca dari batas tersimpan. Bilahnya hanya pengulangan visual. */
export function TimeLeft({ until, total, now, label }: Props) {
  const left = remainingSeconds(until, now)
  return (
    <div className="left">
      <p>
        <strong>{duration(left)}</strong> {label} {clockTime(until)}
      </p>
      <span className="left__bar" aria-hidden="true">
        <span style={{ scale: `${Math.min(1, left / total)} 1` }} />
      </span>
    </div>
  )
}
