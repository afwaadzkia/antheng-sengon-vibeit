# Rancangan antarmuka | Warkop Antheng Sengon

**VibeIT 2026 · Draf 0.3 · 25 Desember 2026 · Reservasi 15 menit per area**

[Kebutuhan dan riset](prd.md) · [Kontrak data dan pengujian](techstack.md)

## Mode tampilan

Untuk demo React, buka halaman pengunjung dan tampilan staf melalui dua tab pada origin serta profil peramban yang sama. Gunakan nama **Staf simulasi** dan petunjuk **Buka di tab kedua pada perangkat ini**. Pertahankan pita simulasi di kedua tab. Bila penyimpanan diblokir, hentikan pengajuan dan pertahankan panduan. Kontrol uji hanya untuk simulasi. Di versi panduan publik hilangkan panel dan seluruh permintaan. Pada pilot, tampilan staf hanya dapat diakses melalui layanan yang memeriksa hak akses.

## Gagasan visual

Mulai dari pintu warung, lalu tunjukkan area duduk yang bisa dipilih. Pengunjung yang akan segera berangkat bisa meminta staf menahan tempat, sementara mereka yang hanya ingin melihat menu dapat langsung membuka foto sajian. Tampilkan status reservasi di halaman yang sama agar pengunjung tidak kehilangan kode saat melihat menu.

| Referensi | Keputusan untuk Sengon | Hal yang diuji |
| --- | --- | --- |
| [Kopi Sela](https://www.instagram.com/p/DhPvDfqhxRI/) | Foto area yang bisa dijelajahi lewat penanda bernomor dan daftar. Satu penanda membuka detail satu area. | Bisakah pengunjung mengenali area, naungan dan patokan tanpa berkeliling secara fisik? |
| [Redesain Indomie](https://www.instagram.com/p/DhK8RZJJZiM/) | Nama hidangan berukuran besar, foto sajian utuh dan penanda yang menjelaskan komponennya. Harga tetap di dekat judul. | Bisakah calon pembeli menjelaskan apa yang termasuk dalam satu porsi sebelum antre? |

Gunakan aset buatan tim yang disetujui pengelola. Penanda angka adalah urutan area pada panduan. Jangan menampilkan angka itu sebagai nomor meja. Nama produk belum dipilih. Pakai nama gerai saat merancang.

## Diorama untuk memilih area · V01–V04

Tempatkan ilustrasi isometrik dengan atap terbuka di bagian **Pilih area**. Arah jalan ada di bawah bingkai setelah dikonfirmasi di lokasi. Bangku, kolom, pepohonan dan pergantian permukaan lantai menjadi patokan. Gunakan warna status hanya pada pin, teks dan garis fokus agar tampilan material tetap natural. Angka pada pin mengikuti urutan daftar. Penanda kasir memakai ikon dan label “Kasir”, tanpa tindakan reservasi.

1. **Awal.** Sajikan daftar beserta poster WebP yang disetujui. Tombol **Jelajahi 3D** memulai unduhan. Saat denah belum pasti, gunakan teks “Ilustrasi area · tata letak simulasi”.
2. **Memilih.** Ketuk pin atau kartu untuk menampilkan foto, patokan dari pintu, kondisi, jam cek dan tombol yang sesuai. Pengguna dapat kembali lewat **Lihat semua area**. Tombol reset kamera memulihkan sudut asal tanpa menghapus formulir.
3. **Gerak.** Saat membuka detail, naikkan atau sembunyikan atap yang menutup pandangan. Gunakan transisi pendek 240–360 ms. Sediakan **Kembali ke foto**. Nonaktifkan gerak kamera jika pengguna meminta pengurangan gerak. Gulir halaman selalu tersedia di luar kanvas.
4. **Gagal dimuat.** Tampilkan “Tampilan 3D belum bisa dibuka. Pilih area lewat daftar di bawah.” Sediakan tombol coba lagi. Laporan staf tetap terpisah dari pemuatan visual.
5. **Status berubah.** Pertahankan area pilihan. Jika tidak bisa diajukan lagi, jelaskan alasan dan tampilkan area lain. Jangan menimpa kartu pemesanan aktif ketika calon pengunjung melihat ruang berbeda.

**Komposisi.** Ponsel menempatkan poster rasio 4:3 di atas kartu. Pada layar lebar, tampilkan gambar di kiri dengan daftar di kanan. Saat kartu detail terbuka, tampilkan nama dan tombol sekaligus. Pengguna tanpa pointer tetap dapat memilih area lewat daftar. Uji batas dan kegagalan di [panduan integrasi](../04-Integrasi/Diorama.md).

## 1. Halaman publik

### Layar pembuka · L01

**Contoh teks untuk simulasi reservasi atau pilot yang sudah diizinkan**

> Warkop Antheng · Sengon, Jombang  
> **Mau mampir sekarang?**  
> Pilih area dan ajukan tempat untuk rombonganmu. Setelah staf menyetujui, tempat ditahan selama 15 menit.

Gunakan foto fasad yang memperlihatkan papan nama dan pintu. Alamat terbaca di bidang polos. Tombol utama **Pilih area** menuju pratinjau dan daftar ruang. Bila foto depan belum diizinkan, gunakan ilustrasi berlabel atau tata letak berbasis teks. **Lihat menu** serta **Buka rute ke Sengon** selalu tersedia tanpa mengisi formulir.

**Sebelum validasi.** Di prototipe, tampilkan pita permanen “Simulasi · Tidak memesan tempat di warung” sejak layar pertama sampai panel staf. Di halaman publik tanpa layanan reservasi, gunakan judul “Mau duduk di mana?” dan hilangkan ajakan reservasi. Saat staf menjeda penerimaan, tampilkan “Permintaan baru sedang dijeda” dan pertahankan kartu reservasi yang sudah berjalan.

Pada ponsel 390 × 844, tempatkan nama, alamat, tindakan utama dan awal bagian area dalam layar pertama. Hindari intro video, hitung mundur dan tombol masuk ke tur. Pada layar kecil utamakan teks dan tombol sebelum foto panorama.

### Ruang · A01 dan A02

1. Jika foto diizinkan, gunakan sudut pandang dari pintu sebagai acuan untuk mencocokkan ilustrasi dengan kondisi asli. Tempatkan penanda di posisi nyata setiap area dan berikan nomor yang sama dengan daftar di bawahnya. Jika area terpisah dan tidak tampak bersama, gunakan denah skematis berlabel atau daftar foto.
2. Setiap baris menampilkan **nama area**, label kepadatan, waktu observasi dan satu fakta penentu, misalnya jenis atap. Seluruh baris bisa diketuk. Nama area berasal dari staf agar mudah ditanyakan di tempat.
3. Ketukan pada daftar atau penanda memilih area yang sama. Foto detail, petunjuk dari pintu, fasilitas dan ringkasan kondisi ikut berubah. Pertahankan fokus pada pemicu. Tidak ada area yang dipilih otomatis berdasarkan status lama.
4. Di bawah detail area, tampilkan **Ajukan reservasi** jika staf menerima permintaan dan area memenuhi syarat. **Lihat isi menu** tetap tersedia. Saat kembali dari menu, pertahankan pilihan serta baca ulang status.

**Contoh untuk prototipe internal. Semua nama area, fasilitas dan waktu di sini adalah simulasi.**

| Tampilan | Keterangan yang terbaca |
| --- | --- |
| Area A · Longgar · Dicek 18.42 WIB | Saat dicek masih ada beberapa pilihan tempat duduk. |
| Area B · Terbatas · Dicek 18.45 WIB | Kursi yang tersisa mungkin terpencar. |
| Area C · Penuh · Dicek 18.41 WIB | Saat dicek, staf tidak melihat tempat kosong. |
| Area D · Tidak digunakan · Dicek 18.44 WIB | Area sedang tidak dipakai. Coba area lain. |
| Belum ada info terbaru | Lihat foto dan patokan area. Tanyakan ke staf bila perlu kepastian. |

Tampilkan keterangan **“Kondisi bisa berubah. Tunggu persetujuan staf sebelum mengandalkan tempat ini.”** Longgar dan Terbatas tetap memerlukan pemeriksaan fisik. Jika area penuh, ditutup, belum diperbarui atau sedang menangani permintaan lain, jelaskan alasannya dan tawarkan **Lihat area lain**. Jangan tampilkan identitas atau kode rombongan lain.

### Reservasi di halaman pengunjung · R01–R05

**Contoh tampilan untuk simulasi.** Angka 1–4 orang, batas perjalanan 15 menit dan waktu tunggu dua menit masih perlu persetujuan pengelola.

| Tahap | Yang dilihat pengunjung | Tindakan |
| --- | --- | --- |
| Pilih · R01 | Foto dan nama area, jumlah orang, perkiraan tiba dalam menit | **Lanjutkan** |
| Tinjau | “Area A · 4 orang · Perjalanan sekitar 10 menit.” Diikuti “Staf akan mengecek tempat. Waktu 15 menit dimulai setelah disetujui.” | **Kirim permintaan** atau **Ubah** |
| Menunggu | “Staf sedang mengecek. Tempat belum disisihkan.” Tampilkan batas jawaban dan petunjuk untuk tetap membuka halaman ini. | **Batalkan permintaan** atau **Cek lagi** |
| Disetujui · R03 | Kode, jumlah orang, area, jam batas tiba WIB, hitung mundur dan petunjuk ke kasir | **Buka rute ke Sengon** atau **Batalkan reservasi** |
| Sudah tiba | “Kedatangan tercatat. Silakan ikuti petunjuk staf.” Hapus hitung mundur dan kode aktif. | **Lihat menu** |
| Ditolak | “Belum ada tempat yang cukup untuk rombonganmu.” Tampilkan alasan staf jika tersedia. | **Pilih area lain** |
| Tidak dijawab | “Belum ada jawaban dalam 2 menit. Tempat belum dipesan.” | **Cek area lagi** |
| Dibatalkan | Jelaskan siapa yang membatalkan. Jika staf terpaksa menutup area, sertakan alasan dan opsi bantuan. | **Lihat alternatif** |
| Batas tiba terlewati | “Waktu 15 menit berakhir. Tempat sudah dilepas.” Kode tidak dapat digunakan. | **Cek area lagi** |

**Contoh kartu aktif setelah disetujui pukul 18.41 WIB**

> **Tempatmu sudah disiapkan**  
> Area A · 4 orang · Kode simulasi **AN-4821**  
> Tunjukkan kode ini ke kasir sebelum **18.56 WIB**.  
> Sisa waktu **10 menit 00 detik** saat jam menunjukkan 18.46 WIB.

- **Formulir.** Gunakan tombol tambah dan kurang dengan label jumlah orang, serta input angka untuk waktu tempuh 1–15 menit. Berikan pesan dekat kolom yang keliru. Jika terlalu jauh, sarankan mencoba saat lebih dekat. Tidak perlu login, nama atau nomor telepon untuk simulasi.
- **Kartu tetap terlihat.** Pada ponsel gunakan ringkasan pendek di bawah layar selama menunggu atau disetujui. Ketuk untuk kembali ke kartu lengkap. Sisakan ruang agar tidak menutupi konten. Desktop menampilkan ringkasan di sisi detail area.
- **Keputusan yang jelas.** Tombol kirim terkunci selama proses. Tampilkan konfirmasi sebelum membatalkan. Perubahan status tidak mengirim pelanggan ke peta otomatis. Kartu aktif tetap ada saat informasi kepadatan berumur 10 menit atau penerimaan baru dijeda.
- **Pemulihan.** Saat jaringan gagal, tulis “Status belum bisa diperiksa. Coba lagi sebelum mengirim ulang.” Setelah tersambung atau halaman dibuka kembali pada peramban yang sama, pulihkan status dari penyimpanan aktif. Jika sebelumnya sudah disetujui, pertahankan batas terakhir dengan label “Terakhir tersambung”. Saat waktu habis, hentikan penggunaan kode sampai status terverifikasi.
- **Aksesibilitas waktu.** Tampilkan jam batas WIB hingga detik bersama hitung mundur. Contoh dibulatkan ke menit penuh. Umumkan persetujuan, dua menit tersisa dan akhir waktu melalui pembaca layar. Hindari pengumuman setiap detik. Teks, ikon dan label harus tetap jelas tanpa animasi.

### Menu · M01 dan M02

**Judul bagian** — “Satu porsi, isinya apa?” Tunjukkan satu produk unggulan yang sering ditanyakan, lalu kategori menu. Bila konten baru sebagian, tampilkan label **Pilihan menu** dan tanggal harga diperiksa.

- Foto utama memperlihatkan seluruh piring atau gelas yang disajikan. Foto kedua boleh lebih dekat untuk menjelaskan tekstur. Hindari sudut yang memperbesar porsi secara menyesatkan.
- Di dekat foto tampilkan nama resmi, harga rupiah per varian dan satu kalimat yang menjelaskan bentuk sajian. Teks **Lihat isi seporsi** membuka daftar komponen. Penanda di foto dan daftar memakai data yang sama.
- Pisahkan **Sudah termasuk** dan **Tambahan berbayar** hanya bila keduanya dikonfirmasi. Tampilkan jumlah potong atau volume jika memang baku. Bila tidak baku, gunakan keterangan dapur yang disetujui.
- Untuk menu yang namanya berpotensi ambigu, tanyakan kepada dapur apakah bahan tersebut merupakan lauk utama, isian atau bagian dari sambal. Jangan mengubah nama atau menebak komposisi dari ulasan.
- Sediakan kategori **Semua** dan kategori aktual gerai. Pilihan kategori tidak mengubah status area. Jika kosong, tampilkan **Lihat semua menu**. Harga tidak boleh tersembunyi di balik ketukan.
- Tutup dengan **“Ketersediaan hari ini bisa kamu cek di kasir.”** Di bagian kunjungan, ulangi alamat dan tombol rute. Hanya tampilkan jam dan kanal kontak yang disetujui.

### Saat informasi berubah atau gagal

| Keadaan | Respons antarmuka |
| --- | --- |
| Belum pernah dilaporkan | Tampilkan “Belum ada info terbaru”. Jangan warnai hijau. |
| Tepat 10 menit sejak pengecekan | Ganti status area itu menjadi “Belum ada info terbaru” tanpa menunggu muat ulang berikutnya. |
| Hanya sebagian laporan segar | Tampilkan tiap area secara terpisah. Jangan memberi label penuh atau longgar untuk seluruh warung. |
| Semua laporan kedaluwarsa | Ganti ringkasan dengan “Kondisi belum diperbarui. Kamu tetap bisa melihat area.” |
| Koneksi terputus | Sembunyikan indikasi kepadatan, tawarkan **Coba lagi**. Pertahankan alamat, rincian menu serta informasi reservasi terakhir dengan tanda belum tersinkron. |
| Foto atau penanda gagal dimuat | Hilangkan penanda yang kehilangan konteks. Pertahankan daftar area, deskripsi sajian dan harga. |
| Fitur laporan dinonaktifkan | Hilangkan informasi kepadatan dan pengajuan baru. Tetap sediakan akses ke permintaan yang sudah berjalan serta foto dan menu. |

## 2. Panel staf · S01, R02, R04 dan R05

Saat membuka tab staf pada demo, atau setelah masuk pada pilot, staf melihat **Menunggu**, **Disetujui** dan **Selesai**. Letakkan kontrol **Jeda permintaan baru** di bagian atas. Tampilkan daftar status area di bawah antrean. Pada ponsel, pilih satu tampilan pada satu waktu agar kontrol tidak berdesakan.

| Langkah | Isi dan interaksi |
| --- | --- |
| 1. Periksa permintaan | Urutkan yang paling dekat batas jawaban. Tampilkan area, jumlah orang, perkiraan tiba, sisa waktu menjawab dan nomor referensi permintaan. |
| 2. Cek langsung | Staf mengecek kursi dan memasang tanda “Dipesan” dengan referensi permintaan. Bila tidak memungkinkan, pilih **Tolak** dan alasan singkat. Jangan membuka kode kedatangan ke publik. |
| 3. Setujui | Centang **Tempat sudah saya tandai untuk seluruh rombongan**, lalu **Setujui 15 menit**. Tunggu hasil penyimpanan. Jika ditolak karena kedaluwarsa, konflik atau dibatalkan, periksa keadaan terakhir sebelum melepas tanda. |
| 4. Sambut rombongan | Tampilkan area, kode, jumlah orang, batas WIB dan sisa waktu. Cocokkan kode dengan layar tamu. Ketuk **Sudah tiba**, lalu konfirmasi. Kode tidak bisa digunakan dua kali. |
| 5. Periksa ulang | Setelah kedatangan, pembatalan atau kedaluwarsa, tandai **Perlu cek area**. Lepas penanda fisik dan perbarui kondisi yang benar-benar terlihat. Jangan mengubah area otomatis menjadi Longgar. |
| 6. Tangani gangguan | Bila tempat yang ditahan mendadak tak bisa dipakai, buka **Batalkan karena kendala**, pilih alasan dan konfirmasi. Tampilkan arahan membantu tamu mencari alternatif. Jeda rutin tidak membatalkan persetujuan. |

Setelah menekan tindakan, kunci hanya permintaan itu sampai hasil diketahui. Bila koneksi putus, tampilkan **Periksa hasil**. Jika petugas lain sudah bertindak, tampilkan hasil terbarunya. Jangan menjanjikan kursi kedua kali.

### Pembaruan kondisi

**Contoh satu baris panel**

| Isi | Perilaku |
| --- | --- |
| Area A · Terbatas · Dicek 18.45 WIB | Tampilkan foto kecil atau patokan agar staf tidak keliru memilih area. |
| Longgar · Terbatas · Penuh · Tidak digunakan | Empat tombol langsung, disusun 2 × 2 pada ponsel. Satu ketukan mencatat hasil pengamatan saat itu. |
| “Menyimpan kondisi Area A…” | Kunci hanya kontrol area itu hingga status terverifikasi. |
| “Area A disimpan · 18.47 WIB” | Pilihan baru diberi tanda centang. Bila salah, staf mengetuk status yang benar. |
| “Ada pembaruan dari petugas lain.” | Tampilkan keadaan terbaru. Minta petugas melihat ulang sebelum mengetuk kembali. |
| “Penyimpanan belum terkonfirmasi.” | Baca ulang keadaan tersimpan. Bila tetap gagal, tampilkan **Periksa lagi**. Jangan mengirim laporan lama otomatis. |

Di dekat daftar area tulis **“Ketuk setelah melihat area. Jika tetap sama, ketuk statusnya lagi.”** Jangan sediakan tombol untuk menyegarkan semua waktu sekaligus. Posisi area tidak berpindah saat status berubah. Ketukan status area tidak menyetujui, membatalkan atau memperpanjang reservasi.

## 3. Sistem visual awal

Gunakan warna berikut untuk prototipe. Cocokkan dengan cat dan papan warung setelah survei. Rasio merupakan hasil hitung untuk pasangan warna solid tanpa foto atau transparansi.

| Fungsi | Teks | Latar | Kontras |
| --- | --- | --- | --- |
| Teks utama, nama menu | `#251E19` | `#FFF7E8` | 15,43 : 1 |
| Tombol utama, judul ruang | `#FFF7E8` | `#153B33` | 11,57 : 1 |
| Longgar | `#103E34` | `#DDECD9` | 9,70 : 1 |
| Terbatas | `#153B33` | `#FAD266` | 8,49 : 1 |
| Penuh | `#FFF7E8` | `#9B331D` | 6,84 : 1 |
| Waktu, tidak digunakan, info belum ada | `#5F574A` | `#FFF7E8` | 6,69 : 1 |

- **Tipografi.** Gunakan Georgia tebal dengan cadangan serif untuk judul dan Plus Jakarta Sans atau sans-serif sistem untuk isi. Judul ponsel 36–44 px, desktop 60–76 px. Isi 16–18 px dengan tinggi baris minimal 1,5. Waktu minimal 14 px. Pakai angka dengan lebar tetap untuk harga dan jam.
- **Tata letak.** Gunakan satu kolom dan margin 16 px hingga 639 px. Mulai 640 px, foto dan keterangan bisa berdampingan. Mulai 1024 px gunakan bidang maksimal 1200 px, pembagian foto dan detail 7 banding 5. Uji pada 320, 390, 768 dan 1440 px.
- **Interaksi.** Sasaran sentuh minimal 44 × 44 px pada halaman publik dan 48 × 48 px di panel sebagai standar internal. Gunakan teks serta ikon berbeda untuk tiap status. Sediakan indikator fokus dengan garis ganda terang dan gelap.
- **Gerak.** Pergantian foto 180–240 milidetik. Sorot komponen ketika dipilih. Hormati preferensi pengurangan gerak, tanpa putaran otomatis atau gulir paksa. Pembaruan data tidak memindahkan fokus atau posisi gulir.
- **Aksesibilitas.** Semua jalur bisa digunakan dengan papan ketik. Beri nama penanda yang menyebut area, teks alternatif foto yang berguna dan pengumuman singkat saat penyimpanan selesai. Abaikan pengumuman berulang jika data tidak berubah.

## 4. Daftar pengambilan foto dan uji desain

| Aset | Arahan pemotretan | Pemeriksaan bersama pengelola |
| --- | --- | --- |
| Fasad | Dari arah kedatangan, tampak nama dan pintu | Cocok dengan pin Sengon |
| Orientasi | Dari pintu, sudut lebar tanpa distorsi ekstrem | Penanda sesuai bentuk ruang |
| Setiap area | Satu foto keseluruhan dan satu detail patokan | Nama, naungan, akses dan fasilitas benar |
| Setiap menu unggulan | Satu porsi nyata dari atas dan sudut 45 derajat | Isi, tambahan, varian dan harga cocok dengan sajian |

Minta izin penggunaan publik. Ambil ulang jika terlihat wajah pengunjung, layar pembayaran, kode transaksi atau informasi pribadi. Simpan sumber dan tanggal persetujuan untuk D01.

**Skenario demo dua tab.** Tampilkan pita simulasi. Dari tab tamu ajukan Area A untuk empat orang. Dari panel staf perlihatkan pemeriksaan tempat, tindakan setujui dan jam batas tiba yang sama di dua tab. Buka detail menu untuk menunjukkan kode tetap mudah ditemukan, lalu cocokkan kode dan catat kedatangan. Gunakan permintaan simulasi terpisah yang hampir kedaluwarsa untuk menguji pelepasan tanpa menunggu selama presentasi. Jangan mempercepat waktu di layanan publik.

Acuan teknis desain — [kontras teks](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html), [sasaran sentuh](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html), [pesan status](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html) dan [preferensi gerak](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/%40media/prefers-reduced-motion).