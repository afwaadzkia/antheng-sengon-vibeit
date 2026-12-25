# Panduan produksi Blender • Diorama Sengon

**Tujuan visual.** Pengunjung melihat perbedaan ruang terbuka, tempat berteduh dan patokan kasir dari atas. Bentuk disederhanakan agar mudah dibaca pada layar ponsel. Jadikan jalur antarruang sebagai fokus. Posisi yang belum pasti diberi label ilustrasi. Lihat [sumber visual](../07-Referensi/Panduan.md) dan [daftar objek](Objek.csv).

## A. Persiapan dan batas bukti

Buka versi Blender yang tersedia dan periksa adegan aktif. Buat berkas kerja baru milik Antheng tanpa menimpa pekerjaan lain. Catat versi Blender, tanggal dan sumber foto. Tandai setiap keputusan dengan status **terukur**, **terlihat**, atau **dugaan**. Simpan ID referensi bersama objek atau dalam daftar. Jangan mengukur seluruh tapak dari satu foto perspektif.

| Pertanyaan visual | Mulai dari | Periksa silang | Tunda sampai survei |
| --- | --- | --- | --- |
| Bagaimana susunan halaman? | TT-H01, H02 | TT-H03, H04, IG-R07 | Lebar dan batas tanah |
| Di mana jalur teras? | TT-T01, T03 | TT-T02, T04, T06 | Hubungan plafon, perbedaan level |
| Di mana patokan kasir? | TT-K01, K03 | TT-K02, K06 | Arah menuju pintu |
| Bagaimana tampak depan? | TT-D01, D02, D03 | IG-R09 dan IG-P08 hanya pembanding | Kedua ujung fasad, pintu utama, bangunan tetangga |
| Apa yang membuat gerai khas? | TT-B01, B02, B03 | TT-H07, K05 | Izin pemakaian tulisan serta logo |

Semua kode tanpa awalan dalam satu kelompok mengikuti awalan sebelumnya. IG-P adalah proses pembangunan. Foto TT-H03 menampilkan tanda dari sisi halaman. Jangan memindahkan tulisan itu ke jalan hanya karena dapat terlihat di foto.

## B. Bentuk dasar sebelum survei • F03

1. Gunakan unit metrik. Buat origin lokal di tengah akses sementara pada bidang tanah. Gunakan +Z ke atas dan nyatakan +Y sebagai arah masuk yang diasumsikan. Orientasi ini konvensi kerja. Tandai ukuran sementara pada catatan, lalu cocokkan dengan hasil ukur.
2. Kelompokkan objek dalam Site, Architecture, Furniture, Plants, Guide, Pick, Camera dan Ref_Private. Matikan Ref_Private saat render dan ekspor. Pertahankan kelompok atap tersendiri supaya dapat disembunyikan tanpa menghilangkan kolom.
3. Bentuk dulu bidang halaman, dua massa teras, lantai dan volume konter. Sisakan jalur kaki. Posisikan satu keluarga kolom dan penanda pohon. Bandingkan siluet dari kamera sejajar mata dengan H01, H02, T03 dan K01 sebelum menambah dekorasi.
4. Gunakan pengulangan untuk baris bangku serta meja. Hindari menyimpulkan kapasitas berdasarkan jumlah objek. Gunakan dua area contoh A dan B agar alur pilihan dapat diuji. Sediakan titik kasir nonreservasi. Jangan menambah area biliar, PlayStation, fasilitas, atau pintu yang belum dipastikan.
5. Siapkan kamera ortografis dari sudut serong sekitar 45° terhadap denah dengan elevasi awal sekitar 35°. Sesuaikan sampai jalur, batas atap dan kasir terbaca. Buat satu kamera depan dan satu dari ambang pintu. Simpan file antheng-blockout-v01.blend, tiga pratinjau dan daftar ketidakpastian.

## C. Setelah kunjungan • F08 dan F09

- Petakan nomor survei pada kamera dan arah foto. Skala ulang modul berdasarkan ukuran ujung-ke-ujung yang cocok. Catat selisih foto dengan bentuk awal. Bila belum ada ukuran, pertahankan status ilustrasi serta hindari ukuran pasti.
- Susun kaki meja dan bangku sebagai bentuk sederhana. Beri bevel tipis pada siluet penting. Buat satu objek dasar per jenis dan gunakan salinan tertaut. Periksa hasil ekspor agar pengulangan tidak menambah ukuran secara berlebihan.
- Bedakan kerikil, paving, beton, baja gelap, kayu hangat dan aksen kuning melalui warna serta kekasaran. Simulasikan kerikil dengan tekstur buatan tim, tanpa memodelkan tiap batu. Hindari penggunaan foto pihak ketiga sebagai tekstur. Gunakan material PBR sederhana. Panggang detail prosedural yang perlu dibawa ke penampil web.
- Buat pencahayaan lembut untuk poster dengan bayangan yang menunjukkan perbedaan level. Periksa lagi di penampil web karena hasil render Blender dan penampil dapat berbeda. Simpan sumber cahaya dan kamera editorial di file kerja.
- Gunakan satu objek mesh sederhana per area sebagai bidang pilih. Namai persis HIT_A dan HIT_B. Pisahkan dari objek yang terlihat. Selain itu gunakan nama AREA_A, AREA_B, ROOF_MAIN dan LANDMARK_CASHIER. Jangan menambahkan akhiran .001 pada node kontrak. Cocokkan dengan manifest. Jika area aktual berbeda, ubah manifest, data, daftar dan uji dalam satu revisi.

## D. Pemeriksaan ekspor

1. Simpan sumber revisi baru. Periksa transformasi objek, skala, normal, UV dan jalur tekstur. Ekspor objek yang diperlukan sebagai glTF 2.0 biner ke antheng-v01.glb. Pastikan mesh pilihan ikut diekspor, tidak tertanam gambar referensi dan tidak ada material eksternal yang hilang.
2. Uji impor ulang di adegan terpisah dan di penampil aplikasi. Catat ukuran file, jumlah segitiga yang dilaporkan penampil, tekstur terbesar, node hilang, perubahan orientasi dan foto layar. Verifikasi ketinggian dan orientasi setelah perpindahan sumbu. Gunakan batas objek untuk mengatur kamera pada browser.
3. Sasaran internal GLB ≤3 MB, batas uji 5 MB. Mulai dengan tekstur 512–1024 px. Kurangi detail di luar siluet, jumlah material dan ukuran tekstur sebelum memakai kompresi yang membutuhkan pemuat tambahan. Bila tetap berat atau rusak, pakai poster dan daftar.
4. Sediakan poster antheng-v01.webp dalam rasio 4:3 yang sesuai dengan sudut awal. Periksa ukuran ponsel, transparansi dan teks ilustrasi pada halaman. Verifikasi bahwa penanda kasir tidak bisa mengajukan reservasi.

**Serah terima.** Sumber .blend tetap privat. Salin hanya aset final berizin ke web. Berikan manifest revisi, poster, GLB, daftar sumber dan hasil pemeriksaan. Jika alat belum tersedia, laporkan file yang belum tercipta.

[Rujukan ekspor glTF Blender](https://docs.blender.org/manual/en/latest/addons/scene_gltf2.html) · [Kontrak React](../04-Integrasi/Diorama.md)