import { useId, useState } from 'react'

interface Props {
  options: string[]
  submit: string
  busy: boolean
  onSubmit: (reason: string) => void
  onCancel: () => void
}

export function ReasonForm({ options, submit, busy, onSubmit, onCancel }: Props) {
  const id = useId()
  const [reason, setReason] = useState('')
  return (
    <form
      className="reason"
      onSubmit={(event) => {
        event.preventDefault()
        onSubmit(reason)
      }}
    >
      <label className="field" htmlFor={id}>
        Alasan untuk tamu
        <select id={id} autoFocus value={reason} onChange={(e) => setReason(e.target.value)}>
          <option value="">Pilih alasan</option>
          {options.map((o) => (
            <option key={o}>{o}</option>
          ))}
        </select>
      </label>
      <div className="actions">
        <button type="submit" className="button button--danger" disabled={busy}>
          {busy ? 'Menyimpan…' : submit}
        </button>
        <button type="button" className="button button--quiet" disabled={busy} onClick={onCancel}>
          Tidak jadi
        </button>
      </div>
    </form>
  )
}
