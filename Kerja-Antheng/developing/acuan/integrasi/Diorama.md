# Integrasi React dan Three.js

**Acuan.** [Manifest aktif v10](../../antheng-web/public-demo/scene.json) dan [data publik contoh](areas.simulasi.json) adalah kontrak simulasi. Salinan kerja ini mengacu pada GLB v10b dan poster v10 yang sudah tersedia di public-demo. Gunakan juga katalog.json untuk posisi pin.

## Hubungan tampilan

- AreaExplorer menerima daftar dan selectedAreaId. AreaList serta AreaScene memanggil fungsi selectArea(id) yang sama. Detail membaca ID dari keadaan React. Formulir mengikat ID saat ditinjau. Jika pilihan berubah, minta tinjau ulang. Kartu yang sudah dikirim tetap mengikuti ID reservasi.
- Scene mencocokkan area_id di manifest dengan id data area. AREA_A dan AREA_B untuk sorot visual. HIT_A serta HIT_B untuk deteksi klik. LANDMARK_CASHIER hanya patokan. ROOF_MAIN dapat diangkat atau disembunyikan. Jangan memakai nama objek sebagai status keterisian.
- Pengamatan, izin pengajuan dan waktu berasal dari penyimpanan aktif. Perubahan data hanya mengganti label dan sorot. Jangan membangun ulang renderer ketika hitung mundur berganti.

## Alur komponen

1. Render daftar, poster berizin dan tombol Jelajahi 3D. Hanya setelah tombol dipilih, muat modul melalui React.lazy atau import dinamis. Sediakan Suspense dan pembatas error. Tangani kegagalan unduh GLB terpisah dari kegagalan komponen. Jangan menyembunyikan daftar.
2. Gunakan referensi elemen untuk canvas dan kelola pemasangan serta pelepasan dalam satu efek. Sediakan indikator memuat dan tombol kembali. Periksa dukungan renderer, ukuran kontainer dan jalur aset dari base URL Vite.
3. Gunakan GLTFLoader dan validasi node. Kelompokkan bidang pilih pada layer khusus untuk raycaster. Sembunyikan dari kamera render tanpa menonaktifkan pemilihan. Pastikan hanya bidang dalam manifest yang bisa mengeluarkan area_id. Hilangnya satu node mematikan interaksi area itu di model. Daftar tetap berlaku.
4. Dari koordinat pointer relatif bounding rectangle kanvas, hitung x = 2 × (clientX − left) / width − 1 dan y = 1 − 2 × (clientY − top) / height. Abaikan persegi panjang berukuran nol dan gestur seret. Uji pada kanvas di tengah halaman sesudah scroll.
5. Fokuskan kamera ortografis pada batas objek. Batasi OrbitControls agar tidak menembus lantai. Hindari putaran otomatis, tahan sudut depan sebagai preset, sediakan reset dan preferensi pengurangan gerak. Gunakan label DOM yang bisa diakses tanpa mengandalkan warna.
6. Batasi rasio piksel awal sekitar 1,5 pada ponsel sebagai titik uji. Gambar ulang ketika ukuran, kontrol, status atau kamera berubah. Hentikan animasi saat tab tersembunyi. Jika konteks hilang, kembali ke poster dan sediakan coba lagi.
7. Pada pelepasan, hentikan frame, pengamat ukuran, penanganan event dan kontrol. Abaikan penyelesaian pemuatan yang sudah basi. Lepaskan geometri, material, tekstur dan renderer milik scene sesuai kepemilikan, tanpa membuang resource bersama yang masih dipakai.

## Skenario penerimaan

Buka dan tutup lima kali dalam mode pengembangan serta build produksi. Pastikan hanya satu canvas aktif saat viewer terbuka, tidak ada saat ditutup, dan ketukan hanya menghasilkan satu pilihan. Uji rotasi ke arah lain, perubahan orientasi layar, mode hemat data dan perangkat tanpa WebGL. Jika model rusak, Area A masih dapat dipilih lewat daftar dan reservasi aktif tetap ada.

[Rujukan GLTFLoader](https://threejs.org/docs/pages/GLTFLoader.html) · [Raycaster](https://threejs.org/docs/pages/Raycaster.html) · [OrbitControls](https://threejs.org/docs/pages/OrbitControls.html)