import { venue } from '../../content/demo/venue.ts'

export const Header = () => (
  <header className="header">
    <a className="brand" href="#atas">
      <strong>{venue.name}</strong>
      <span>{venue.place}</span>
    </a>
    <nav aria-label="Bagian halaman">
      <a href="#area">Area</a>
      <a href="#menu">Menu</a>
      <a href="#lokasi">Lokasi</a>
    </nav>
  </header>
)
