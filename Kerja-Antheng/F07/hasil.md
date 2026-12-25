# F07 · Aturan reservasi

**Simulasi · Tidak memesan tempat di warung**

26 Desember 2026 WIB · Claude Code · Selesai

`decide(snapshot, command, now)` adalah fungsi murni. Bila waktu tepat sama dengan tenggat, tenggat diselesaikan lebih dulu.

| Batas | Sebelum | Tepat di batas | Kasus |
| --- | --- | --- | --- |
| Laporan area | 599 dtk: Longgar, bisa diajukan | 600 dtk: belum ada info, terkunci | U04 |
| Jawaban staf | 119 dtk: disetujui, 900 dtk penuh | 120 dtk: tidak dijawab, tanpa kode | U12 |
| Kedatangan | 899 dtk: tiba | 900 dtk: kedaluwarsa, kode mati | U16 |

Contoh acuan dijalankan di dua tab: 18.40.00 mengajukan, 18.41.00 disetujui, batas 18.56.00 WIB. Konflik, ulangan, batal bersamaan dengan tiba, dan tanda yang telanjur dipasang diuji di peramban dan di uji unit. Rincian per kasus ada di [matriks](../F11/matriks-hasil.csv).

**Belum disahkan:** semua angka di atas masih usulan uji. Panel staf tidak punya login dan bukan bukti otorisasi.

## Instruksi untuk sesi berikut

Minta satu staf mencoba panel di ponsel sambil berdiri di kasir. Catat apakah 2 menit cukup untuk menjawab.
