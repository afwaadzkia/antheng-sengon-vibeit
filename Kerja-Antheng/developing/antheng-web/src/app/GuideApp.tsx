import '../styles/base.css'
import '../styles/guide.css'
import { guideContent, type GuideContent } from '../content/guide.ts'
import { rupiah } from '../domain/format.ts'

/** Hanya merender bagian yang isinya sudah disetujui. Tidak ada status, pengajuan atau akses staf. */
export function Guide({ content }: { content: GuideContent }) {
  const { identity, address, routeUrl, areas, menu } = content
  const sections = [
    { id: 'area', label: 'Area', ready: areas !== null },
    { id: 'menu', label: 'Menu', ready: menu !== null },
    { id: 'lokasi', label: 'Lokasi', ready: address !== null },
  ]
  const ready = sections.filter((s) => s.ready)
  const waiting = sections.filter((s) => !s.ready)

  return (
    <div className="guide">
      <a className="skip" href="#isi">
        Lewati navigasi
      </a>
      <header className="guide__bar">
        <div className="wrap">
          <strong>{identity ? `${identity.name}, ${identity.place}` : 'Panduan kunjungan warung'}</strong>
          {ready.length > 0 && (
            <nav aria-label="Bagian halaman">
              {ready.map((s) => (
                <a key={s.id} href={`#${s.id}`}>
                  {s.label}
                </a>
              ))}
            </nav>
          )}
        </div>
      </header>
      <main id="isi" tabIndex={-1}>
        <section className="section">
          <div className="wrap guide__intro">
            <h1>{ready.length ? 'Mau duduk di mana?' : 'Panduan ini sedang disiapkan'}</h1>
            {waiting.length > 0 && (
              <>
                <p>
                  {ready.length
                    ? 'Bagian berikut belum tampil karena isinya belum disetujui pengelola.'
                    : 'Belum ada informasi yang disetujui pengelola untuk ditampilkan. Halaman ini baru diisi setelah setiap bagian diperiksa.'}
                </p>
                <ul className="guide__waiting">
                  {waiting.map((s) => (
                    <li key={s.id}>{s.label}: menunggu persetujuan</li>
                  ))}
                </ul>
              </>
            )}
          </div>
        </section>

        {areas && (
          <section id="area" className="section" aria-labelledby="judul-area">
            <div className="wrap">
              <h2 id="judul-area">Area duduk</h2>
              <ul className="guide__list">
                {areas.map((a) => (
                  <li key={a.id}>
                    <h3>{a.name}</h3>
                    <p>{a.description}</p>
                    <p>{a.landmark}</p>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}

        {menu && (
          <section id="menu" className="section" aria-labelledby="judul-menu">
            <div className="wrap">
              <h2 id="judul-menu">Pilihan menu</h2>
              <p>Harga diperiksa {menu.checkedOn}.</p>
              <ul className="guide__list">
                {menu.items.map((item) => (
                  <li key={item.name}>
                    <h3>{item.name}</h3>
                    <p>{item.variants.map((v) => `${v.label} ${rupiah(v.price)}`).join(', ')}</p>
                    <p>{item.description}</p>
                  </li>
                ))}
              </ul>
              <p>Ketersediaan hari ini bisa kamu cek di kasir.</p>
            </div>
          </section>
        )}

        {address && (
          <section id="lokasi" className="section" aria-labelledby="judul-lokasi">
            <div className="wrap guide__intro">
              <h2 id="judul-lokasi">Lokasi</h2>
              <address>{address.text}</address>
              <p>Alamat diperiksa {address.checkedOn}.</p>
              {routeUrl && (
                <p>
                  <a className="button" href={routeUrl} target="_blank" rel="noopener noreferrer">
                    Buka rute
                  </a>
                </p>
              )}
            </div>
          </section>
        )}
      </main>
    </div>
  )
}

export default function GuideApp() {
  return <Guide content={guideContent} />
}
