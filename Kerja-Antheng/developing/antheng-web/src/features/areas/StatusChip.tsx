import type { ReactNode } from 'react'
import { statusText } from '../../content/demo/messages.ts'
import type { EffectiveStatus } from '../../domain/types.ts'

/** Bentuk ikon berbeda untuk tiap status, jadi warna tidak menjadi satu-satunya petunjuk. */
const shapes: Record<EffectiveStatus, ReactNode> = {
  open: <circle cx="8" cy="8" r="5.5" fill="none" stroke="currentColor" strokeWidth="2" />,
  limited: (
    <>
      <circle cx="8" cy="8" r="5.5" fill="none" stroke="currentColor" strokeWidth="2" />
      <path d="M8 2.5a5.5 5.5 0 0 1 0 11z" fill="currentColor" />
    </>
  ),
  full: <circle cx="8" cy="8" r="6.5" fill="currentColor" />,
  closed: <path d="m3.5 3.5 9 9m0-9-9 9" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />,
  unknown: (
    <path
      d="M5.6 5.8A2.5 2.5 0 1 1 8.9 8.2c-.6.3-.9.7-.9 1.5m0 2.7v.1"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    />
  ),
}

export const StatusIcon = ({ status }: { status: EffectiveStatus }) => (
  <svg className="status__icon" viewBox="0 0 16 16" aria-hidden="true">
    {shapes[status]}
  </svg>
)

export const StatusChip = ({ status }: { status: EffectiveStatus }) => (
  <span className={`status status--${status}`}>
    <StatusIcon status={status} />
    {statusText[status].label}
  </span>
)
