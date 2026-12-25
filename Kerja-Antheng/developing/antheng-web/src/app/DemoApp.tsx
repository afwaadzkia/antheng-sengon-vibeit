import '../styles/base.css'
import '../styles/guest.css'
import '../styles/staff.css'
import { useEffect, useState, useSyncExternalStore } from 'react'
import { loadSceneAssets, type SceneAssets } from '../features/scene/assets.ts'
import { StaffPage } from '../features/staff/StaffPage.tsx'
import { GuestPage } from './GuestPage.tsx'
import { Ribbon } from './Ribbon.tsx'
import { useDemoView, useNow } from './demo-store.ts'

const STAFF_HASH = '#staf-simulasi'

function onHash(listener: () => void) {
  window.addEventListener('hashchange', listener)
  return () => window.removeEventListener('hashchange', listener)
}

const assetsRequest = loadSceneAssets()

export default function DemoApp() {
  const view = useDemoView()
  const tick = useNow()
  // Bacaan baru bisa lebih muda dari detik terakhir yang ditampilkan.
  const now = Math.max(tick, view.readAt)
  const staff = useSyncExternalStore(onHash, () => location.hash === STAFF_HASH)
  const [assets, setAssets] = useState<SceneAssets | null>(null)

  useEffect(() => {
    let current = true
    void assetsRequest.then((value) => current && setAssets(value))
    return () => {
      current = false
    }
  }, [])

  return (
    <>
      <Ribbon />
      {staff ? <StaffPage view={view} now={now} /> : <GuestPage view={view} now={now} assets={assets} />}
    </>
  )
}
