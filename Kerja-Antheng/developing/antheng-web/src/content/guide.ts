/**
 * Isi build guide. Hanya masukkan informasi yang bukti persetujuannya sudah dicatat
 * di ruang kerja privat. Bagian bernilai null tidak dirender sama sekali.
 * Jangan menulis nama narasumber, tautan bukti atau catatan internal di sini.
 */
export interface GuideContent {
  identity: { name: string; place: string } | null
  address: { text: string; checkedOn: string } | null
  /** Tujuan peta yang sudah diperiksa di lokasi. Semua tombol rute memakai nilai ini. */
  routeUrl: string | null
  areas: { id: string; name: string; description: string; landmark: string }[] | null
  menu: { checkedOn: string; items: { name: string; description: string; variants: { label: string; price: number }[] }[] } | null
}

export const guideContent: GuideContent = {
  identity: null,
  address: null,
  routeUrl: null,
  areas: null,
  menu: null,
}
