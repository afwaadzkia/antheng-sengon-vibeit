import { useState } from 'react'
import { useAction } from '../../app/use-action.ts'
import { guestReject } from '../../content/demo/messages.ts'
import { parseWhole } from '../../domain/input.ts'
import { ETA, PARTY, withinWhole } from '../../domain/rules.ts'

export interface Review {
  areaId: string
  party: number
  eta: number
}

const partyError = guestReject('party_size_invalid')
const etaError = guestReject('eta_invalid')
const farError = 'Masih terlalu jauh. Ajukan lagi saat perjalananmu tinggal 15 menit atau kurang.'

function check(party: string, eta: string) {
  const p = parseWhole(party)
  const e = parseWhole(eta)
  const okParty = p.ok && withinWhole(p.value, PARTY)
  const okEta = e.ok && withinWhole(e.value, ETA)
  return {
    errors: {
      party: okParty ? null : partyError,
      eta: okEta ? null : e.ok && e.value > ETA.max ? farError : etaError,
    },
    values: okParty && okEta && p.ok && e.ok ? { party: p.value, eta: e.value } : null,
  }
}

/** Isian tetap ada saat pilihan area berganti. Tinjauan terikat pada ID area ketika ditinjau. */
export function useBookingDraft(session: string, onSent: () => void) {
  const [party, setPartyText] = useState('2')
  const [eta, setEtaText] = useState('')
  const [errors, setErrors] = useState<{ party: string | null; eta: string | null }>({ party: null, eta: null })
  const [review, setReview] = useState<Review | null>(null)
  const action = useAction()

  const change = (set: (text: string) => void, key: 'party' | 'eta') => (text: string) => {
    set(text)
    setErrors((old) => ({ ...old, [key]: null }))
    action.clear()
  }

  return {
    party,
    eta,
    errors,
    review,
    action,
    setParty: change(setPartyText, 'party'),
    setEta: change(setEtaText, 'eta'),
    /** Mengembalikan kolom pertama yang keliru, atau null bila tinjauan terbuka. */
    startReview(areaId: string): 'party' | 'eta' | null {
      const result = check(party, eta)
      setErrors(result.errors)
      if (!result.values) return result.errors.party ? 'party' : 'eta'
      action.clear()
      setReview({ areaId, ...result.values })
      return null
    },
    edit() {
      action.clear()
      setReview(null)
    },
    async send(areaVersion: number) {
      if (!review) return
      const outcome = await action.run({
        type: 'request',
        session_id: session,
        area_id: review.areaId,
        area_version: areaVersion,
        party_size: review.party,
        eta_minutes: review.eta,
      })
      if (!outcome) return
      // Diterima maupun ditolak, tinjauan lama tidak dipakai lagi.
      setReview(null)
      if (outcome.ok) onSent()
    },
  }
}

export type BookingDraft = ReturnType<typeof useBookingDraft>
