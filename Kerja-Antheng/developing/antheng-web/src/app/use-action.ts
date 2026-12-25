import { useCallback, useRef, useState } from 'react'
import { newId } from '../data/id.ts'
import type { StorageProblem } from '../data/storage.ts'
import type { Command, Instant, Outcome, RejectCode } from '../domain/types.ts'
import { demoStore } from './demo-store.ts'

type Body = Command extends infer C ? (C extends Command ? Omit<C, 'action_id'> : never) : never

export interface ActionState {
  busy: boolean
  problem: StorageProblem | null
  rejected: RejectCode | null
  savedAt: Instant | null
}

const idle: ActionState = { busy: false, problem: null, rejected: null, savedAt: null }

/**
 * Satu kontrol, satu aksi berjalan. Bila hasil tulis tidak jelas, percobaan ulang
 * dengan isi yang sama memakai action_id yang sama. Isi berbeda selalu mendapat ID baru.
 */
export function useAction() {
  const [state, setState] = useState(idle)
  const busy = useRef(false)
  const unresolved = useRef<{ body: string; id: string } | null>(null)

  const run = useCallback(async (body: Body): Promise<Outcome | null> => {
    if (busy.current) return null
    busy.current = true
    setState({ ...idle, busy: true })
    const content = JSON.stringify(body)
    const id = unresolved.current?.body === content ? unresolved.current.id : newId()
    const result = await demoStore.execute({ ...body, action_id: id } as Command)
    busy.current = false
    if (result.kind === 'problem') {
      unresolved.current = { body: content, id }
      setState({ ...idle, problem: result.problem })
      return null
    }
    unresolved.current = null
    const { outcome } = result
    setState(outcome.ok ? { ...idle, savedAt: outcome.at } : { ...idle, rejected: outcome.code })
    return outcome
  }, [])

  const clear = useCallback(() => {
    unresolved.current = null
    setState(idle)
  }, [])

  return { ...state, run, clear }
}
