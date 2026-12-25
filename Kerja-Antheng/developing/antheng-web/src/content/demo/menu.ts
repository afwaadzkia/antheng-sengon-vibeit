/** Seluruh nama, harga dan isi di berkas ini karangan untuk simulasi. Bukan daftar menu warung. */
export interface MenuItem {
  id: string
  name: string
  category: string
  variants: { label: string; price: number }[]
  summary: string
  /** Kosong berarti rincian memang belum dicatat. */
  included: string[]
  portion: string | null
  extras: { label: string; price: number }[]
}

export const menuCategories = ['Kopi', 'Bukan kopi', 'Makan', 'Camilan', 'Paket rombongan'] as const

export const menu: MenuItem[] = [
  {
    id: 'tubruk',
    name: 'Kopi Tubruk Contoh',
    category: 'Kopi',
    variants: [
      { label: 'Panas', price: 8000 },
      { label: 'Es', price: 10000 },
    ],
    summary: 'Kopi hitam dengan ampas, gula disajikan terpisah.',
    included: ['1 cangkir kopi', '2 sachet gula'],
    portion: 'Cangkir 180 ml, gelas es 300 ml',
    extras: [{ label: 'Susu kental', price: 2000 }],
  },
  {
    id: 'susu-aren',
    name: 'Es Susu Aren Contoh',
    category: 'Kopi',
    variants: [
      { label: 'Biasa', price: 14000 },
      { label: 'Besar', price: 18000 },
    ],
    summary: 'Kopi susu dingin dengan gula aren di dasar gelas.',
    included: ['Kopi susu', 'Gula aren', 'Es batu'],
    portion: 'Biasa 300 ml, besar 450 ml',
    extras: [{ label: 'Satu takar kopi', price: 4000 }],
  },
  {
    id: 'jahe',
    name: 'Jahe Hangat Contoh',
    category: 'Bukan kopi',
    variants: [{ label: 'Panas', price: 9000 }],
    summary: 'Rebusan jahe geprek dengan gula batu.',
    included: ['1 cangkir jahe', 'Gula batu'],
    portion: 'Cangkir 220 ml',
    extras: [],
  },
  {
    id: 'teh-lemon',
    name: 'Teh Lemon Contoh',
    category: 'Bukan kopi',
    variants: [
      { label: 'Panas', price: 7000 },
      { label: 'Es', price: 8000 },
    ],
    summary: 'Teh hitam dengan perasan lemon.',
    included: [],
    portion: null,
    extras: [],
  },
  {
    id: 'nasi-telur',
    name: 'Nasi Telur Contoh',
    category: 'Makan',
    variants: [
      { label: 'Telur satu', price: 16000 },
      { label: 'Telur dua', price: 20000 },
    ],
    summary: 'Nasi hangat, telur dadar, sambal di pinggir piring.',
    included: ['Nasi', 'Telur dadar', 'Sambal', 'Irisan timun'],
    portion: 'Satu piring untuk satu orang',
    extras: [
      { label: 'Nasi tambah', price: 4000 },
      { label: 'Kerupuk', price: 2000 },
    ],
  },
  {
    id: 'mi-kuah',
    name: 'Mi Kuah Contoh',
    category: 'Makan',
    variants: [{ label: 'Semangkuk', price: 15000 }],
    summary: 'Mi kuah gurih dengan sawi dan telur rebus.',
    included: ['Mi', 'Sawi', 'Setengah telur rebus'],
    portion: 'Satu mangkuk untuk satu orang',
    extras: [{ label: 'Telur utuh', price: 5000 }],
  },
  {
    id: 'roti',
    name: 'Roti Panggang Contoh',
    category: 'Camilan',
    variants: [
      { label: 'Cokelat', price: 13000 },
      { label: 'Keju', price: 15000 },
    ],
    summary: 'Dua tangkup roti yang dipotong untuk berbagi.',
    included: ['2 tangkup roti', 'Satu pilihan isi'],
    portion: '8 potong, cukup untuk dua orang',
    extras: [],
  },
]
