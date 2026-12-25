import { useAction } from '../../app/use-action.ts'
import { statusText, unknownText } from '../../content/demo/messages.ts'
import type { AreaGuide } from '../../content/demo/venue.ts'
import { clockTime } from '../../domain/format.ts'
import { observeArea } from '../../domain/selectors.ts'
import type { Area, AreaStatus } from '../../domain/types.ts'
import { StatusChip, StatusIcon } from '../areas/StatusChip.tsx'
import { ActionFeedback } from './ActionFeedback.tsx'

const CHOICES: AreaStatus[] = ['open', 'limited', 'full', 'closed']

interface Props {
  guide: AreaGuide
  area: Area
  ttlSeconds: number
  held: boolean
  now: number
}

export function AreaControl({ guide, area, ttlSeconds, held, now }: Props) {
  const action = useAction()
  const seen = observeArea(area, now, ttlSeconds)

  return (
    <article className="control" aria-label={`Kondisi ${guide.name}`}>
      <div className="control__head">
        <span className="control__mark" aria-hidden="true">
          {guide.mark}
        </span>
        <div>
          <h3>{guide.name}</h3>
          <p>{guide.kind}</p>
          <p className="control__state">
            <StatusChip status={seen.status} />
            {seen.checkedAt && <span className="time">Dicek {clockTime(seen.checkedAt)}</span>}
          </p>
        </div>
      </div>
      {area.needs_recheck ? (
        <p className="control__recheck">
          <strong>Perlu cek ulang.</strong> Lepas tanda Dipesan, lihat areanya, lalu ketuk kondisi yang terlihat.
        </p>
      ) : (
        seen.why && <p className="time">{unknownText[seen.why]}</p>
      )}
      {held && <p className="time">Ada permintaan berjalan di area ini. Mengubah kondisi tidak membatalkannya.</p>}
      <div className="control__choices" role="group" aria-label={`Catat kondisi ${guide.name}`}>
        {CHOICES.map((status) => (
          <button
            key={status}
            type="button"
            className={`choice choice--${status}`}
            aria-pressed={seen.status === status}
            disabled={action.busy}
            onClick={() => void action.run({ type: 'observe', area_id: area.id, area_version: area.version, status })}
          >
            <StatusIcon status={status} />
            {statusText[status].label}
          </button>
        ))}
      </div>
      <p className="time" role="status">
        {action.busy ? `Menyimpan kondisi ${guide.name}…` : action.savedAt ? `${guide.name} disimpan ${clockTime(action.savedAt)}` : ''}
      </p>
      <ActionFeedback action={action} />
    </article>
  )
}
