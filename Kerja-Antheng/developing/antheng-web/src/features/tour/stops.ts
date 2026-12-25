import { stopIds, type StopId } from './path.ts'
import pintuS from '../../assets/tur/pintu-960.webp'
import pintuL from '../../assets/tur/pintu-1920.webp'
import masukS from '../../assets/tur/masuk-960.webp'
import masukL from '../../assets/tur/masuk-1920.webp'
import terasS from '../../assets/tur/teras-960.webp'
import terasL from '../../assets/tur/teras-1920.webp'
import kasirS from '../../assets/tur/kasir-960.webp'
import kasirL from '../../assets/tur/kasir-1920.webp'
import halamanS from '../../assets/tur/halaman-960.webp'
import halamanL from '../../assets/tur/halaman-1920.webp'
import belakangS from '../../assets/tur/teras-belakang-960.webp'
import belakangL from '../../assets/tur/teras-belakang-1920.webp'
import selasarS from '../../assets/tur/selasar-960.webp'
import selasarL from '../../assets/tur/selasar-1920.webp'
import indoorS from '../../assets/tur/indoor-960.webp'
import indoorL from '../../assets/tur/indoor-1920.webp'

export interface Stop {
  id: StopId
  title: string
  line: string
  alt: string
  small: string
  large: string
  /** Bagian gambar yang dijaga tetap terlihat di layar tegak. */
  focus: number
  /** Penanda yang bisa diketuk, dalam koordinat gambar 0 sampai 1. */
  spot: { uv: [number, number]; areaId: string } | null
}

const content: Record<StopId, Omit<Stop, 'id'>> = {
  pintu: {
    title: 'Pintu serong',
    line: 'Cari pagar berkisi di sisi parkir. Pintunya menyerong, bukan menghadap jalan.',
    alt: 'Akses serong melalui panel terang dan pagar berkisi, dengan parkir di depan.',
    small: pintuS,
    large: pintuL,
    focus: 0.55,
    spot: null,
  },
  masuk: {
    title: 'Begitu masuk',
    line: 'Kasir terlihat di kiri. Teras depan ada di kanan, di balik panel.',
    alt: 'Dari ambang masuk terlihat jalur ke kasir dan selasar di belakangnya.',
    small: masukS,
    large: masukL,
    focus: 0.46,
    spot: null,
  },
  teras: {
    title: 'Teras depan',
    line: 'Kursi panel kayu di bawah plafon, paling dekat dari pintu.',
    alt: 'Teras depan berplafon dengan bangku dan kursi panel kayu.',
    small: terasS,
    large: terasL,
    focus: 0.68,
    spot: { uv: [0.71, 0.66], areaId: 'area-b' },
  },
  kasir: {
    title: 'Kasir',
    line: 'Pesan dan tunjukkan kode di sini. Tangga ke halaman ada di ujung konter.',
    alt: 'Konter kasir berpanel kayu dengan jalur antre di depan.',
    small: kasirS,
    large: kasirL,
    focus: 0.5,
    spot: null,
  },
  halaman: {
    title: 'Halaman tengah',
    line: 'Meja hitam di atas kerikil, langsung di bawah langit.',
    alt: 'Deretan meja dan kursi hitam mengapit jalur terbuka di halaman.',
    small: halamanS,
    large: halamanL,
    focus: 0.6,
    spot: { uv: [0.6, 0.67], areaId: 'area-a' },
  },
  'teras-belakang': {
    title: 'Teras belakang',
    line: 'Beratap rangka baja, menghadap halaman dari sisi seberang.',
    alt: 'Deretan bangku dekat jendela di bawah atap rangka baja.',
    small: belakangS,
    large: belakangL,
    focus: 0.73,
    spot: { uv: [0.76, 0.69], areaId: 'area-b' },
  },
  selasar: {
    title: 'Selasar',
    line: 'Lorong beratap di samping jendela, dekat tangga kasir.',
    alt: 'Selasar beratap di samping jendela ruang dalam.',
    small: selasarS,
    large: selasarL,
    focus: 0.43,
    spot: { uv: [0.47, 0.64], areaId: 'area-b' },
  },
  indoor: {
    title: 'Usulan ruang dalam',
    line: 'Ini baru gagasan desain, belum tentu ada di warung dan tidak bisa diajukan.',
    alt: 'Usulan ruang dalam dengan sofa hijau, meja kayu dan kursi di tepi jendela.',
    small: indoorS,
    large: indoorL,
    focus: 0.42,
    spot: null,
  },
}

export const stops: Stop[] = stopIds.map((id) => ({ id, ...content[id] }))
