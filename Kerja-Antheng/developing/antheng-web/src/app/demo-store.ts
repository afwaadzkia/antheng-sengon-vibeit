import { useEffect, useState, useSyncExternalStore } from 'react'
import fixture from '../content/demo/areas.simulasi.json' with { type: 'json' }
import { openRevisionChannel } from '../data/channel.ts'
import { newId } from '../data/id.ts'
import { openIndexedDbStore } from '../data/indexeddb.ts'
import { createRepository } from '../data/repository.ts'
import { createDemoStore, type View } from '../data/store.ts'
import { systemClock } from '../domain/clock.ts'

export const demoStore = createDemoStore(
  () =>
    createRepository({
      store: openIndexedDbStore(),
      channel: openRevisionChannel(),
      clock: systemClock,
      fixture,
      newId,
    }),
  systemClock,
)

export function useDemoView(): View {
  useEffect(() => demoStore.start(), [])
  return useSyncExternalStore(demoStore.onChange, demoStore.getView)
}

/** Berdetak tepat setelah pergantian detik, jadi hitung mundur di dua tab sama. */
export function useNow(): number {
  const [now, setNow] = useState(() => systemClock.now())
  useEffect(() => {
    let timer = 0
    const tick = () => {
      const current = systemClock.now()
      setNow(current)
      timer = window.setTimeout(tick, 1000 - (current % 1000) + 5)
    }
    const wake = () => {
      clearTimeout(timer)
      tick()
    }
    tick()
    document.addEventListener('visibilitychange', wake)
    return () => {
      clearTimeout(timer)
      document.removeEventListener('visibilitychange', wake)
    }
  }, [])
  return now
}
