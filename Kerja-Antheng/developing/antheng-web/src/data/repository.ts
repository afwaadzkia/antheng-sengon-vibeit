import type { Clock } from '../domain/clock.ts'
import { decide, reconcile } from '../domain/decide.ts'
import { seedSnapshot, type AreaFixture } from '../domain/seed.ts'
import type { Command, Decision, Snapshot } from '../domain/types.ts'
import { parseSnapshot } from '../domain/validate.ts'
import type { RevisionChannel } from './channel.ts'
import { StorageError, type StateStore } from './storage.ts'

export interface DemoRepository {
  readonly live: boolean
  readSnapshot(): Promise<Snapshot>
  execute(command: Command): Promise<Decision>
  subscribe(onRevision: (revision: number) => void): () => void
  /** Mengganti rekaman demo saja. Revisi tetap naik agar tab lain ikut membaca. */
  reset(knownRevision: number): Promise<Snapshot>
  close(): void
}

interface Parts {
  store: StateStore
  channel: RevisionChannel
  clock: Clock
  fixture: AreaFixture
  newId: () => string
}

export function createRepository({ store, channel, clock, fixture, newId }: Parts): DemoRepository {
  const seed = (now: number, revision = 1) => seedSnapshot(fixture, now, newId(), revision)

  function load(raw: unknown, now: number): Snapshot {
    if (raw === undefined) return seed(now)
    const snapshot = parseSnapshot(raw)
    if (!snapshot) throw new StorageError('corrupt')
    return snapshot
  }

  return {
    live: channel.live,

    async readSnapshot() {
      const raw = await store.read()
      if (raw !== undefined) {
        const seen = load(raw, clock.now())
        if (!reconcile(seen, clock.now()).changed) return seen
      }
      const { snapshot, changed } = await store.update((latest) => {
        const now = clock.now()
        const due = reconcile(load(latest, now), now)
        const write = due.changed || latest === undefined
        return { ...(write ? { write: due.snapshot } : {}), value: { snapshot: due.snapshot, changed: write } }
      })
      if (changed) channel.announce(snapshot.revision)
      return snapshot
    },

    async execute(command) {
      const decision = await store.update((raw) => {
        const now = clock.now()
        const value = decide(load(raw, now), command, now)
        return { ...(value.changed ? { write: value.snapshot } : {}), value }
      })
      if (decision.changed) channel.announce(decision.snapshot.revision)
      return decision
    },

    async reset(knownRevision) {
      const snapshot = await store.update((raw) => {
        const stored = (raw as { revision?: unknown } | undefined)?.revision
        const last = Math.max(knownRevision, typeof stored === 'number' && Number.isInteger(stored) ? stored : 0)
        const value = seed(clock.now(), last + 1)
        return { write: value, value }
      })
      channel.announce(snapshot.revision)
      return snapshot
    },

    subscribe: (onRevision) => channel.listen(onRevision),

    close() {
      channel.close()
      store.close()
    },
  }
}
