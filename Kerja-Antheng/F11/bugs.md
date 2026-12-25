# F11 · Masalah yang ditemukan dan diperbaiki

**Simulasi · Tidak memesan tempat di warung**

26 Desember 2026 WIB · Claude Code · antheng-web 0.1.0

## Cacat aplikasi

| No | Masalah | Ditemukan lewat | Perbaikan | Uji ulang |
| --- | --- | --- | --- | --- |
| 1 | Tanpa kanal, baca ulang berkala berhenti bila jam perangkat dimundurkan | U22, jam dibekukan | Menghitung detak, bukan selisih jam | Lulus |
| 2 | Bilah permintaan aktif menutupi kontrol maket, juga di desktop | Uji panggung | Panggung berhenti di atas bilah | 36/36 |
| 3 | Ubin area menimpa tombol di layar pendek dan zoom 200% | Tangkapan, lalu uji panggung | Tata letak khusus layar pendek | 36/36 |
| 4 | Maket menabrak tombol di 320×640 | Tangkapan | Kotak maket mengikuti ruang yang tersisa | 36/36 |
| 5 | Panel area staf melebar 36 px di layar 320 | Audit ukuran | Kolom boleh menyusut | 45/45 |
| 6 | Foto area gepeng di panel staf | Tangkapan | Diganti huruf besar A dan B | 45/45 |
| 7 | Denah garis tampil di kotak putih sebelum poster termuat | Tangkapan | Latar maket ikut warna panggung | Dilihat ulang |
| 8 | Kontrol maket tidak tampil setelah dipindah | Tangkapan | Urutan lapisan diperbaiki | 14/14 |
| 9 | Penanda tetap tampil saat poster rusak | Membaca spesifikasi | Disembunyikan | U23 lulus |
| 10 | Pohon menjadi gumpalan putih pada fase denah | Tangkapan | Menunggu warnanya | Dilihat ulang |

## Masalah pada alat uji, bukan aplikasi

- Listener di build sekali terbaca 210→249. Diulang 16 putaran: selalu kembali ke 210. Ujinya kini menunggu pengumpulan sampah.
- Dua kegagalan sesekali terjadi karena klik dikirim sebelum satu bingkai penyusunan ulang selesai. Setelah ujinya menunggu, lulus tiga kali berturut-turut.

## Masih terbuka

| Tingkat | Hal |
| --- | --- |
| P1 | Kelancaran di ponsel sungguhan belum diukur |
| P1 | Belum dicoba di Safari, Firefox atau pembaca layar |
| P2 | Pada CPU yang diperlambat 4×, satu bingkai mencapai 167 ms saat tur pertama kali digulir |
| P2 | Lint tidak dijalankan |
