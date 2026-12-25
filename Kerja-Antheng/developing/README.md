# Antheng Sengon · Ruang developing

**Simulasi · Tidak memesan tempat di warung**

Paket persiapan privat · 25 Desember 2026 WIB · Codex · Aset v10 dan v10b

## Mulai di sini

Buka [MULAI.html](MULAI.html) secara lokal untuk menyalin [prompt master](PROMPT-MASTER-WEB.md) dan melihat aset. Di agen pemrograman buka direktori **developing** sebagai ruang kerja. Tempel prompt lengkap atau gunakan perintah singkat ini.

> Baca seluruh PROMPT-MASTER-WEB.md dari folder developing ini. Jalankan tahap 0 sampai 100% secara berurutan di antheng-web, pertahankan public-demo, lalu tunjukkan hasil build, demo dua tab dan bukti uji aktual. Jangan publikasi.

Folder aplikasi saat ini berisi aset siap diintegrasikan. Belum ada package.json, lockfile, kode React, build atau server berjalan. Pemasangan dependensi mengikuti kewenangan proyek. Tidak perlu memasang paket untuk memeriksa aset. Dari direktori ini jalankan `node periksa-aset.mjs`. Pemeriksaan awal dilakukan dengan Node v24.13.1.

## Struktur

| Letak | Isi dan cara memakai |
|---|---|
| `antheng-web/public-demo/scene.json` | Manifest utama v10. Model ringan `models/antheng-v10b.glb`, poster `models/antheng-v10.webp` dan enam simpul kontrak. |
| `antheng-web/public-demo/katalog.json` | Gambar, teks alternatif Indonesia, dimensi, ukuran byte, kamera dan posisi pin. Gunakan srcSet dari daftar sources. Poster dan kamera memakai rasio 4:3. |
| `antheng-web/public-demo/images/` | 20 WebP dari 15 sudut. Gunakan pintu, halaman, teras dan indoor sesuai fungsi visual. Lima sudut juga tersedia dalam versi 480 piksel. |
| [Kredit](antheng-web/public-demo/sketchfab/kredit.md) | Enam kendaraan CC BY 4.0, pohon dan permukaan Poly Haven CC0 beserta tautan. Gambar web merupakan turunan format dan ukuran dari render Blender. Keterangan pustaka kerja pada kredit merujuk ke F09 asli. |
| [Reservasi](acuan/integrasi/Reservasi.md) · [Diorama](acuan/integrasi/Diorama.md) | Ketentuan domain dan penampil. Dua JSON simulasi di sampingnya untuk pengujian terkendali. |
| [Matriks](acuan/Matriks-uji.csv) · [Uji geometri](acuan/qa/ray-impor.csv) | 33 skenario web untuk dijalankan terpisah dan 194 sampel geometri. Lihat [bidang pilih](acuan/qa/HIT.png) dan [perbandingan](acuan/qa/banding.jpg). |
| [Inventaris](acuan/berkas-demo.json) | Ukuran dan SHA-256 dari 25 berkas public-demo. Pemeriksa memvalidasi revisi ini. Jika aset berubah, simpan bukti baru untuk revisi baru. |
| `sumber-blender/` | Hanya di folder kerja penuh. Master v10, salinan web v10b, blok v11 serta galeri 58 PNG. Disimpan di luar calon repositori aplikasi. |

Jalankan Vite dari `antheng-web/` setelah implementasi. Pilih `public-demo` sebagai `publicDir` hanya pada mode demo. Pada guide, matikan salinan aset demo. Jangan melayani seluruh folder developing sebagai situs, mendorongnya ke repositori publik atau menampilkan bahan privat pada build guide.

## Jika berpindah perangkat

Arsip ringan menyertakan folder developing tanpa `sumber-blender`. Ekstrak ke ruang Kerja-Antheng privat. Semua aset penampil, kontrak dan alat verifikasi tersedia dalam arsip. Foto acuan, dokumen wawancara, sumber kendaraan mentah dan bukti izin tetap di arsip kerja asal. Untuk pemodelan ulang gunakan sumber Blender di komputer asal.

Data pengamatan, jam, menu, arah jalan, denah dan hak publikasi masih perlu konfirmasi. Dapur, tangga, parkiran, kasir dan ruang indoor penuh tidak dapat dipilih sebagai area reservasi. Penggunaan web aktif tetap memerlukan uji React dan browser.
