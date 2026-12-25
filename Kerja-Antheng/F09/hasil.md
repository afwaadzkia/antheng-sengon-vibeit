# F09 · Produksi aset Antheng Sengon

**Simulasi · Tidak memesan tempat di warung**

25 Desember 2026 WIB · Codex · Master v10, web v10b · Selesai untuk evaluasi aset privat

## Masukan dan keputusan

[Blok v11 dan 46 referensi di F03](../F03/hasil.md), [pemeriksaan F08](../F08/hasil.md), [koreksi pengguna U1–U11](../F08/koreksi-model.md) dan [sumber bahan serta kendaraan](sketchfab/kredit.md) menjadi acuan. Tidak ada ukuran F02 atau persetujuan untuk publikasi. Foto sebagian muka serta sketsa mengarahkan urutan ruang, akses miring, batas dapur dan gerak turun dari kasir ke selasar. Verifikasi lapangan masih parsial.

Sesuai koreksi pengguna, pondasi depan ditinggikan dan area semi-indoor diberi penutup. Atas permintaan detail tambahan, Codex merancang penataan ruang tamu, menggeser bukaan ke sela kelompok tempat duduk serta menambah kabinet, lampu, panel, perlengkapan meja dan tanaman. Pengaturan ini dapat dikoreksi lewat koleksi SIMULASI. Tidak ada pengesahan skala, jenis pohon, alat di ruang privat, kapasitas, kendaraan di lokasi atau dekorasi. Belum ada tinjauan manusia terhadap keluaran v10.

## Berkas dan cara tinjau

- Buka [master](antheng-final-v10.blend) di Blender 5.2 LTS. Kamera tersimpan CAM_ISO. Gunakan CAM_NUANSA untuk ruang dalam. Koleksi ATAP - tampilkan atau sembunyikan mengendalikan penutup. Panduan, parameter dan prosedur menjalankan [generator](src/build_antheng.py) ada di [laporan ekspor](laporan-ekspor.md).
- Tinjau [galeri per area](galeri.md) dan [perbandingan master dengan GLB](qa/banding.jpg). [Salinan ringan](antheng-web-v10b.blend) memuat koreksi alas kursi.
- Ekstrak [paket penampil](antheng-web-v10b.zip) ke folder privat. Isinya [manifest](scene.json), [GLB](models/antheng-v10b.glb), [poster WebP](models/antheng-v10.webp) dan [kredit](sketchfab/kredit.md). Hanya dua area ilustratif memiliki bidang pilih. Kasir merupakan patokan. Ruang dalam dan servis tidak diberi bidang pilih baru.

## Bukti

Windows · Blender 5.2.0 LTS · Blender MCP · Cycles OptiX · RTX 3050 6 GB

| Tugas | Hasil diharapkan | Hasil aktual | Status | Bukti privat |
|---|---|---|---|---|
| Buka ulang | Berkas berdiri sendiri | Blok, master dan salinan web dibuka dari proses bersih. Semua 72 citra master tertanam | Lulus | [Log](qa/final10.log), [citra](qa/tekstur10.json) |
| Ruang tambahan | Jalur sampel kosong dan alas menapak | 66 lintasan bebas, 52 alas tepat setelah koreksi web v10b pada dua mesh | Lulus | [Hasil](qa/interior10.json) |
| Penutup | Kolom tetap saat penutup bergerak | 185 turunan ikut induk, delapan titik dinaungi dan dua terbuka | Lulus | [Gerak](qa/gerak-atap.json), [tinggi](qa/arah.json) |
| Seleksi dan impor | Dua ID terpisah, kasir tidak dipilih | 114/114 master dan web, 194/194 impor | Lulus | [Berkas impor](qa/impor-v10b.blend), [sinar](qa/ray-impor.csv) |
| Anggaran dan poster | ≤3 MB, poster 4:3 | 2.676.140 byte, poster 1600 × 1200, uji statis 320 dan 390 piksel | Lulus | [Ukuran dan hash](qa/berkas.json), [paket](qa/paket10b.json) |
| Penampil F10 | Interaksi dan kinerja perangkat | Aplikasi penampil tidak tersedia dalam paket acuan | Belum diuji | [Rencana F10](laporan-ekspor.md) |

[Daftar Q01–Q19](qa/Q01-Q19.csv) · [Log revisi](qa/Log-AI.csv) · 18 lulus, 0 gagal akhir, 1 belum diuji. Hasil uji aset tidak mengesahkan kondisi lapangan. Versi web menyederhanakan tajuk, material kendaraan dan detail dekat. Jumlah pemakaian primitif masih perlu diuji pada ponsel.

## Instruksi untuk sesi berikut

Pada F10, buka scene.json dari paket di penampil uji privat saat tersedia. Mulai dengan poster dan dua pilihan teks. Uji gerak ROOF_MAIN, sorot area dan seluruh titik negatif sesuai laporan. Untuk F08 prioritaskan foto siang dari tempat aman yang memuat kedua ujung atap, gerbang, pagar dan parkir. Ukur satu bentang serta turunan, lalu cocokkan pintu ruang tamu dan batas dapur. Pertahankan nomor versi baru untuk koreksi sesudah survei.
