import { useEffect, useEffectEvent, useRef } from 'react'
import { besideManifest } from '../scene/assets.ts'
import type { Catalog, SceneManifest } from '../scene/manifest.ts'
import { createViewer, type PinPlacer, type Viewer, type ViewerReady } from '../scene/viewer.ts'

interface Props {
  catalog: Catalog
  manifest: SceneManifest
  onProgress: (ratio: number | null) => void
  onReady: (viewer: Viewer, info: ViewerReady) => void
  onPick: (areaId: string) => void
  onFrame: (place: PinPlacer) => void
  onIntroEnd: () => void
  onFail: (error: unknown) => void
  onGone: () => void
}

/** Kanvas dan siklus hidupnya. Seluruh berkas ini dan Three.js baru diunduh setelah diminta. */
export default function SceneCanvas(props: Props) {
  const { catalog, manifest } = props
  const host = useRef<HTMLDivElement>(null)
  const progress = useEffectEvent(props.onProgress)
  const ready = useEffectEvent(props.onReady)
  const pick = useEffectEvent(props.onPick)
  const frame = useEffectEvent(props.onFrame)
  const introEnd = useEffectEvent(props.onIntroEnd)
  const fail = useEffectEvent(props.onFail)
  const gone = useEffectEvent(props.onGone)

  useEffect(() => {
    if (!host.current) return
    let current = true
    const viewer = createViewer({
      host: host.current,
      modelUrl: besideManifest(manifest.model),
      manifest,
      camera: catalog.camera,
      reducedMotion: () => matchMedia('(prefers-reduced-motion: reduce)').matches,
      onProgress: (ratio) => current && progress(ratio),
      onPick: (id) => pick(id),
      onFrame: (place) => frame(place),
      onIntroEnd: () => current && introEnd(),
      onLost: () => fail(new Error('Konteks WebGL hilang')),
    })
    viewer.ready.then(
      (info) => current && ready(viewer, info),
      (error: unknown) => current && fail(error),
    )
    return () => {
      current = false
      gone()
      viewer.dispose()
    }
  }, [catalog, manifest])

  return <div ref={host} className="stage__canvas" />
}
