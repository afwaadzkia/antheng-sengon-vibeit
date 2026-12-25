import { useState } from 'react'
import { menu, menuCategories, type MenuItem } from '../../content/demo/menu.ts'
import { rupiah } from '../../domain/format.ts'

const ALL = 'Semua'

function Dish({ item, open, onToggle }: { item: MenuItem; open: boolean; onToggle: () => void }) {
  const recorded = item.included.length > 0 || item.portion !== null
  return (
    <li className="dish" data-open={open || undefined}>
      <h3>
        <button type="button" aria-expanded={open} aria-controls={`isi-${item.id}`} onClick={onToggle}>
          <span className="dish__name">{item.name}</span>
          <span className="dish__prices">
            {item.variants.map((v) => (
              <span key={v.label}>
                {v.label} <strong>{rupiah(v.price)}</strong>
              </span>
            ))}
          </span>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 4v16M4 12h16" fill="none" stroke="currentColor" strokeWidth="2.5" />
          </svg>
        </button>
      </h3>
      <div id={`isi-${item.id}`} className="dish__detail" hidden={!open}>
        <p>{item.summary}</p>
        {recorded ? (
          <dl>
            <div>
              <dt>Sudah termasuk</dt>
              <dd>{item.included.join(', ')}</dd>
            </div>
            {item.portion && (
              <div>
                <dt>Porsi</dt>
                <dd>{item.portion}</dd>
              </div>
            )}
            <div>
              <dt>Tambahan berbayar</dt>
              <dd>{item.extras.length ? item.extras.map((e) => `${e.label} ${rupiah(e.price)}`).join(', ') : 'Tidak ada'}</dd>
            </div>
          </dl>
        ) : (
          <p>
            <strong>Isi seporsinya belum dicatat.</strong> Tanyakan ke kasir.
          </p>
        )}
      </div>
    </li>
  )
}

/** Papan menu. Harga selalu terlihat, satu sajian dibuka pada satu waktu. */
export function Menu() {
  const [category, setCategory] = useState<string>(ALL)
  const [open, setOpen] = useState<string | null>(menu[0]?.id ?? null)
  const items = category === ALL ? menu : menu.filter((m) => m.category === category)

  return (
    <section id="menu" className="menu" tabIndex={-1} aria-labelledby="judul-menu">
      <div className="wrap">
        <div className="menu__head">
          <h2 id="judul-menu">Satu porsi, isinya apa?</h2>
          <p>
            Pilihan menu. <strong>Contoh menu dan harga simulasi</strong>, bukan daftar harga warung.
          </p>
          <div className="filters" role="group" aria-label="Kategori menu">
            {[ALL, ...menuCategories].map((c) => (
              <button key={c} type="button" aria-pressed={c === category} onClick={() => setCategory(c)}>
                {c}
              </button>
            ))}
          </div>
        </div>
        <p className="sr-only" role="status">
          {items.length ? `${items.length} menu di kategori ${category}` : `Kategori ${category} kosong`}
        </p>
        {items.length ? (
          <ul className="dishes">
            {items.map((item) => (
              <Dish key={item.id} item={item} open={open === item.id} onToggle={() => setOpen(open === item.id ? null : item.id)} />
            ))}
          </ul>
        ) : (
          <div className="menu__empty">
            <p>Belum ada contoh menu di kategori {category}.</p>
            <button type="button" className="button" onClick={() => setCategory(ALL)}>
              Lihat semua menu
            </button>
          </div>
        )}
        <p className="menu__note">Ketersediaan hari ini bisa kamu cek di kasir.</p>
      </div>
    </section>
  )
}
