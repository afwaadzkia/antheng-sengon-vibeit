# F10 · Persiapan developing

Codex · 25 Desember 2026 WIB · v10b · Persiapan selesai, integrasi aplikasi belum dijalankan

**Simulasi · Tidak memesan tempat di warung**

Permintaan tim adalah prompt pembuatan web dari awal hingga tuntas beserta aset di folder developing. Belum ada folder dengan nama itu atau repositori aplikasi pada ruang Antheng. Dipilih [developing](../developing/) dalam Kerja-Antheng agar paket referensi tetap utuh. Acuan mencakup AGENTS, README, 01-Produk, 04-Integrasi, dokumen fase, matriks uji, F08 dan keluaran F09. Tidak ada pemasangan dependensi, publikasi, pengubahan arsip asli atau pengoperasian layanan reservasi.

- [MULAI.html](../developing/MULAI.html) menyediakan tombol untuk menyalin [prompt](../developing/PROMPT-MASTER-WEB.md), pratinjau dan daftar aset. [Panduan](../developing/README.md) membedakan direktori aplikasi, sumber privat dan paket portabel.
- Versi publikasi belum disetujui. Demo menggunakan aset F09 dalam antheng-web/public-demo. Folder sumber-blender dipisahkan dari aplikasi. File WebP merupakan versi berukuran siap web dari render Blender, tanpa mengambil foto pelanggan. Perubahan format dan ukuran memakai FFmpeg lokal. Manifest dan kredit utama F09 dipertahankan.
- Pemeriksa Node menggunakan modul bawaan. Program kemas-web.py menyiapkan katalog dari kamera dan render. buat-mulai.py menyusun halaman lokal. uji-mulai.cjs menguji halaman bahan dengan Playwright bawaan lingkungan dan Chrome headless. paket-developing.py memeriksa kesamaan dengan sumber, membuat ZIP dari daftar terbatas, mengekstrak ke direktori uji sementara serta mengulangi pemeriksaan. Gunakan nama revisi baru bila sumber berubah.

| Uji | Harapan | Hasil | Bukti |
|---|---|---|---|
| Sumber | Sesuai F03 dan F09 | 3 berkas Blender dan 58 PNG cocok byte demi byte sesuai ukuran dan hash | [Inventaris](paket-developing.json) |
| Aset demo | Tidak ada jalur aset hilang | 25 berkas, 4.558.465 byte. 20 varian dan poster terbuka. GLB mandiri 2.676.140 byte | [Hash](../developing/acuan/berkas-demo.json) |
| Geometri | A, B dan kasir sesuai | 6 simpul tepat satu kali, 194/194 titik vertikal, 3/3 proyeksi poster cocok | [Pemeriksa](../developing/periksa-aset.mjs) |
| Halaman persiapan | Bisa dibuka dari disk | Chrome 159, lebar 320, 390, 768, 1440. 16 gambar, 23 tautan, tanpa luapan atau pin bertumpuk. Isi salinan cocok dengan Markdown memakai clipboard tiruan. Jalur seleksi manual saat izin ditolak diuji. Clipboard sistem tidak diubah | [Log](hasil-mulai.json) · [Ponsel](mulai-390.png) · [Desktop](mulai-1440.png) |
| Paket portabel | Bisa dipindah tanpa master | 40 berkas, 5.213.222 byte, CRC dan isi cocok. Pemeriksaan Node v24.13.1 lulus pada hasil ekstraksi | [Arsip](developing-web-v10b.zip) |
| React, viewer, alur dua tab | Aplikasi berjalan | Belum diuji. Lingkup permintaan ini hanya persiapan prompt dan aset. Q19 F09 tetap terbuka. 33 skenario web masih berupa rencana | [Matriks](../developing/acuan/Matriks-uji.csv) |

## Sesi berikut

Untuk penugasan implementasi, buka developing di agen pengembangan dan jalankan isi PROMPT-MASTER-WEB.md. Catat kewenangan pemasangan paket. Pertahankan public-demo, gunakan pemisahan build guide dan demo, verifikasi klik model di peramban dan dokumentasikan pengujian secara terpisah.
