import type { UnknownReason } from '../../domain/selectors.ts'
import type { EffectiveStatus, RejectCode } from '../../domain/types.ts'
import type { StorageProblem } from '../../data/storage.ts'

export const statusText: Record<EffectiveStatus, { label: string; guest: string }> = {
  open: { label: 'Longgar', guest: 'Saat dicek masih ada beberapa pilihan tempat duduk.' },
  limited: { label: 'Terbatas', guest: 'Kursi yang tersisa mungkin terpencar.' },
  full: { label: 'Penuh', guest: 'Saat dicek, staf tidak melihat tempat kosong.' },
  closed: { label: 'Tidak digunakan', guest: 'Area sedang tidak dipakai. Coba area lain.' },
  unknown: { label: 'Belum ada info terbaru', guest: 'Lihat ilustrasi dan patokan area dulu. Tanyakan ke staf bila perlu kepastian.' },
}

export const unknownText: Record<UnknownReason, string> = {
  missing: 'Belum pernah dilaporkan.',
  invalid: 'Laporan terakhir tidak terbaca.',
  recheck: 'Area menunggu dicek ulang staf.',
  stale: 'Laporan terakhir sudah lewat 10 menit.',
}

export const CHANGES = 'Kondisi bisa berubah. Tunggu persetujuan staf sebelum mengandalkan tempat ini.'

const shared: Record<RejectCode, string> = {
  action_id_conflict: 'Permintaan ini tidak cocok dengan yang pernah dikirim. Periksa keadaan terbaru, lalu mulai lagi.',
  invalid_command: 'Isian belum lengkap. Periksa lagi.',
  version_conflict: 'Keadaannya baru saja berubah. Lihat yang terbaru, lalu putuskan lagi.',
  party_size_invalid: 'Isi jumlah orang dengan angka bulat 1 sampai 4.',
  eta_invalid: 'Isi perkiraan tiba dengan angka bulat 1 sampai 15 menit.',
  intake_paused: 'Permintaan baru sedang dijeda staf. Kamu tetap bisa melihat area.',
  session_busy: 'Kamu masih punya satu permintaan berjalan. Selesaikan atau batalkan dulu sebelum mengajukan lagi.',
  area_not_found: 'Area ini tidak ada dalam data simulasi.',
  area_inactive: 'Area ini sedang tidak dibuka untuk pengajuan.',
  area_unknown: 'Pengajuan dikunci sampai staf mengecek area ini lagi.',
  area_full: 'Area ini penuh saat terakhir dicek. Coba area lain.',
  area_closed: 'Area ini sedang tidak digunakan. Coba area lain.',
  area_busy: 'Staf sedang menangani rombongan lain di area ini. Coba area lain atau cek lagi sebentar.',
  area_needs_recheck: 'Area ini perlu dicek ulang dulu.',
  booking_not_found: 'Permintaan tidak ditemukan. Data simulasi mungkin sudah diatur ulang.',
  booking_ended: 'Permintaan ini sudah berakhir.',
  booking_not_pending: 'Permintaan ini sudah diputuskan.',
  booking_not_confirmed: 'Permintaan ini belum atau tidak lagi disetujui.',
  not_owner: 'Permintaan ini milik tab lain.',
  mark_required: 'Tandai dulu tempat untuk seluruh rombongan, lalu centang.',
  reason_required: 'Pilih alasannya dulu.',
  code_mismatch: 'Kode tidak cocok. Minta tamu membuka kartunya, lalu ketik ulang.',
}

export const guestReject = (code: RejectCode): string => shared[code]

const staff: Partial<Record<RejectCode, string>> = {
  version_conflict: 'Ada pembaruan dari petugas lain. Lihat keadaan terbaru, cek areanya, lalu ketuk lagi.',
  area_full: 'Area ini tercatat Penuh. Perbarui kondisinya dulu kalau memang ada tempat.',
  area_closed: 'Area ini tercatat Tidak digunakan. Perbarui kondisinya dulu kalau sudah dibuka.',
  area_needs_recheck: 'Area ini menunggu cek ulang. Ketuk kondisi yang terlihat dulu, lalu setujui.',
}

export const staffReject = (code: RejectCode): string => staff[code] ?? shared[code]

export const problemText: Record<StorageProblem, { title: string; body: string }> = {
  blocked: {
    title: 'Penyimpanan peramban tidak bisa dipakai',
    body: 'Pengajuan butuh penyimpanan di perangkat ini. Panduan area, menu dan lokasi tetap bisa dibuka.',
  },
  corrupt: {
    title: 'Data simulasi di perangkat ini rusak',
    body: 'Pengajuan dihentikan supaya tidak ada status yang keliru. Atur ulang lewat tab staf simulasi.',
  },
  failed: {
    title: 'Belum tersimpan',
    body: 'Perubahan tadi dibatalkan peramban. Tidak ada yang berubah. Coba lagi.',
  },
  unconfirmed: {
    title: 'Penyimpanan belum terkonfirmasi',
    body: 'Belum jelas apakah perubahan tadi tersimpan. Periksa hasilnya sebelum mengirim ulang.',
  },
}
