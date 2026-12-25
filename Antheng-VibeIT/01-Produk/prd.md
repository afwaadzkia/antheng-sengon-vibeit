# Kebutuhan produk | Landing page Warkop Antheng Sengon

**VibeIT 2026 · Draf 0.3 · 25 Desember 2026 · Usulan reservasi 15 menit untuk validasi Antheng**

[Desain dan konten](design.md) · [Arsitektur dan pengujian](techstack.md) · [Riset pembanding](#riset-pembanding)

## Lingkup rilis 0.3

Pertanyaan utama pengunjung adalah “Kalau berangkat sekarang, bisa duduk bareng di mana?” Uji apakah panduan visual membantu memilih area dan apakah staf bisa menyisihkan tempat selama perjalanan. Pilihan produk ini masih perlu diuji di Sengon. Gunakan data simulasi di lingkungan demo sampai ada bukti kebutuhan dan persetujuan operasional.

**Implementasi untuk lomba.** React dan Vite menampilkan landing page serta tampilan staf simulasi lokal. Dua tab di profil peramban dan alamat asal yang sama berbagi data di satu perangkat. Peran demo hanya menjelaskan alur. Kriteria yang menyebut login staf, kewenangan, server atau penggunaan lintas perangkat menjadi syarat pilot sungguhan. Akses berbasis peran belum dibuktikan oleh demo.

**Diorama interaktif.** Tim membuat miniatur isometrik di Blender. Pengunjung dapat membuka penjelajah 3D untuk memahami hubungan antarruang, lalu mengetuk area untuk melihat foto asli dan status dari staf. Versi pertama memakai daftar dan ilustrasi ringan. Jaga agar seluruh alur tetap selesai jika model tak dapat dimuat. Lihat [panduan Blender](../03-Blender/Produksi.md) dan [integrasi web](../04-Integrasi/Diorama.md).

| ID | Manfaat | Kriteria penerimaan tambahan |
| --- | --- | --- |
| V01 | Mengenali letak area | Ketukan pada model dan daftar memilih ID sama. Kasir hanya menjadi patokan. Nama, arah, dan bentuk belum dikonfirmasi diberi label simulasi atau disembunyikan. |
| V02 | Membandingkan pilihan tanpa kehilangan konteks | Foto, label, jam cek dan kelayakan pengajuan berasal dari data area yang sama. Memuat model, menutupnya atau berganti orientasi tidak mengirim permintaan. |
| V03 | Memakai jalur ringan | Pengunjung dapat menuntaskan tugas dari daftar saat model belum diunduh, gagal dimuat, atau gerak dikurangi. |
| V04 | Membuktikan kegunaan 3D | Bandingkan tugas mencari area lewat daftar dan lewat diorama. Catat waktu, salah pilih dan bantuan. Bila menghambat, utamakan daftar dan tawarkan pratinjau opsional. |

**Batas bukti.** Foto dan sampul video mendukung rekonstruksi bentuk. Foto ramai saja tidak membuktikan orang pulang, permintaan reservasi, kapasitas pasti atau persetujuan staf. Sumber peta di bagian riset merupakan catatan historis tentang informasi gerai. Jangan gunakan citra peta sebagai acuan bentuk bangunan.

## Keputusan produk

> “Kalau kami berangkat sekarang, bisa duduk bareng saat sampai?”

**Usulan utama** — pengunjung memilih area di landing page Antheng Sengon, mengisi jumlah orang dan perkiraan waktu tiba, lalu meminta staf menyisihkan tempat. Setelah staf memeriksa ruang dan memasang tanda “Dipesan”, staf menyetujui permintaan. Sejak persetujuan tercatat, rombongan punya **15 menit** untuk datang dan menunjukkan kode di kasir.

Laporan kepadatan membantu memilih area saat ini. Selama perjalanan, kepastian tempat bergantung pada kesediaan staf menjaga kursi yang sudah mereka konfirmasi. Staf hanya memantau per area. Pengunjung tidak memilih nomor meja. Foto area, rincian porsi, harga dan rute tetap dapat dilihat tanpa akun.

**Status saat ini** — konsep dipilih tim untuk prototipe. Persetujuan Antheng atas layanan, kuota, alur kerja dan jam penerimaan masih perlu dikonfirmasi. Gunakan simulasi berlabel sampai pengelola menyetujui uji nyata. Nama produk tetap terbuka.

### Satu contoh kunjungan

| Waktu WIB | Yang terjadi |
| --- | --- |
| 18.40 | Empat orang memilih Area A dan memperkirakan perjalanan 10 menit. Permintaan masuk. Belum ada kursi yang dijanjikan. |
| 18.41 | Petugas melihat empat kursi yang bisa dipakai bersama, memasang tanda, lalu menyetujui. Layar pengunjung menampilkan kode dan batas kedatangan 18.56 WIB. |
| 18.51 | Pengunjung menunjukkan kode. Staf mencocokkan kode, menandai **Sudah tiba** dan mengantar rombongan ke area. |
| 18.56 | Jika belum tercatat tiba, hak atas tempat berakhir otomatis. Staf melepas tanda dan memeriksa ulang area sebelum membuka kesempatan berikutnya. |

## Aturan reservasi

**Durasi inti** adalah 15 menit sejak staf menyetujui. Usulan awal lain di bawah ini sengaja dibatasi agar bisa dicoba dengan satu petugas. Sesuaikan setelah wawancara.

| Keputusan | Perilaku versi uji |
| --- | --- |
| Kapan bisa mengajukan | Staf membuka penerimaan. Area aktif, berstatus Longgar atau Terbatas dengan laporan segar dan tidak memiliki permintaan berjalan. Staf tetap harus mengecek tempat fisik. |
| Ukuran dan waktu tempuh | Usulan 1–4 orang dan perkiraan tiba 1–15 menit dari sekarang. Jika terlalu jauh, sarankan mengajukan saat lebih dekat. Tidak ada pilihan jadwal untuk nanti. |
| Selama menunggu | Maksimal 2 menit sejak permintaan masuk. Batasi satu permintaan menunggu atau satu reservasi disetujui per area, serta satu permintaan berjalan per sesi pengunjung. Menunggu hanya memblokir permintaan daring kedua. |
| Keputusan staf | Setujui setelah menandai tempat yang cukup bagi seluruh rombongan. Jika tidak memungkinkan, tolak dengan alasan singkat. Jangan menggeser tamu yang sudah duduk atau mengabaikan antrean di lokasi. |
| Setelah disetujui | Kode dan batas tiba tampil hanya untuk pemohon dan staf. Hitung mundur 15 menit tetap berjalan ketika halaman ditutup. Tidak ada perpanjangan otomatis. |
| Saat tiba | Petugas memeriksa kode dan mencatat kedatangan sebelum batas waktu. Kode berlaku sekali. Selesainya reservasi tidak berarti kursi langsung kosong. |
| Pembatalan dan kedaluwarsa | Pengunjung dapat membatalkan selama menunggu atau setelah disetujui. Jika sudah ada tanda, petugas harus melepasnya. Cek ulang kondisi sebelum area menerima permintaan baru. |
| Saat kasir sibuk | Jeda penerimaan baru. Permintaan sebelumnya tetap bisa diproses sampai tenggat. Reservasi yang telah disetujui tetap dihormati. Jika area mendadak tak dapat digunakan, staf memberi alasan pembatalan dan membantu mencari alternatif. |
| Batas layanan | Tanpa uang muka, pembayaran, pemesanan makanan, akun pengunjung, atau pemilihan meja individual. Status diperiksa di halaman yang sama. Tidak ada janji notifikasi WhatsApp. |

**Tiga waktu yang terpisah.** Laporan kepadatan berlaku 10 menit. Permintaan menunggu jawaban maksimal 2 menit. Reservasi disetujui berlaku 15 menit sejak persetujuan, sekalipun informasi area kemudian kedaluwarsa. Batas 10 dan 2 menit merupakan usulan uji.

## Bukti khusus Sengon

| Temuan | Kekuatan dan batas bukti | Tindakan |
| --- | --- | --- |
| Saat diperiksa, [beranda publik](https://anthengwarkop.vercel.app/) menulis alamat Sengon, tetapi [tombol petanya](https://maps.app.goo.gl/5Zv6FoRAHFbTaiof7) membuka Jl. Garuda No. 10. [Galeri](https://anthengwarkop.vercel.app/galeri.html) menyebut Tambak Beras. | Ketidaksesuaian bisa diuji ulang. Pemilik situs dan frekuensi salah arah belum diketahui. | Periksa pin bersama staf, gunakan satu tujuan untuk semua tombol dan usulkan koreksi sumber lama ke pengelolanya. |
| [Maps Sengon][maps] menampilkan Ote-Ote dan Tahu Cabe Garam pada kategori camilan, sedangkan [daftar harga daring][menu] memuat Pisang Goreng yang tidak terlihat di daftar camilan Maps saat dicek. | Dua daftar berbeda. Belum diketahui daftar mana yang mutakhir. | Cocokkan tiap item dengan daftar fisik dan persetujuan kasir. Jangan mencampur kedua sumber. |
| Di ulasan Maps ada pengunjung yang mengira salah satu menu telur memakai lauk cumi, lalu mendapati bentuk penyajiannya berbeda dari dugaan. Pengalaman tentang porsi juga beragam. | Contoh nyata kesenjangan ekspektasi. Resep dan porsi sebenarnya harus dikonfirmasi dapur. | Sertakan foto satu sajian utuh, nama komponen, ukuran bila baku dan harga per varian. Mulai dengan item yang paling sering ditanyakan. |
| [Akun Antheng Jombang](https://www.instagram.com/warkopantheng.jbg/reel/DhJRGBuSz-h/) pernah melaporkan kondisi padat saat hujan. Sebagian pengulas justru merasa kursinya banyak. | Kepadatan bergantung situasi. Belum ada pengukuran jumlah tamu yang batal datang. | Bedakan informasi permanen seperti atap dengan kondisi terakhir menurut staf. Uji saat jam biasa dan ramai. |
| Ulasan tentang Wi-Fi beragam. Pencarian kata “colokan” di ulasan tidak memberi hasil saat diperiksa. | Tidak cukup bukti untuk menetapkan kebutuhan colokan sebagai masalah utama. | Tampilkan hanya fasilitas yang benar-benar diperiksa. Jangan membuat janji kecepatan internet. |
| Nomor admin [Instagram](https://www.instagram.com/warkopantheng.jbg/) berbeda dari kontak beranda. Profil Instagram dan Maps mencantumkan buka 24 jam. | Kontak khusus Sengon dan jam pengecualian belum dikonfirmasi langsung. | Minta kontak publik resmi dan jam hari libur. Sembunyikan data yang belum disetujui. |

**Cara membaca riset.** Pemeriksaan situs, Instagram dan profil Maps dilakukan pada 24 Desember 2026. Topik dan pencarian kata di ulasan digunakan untuk menemukan contoh kejadian. Jumlah hasil pencarian tidak mewakili persentase keluhan. Ulasan diparafrasekan tanpa identitas pengunjung. Keterangan kemampuan staf berasal dari tim. Belum ada wawancara langsung dengan pengelola oleh penyusun dokumen. Kekhawatiran tempat penuh saat tiba berasal dari diskusi tim. Frekuensinya dan permintaan pelanggan atas reservasi singkat masih harus dibuktikan.

## Mengapa konsep ini dipilih

| Alternatif | Bukti kebutuhan lokal | Beban staf | Keputusan |
| --- | --- | --- | --- |
| Foto isi dan porsi beserta harga | Ada perbedaan menu dan ekspektasi pengunjung | Rendah setelah pendataan | Inti halaman |
| Reservasi 15 menit menurut area | Risiko kondisi berubah selama perjalanan. Kemauan staf menjaga kursi belum diuji. | Sedang hingga tinggi | Fitur utama prototipe, diuji dengan pengelola |
| Panduan area dan laporan kepadatan | Ada kejadian padat. Staf bisa memantau area. | Sedang | Jalur dasar jika reservasi belum dapat dilayani |
| Pemilihan meja tertentu atau reservasi terjadwal | Staf tidak memantau meja satu per satu | Sangat tinggi | Di luar lingkup |
| Diorama per area | Hubungan ruang lebih mudah diperlihatkan, masih perlu uji tugas | Perlu pembaruan bila tata letak berubah | Buat bentuk dasar sekarang. Sajikan sebagai opsi setelah diuji. |
| Filter harga dan simulasi kombinasi | Banyak variasi harga, kendala keuangan belum terbukti | Rendah bila data konsisten | Kategori dan harga dulu, uji filter berikutnya |
| Pesan dan bayar dari meja | Keluhan waktu tunggu belum membuktikan kebutuhan pemesanan daring | Membutuhkan integrasi dapur dan kasir | Keluarkan |
| Tampilan pagi hingga malam, kuis rasa, pembagian tagihan | Belum ada bukti tugas ini sulit dilakukan di Sengon | Beragam | Simpan sebagai ide lanjutan |

## Tugas dan kriteria penerimaan

| ID | Tugas pengguna | Hasil yang harus bisa diuji |
| --- | --- | --- |
| L01 | Pendatang baru mengenali Sengon | Nama gerai, alamat dan rute terlihat tanpa login atau tur. Semua tombol rute menuju pin yang sama. |
| A01 | Pengunjung memilih lokasi duduk | Penanda foto dan daftar teks membuka detail area yang sama, termasuk patokan dari pintu, naungan dan fasilitas terverifikasi. |
| A02 | Rombongan memeriksa kepadatan | Status setiap area punya label, waktu cek WIB dan keterangan bahwa kondisi bisa berubah. Data lama, belum ada, atau gagal dimuat tidak dianggap longgar. |
| S01 | Staf memperbarui satu area | Dari tampilan staf, satu ketukan pada pilihan status menyimpan laporan untuk area itu. Ada tanda berhasil, cara memperbaiki kesalahan, dan pesan bila gagal. Pembaruan satu area tidak menyegarkan area lain. |
| R01 | Pengunjung mengajukan | Area, jumlah orang dan estimasi tiba terlihat sebelum kirim. Pengiriman ganda tidak membuat dua permintaan. |
| R02 | Staf memutuskan | Hanya petugas berwenang dapat menerima atau menolak. Persetujuan membutuhkan konfirmasi tempat sudah ditandai. Waktu menunggu tidak memotong 15 menit. |
| R03 | Pengunjung menuju gerai | Ada kode, nama area, jumlah orang, batas WIB, hitung mundur, tombol rute dan tindakan batal. Muat ulang di sesi yang sama memulihkan status yang benar. |
| R04 | Staf mencatat kedatangan | Kode benar dapat dipakai satu kali sebelum tenggat. Setelah ditolak, dibatalkan atau kedaluwarsa, kode tidak berlaku. |
| R05 | Staf mengelola ketersediaan | Jeda menghentikan permintaan baru. Tidak ada reservasi ganda. Kursi yang dilepas atau ditempati perlu diperiksa sebelum area dibuka lagi. |
| M01 | Pengunjung memahami satu sajian | Kategori menampilkan nama dan harga per varian. Detail unggulan memperlihatkan satu sajian utuh, komponen dan keterangan porsi yang disetujui dapur. |
| M02 | Pengunjung menghindari salah asumsi | Daftar parsial berjudul “Pilihan menu”. Tertera tanggal pemeriksaan harga dan anjuran cek ketersediaan dengan kasir. Tidak ada klaim stok atau waktu tunggu langsung. |
| D01 | Pengelola menjaga ketepatan data | Setiap aset dan data publik punya izin, sumber, tanggal cek serta penanggung jawab. Data simulasi tidak ditampilkan sebagai kondisi warung. |

### Usulan bahasa status area

| Status | Saat staf memilihnya | Arti bagi pengunjung |
| --- | --- | --- |
| Longgar | Terlihat beberapa pilihan tempat duduk terpisah yang masih bisa dipakai | Ada beberapa pilihan saat dicek |
| Terbatas | Terlihat sedikit tempat tersisa atau kursi terpencar | Rombongan mungkin perlu berpencar |
| Penuh | Tidak terlihat tempat duduk yang dapat digunakan | Pertimbangkan area lain |
| Tidak digunakan | Staf sedang menutup area, misalnya akibat hujan | Hindari area ini sampai ada kabar baru |
| Belum ada info terbaru | Otomatis ketika belum dicek, usia laporan mencapai 10 menit, atau data tidak dapat dimuat | Tanyakan langsung jika perlu kepastian |

Batas **10 menit** dan pembaruan tampilan tiap **30 detik** adalah usulan uji coba. Membaca halaman tidak memperbarui waktu observasi. Saat kondisi tetap sama, staf boleh mengetuk status yang sama setelah melihat ulang area. Tidak ada pembaruan otomatis atas nama staf. Saat semua area kedaluwarsa, hilangkan ringkasan kepadatan dan tetap tampilkan panduan ruang.

## Validasi bersama Antheng

Gunakan daftar ini saat menemui pengelola. Tulis jawaban, peran narasumber, tanggal dan keputusan di kolom terakhir. Keputusan operasional masih terbuka.

| Hal yang ditanyakan | Yang ingin dipastikan | Jawaban Antheng |
| --- | --- | --- |
| Kapan terakhir tamu menanyakan kursi dari rumah atau batal karena penuh? | Contoh kejadian dan frekuensi sebenarnya | Belum ditanyakan |
| Siapa yang bisa mengecek, memasang tanda, menyambut tamu dan melepas tanda? | Penanggung jawab setiap giliran, termasuk saat hujan | Belum ditanyakan |
| Apakah 15 menit cukup, kapan mulai menghitung, bagaimana jika tamu mengantre di kasir? | Kebijakan kedatangan, keterlambatan dan perlakuan adil bagi tamu langsung | Belum ditanyakan |
| Area mana yang boleh dipesan? Berapa orang, kuota dan jam layanannya? | Uji usulan satu rombongan per area, maksimal empat orang | Belum ditanyakan |
| Bisakah staf menjawab dalam dua menit? Kapan harus menjeda? | Ketersediaan perangkat, koneksi dan beban kerja | Belum ditanyakan |
| Bagaimana jika tamu batal, tidak datang atau area harus ditutup? | Kapan tanda dilepas, cara menghubungi tamu dan kebijakan pengganti | Belum ditanyakan |
| Apakah kode tanpa nama atau nomor telepon sudah cukup? | Kebutuhan data minimum dan izin demonstrasi | Belum ditanyakan |

### Uji lapangan yang diusulkan

1. **Minta izin.** Temui pengelola atau kasir. Minta persetujuan untuk mencatat pengalaman, memotret tempat dan menyajikan hasil secara publik. Hindari wajah pelanggan, layar kasir dan data transaksi.
2. **Uji masalah dengan tiga pengunjung.** Tanyakan “Terakhir datang ramai-ramai, bagaimana mencari tempat?”, “Apa yang baru kamu ketahui setelah antre?” dan “Pernah dapat menu yang berbeda dari bayanganmu?” Minta contoh terakhir sebelum memperlihatkan rancangan.
3. **Amati pekerjaan staf.** Tanyakan siapa yang bisa melihat setiap area, kapan kondisi berubah dan apa yang biasanya ditanyakan tamu. Jika area belakang tidak terlihat, tunggu laporan staf yang mengeceknya.
4. **Uji manual dua kali 30 menit.** Gunakan kertas berisi nama area dan empat pilihan status pada jam biasa dan ramai. Seorang pengamat mencatat kondisi secara mandiri tiap lima menit. Bandingkan dengan laporan staf dan waktu yang mereka perlukan. Jangan mencatat identitas tamu.
5. **Siapkan konten.** Verifikasi foto pintu masuk, patokan, dua atau lebih area bila memang ada, serta sekitar enam sajian prioritas. Minta dapur mendeskripsikan apa yang termasuk dalam setiap porsi. Sesuaikan jumlah dengan data yang benar-benar tersedia.
6. **Latihan dua peran.** Dengan izin staf, gunakan tanda simulasi dan dua tab pada satu perangkat untuk mencoba permintaan diterima, ditolak, batal, tidak dijawab serta terlambat. Catat waktu respons, kesesuaian jumlah kursi, antrean yang terpengaruh dan apakah tanda dilepas. Libatkan peserta uji yang setuju. Jangan mengambil kursi pengunjung sungguhan tanpa izin.

### Keputusan lanjut atau tunda

Target berikut adalah ambang internal awal untuk menguji kelayakan. Tidak ada hasil lapangan yang diklaim sudah tercapai.

- **Reservasi** — minta lima peserta mencoba proses sampai tiba atau batal. Target awal 5/5 paham bahwa menunggu belum berarti diterima, 4/5 menemukan batas tiba tanpa bantuan, dan tidak ada satu pun persetujuan ganda atau persetujuan tanpa tempat fisik. Periksa apakah petugas bisa merespons dalam dua menit sambil melayani pelanggan.
- **Peluncuran** — jika pengelola menyetujui penahanan kursi dan latihan berhasil, lanjutkan pilot terbatas. Bila staf hanya bisa melaporkan kondisi, rilis panduan area dan menu dengan reservasi dinonaktifkan. Bila laporan juga tidak terjaga, rilis panduan foto dan menu saja.
- **Operasional** — usulkan peluncuran status jika minimal 80% pengamatan berpasangan memiliki laporan segar, minimal 90% laporan segar sesuai pengamatan dan tidak ada area penuh ditampilkan longgar. Target median waktu pembaruan maksimal lima detik setelah masuk. Bila hasil rendah, kurangi jumlah area atau sembunyikan status dinamis.
- **Kemudahan** — minta lima pengguna membandingkan kanal lama dan prototipe dengan urutan bergantian. Target 5/5 membuka Sengon, 4/5 mengenali informasi kedaluwarsa, 4/5 memilih area dengan alasan yang sesuai dan 4/5 menyebut isi serta harga satu sajian dalam 20 detik. Catat waktu, kesalahan dan bantuan. Tandai tugas yang tak tersedia sebagai N/A.
- **Kejujuran demo** — bila belum diuji di warung, beri label “Simulasi” pada data contoh dan laporkan keterbatasannya. Jangan mengklaim antrean atau keluhan berkurang tanpa pengukuran sebelum dan sesudah.

## Jadwal dan kesiapan lomba

| Desember 2026 | Penanggung jawab | Hasil |
| --- | --- | --- |
| 25–26 | Riset, desain dan 3D | Inventaris bukti, jadwal wawancara, kontrak area, bentuk dasar Blender dan kerangka aplikasi terpisah |
| 27 | Web dan 3D | Halaman, status dan alur simulasi dua tab. Kalibrasi aset sementara. |
| 28 | Tim lapangan | Jika ada akses, validasi masalah, area, izin aset, menu, fasad dan alur fisik. Jika tertunda, tetap simulasi. |
| 29 | Integrasi dan uji | GLB atau gambar cadangan, uji dua tab, batas waktu, konflik dan keputusan pilot |
| 30 | Seluruh tim | Demo, repositori publik khusus karya, poster dan surat |
| 31 | Ketua tim | Uji akses tanpa login, pindai QR dan kirim formulir. Target internal 18.00 WIB |

Menurut *E-GuideBook VibeIT 2026*, hlm. 01 dan 04–10, batas resmi **31 Desember 2026 pukul 23.00 WIB**. Peserta wajib hadir di UII Yogyakarta pada **7 Januari 2027**. Ikuti perubahan resmi panitia bila ada.

- [ ] **Tema 15%** — jelaskan satu masalah dengan bukti yang diizinkan pengelola.
- [ ] **Fungsionalitas 25% dan UI/UX 15%** — peragakan tugas di ponsel, termasuk pemulihan saat terjadi kesalahan.
- [ ] **Kreativitas 25%** — perlihatkan bagaimana fitur yang dipilih mempermudah tugas yang tadinya sulit.
- [ ] **Vibe coding 20%** — simpan contoh instruksi AI, keluaran awal, koreksi manusia dan bukti uji ulang. Jaga data wawancara tetap privat.
- [ ] Poster PDF maksimal 10 MB memuat logo UII dan sekolah di kiri atas, foto dan nama anggota, identitas tim, sekolah serta anggota di kiri bawah, QR GitHub dan YouTube di kanan bawah.
- [ ] Video YouTube 3–5 menit dibuka dengan identitas tim, anggota, sekolah dan kedua logo. Jelaskan masalah, gambaran karya serta demo lengkap.
- [ ] GitHub publik berisi sumber karya dan deskripsi. Pastikan tautan sama dengan QR, lengkapi [surat pernyataan](https://bit.ly/TemplatePernyataanVibeIT) lalu kirim satu [formulir tim](https://bit.ly/PengumpulanKarya_VibeIT). Simpan bukti pengiriman.

### Batas panel internal

Guidebook hlm. 04 mewajibkan karya berupa landing page UMKM dan memperbolehkan pilihan alat. Halaman utama memuat informasi usaha, pratinjau area, menu, lokasi dan formulir reservasi. Layar staf pada demo memakai tab simulasi. Pada layanan sungguhan, panel petugas harus terpisah dari akses publik. Belum ada persetujuan khusus panitia tentang panel atau reservasi. Hlm. 14 memberi ruang bagi panitia untuk menetapkan ketentuan tambahan.

Jika perlu kepastian tertulis, gunakan pertanyaan berikut.

> “Karya utama kami satu landing page UMKM yang bisa diakses tanpa login. Bolehkah kami menyertakan formulir reservasi singkat 15 menit setelah staf menyetujui, dengan satu tab simulasi staf untuk memperbarui kondisi area dan mencatat kedatangan? Tidak ada transaksi pembayaran.”

## Riset pembanding

Dibaca untuk memilih pola yang bisa diuji di Sengon. Studi kedai lain memberi konteks lokal, sementara halaman produk menjelaskan cara fitur bekerja. Keduanya tidak membuktikan permintaan pelanggan Antheng.

### Lima studi di Jombang

| Objek dan sumber | Hal yang relevan | Implikasi untuk survei |
| --- | --- | --- |
| [Eazy Coffee](https://repository.itebisdewantara.ac.id/1929/) | Studi preferensi 100 responden memasukkan fasilitas dan harga promosi. | Tanyakan prioritas tamu tanpa mengasumsikan semua datang untuk bekerja. |
| [Coffee Culture](https://repository.itebisdewantara.ac.id/2025/) | Pilihan menu, variasi harga, rasa dan pelayanan masuk dalam faktor yang dianalisis. | Uji apakah nama, harga dan isi sajian sudah menjawab pertanyaan. |
| [D’Jombang Café](https://repository.itebisdewantara.ac.id/2040/) | Fasilitas, kenyamanan, layanan, variasi menu dan kualitas produk muncul dalam hasil analisis. | Uji tugas memilih tempat dan menu secara terpisah. |
| [Toko Kopi Epidemi](https://repository.itebisdewantara.ac.id/6181/) | Studi membahas hubungan suasana dan lokasi dengan keputusan pembelian. | Tampilkan foto area autentik serta pintu masuk. |
| [Kedai Coffee Rembukan](https://ejournal.unwaha.ac.id/index.php/agaricus/article/download/7179/3216) | Riset menelaah harga dan mutu pelayanan. | Pisahkan informasi yang bisa diperjelas di web dari perbaikan layanan di warung. |

### Kepadatan dan kerja staf

| Pembanding | Pelajaran untuk Antheng |
| --- | --- |
| [Google Maps](https://support.google.com/business/answer/6263531?hl=id) | Tingkat aktivitas tempat secara keseluruhan belum menjawab area mana yang masih bisa dicoba saat hujan. |
| [imako](https://service.imakoapp.com/news/seat-keep-release/) | Pengunjung dapat meminta tempat untuk kedatangan segera. Adaptasi Sengon memakai persetujuan staf dan waktu tahan 15 menit per rombongan. |
| [Karpen Coffee](https://karpen.id/terms) | Contoh pemisahan pengajuan dari konfirmasi staf. Untuk prototipe Sengon, status ditampilkan langsung di halaman permintaan. |
| [SuiTABLE](https://suitable.live/en/) | Pisahkan kapasitas dan fasilitas yang relatif tetap dari informasi kepadatan yang berubah cepat. |
| [Moka](https://help.mokapos.com/tentang-table-management) dan [Olsera](https://www.olsera.com/id/pos/restoran) | Manajemen meja merupakan bagian operasi kasir. Untuk Antheng cukup kontrol status area yang bisa diamati staf. |
| [Square](https://squareup.com/help/gb/en/article/6427-building-your-floor-plan) dan [Toast Tables](https://pos.toasttab.com/products/toast-tables) | Peta meja akurat membutuhkan alur penempatan atau pencatatan meja. Staf Sengon tidak memiliki data sedetail itu. |

### Ruang dan dua referensi video

| Pembanding | Adaptasi yang dipilih |
| --- | --- |
| [Video Kopi Sela](https://www.instagram.com/p/DhPvDfqhxRI/) | Pengguna masuk ke ruang dan memeriksa fasilitas. Gunakan penanda area yang dapat diketuk, disertai cara menuju area dari pintu. |
| [Video redesain Indomie](https://www.instagram.com/p/DhK8RZJJZiM/) | Produk besar, tipografi tegas dan gerak fokus. Ketukan pada hidangan menyingkap komponen satu porsi beserta harga. |
| [Lor Espresso Bar](https://www.vitur360.com/project/lor-espresso-bar/) dan [Royal Palm](https://royalpalm.co.id/virtual-tour/) | Pratinjau ruang membantu mengenali suasana. Coba foto tetap bertanda sebelum menambah bobot panorama. |
| [IKEA Roaster Coffee Shop](https://www.ikea.com/sg/en/ikea-business/restaurant-cafe-furnishings/360-roaster-coffee-shop-pubc29414b0/) | Bedakan area pesan dan area duduk. Gunakan patokan fisik yang jelas. |
| [Kiri Coffee](https://www.kiricoffeespace.id/) dan [KOV Koffie](https://kovkoffie.com/) | Pisahkan fasilitas, menu dan rute per cabang. Tampilkan Sengon saja. |
| [Roewang Tamoe](https://roewangtamoe.com/fasilitas/) dan [LaptopFriendly](https://laptopfriendly.co/west-java/wheels-coffee-roasters-heritage-lifestyle-hub) | Buat fasilitas spesifik dan dapat diperiksa langsung, misalnya letak stopkontak dan jenis tempat duduk. |

### Produk, pilihan menu dan batas interaksi

| Pembanding | Keputusan |
| --- | --- |
| [ARAH Coffee](https://www.arahcoffee.co.id/product?lang=id) dan [gerainya di Jombang](https://www.arahcoffee.co.id/public/location) | Pencarian dan filter harga sudah ada pada pembanding lokal. Dahulukan detail isi dan porsi yang menjawab keluhan Sengon. |
| [Kopi Kenangan](https://kenanganglobal.com/id/menu) dan [Remind Coffee](https://remindcoffee.id/) | Tampilkan konteks gerai ketika menyajikan harga serta daftar menu. |
| [Limar Coffee](https://limar.coffee/menu) dan [KOPA](https://kopajon.com/) | Gunakan kategori untuk menyederhanakan daftar panjang. Penghitungan total bisa menyusul jika diperlukan. |
| [Huit Cafe](https://www.huitcafe.id/) dan [Karpen Coffee](https://karpen.id/) | Jam operasional gerai dan jam pelayanan dapur bisa berbeda. Tanyakan keduanya kepada staf. |
| [GoFood](https://www.gojek.com/blog/gofood/gofood-group-order) dan [Taco Bell](https://www.tacobell.com/food/online-exclusives/build-your-own-cravings-box?store=031484) | Memilih bersama dan merakit paket adalah masalah terpisah. Tidak perlu membangun proses transaksi untuk menjelaskan isi seporsi. |
| [Kinza](https://rasas.co/resources/kinza-build/) dan [Lemonish](https://www.unordinarys.co/work/lemonish) | Gerak produk bisa memperjelas karakter dan cara penyajian. Batasi ke satu transisi pendek dan pastikan teks terbaca saat gerak dimatikan. |
| [OpenTable](https://www.opentable.com/restaurant-solutions/resources/drive-bookings-photos/) dan [Toast](https://pos.toasttab.com/blog/on-the-line/digital-menu) | Tampilkan foto makanan terbaru, deskripsi ringkas serta harga yang tidak tersembunyi di dalam gambar. |

### Uji alternatif anggaran

Dalam [katalog publik][menu] terdapat 95 baris harga. Untuk simulasi, 25 entri Daharan, Mie Antheng serta Pizza & Burger dipasangkan dengan 50 minuman. Sisanya 20 camilan dan donat. Menghitung semua pasangan satu makanan dan satu minuman menghasilkan 1.250 kemungkinan. Sebanyak 45 pasangan berjumlah paling banyak Rp20.000 dan 344 paling banyak Rp25.000.

Perhitungan itu menjelaskan potensi penyaringan. Angka tersebut berasal dari daftar daring yang belum dikonfirmasi untuk Sengon. Jangan memasukkannya ke halaman pelanggan sebagai harga, paket resmi atau bukti bahwa pengunjung kesulitan mengatur anggaran.

[maps]: https://www.google.com/maps/place/Warkop+Antheng+Jombang/@-7.5497328,112.219448,17z/data=!3m1!4b1!4m6!3m5!1s0x2e78410035fd295b:0x6e1a2af8c1f9243!8m2!3d-7.5497328!4d112.219448!16s%2Fg%2F11zh9hzv70?entry=ttu
[menu]: https://anthengwarkop.vercel.app/menu.html