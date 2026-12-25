import fixture from './areas.simulasi.json' with { type: 'json' }

export const RIBBON = 'Simulasi · Tidak memesan tempat di warung'

/** Satu sumber alamat untuk semua bagian. Belum ada bukti persetujuan untuk tampil publik. */
export const venue = {
  name: 'Warkop Antheng',
  place: 'Sengon, Jombang',
  address: 'Jl. Mayjend Sungkono No. 59, Sengon, Jombang',
  addressNote: 'Alamat contoh untuk simulasi',
  /** Isi hanya dengan tujuan peta yang sudah diperiksa di lokasi. Selama null, tombol rute tidak ada. */
  routeUrl: null as string | null,
  toCashier: 'Dari pintu serong, kasir ada di sebelah kiri.',
}

export interface AreaGuide {
  id: string
  name: string
  mark: string
  kind: string
  short: string
  /** Nomor perhentian tur yang memperlihatkan area ini. */
  stop: number
  cover: string
  landmark: string
}

const details: Record<string, Omit<AreaGuide, 'id' | 'name'>> = {
  'area-a': {
    mark: 'A',
    kind: 'Halaman terbuka di tengah',
    short: 'Halaman terbuka',
    stop: 5,
    cover: 'Tanpa atap',
    landmark: 'Dari pintu, jalan ke arah kasir di kiri. Turun tangga di ujung konter, halaman ada di sebelah kanan.',
  },
  'area-b': {
    mark: 'B',
    kind: 'Teras depan, teras belakang dan selasar',
    short: 'Teras dan selasar',
    stop: 3,
    cover: 'Di bawah atap',
    landmark: 'Teras depan langsung di kanan pintu. Selasar ada di bawah tangga dekat kasir, teras belakang di seberang halaman.',
  },
}

/** Nama dan ID mengikuti fixture. Daftar ini tetap tampil walau penyimpanan atau 3D gagal. */
export const areaGuides: AreaGuide[] = fixture.areas.map((a) => {
  const detail = details[a.id]
  if (!detail) throw new Error(`Belum ada keterangan untuk ${a.id}`)
  return { id: a.id, name: a.name, ...detail }
})

export const areaName = (id: string): string => areaGuides.find((a) => a.id === id)?.name ?? 'Area'
