import type { Clock } from '../domain/clock.ts'
import { nextDeadline } from '../domain/selectors.ts'
import type { Command, Outcome, Snapshot } from '../domain/types.ts'
import type { DemoRepository } from './repository.ts'
import { StorageError, type StorageProblem } from './storage.ts'

export interface View {
  snapshot: Snapshot | null
  /** Jam baca terakhir yang berhasil. */
  readAt: number
  problem: StorageProblem | null
  live: boolean
}

export type ExecuteResult =
  | { kind: 'done'; outcome: Outcome; replayed: boolean }
  | { kind: 'problem'; problem: StorageProblem }

export interface DemoStore {
  getView(): View
  onChange(listener: () => void): () => void
  /** Menyalakan kanal, pembacaan ulang dan polling. Mengembalikan penghentinya. */
  start(): () => void
  refresh(): Promise<void>
  execute(command: Command): Promise<ExecuteResult>
  reset(): Promise<StorageProblem | null>
}

const TICK_MS = 1000
const POLL_TICKS = 5

const problemOf = (error: unknown): StorageProblem => (error instanceof StorageError ? error.problem : 'failed')

export function createDemoStore(openRepository: () => DemoRepository, clock: Clock): DemoStore {
  let repository: DemoRepository | null = null
  let view: View = { snapshot: null, readAt: 0, problem: null, live: true }
  let sequence = 0
  let applied = 0
  const listeners = new Set<() => void>()

  const repo = () => (repository ??= openRepository())

  function publish(next: Partial<View>): void {
    view = { ...view, ...next }
    for (const listener of listeners) listener()
  }

  /** Bacaan yang dimulai lebih dulu atau berevisi lebih rendah tidak boleh menang. */
  function accept(snapshot: Snapshot, order: number): void {
    if (order < applied) return
    const current = view.snapshot
    if (current && current.epoch === snapshot.epoch && snapshot.revision < current.revision) return
    applied = order
    publish({ snapshot, readAt: clock.now(), problem: null, live: repo().live })
  }

  async function refresh(): Promise<void> {
    const order = ++sequence
    try {
      accept(await repo().readSnapshot(), order)
    } catch (error) {
      if (order >= applied) publish({ problem: problemOf(error), live: repo().live })
    }
  }

  async function execute(command: Command): Promise<ExecuteResult> {
    const order = ++sequence
    try {
      const { snapshot, outcome, replayed } = await repo().execute(command)
      accept(snapshot, order)
      return { kind: 'done', outcome, replayed }
    } catch (error) {
      const problem = problemOf(error)
      // Keadaan tersimpan dibaca ulang dulu. Tidak ada aksi yang diputar otomatis.
      await refresh()
      return { kind: 'problem', problem }
    }
  }

  async function reset(): Promise<StorageProblem | null> {
    const order = ++sequence
    try {
      const snapshot = await repo().reset(view.snapshot?.revision ?? 0)
      applied = order
      publish({ snapshot, readAt: clock.now(), problem: null })
      return null
    } catch (error) {
      publish({ problem: problemOf(error) })
      return problemOf(error)
    }
  }

  function start(): () => void {
    const active = repo()
    // Dihitung dari detak, jadi tetap jalan walau jam perangkat dimundurkan.
    let ticks = 0
    let resolving = false
    const visible = () => document.visibilityState === 'visible'
    const wake = () => {
      if (visible()) void refresh()
    }
    const stopListening = active.subscribe((revision) => {
      if (revision > (view.snapshot?.revision ?? 0)) void refresh()
    })
    const timer = setInterval(() => {
      const now = clock.now()
      const due = view.snapshot && nextDeadline(view.snapshot)
      if (due != null && now >= due && !resolving) {
        resolving = true
        void refresh().finally(() => (resolving = false))
      }
      if (!active.live && visible() && ++ticks >= POLL_TICKS) {
        ticks = 0
        void refresh()
      }
    }, TICK_MS)
    window.addEventListener('focus', wake)
    window.addEventListener('pageshow', wake)
    document.addEventListener('visibilitychange', wake)
    void refresh()

    return () => {
      clearInterval(timer)
      stopListening()
      window.removeEventListener('focus', wake)
      window.removeEventListener('pageshow', wake)
      document.removeEventListener('visibilitychange', wake)
      active.close()
      if (repository === active) repository = null
    }
  }

  return {
    getView: () => view,
    onChange(listener) {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    start,
    refresh,
    execute,
    reset,
  }
}
