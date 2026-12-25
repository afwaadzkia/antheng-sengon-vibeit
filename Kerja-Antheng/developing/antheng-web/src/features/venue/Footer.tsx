import { LICENSE_URL, polyhaven, polyhavenLicense, vehicles } from '../../content/demo/credits.ts'
import { demoAsset } from '../scene/assets.ts'
import { StaffLink } from './StaffLink.tsx'

export const Footer = () => (
  <footer className="footer">
    <div className="wrap">
      <div>
        <p>
          Prototipe privat dengan data fiktif. Status, menu, harga dan reservasi di halaman ini tidak terhubung ke warung mana pun.
        </p>
        <StaffLink />
      </div>
      <section id="kredit" tabIndex={-1} aria-labelledby="judul-kredit">
        <h2 id="judul-kredit">Kredit ilustrasi</h2>
        <p>
          Enam model kendaraan berlisensi <a href={LICENSE_URL}>CC BY 4.0</a> dan sudah diubah. Pembuatnya tidak menyatakan dukungan atas
          proyek ini.
        </p>
        <ul>
          {vehicles.map((v) => (
            <li key={v.url}>
              <a href={v.url}>{v.title}</a> oleh {v.author}. {v.changes}
            </li>
          ))}
        </ul>
        <p>
          Pohon, permukaan dan langit dari Poly Haven, <a href={polyhavenLicense}>CC0</a>:{' '}
          {polyhaven.map((p, i) => (
            <span key={p.url}>
              {i > 0 && ', '}
              <a href={p.url}>{p.title}</a>
            </span>
          ))}
          .
        </p>
        <p>
          Kendaraan, jenis pohon dan ruang dalam pada gambar hanya ilustrasi. Rincian lengkap ada di{' '}
          <a href={demoAsset('sketchfab/kredit.md')}>berkas kredit</a>.
        </p>
      </section>
    </div>
  </footer>
)
