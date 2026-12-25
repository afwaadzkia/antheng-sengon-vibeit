import { demoStore } from '../../app/demo-store.ts'
import type { ActionState } from '../../app/use-action.ts'
import { problemText, staffReject } from '../../content/demo/messages.ts'

/** Pesan di dekat kontrol yang ditekan. Aksi tidak pernah diulang otomatis. */
export function ActionFeedback({ action, extra }: { action: ActionState; extra?: string }) {
  if (action.problem)
    return (
      <div className="field__error" role="alert">
        <p>
          <strong>{problemText[action.problem].title}.</strong> {problemText[action.problem].body} {extra}
        </p>
        <button type="button" className="link" onClick={() => void demoStore.refresh()}>
          Periksa hasil
        </button>
      </div>
    )
  if (action.rejected)
    return (
      <p className="field__error" role="alert">
        {staffReject(action.rejected)} {action.rejected === 'mark_required' ? '' : extra}
      </p>
    )
  return null
}
