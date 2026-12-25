import { Component, lazy, memo, Suspense, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import lineArt from '../../assets/tur/denah-garis.webp'
import { areaGuides, areaName, venue } from '../../content/demo/venue.ts'
import { CHANGES, statusText, unknownText } from '../../content/demo/messages.ts'
import { clockTime } from '../../domain/format.ts'
import type { AreaState } from '../areas/area-state.ts'
import { StatusChip } from '../areas/StatusChip.tsx'
import { besideManifest, type SceneAssets } from '../scene/assets.ts'
import type { PinPlacer, Viewer, ViewerReady } from '../scene/viewer.ts'
import { Header } from '../venue/Header.tsx'
import { coverBox, LAST_STOP, modelBox, nearestStop, ramp, stillAt } from './path.ts'
import { stops } from './stops.ts'

interface Props {
  assets: SceneAssets | null
  areas: AreaState[]
  selectedAreaId: string | null
  selectArea: (id: string | null) => void
  /** Memilih area lalu membuka bagian pengajuan. */
  goToArea: (id: string | null) => void
}

class SceneBoundary extends Component<{ onError: (error: unknown) => void; children: ReactNode }, { broken: boolean }> {
  override state = { broken: false }
  static getDerivedStateFromError() {
    return { broken: true }
  }
  override componentDidCatch(error: unknown) {
    this.props.onError(error)
  }
  override render() {
    return this.state.broken ? null : this.props.children
  }
}

const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches

export const Stage = memo(function Stage({ assets, areas, selectedAreaId, selectArea, goToArea }: Props) {
  const { catalog = null, manifest = null } = assets ?? {}
  const track = useRef<HTMLElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const poster = useRef<HTMLDivElement>(null)
  const opening = useRef<HTMLDivElement>(null)
  const figures = useRef(new Map<number, HTMLElement>())
  const pins = useRef(new Map<string, HTMLElement>())
  const viewer = useRef<Viewer | null>(null)
  const placer = useRef<PinPlacer | null>(null)
  const openButton = useRef<HTMLButtonElement>(null)

  const [stop, setStop] = useState(0)
  const [reached, setReached] = useState(0)
  const [mode, setMode] = useState<'images' | 'loading' | 'live' | 'failed'>('images')
  const [attempt, setAttempt] = useState(0)
  const [ratio, setRatio] = useState<number | null>(0)
  const [info, setInfo] = useState<ViewerReady | null>(null)
  const [introDone, setIntroDone] = useState(false)
  const [roofOpen, setRoofOpen] = useState(true)
  const [card, setCard] = useState<string | null>(null)

  const live = mode === 'live'
  const [posterBroken, setPosterBroken] = useState(false)
  const Scene = useMemo(() => lazy(() => import('./SceneCanvas.tsx')), [attempt])

  const progressNow = useCallback((): number => {
    if (!track.current || !stage.current) return 0
    const travel = track.current.offsetHeight - stage.current.offsetHeight
    const done = stage.current.getBoundingClientRect().top - track.current.getBoundingClientRect().top
    return travel > 0 ? Math.min(LAST_STOP, Math.max(0, (done / travel) * LAST_STOP)) : 0
  }, [])

  const movePins = useCallback((place: PinPlacer | null) => {
    if (!stage.current || !catalog) return
    const { width, height } = stage.current.getBoundingClientRect()
    const box = modelBox(width, height)
    for (const pin of catalog.poster.pins) {
      const element = pins.current.get(pin.node)
      if (!element) continue
      const at = place ? place(pin.world) : { left: box.left + pin.uv[0] * box.width, top: box.top + pin.uv[1] * box.height }
      element.style.display = at ? '' : 'none'
      if (at) element.style.translate = `${at.left}px ${at.top}px`
    }
  }, [catalog])

  /** Semua yang mengikuti guliran ditulis langsung ke gaya. React hanya diberi tahu saat perhentian berganti. */
  const paint = useCallback(() => {
    if (!stage.current) return
    const { width, height } = stage.current.getBoundingClientRect()
    const raw = progressNow()
    // Tanpa gerak: kamera berpindah langsung antarperhentian.
    const p = still() ? Math.round(raw) : raw
    const near = nearestStop(p)
    setStop(near)
    setReached((old) => Math.max(old, Math.min(LAST_STOP, Math.ceil(p) + 1)))
    stage.current.style.setProperty('--maju', String(p / LAST_STOP))
    stage.current.style.setProperty('--gelap', String(ramp(p, 0.4, 0.75)))
    stage.current.dataset.at = p < 0.12 ? 'model' : p < 0.55 ? 'dive' : 'tour'
    if (opening.current) {
      opening.current.style.opacity = String(1 - ramp(p, 0.03, 0.12))
      opening.current.style.translate = `0 ${-ramp(p, 0, 0.12) * 40}px`
    }
    if (poster.current) {
      const box = modelBox(width, height)
      Object.assign(poster.current.style, {
        left: `${box.left}px`,
        top: `${box.top}px`,
        width: `${box.width}px`,
        height: `${box.height}px`,
        scale: String(1 + ramp(p, 0, 0.7) * 1.6),
      })
    }
    const isLive = viewer.current !== null
    for (const [index, figure] of figures.current) {
      const { opacity, scale } = stillAt(p, index, isLive, still())
      const box = coverBox(width, height, stops[index - 1]!.focus)
      Object.assign(figure.style, {
        left: `${box.left}px`,
        top: `${box.top}px`,
        width: `${box.width}px`,
        height: `${box.height}px`,
        opacity: String(opacity),
        scale: String(scale),
        visibility: opacity > 0.01 ? 'visible' : 'hidden',
      })
    }
    if (viewer.current) {
      const from = stops[Math.max(0, Math.floor(p) - 1)]!.focus
      const to = stops[Math.min(LAST_STOP, Math.max(1, Math.ceil(p))) - 1]!.focus
      const part = p < 1 ? 1 : ramp(p - Math.floor(p), 0.2, 0.8)
      viewer.current.setProgress(p, from + (to - from) * part)
      if (placer.current) movePins(placer.current)
    } else movePins(null)
  }, [movePins, progressNow])

  useLayoutEffect(paint)
  useEffect(() => {
    let frame = 0
    const schedule = () => {
      frame ||= requestAnimationFrame(() => {
        frame = 0
        paint()
      })
    }
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
    }
  }, [paint])

  useEffect(() => viewer.current?.select(selectedAreaId), [selectedAreaId, live])
  useEffect(() => setCard(null), [stop])

  const visit = useCallback((index: number) => {
    if (!track.current || !stage.current) return
    const travel = track.current.offsetHeight - stage.current.offsetHeight
    const top = track.current.getBoundingClientRect().top + scrollY - parseFloat(getComputedStyle(stage.current).top)
    scrollTo({ top: top + (travel * index) / LAST_STOP, behavior: still() || Math.abs(index - progressNow()) > 1.5 ? 'instant' : 'smooth' })
  }, [progressNow])

  const pick = useCallback(
    (id: string) => {
      selectArea(id)
      setCard(id)
    },
    [selectArea],
  )

  const open3d = () => {
    setAttempt((n) => n + 1)
    setInfo(null)
    setIntroDone(false)
    setRoofOpen(true)
    setRatio(0)
    setMode('loading')
  }
  const fail = useCallback((error: unknown) => {
    console.warn('Tampilan 3D ditutup.', error)
    viewer.current = null
    setMode('failed')
  }, [])
  const close3d = () => {
    viewer.current = null
    setMode('images')
    requestAnimationFrame(() => openButton.current?.focus({ preventScroll: true }))
  }

  const can3d = catalog !== null && manifest !== null
  const current = stop > 0 ? stops[stop - 1]! : null
  const chosen = areas.find((a) => a.guide.id === card) ?? null
  // Tanpa gambar, penanda tidak menunjuk apa pun.
  const showPins = mode === 'live' ? introDone : !posterBroken

  return (
    <section ref={track} className="tour" id="tur" style={{ height: `calc(${LAST_STOP * 92}svh + 100svh)` }} aria-label="Jelajah ruang">
      <div ref={stage} className="stage" data-at="model" data-live={live || undefined}>
        <div ref={poster} className="stage__model" data-hidden={live || undefined}>
          <img className="stage__lines" src={lineArt} width={1600} height={1200} alt="" fetchPriority="high" />
          {manifest && (
            <img
              className="stage__poster"
              src={besideManifest(manifest.poster)}
              width={catalog?.poster.width ?? 1600}
              height={catalog?.poster.height ?? 1200}
              alt="Maket isometrik warung dengan atap dibuka. Teras depan dekat pintu, halaman di tengah, teras belakang, selasar dan kasir."
              decoding="async"
              onLoad={(e) => (e.currentTarget.dataset.ready = '')}
              onError={(e) => {
                e.currentTarget.hidden = true
                setPosterBroken(true)
              }}
            />
          )}
        </div>

        {(mode === 'loading' || mode === 'live') && catalog && manifest && (
          <div className="stage__scene" data-ready={live || undefined}>
            <SceneBoundary key={attempt} onError={fail}>
              <Suspense fallback={null}>
                <Scene
                  catalog={catalog}
                  manifest={manifest}
                  onProgress={setRatio}
                  onReady={(active, ready) => {
                    viewer.current = active
                    setInfo(ready)
                    setMode('live')
                  }}
                  onPick={pick}
                  onFrame={(place) => {
                    placer.current = place
                    movePins(place)
                  }}
                  onIntroEnd={() => setIntroDone(true)}
                  onFail={fail}
                  onGone={() => {
                    viewer.current = null
                  }}
                />
              </Suspense>
            </SceneBoundary>
          </div>
        )}

        {stops.map((s, i) => (
          <figure
            key={s.id}
            className="stage__still"
            ref={(element) => {
              if (element) figures.current.set(i + 1, element)
              else figures.current.delete(i + 1)
            }}
          >
            {reached > i && (
              <img src={s.large} srcSet={`${s.small} 960w, ${s.large} 1920w`} sizes="max(100vw, 134vh)" width={1920} height={1440} alt={s.alt} decoding="async" />
            )}
            {s.spot && (
              <button
                type="button"
                className="spot"
                style={{ left: `${s.spot.uv[0] * 100}%`, top: `${s.spot.uv[1] * 100}%` }}
                tabIndex={stop === i + 1 ? 0 : -1}
                aria-expanded={card === s.spot.areaId}
                onClick={() => pick(s.spot!.areaId)}
              >
                <span aria-hidden="true">+</span>
                {areaName(s.spot.areaId)}
              </button>
            )}
          </figure>
        ))}
        <div className="stage__shade" aria-hidden="true" />
        <div className="stage__bar" aria-hidden="true" />

        <Header />

        <div ref={opening} className="opening">
          <h1>Mau mampir sekarang?</h1>
          <p className="opening__address">{venue.address}</p>
          <p>Lihat ruangnya, ajukan tempat. Waktu 15 menit baru dimulai saat staf menyetujui.</p>
          <div className="actions">
            <button type="button" className="button" onClick={() => goToArea(null)}>
              Pilih area
            </button>
            {can3d && mode === 'images' && (
              <button ref={openButton} type="button" className="button button--quiet" onClick={open3d}>
                Jelajahi 3D
              </button>
            )}
          </div>
        </div>

        {catalog && showPins && (
          <div className="stage__pins">
            {catalog.poster.pins.map((pin) => {
              const guide = areaGuides.find((a) => a.id === pin.areaId)
              const keep = (element: HTMLElement | null) => {
                if (element) pins.current.set(pin.node, element)
                else pins.current.delete(pin.node)
              }
              if (guide)
                return info?.disabledAreas.includes(guide.id) && live ? null : (
                  <button
                    key={pin.node}
                    ref={keep}
                    type="button"
                    className="pin"
                    aria-label={`Pilih ${guide.name}, ${guide.kind}`}
                    aria-pressed={guide.id === selectedAreaId}
                    onClick={() => pick(guide.id)}
                  >
                    {guide.mark}
                  </button>
                )
              const label = manifest?.landmarks.find((l) => l.node === pin.node)?.label
              return label ? (
                <span key={pin.node} ref={keep} className="pin pin--landmark">
                  {label}
                </span>
              ) : null
            })}
          </div>
        )}

        <div className="dock">
          {mode === 'loading' && (
            <p className="dock__load" role="status">
              <span style={{ scale: `${ratio ?? 0.3} 1` }} />
              {ratio === null ? 'Memuat model 3D…' : ratio < 1 ? `Memuat model 3D… ${Math.round(ratio * 100)}%` : 'Menyiapkan maket…'}
              <button type="button" className="link" onClick={close3d}>
                Batal
              </button>
            </p>
          )}
          {mode === 'failed' && (
            <div className="notice notice--error" role="alert">
              <p>Tampilan 3D belum bisa dibuka. Pilih area lewat daftar di bawah.</p>
              <button type="button" className="button button--quiet" onClick={open3d}>
                Coba lagi
              </button>
            </div>
          )}

          {chosen ? (
            <AreaCard state={chosen} atStop={current?.spot?.areaId === chosen.guide.id} onClose={() => setCard(null)} onChoose={() => goToArea(chosen.guide.id)} onVisit={() => visit(chosen.guide.stop)} />
          ) : current ? (
            <div className="sign" key={current.id}>
              <h2>{current.title}</h2>
              <p>{current.line}</p>
            </div>
          ) : (
            <>
              {info && info.disabledAreas.length > 0 && live && (
                <p className="dock__note">{info.disabledAreas.map(areaName).join(' dan ')} belum bisa diketuk di model. Pilih lewat daftar.</p>
              )}
              <ul className="tiles" aria-label="Kondisi area">
                {areas.map(({ guide, observation }) => (
                  <li key={guide.id}>
                    <button type="button" aria-pressed={guide.id === selectedAreaId} onClick={() => pick(guide.id)}>
                      <strong>{guide.name}</strong>
                      <span>{guide.short}</span>
                      {observation ? <StatusChip status={observation.status} /> : <span className="time">Membaca kondisi…</span>}
                    </button>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>

        {live && introDone && !current && !chosen && (
          <div className="tools" role="group" aria-label="Kontrol maket 3D">
            {info?.hasRoof && (
              <button
                type="button"
                className="button button--quiet"
                onClick={() => {
                  viewer.current?.setRoofOpen(!roofOpen)
                  setRoofOpen(!roofOpen)
                }}
              >
                {roofOpen ? 'Tutup atap' : 'Buka atap'}
              </button>
            )}
            <button
              type="button"
              className="button button--quiet"
              onClick={() => {
                viewer.current?.reset()
                setRoofOpen(true)
              }}
            >
              Atur ulang
            </button>
            <button type="button" className="button button--quiet" aria-label="Putar ke kiri" onClick={() => viewer.current?.turn(-30)}>
              ↺
            </button>
            <button type="button" className="button button--quiet" aria-label="Putar ke kanan" onClick={() => viewer.current?.turn(30)}>
              ↻
            </button>
            <button type="button" className="button button--quiet" aria-label="Perbesar" onClick={() => viewer.current?.zoom(1.4)}>
              +
            </button>
            <button type="button" className="button button--quiet" aria-label="Perkecil" onClick={() => viewer.current?.zoom(1 / 1.4)}>
              −
            </button>
          </div>
        )}

        <nav className="stops" aria-label="Perhentian tur">
          <ol>
            {['Maket', ...stops.map((s) => s.title)].map((title, i) => (
              <li key={title}>
                <button type="button" aria-current={i === stop ? 'step' : undefined} onClick={() => visit(i)}>
                  <span>{title}</span>
                </button>
              </li>
            ))}
          </ol>
        </nav>

        <div className="stage__foot">
          <p>
            Ilustrasi area · tata letak simulasi. <a href="#kredit">Kredit</a>
          </p>
          {live && (
            <button type="button" className="link" onClick={close3d}>
              Kembali ke ilustrasi
            </button>
          )}
          {!live && mode === 'images' && can3d && stop > 0 && (
            <button type="button" className="link" onClick={open3d}>
              Nyalakan 3D
            </button>
          )}
          <button type="button" className="link" onClick={() => (stop === 0 ? visit(1) : goToArea(null))}>
            {stop === 0 ? 'Masuk ke ruangnya' : 'Lewati tur'}
          </button>
        </div>
      </div>
    </section>
  )
})

interface CardProps {
  state: AreaState
  atStop: boolean
  onClose: () => void
  onChoose: () => void
  onVisit: () => void
}

function AreaCard({ state: { guide, observation }, atStop, onClose, onChoose, onVisit }: CardProps) {
  return (
    <article className="card" aria-label={guide.name}>
      <button type="button" className="card__close" aria-label="Tutup kartu" onClick={onClose}>
        ×
      </button>
      <h2>{guide.name}</h2>
      <p>
        {guide.kind}. {guide.cover}.
      </p>
      {observation && (
        <p className="card__state">
          <StatusChip status={observation.status} />
          {observation.checkedAt && (
            <span className="time">
              {observation.status === 'unknown' ? 'Terakhir dicek' : 'Dicek'} {clockTime(observation.checkedAt)}
            </span>
          )}
        </p>
      )}
      <p>{observation ? `${observation.why ? `${unknownText[observation.why]} ` : ''}${statusText[observation.status].guest}` : CHANGES}</p>
      <div className="actions">
        <button type="button" className="button" onClick={onChoose}>
          Ajukan di {guide.name}
        </button>
        {!atStop && (
          <button type="button" className="button button--quiet" onClick={onVisit}>
            Lihat tempatnya
          </button>
        )}
      </div>
    </article>
  )
}
