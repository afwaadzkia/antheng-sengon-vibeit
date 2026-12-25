# Antheng Sengon · Laporan ekspor F09 v10

**Simulasi · Tidak memesan tempat di warung**

25 Desember 2026 WIB · Codex · Produksi aset privat selesai. Pemeriksaan lapangan F08 masih parsial. Uji penampil F10 belum dilakukan.

[Isometrik terbuka](preview/v10/TERBUKA.png) · [Atap terpasang](preview/v10/TERTUTUP.png) · [Denah atas](preview/v10/TOP.png) · [Arah parkiran](preview/v10/TAPAK.png) · [Hasil dan bukti uji](qa/Q01-Q19.csv)

## Pemakaian berkas

Buka [master](antheng-final-v10.blend) dalam Blender 5.2 LTS. Adegan tersimpan dengan kamera CAM_ISO dan penutup terpasang. Tekan F12 untuk merender kamera adegan. Di tampilan 3D, gunakan Z lalu Rendered untuk mengecek bahan dan pantulan. Jendela tinjauan yang dibuka oleh agen menggunakan CAM_NUANSA sebagai kamera lokal. [Log jendela](qa/jendela10.log) mencatat kamera dan mode Rendered. Untuk mengulangi tampilan ini dari folder F09, jalankan `& $bl ./antheng-final-v10.blend --python ./src/lihat_indoor.py` dengan variabel Blender pada bagian reproduksi. Matikan Local Camera di pengaturan View untuk kembali mengikuti kamera adegan.

Koleksi **ATAP - tampilkan atau sembunyikan** memuat plafon, penutup, rusuk, lampu fisik dan kipas. Gunakan ikon mata untuk viewport serta ikon kamera untuk render. Untuk mengangkat seluruhnya, pilih ROOF_MAIN dan geser sepanjang Z sebesar 6 m dari posisi tertutup (0, 11, 0). Kembalikan Z ke 0 saat selesai. Jangan menolkan Y. Untuk menyamai poster, gunakan fungsi roofstate(True) pada proses generator, yang juga mematikan lampu bantu interior. Penyangga tetap di tapak. Koleksi **KENDARAAN - ilustrasi** mengatur kendaraan secara terpisah.

| Keluaran | Ukuran byte | Kegunaan |
|---|---:|---|
| [Blok v11](../F03/antheng-blockout-v11.blend) | 224.278 | Cek proporsi polos dan masukan F03 |
| [Master v10](antheng-final-v10.blend) | 119.479.345 | Detail, 53 kamera, tekstur, lingkungan dan objek tertaut |
| [Salinan web v10b](antheng-web-v10b.blend) | 1.522.875 | Sumber ringan untuk ekspor ulang |
| [GLB v10b](models/antheng-v10b.glb) | 2.676.140 | glTF 2.0 biner, 2,676140 MB desimal. Target ≤3 MB dan batas 5 MB terpenuhi |
| [Poster WebP](models/antheng-v10.webp) | 237.962 | 1600 × 1200, atap dibuka |
| [Manifest](scene.json) | 519 | Mode demo, versi 10, jalur relatif dari folder F09 |

[Daftar ukuran dan SHA-256](qa/berkas.json) memuat hasil baca ulang keluaran. Arsip [paket penampil](antheng-web-v10b.zip) hanya berisi manifest, model, poster dan kredit. [Pemeriksaan arsip](qa/paket10b.json) mencatat 1.284.466 byte dan kecocokan isi dengan sumber. Ekstrak ke satu folder agar jalur tetap berlaku. Folder qa, sketsa, sumber Blender, berkas mentah dan foto pembanding hanya untuk evaluasi internal.

## Apa yang berubah

Tim memberi urutan ruang, akses serong, posisi dapur, kasir yang bergeser ke kanan, arah turun dari ujung kasir ke kanan bawah, kenaikan pondasi depan dan kebutuhan penutup. [Catatan U1–U11](../F08/koreksi-model.md) mencatat keputusan menurut urutan waktu. Parkir berada di atas bila dilihat dari CAM_TOP. Pada model +Y menuju dalam dan −X ke kanan gambar. Nol berada di tengah ambang pada lantai depan. Arah kompas tidak diketahui.

- F03 v11 menyimpan bentuk dasar setelah revisi. Denah awal memanjang dan percobaan menyamping diganti sesudah U3. Area utama berada di depan. Halaman di tengah diapit sisi depan dan teras beratap baja di belakang. Selasar beratap dengan deret kursi mengarah ke belakang. Dapur terpisah dari ruang tamu di seberang selasar. Isi dapur, ujung akses kamar mandi dan bagian dalam yang belum terlihat memakai batas netral.
- F09 v01–v05 menempatkan konter dekat sekat, membentuk kisi serta layar buram pintu dan memindahkan tangga. [Lokasi kolom yang menghalangi versi lama](qa/kolom-mentok.png) dikosongkan. Lihat [posisi ujung kasir](preview/v10/AKSON_TANGGA.png), [tangga dari bawah](preview/v10/TANGGA.png), [pondasi](preview/v10/PONDASI.png) dan [akses samping dapur](preview/v10/AKSES_KM.png).
- F09 v06–v07 menaikkan selisih contoh 24 cm menjadi 48 cm dengan tiga turunan masing-masing 16 cm. Dua permukaan perantara sedalam 32 cm dipasang sebelum lantai bawah. Simulasi memakai lebar 1,94 m dan arah 31° dari +Y ke −X. Ketinggian tiang terhadap lantainya dipertahankan. Penutup area depan, dapur, lintasan, selasar, ruang dalam dan bagian belakang tersambung. Halaman dan parkir terbuka.
- F09 v08–v09 mengganti motor serta pohon sementara dengan model impor. [CVO tiga perempat](preview/v10/BAGGER.png), [profil CVO](preview/v10/CVO_PROFIL.png), [Ninja dan Harley](preview/v10/PARKIR.png), [PCX, NMAX dan R1](preview/v10/PARKIR_DUA.png), [R1 dari samping](preview/v10/PARKIR_TIMUR.png) dan [BMW M3](preview/v10/MOBIL.png) memperlihatkan hasilnya. Posisi dan jumlah ilustratif tidak menunjukkan inventaris atau kapasitas.

- F09 v10 mengisi ruang tamu dan memperinci setiap zona. [Galeri render](galeri.md) menyediakan seluruh tampilan siang dan malam. Untuk pemeriksaan dekat mulai dari [sisi sofa](preview/v10/DUDUK.png), [meja dekat kaca](preview/v10/JENDELA.png) dan [tampilan malam](preview/v10/MALAM_INDOOR.png).

### U11 · Detail baru dan cara menyunting

Koleksi **SIMULASI - Interior tambahan** memuat furnitur dan dekorasi ruang dalam, dengan induk Interior_opsional_U11. Sofa hijau, kursi kayu bersandaran lengkung, meja dengan cangkir, konter jendela dan kursi tinggi mengapit jalur tengah. Bilah kayu dan cahaya hangat membingkai relief pegunungan serta panel daun. Tanaman dalam pot memakai salinan pohon impor. Kap lampu dan bilah plafon terikat pada Atap_dekorasi_U11 di bawah ROOF_MAIN. Untuk memeriksa ruangan kosong sembunyikan koleksi interior dan turunan Atap_dekorasi_U11. Matikan juga lampu bantu Pantul_indoor bila perlu.

Bukaan semula menghadap deretan tempat duduk. Pada v10 dan blok v11 bukaan [dari selasar](preview/v10/AMBANG_INDOOR.png) berada di sela kelompok kursi. Konter jendela terputus di titik masuk. Ukuran bukaan, letaknya yang tepat, seluruh dekorasi dan tata perabot adalah usulan visual Codex. Pengguna meminta tambahan detail dan sudah mengarahkan batas ruang. Furnitur baru tidak mengubah HIT atau menambah ID area.

Koleksi **SIMULASI - Detail gerai** melengkapi [kasir](preview/v10/CASA.png) dengan kabinet, toples, lis dan bilah. Ada panel pada [selasar](preview/v10/GALERI.png), pot, porselen dan kotak tisu pada sebagian meja, kisi pelindung pangkal pohon, detail tepi teras dan penutup saluran bagian depan. Batas dapur memakai lapisan permukaan dan pencahayaan. Ruang privat serta jalur lanjutan ke kamar mandi masih berupa batas visual.

## Sumber, bahan dan batas ketelitian

Sumber lokasi mencakup [46 gambar yang diperiksa](../F03/referensi.csv), sketsa dan petunjuk tim. Lembar pembanding privat memuat tiga patokan tiap gambar pada [halaman](qa/banding-halaman.jpg), [teras putih](qa/banding-putih.jpg), [teras baja](qa/banding-baja.jpg) dan [kasir](qa/banding-kasir.jpg). Kamera halaman dimundurkan pada salinan uji agar peralihan paving terlihat. Bukti ini mendukung hubungan ruang secara kualitatif. Tidak ada pengukuran dengan piksel, pemetaan jalan pihak ketiga atau pengesahan ukuran.

[Daftar kredit dan perubahan](sketchfab/kredit.md) memuat tautan, pembuat dan lisensi tiap aset. Keenam kendaraan diperoleh dari Sketchfab melalui Blender MCP dan dicatat sebagai CC BY 4.0. Pertahankan atribusi ketika menyalin dan tampilkan di penampil bila penggunaan diizinkan tim. Pohon Jacaranda dan Tree Small 02, tekstur kayu, kerikil, beton, plester, logam dan langit HDRI berasal dari Poly Haven, CC0. Tidak ada foto acuan gerai sebagai tekstur. Izin media proyek dicatat di [F08](../F08/izin-aset.csv).

CVO Luxury Custom Bagger karya Tulio Portela adalah pilihan pengguna. Kesesuaian dengan seri RG tertentu belum diverifikasi. Pada master, SF_CVO_material memakai tiga gambar sumber 2048 × 2048 untuk warna sRGB, normal serta metal dan kekasaran sebagai data nonwarna. Kilap lapisan luar diatur terpisah. Tulisan pada tangki mengikuti kualitas tekstur asal. Sebagian komponen sumber memakai material warna polos. BMW berbahan warna dan Ninja memiliki geometri poligon rendah. Detail lampu depan dan sepatbor NMAX masih sederhana bila dilihat sangat dekat. Skuter memakai UV sumber pada panel, dengan penyesuaian bahan di roda, kaca dan jok. Pindaian PCX pertama dikeluarkan karena ada pelat. Model PCX pengganti memakai bidang pelat netral. Tanda merek bawaan masih dapat terlihat pada render dekat privat.

[Audit gambar](qa/tekstur10.json) menunjukkan 72 blok gambar terkemas. Semuanya terhubung ke node bahan atau lingkungan, dengan 69 isi berkas unik menurut hash. Delapan salinan yang tidak terpakai dalam v09 sudah dikeluarkan dari v10. Pembukaan ulang memeriksa data yang tertanam meski ada peringatan jalur relatif dari berkas perantara. [Pemeriksaan per aset](qa/aset10.json) mencatat dimensi, ruang warna dan sambungan gambar.

## Anggaran dan perbandingan

| Hasil | Objek mesh | Mesh unik | Segitiga unik | Segitiga termasuk pengulangan | Material |
|---|---:|---:|---:|---:|---:|
| [Master sebelum modifier](qa/master.json) | 1.273 | 183 | 2.136.058 | 12.081.568 | 159 |
| [Salinan ringan](qa/ringan.json) | 922 | 178 | 60.524 | 381.389 | 52 |
| [GLB aktual](qa/glb.json) | 922 | 178 | 60.255 | 380.656 | 52 |

Hitungan master dan salinan memakai poligon dasar, tanpa modifier dan objek QA privat. GLB dihitung dari indeks segitiga per mesh, lalu dikalikan dengan jumlah referensi node. Ini mencakup HIT dan keadaan atap tertutup. GLB berisi 947 node dan 397 primitif unik. Ada 2.006 pemakaian primitif sebelum penyaringan. Angka ini merupakan taksiran kerja gambar, bukan hasil pengukuran panggilan GPU di peramban. Ekstensi yang digunakan hanya KHR_materials_emissive_strength. Seluruh buffer dan JPEG tertanam tanpa URI, tanpa kebutuhan decoder geometri tambahan.

Uji awal dengan permukaan bertekstur mencapai 3.677.408 byte. Salinan akhir mempertahankan batas dan sisi luar paving dengan alas kontinu serta permukaan modul ringan. Geometri berulang ditautkan. Bevel kecil, butiran, perangkat kecil dan detail daun dikurangi. CVO menggunakan sampel warna di vertex pada turunan web. Hanya tiga JPEG 512 × 512 untuk beton, kayu dan kerikil. [Perbandingan dengan kamera sama](qa/banding.jpg) menunjukkan tata letak, tangga, kisi dan bukaan tetap terbaca. Tajuk web lebih renggang dan terang, lantai depan lebih gelap dan refleksi disederhanakan. Gunakan master untuk pemeriksaan dekat.

## Verifikasi dan perbaikan

Pemeriksaan dilakukan di Windows dengan Blender 5.2.0 LTS, Python bawaan Blender, Cycles, OptiX dan NVIDIA GeForce RTX 3050 6 GB. Pengaturan warna AgX Medium High Contrast. Peringatan inisialisasi HIP tidak mencegah render OptiX. Blender memberi peringatan penghentian bertahap use_nodes. Versi 6 belum diuji. MCP dipakai untuk pemeriksaan sesi dan impor aset. Pembuatan berat berlangsung di proses Blender terpisah dengan adegan kosong agar sesi aktif pengguna terlindungi.

[Q01–Q19](qa/Q01-Q19.csv) mencatat 18 lulus dalam lingkup aset, 0 gagal akhir dan 1 belum diuji. [Log revisi](qa/Log-AI.csv) menyimpan masalah dan keputusan. Riwayat percobaan yang tidak lulus masih ada di qa.

- Kaki dan lintasan. Sebanyak [439 tumpuan](qa/cek-kontak.json) berada dalam toleransi 1 mm. Tidak ada irisan kotak pembatas pada kelompok furnitur dan tiang yang diuji. [Tes BVH](qa/ban10.log) memeriksa antar kendaraan, dudukan jalan dan bagian bawah empat pohon depan hingga 1,48 m. Uji ini tidak menyertifikasi semua pasangan benda dalam scene.
- Atap. [Uji gerak](qa/gerak-atap.json) memeriksa penutup ditutup, diangkat 6 m dan disembunyikan. Sebanyak 185 turunan meliputi penutup dan perangkat. Kolom, kasir dan HIT tetap. [Uji ketinggian](qa/arah.json) mengonfirmasi delapan titik tertutup dan dua titik terbuka serta urutan 0, −0,16, −0,32 dan −0,48 m pada master dan impor.
- Topologi. Roster ganda, arah normal dan luas nol pada iterasi awal ditelusuri dari [audit awal](qa/sebelum.csv). [Audit akhir](qa/topologi-final.csv) menunjukkan 173 mesh padat khusus proyek lolos pemeriksaan tepi, arah, ganda, luas dan volume. Dua bidang HIT memang datar dan terbuka. Skala negatif serta titik lepas tidak ditemukan pada pemeriksaan master dan GLB impor. Kendaraan dan pepohonan merupakan permukaan impor dengan sambungan UV, daun dan bagian tipis. Ada tepi terbuka serta beberapa tepi dengan lebih dari dua muka pada PCX dan pohon. Kesiapan cetak sebagai benda padat tidak diuji.
- Tekstur dan geometri kendaraan. [Audit v08](qa/duplikat08.log) menemukan dua sisi tepat berhimpitan di seluruh NMAX. Hasil koreksi mempertahankan 42.330 segitiga sisi luar. Pada PCX, 27 duplikat dan empat segitiga tanpa luas dibersihkan. Pada Ninja, 25 segitiga tanpa luas dihapus. Percobaan penempatan cahaya sebelum fungsi tersedia dan pembacaan lapisan UV aktif kosong sudah diperbaiki. [Uji ulang v10](qa/duplikat10.log) tidak menemukan segitiga ganda berdasarkan tiga koordinat yang sama pada keenam kendaraan. Bandingkan [sebelum](preview/v08/PARKIR_DUA.png) dan [sesudah](preview/v10/PARKIR_DUA.png). Kisi sementara diterapkan dalam memori pada tiga bahan utama, lihat [kisi dan HIT](qa/grid.jpg), [UV](qa/uv.json) dan [lampu malam](preview/v10/MALAM_HALAMAN.png).
- Buka ulang. Blok, master dan salinan web dibuka dari proses bersih. [Impor mandiri](qa/impor-v10b.blend) dibuat sebelum studio uji ditambahkan untuk gambar pembanding. [Log impor](qa/impor10b.log) menunjukkan seluruh uji selesai. Setiap nama kontrak muncul sekali. Satu ekspektasi lama mengenai y=29,04 ternyata berada di lorong. Titik itu tetap menjadi uji negatif. Titik y=30,04 menguji area belakang.
- Interior. [Pemeriksaan awal](qa/interior10_awal.json) menemukan selisih ketinggian alas 1,31 mm dan 0,50 mm akibat penyederhanaan. [Koreksi v10b](qa/alas10.json) menurunkan dua mesh pada salinan web. Arsip web v10 dan GLB v10 tanpa akhiran b adalah percobaan lama. [Uji ulang](qa/interior10.json) di master dan impor v10b menunjukkan 52 alas tambahan menapak, tanpa irisan kelompok uji. Sebanyak 66 sinar di enam ketinggian bebas hambatan di ambang, sepanjang selasar dan sepanjang ruang tamu pada tiap berkas. Pemeriksaan ini hanya sampel geometri. [Buka ulang terakhir](qa/final10.log) memakai blok v11.
- Pratinjau. 58 PNG berhasil dibaca, termasuk [sambungan](preview/v10/JOINT.png), [baki](preview/v10/TRAY.png), [cermin](preview/v10/MIRROR.png), [detail bilah](preview/v10/DETAIL.png), [kursi panel](preview/v10/PANEL.png) dan [kasir malam](preview/v10/MALAM_KASIR.png). Poster diuji pada [320](qa/ponsel-320.png) dan [390](qa/ponsel-390.png) piksel. Jalur, kasir dan perbedaan warna kelompok duduk tetap terbaca. Teks area sebaiknya disediakan dalam antarmuka. Pemeriksaan ini menggunakan gambar statis.
- Privasi. GLB dan poster diperiksa terhadap jalur lokal, metadata, foto, pelat, identitas pengguna dan informasi transaksi. Tiga gambar GLB merupakan permukaan netral. Keterangan model kendaraan di daftar node dan kredit tidak mewakili kendaraan yang ditemui di lokasi. Tidak ada publikasi atau perubahan pada aplikasi.

## Kontrak untuk F10

[scene.json](scene.json) bersifat ilustratif dan menyimpan dua ID area. Grup visual dan bidang pilih terpisah. Setiap HIT memiliki 40 pulau permukaan datar pada master. Jumlah pulau dan jumlah furnitur tidak menentukan kapasitas. [Gambar diagnostik](qa/HIT.png) memakai biru untuk A dan jingga untuk B. Warna ini hanya untuk pemeriksaan.

| Fungsi | Node visual | Bidang uji | Pemetaan |
|---|---|---|---|
| Kelompok duduk halaman | AREA_A | HIT_A | area-a |
| Kelompok duduk teras depan, belakang dan selasar | AREA_B | HIT_B | area-b |
| Seluruh penutup | ROOF_MAIN | — | Lepas pasang |
| Kasir | LANDMARK_CASHIER | — | bookable false |

Sinar vertikal mencakup titik tengah dan empat titik dekat tepi pada tiap kelompok uji, satu lokasi belakang dan satu selasar, 22 lokasi negatif termasuk ruang tamu dan ambangnya serta tengah seluruh muka HIT. Hasil [master 114/114](qa/ray-master.csv), [web 114/114](qa/ray-web.csv) dan [impor 194/194](qa/ray-impor.csv). Jumlah bertambah karena triangulasi. Uji sorot di Blender memisahkan material pada satu salinan dengan mesh yang dipakai kedua grup.

**Q19 belum diuji.** Paket yang tersedia tidak menyertakan aplikasi atau penampil Three.js. Prosedur berikut untuk dijalankan di repositori aplikasi yang disediakan tim saat F10.

1. Periksa dependensi aktual. Baca manifest sebagai sumber jalur. Tampilkan pita simulasi, poster dan dua pilihan teks lebih dahulu. Pertahankan pilihan teks saat WebGL tidak tersedia atau model gagal dimuat. Muat GLB ketika pengguna membuka tampilan 3D. Periksa log jaringan dan ketiadaan permintaan tekstur eksternal.
2. Gunakan glTF Y ke atas tanpa rotasi kedua. Kamera poster Blender ortografis memakai lebar 63 m, sudut 34° dari +Y ke +X dan elevasi 38°, bingkai 4:3. Posisi dan rotasi lengkap di [kamera.json](qa/kamera.json). Padanan Three.js posisi (22.392, 41.258, −55.339) dan target (−6.25, 1.24, −12.875). Siapkan cahaya langit dan arah sendiri. Periksa hasil pada layar 320 serta 390 piksel dan saat orientasi berubah.
3. Cocokkan seluruh nama tepat sekali. Simpan transformasi ROOF_MAIN saat terbaca, termasuk posisi glTF (0, 0, −11). Mulai dengan visibilitas induk dimatikan agar sesuai poster terbuka. Saat mengangkat, gunakan Y awal ditambah 6. Pulihkan transformasi yang disimpan sebelum menutup. Periksa kipas dan plafon ikut bergerak serta kolom tidak bergeser. Jangan biarkan atap tertutup menimbulkan ketukan tak sengaja pada kursi tersembunyi.
4. Pindahkan HIT_A dan HIT_B beserta seluruh mesh turunannya ke lapisan khusus, misalnya 2. Kecualikan lapisan itu dari kamera visual. Matikan castShadow dan receiveShadow. Batasi raycaster ke lapisan pilihan dan dua target tersebut. Hitung koordinat pointer terhadap kotak kanvas terbaru. Gunakan hasil objek atau induknya untuk membaca ID pada manifest. Pertahankan bidang saat atap dibuka.
5. Ketuk A dan B bergantian. Periksa kasus pada CSV termasuk kursi selasar, belakang, ruang dalam, konter, parkir, antrean, tangga, lorong dan luar tapak. Konversi koordinat uji Blender (x, y, z) menjadi (x, z, −y). Uji juga sinar kamera serong dan batas objek karena berbeda dari sinar tegak. Pisahkan material yang akan disorot atau gunakan overlay. Kendalikan satu area aktif. Pastikan seret, gulir, pembatalan dan ketukan ganda tidak mengubah pilihan tanpa sengaja. Periksa fokus papan ketik dan kesetaraan dengan pilihan teks.
6. Ukur waktu muat, memori, frame dan panggilan gambar aktual pada perangkat sasaran. Jika berat, kelompokkan instans modul menurut bahan dan area dengan tetap menjaga kontrak node. Simpan perangkat, versi, tanggal dan bukti. Jangan menambahkan kapasitas, status atau pemesanan meja spesifik ke dalam model.

## Reproduksi di ruang kerja privat

Gunakan salinan pohon kerja F03, F08 dan F09 dengan letak relatif tetap. Simpan arsip bukti terdahulu sebab beberapa skrip mengisi ulang nama tetap di qa. Berkas master dan web memakai nomor baru. Pertahankan arsip gambar di sebelah Kerja-Antheng bila akan mengulang lembar patokan. Tidak perlu mengunduh ulang untuk membangun dari pustaka aset yang sudah tersedia.

Masukan yang mengubah bentuk adalah [src/parameter.json](src/parameter.json). CTRL_SITE menampilkan salinan nilai saat dibuat. Perbarui JSON dan buat revisi baru untuk mengubah keseluruhan denah. [Daftar parameter](../F03/asumsi-geometri.csv) menghubungkan ukuran kerja dengan bukti. Perubahan besar perlu meninjau ulang koordinat kursi, aset parkir, titik sinar dan kamera.

Generator [build_antheng.py](src/build_antheng.py) memanggil detail.py, selasar.py, penutup.py, natural.py, parkir.py, rapi.py, nmax_uv.py, finish.py, [ruang.py](src/ruang.py), [suasana.py](src/suasana.py) dan deliver.py. Pustaka menggunakan berkas *_pbr.blend dan NMAX_flat.blend dari sketchfab, data olahan pohon serta peta pada polyhaven. Skrip persiapan kendaraan siap_motor.py, motor_baru.py, pcx.py dan pustaka.py, serta pohon_data.py dan tajuk.py untuk pohon disimpan untuk penelusuran. maps.py dan modul_motor.py terkait percobaan lama. Jangan menjalankan skrip persiapan ulang di arsip sumber.

Contoh untuk revisi berikutnya dari direktori F09 dalam salinan privat. Pilih nomor bebas jika versi ini sudah ada.

```powershell
$bl = 'C:/Program Files/Blender Foundation/Blender 5.2/blender.exe'
& $bl -b --factory-startup --python-exit-code 1 -P ./src/build_antheng.py -- test v12
& $bl -b --factory-startup --python-exit-code 1 -P ./src/build_antheng.py -- block v12
& $bl -b --factory-startup --python-exit-code 1 -P ./src/build_antheng.py -- final v11
```

Mode test menambah 15 cm pada bentang di memori. Mode final menyimpan master sebelum penyederhanaan, membuat turunan dan ekspor, lalu membuka master untuk render. Saat beralih revisi, ubah version, model dan poster pada scene.json, ubah nama blok pada verify.py serta nama berkas keluaran dan masukan v10 dan v10b dalam skrip audit. Tinjau setiap titik uji secara independen bila denah berubah. Rangkaian di bawah memakai nama yang berlaku untuk memeriksa ulang v10 dan v10b pada salinan. Untuk mereproduksi khusus v10b, [alas_web.py](src/alas_web.py) membaca salinan web v10 dan menolak menimpa kedua keluaran v10b. Jalankan sekali dengan Blender dalam mode latar belakang hanya dalam salinan yang belum memiliki hasil koreksi dan masih menunjukkan selisih tersebut. Python luar Blender memerlukan Pillow dan NumPy yang sudah tersedia pada lingkungan produksi.

```powershell
& $bl -b --factory-startup --python-exit-code 1 -P ./src/verify.py
foreach ($nama in 'arah','cek_ruang','cek_aset','cek_dua','gambar','kisi_uji','paving') {
    & $bl -b --factory-startup --python-exit-code 1 -P "./src/$nama.py"
}
& $bl -b --factory-startup --python-exit-code 1 -P ./src/tes_ban.py -- v10
python ./src/patokan.py
python ./src/bukti_akhir.py
python ./src/paket.py
```

## Tiga prioritas lapangan

1. **Fasad dan ujung atap.** TT-D01–03 dan U5 hanya mencakup sebagian muka. Prioritaskan foto frontal siang dari posisi aman yang memperlihatkan dua ujung atap, pagar, bukaan dan parkir sekaligus. Ambil arah masuk dan keluar dari ambang.
2. **Skala dan selisih tinggi.** Kalibrasi sumbu dua kolom pada satu bentang dan satu ukuran melintang. Ukur tinggi pondasi, jumlah turunan, lebar dan panjang pijakan. Acuan 3,86 m dan 48 cm masih simulasi.
3. **Batas di kanan.** Cocokkan ujung konter, sekat dapur, lorong ke kamar mandi, lebar selasar dan awal ruang tamu terhadap sketsa U4–U7. Pastikan posisi pintu, arah jendela dan susunan perabot sebelum mempertahankan usulan U11. Verifikasi dengan sudut yang diizinkan dari area umum. Setelah bukti bertanggal tersedia, buat revisi baru, render lagi dari sudut tetap, periksa bidang pilihan dan ulangi impor.

