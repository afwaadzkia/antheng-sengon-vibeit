# F02 · Alur, layar dan data

**Simulasi · Tidak memesan tempat di warung**

26 Desember 2026 WIB · Claude Code · Parsial. Pemetaan selesai, pengesahan pengelola belum ada

## Sketsa layar terpilih

```
390 px                          1440 px
┌ pita simulasi ─────────┐      ┌ pita simulasi ───────────────────────────┐
│ Antheng   Area Menu Lok│      │ Antheng                 Area Menu Lokasi │
│ Mau mampir sekarang?   │      │ Mau mampir              ┌───────────────┐│
│ alamat, 15 menit       │      │ sekarang?               │ denah garis   ││
│ [Pilih area][3D]       │      │ alamat, 15 menit        │ menjadi maket ││
│   maket + pin A B Kasir│      │ [Pilih area][3D]        │ pin A B Kasir ││
│ [Area A][Area B]       │      │ [Area A][Area B]        └───────────────┘│
└ gulir: 8 perhentian tur┘      └ gulir: 8 perhentian tur ─────────────────┘
  dua pintu A / B → detail → form → kartu → menu → lokasi → kredit
```

Hasil jadinya: [390](../F11/bukti/390-01-pembuka.jpg), [1440](../F11/bukti/1440-01-pembuka.jpg).

## Pemetaan ID

| ID | Nama | Model | Perhentian tur |
| --- | --- | --- | --- |
| `area-a` | Area A, halaman terbuka | AREA_A, HIT_A | Halaman tengah |
| `area-b` | Area B, teras dan selasar | AREA_B, HIT_B | Teras depan, teras belakang, selasar |
| tanpa ID | Kasir | LANDMARK_CASHIER | Kasir. Tidak bisa diajukan |
| tanpa ID | Usulan ruang dalam | tidak ada | Usulan ruang dalam. Tidak bisa diajukan |

## Keadaan layar

| Keadaan | Tamu | Staf |
| --- | --- | --- |
| pending | Slab hijau, tanpa kode, hitung mundur 2 menit | Slab kuning, centang tanda, Setujui atau Tolak |
| confirmed | Slab kuning, kode, hitung mundur 15 menit | Slab hijau, kolom kode, Sudah tiba |
| arrived, rejected, unanswered, cancelled, expired | Kartu penutup dengan alasan dan langkah berikutnya | Daftar Selesai, ajakan cek ulang bila perlu |
| area unknown, full, closed, dijeda, sibuk | Form terkunci dengan alasannya | Empat tombol kondisi per area |
| penyimpanan gagal | Panduan tetap jalan tanpa status rekaan | Penjelasan dan atur ulang |

## Yang masih diasumsikan

Batas 10, 2 dan 15 menit, satu permintaan per area, maksimal 4 orang, dan pembagian ruang A/B adalah usulan uji. Dua aturan tambahan dibuat agen: persetujuan yang gagal dengan tanda tercentang pada permintaan yang sudah berakhir menetapkan cek ulang, dan riwayat menyimpan 30 permintaan terakhir.

## Instruksi untuk sesi berikut

Bacakan tabel batas waktu ke pengelola dan catat mana yang mereka setujui.
