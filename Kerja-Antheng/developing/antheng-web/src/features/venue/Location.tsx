import { useRef, useState } from 'react'
import { venue } from '../../content/demo/venue.ts'
import { stops } from '../tour/stops.ts'

const door = stops[0]!

export function Location() {
  const [copy, setCopy] = useState<'idle' | 'done' | 'manual'>('idle')
  const manual = useRef<HTMLInputElement>(null)

  const copyAddress = async () => {
    try {
      await navigator.clipboard.writeText(venue.address)
      setCopy('done')
    } catch {
      setCopy('manual')
      requestAnimationFrame(() => manual.current?.select())
    }
  }

  return (
    <section id="lokasi" className="location" tabIndex={-1} aria-labelledby="judul-lokasi">
      <img
        src={door.large}
        srcSet={`${door.small} 960w, ${door.large} 1920w`}
        sizes="(min-width: 900px) 58vw, 100vw"
        width={1920}
        height={1440}
        alt={door.alt}
        loading="lazy"
        decoding="async"
      />
      <div className="location__text">
        <h2 id="judul-lokasi">Lokasi</h2>
        <address>{venue.address}</address>
        <p>{venue.addressNote}</p>
        <div className="actions">
          {venue.routeUrl && (
            <a className="button" href={venue.routeUrl} target="_blank" rel="noopener noreferrer">
              Buka rute
            </a>
          )}
          <button type="button" className="button" onClick={() => void copyAddress()}>
            Salin alamat
          </button>
          <span role="status">{copy === 'done' && 'Alamat tersalin.'}</span>
        </div>
        {copy === 'manual' && (
          <label className="field">
            Salin manual dari kolom ini
            <input ref={manual} readOnly value={venue.address} onFocus={(e) => e.currentTarget.select()} />
          </label>
        )}
        {!venue.routeUrl && <p>Pin peta belum dikonfirmasi di lokasi, jadi tombol rute belum disediakan.</p>}
        <p>
          <strong>Mencari pintunya.</strong> {door.line} {venue.toCashier}
        </p>
      </div>
    </section>
  )
}
