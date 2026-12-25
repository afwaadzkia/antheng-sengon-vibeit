# Arsitektur React | Warkop Antheng Sengon

**Draf 0.3 · 25 Desember 2026 · Demo satu perangkat**  
[Kebutuhan](prd.md) · [Antarmuka](design.md) · [Diorama](../04-Integrasi/Diorama.md)

## 1. Keputusan teknologi

Gunakan satu aplikasi React sisi klien dengan TypeScript dan Vite. Target lomba berupa satu landing page publik. Tampilan staf hanya berfungsi sebagai simulator pendamping. Web tetap dapat didemokan tanpa basis data jarak jauh, akun, layanan AI atau API eksternal. Model 3D adalah peningkatan opsional.

| Kebutuhan | Pilihan | Alasan |
| --- | --- | --- |
| Tampilan | React + React DOM, TypeScript, CSS dengan variabel | Komponen tamu dan staf memakai tipe, teks dan aturan yang sama. |
| Pengembangan | Vite, templat react-ts | Build statis. Catat versi nyata Node, pengelola paket dan dependensi di F04. |
| Navigasi | Tautan bagian #area, #menu, #lokasi dan #staf-simulasi | Satu dokumen, tanpa kebutuhan router tambahan. Buka staf menggunakan tautan tab baru pada build demo saja. |
| Keadaan | State React untuk tampilan, fungsi domain murni untuk transisi | Uji waktu dan konflik tanpa mengandalkan animasi. |
| Penyimpanan demo | IndexedDB, transaksi readwrite dan revisi | Baca, putuskan dan tulis satu keadaan simulasi secara atomik. |
| Antar-tab | BroadcastChannel dan baca ulang saat fokus | Kanal hanya memberi sinyal ada perubahan. Sumber kebenaran ialah rekaman tersimpan. |
| 3D | Blender → GLB, Three.js dimuat terpisah saat diminta | Gunakan langsung di komponen React yang mengurus siklus hidup penampil. |
| Pengujian | Vitest dan Testing Library bila tersedia atau disetujui, uji manual dua tab | Utamakan fungsi domain, transaksi, akses papan ketik dan perangkat kecil. |

**Versi.** Pilih versi yang saling cocok menurut templat dan lingkungan proyek Antheng. Jangan memakai nomor versi dari proyek lain. Periksa package.json dan lockfile, pertahankan satu pengelola paket. Pemasangan paket memerlukan kewenangan sesuai workspace.

## 2. Cara memulai di proyek khusus

Pastikan direktori target baru atau memang proyek React Antheng. Baca aturan setempat dan periksa perubahan yang sudah ada. Contoh berikut hanya untuk folder induk yang diizinkan, jika tidak ada aplikasi maupun folder antheng-web sebelumnya dan pembuatan proyek sudah diizinkan.

```sh
node --version
npm --version
npm create vite@latest antheng-web -- --template react-ts
cd antheng-web
npm install
npm run dev
```

Pada proyek dengan package-lock.json yang sah dan lingkungan bersih, ikuti instruksi proyek untuk memasang dari lockfile. Gunakan alamat lokal yang diumumkan Vite secara konsisten. Buka halaman pada dua tab, tambahkan #staf-simulasi di tab kedua. Jangan mencampur localhost dan 127.0.0.1 atau port berbeda. Periksa scripts dengan npm run. Jalankan pemeriksaan tipe, lint dan uji yang terdaftar, kemudian npm run build dan npm run preview bila tersedia. Ulangi skenario dari awal di origin pratinjau. Sajikan keluaran dist dengan path dasar yang sesuai. Halaman aplikasi perlu dilayani melalui HTTP lokal atau HTTPS. Berkas MULAI.html pada paket dokumentasi dapat dibuka langsung.

## 3. Pemetaan komponen dan data

| Lokasi yang diusulkan | Tanggung jawab |
| --- | --- |
| src/app/App.tsx | Mode, pita simulasi, navigasi, koneksi penyimpanan dan pemilihan area. |
| src/features/venue/ | Hero, alamat, menu, fasilitas dan rute terverifikasi. |
| src/features/areas/ | Daftar, detail, jam cek, label status dan alasan tombol terkunci. |
| src/features/booking/ | Formulir, tinjau, status menunggu, kode, batas WIB dan batal. |
| src/features/staff/ | Pengamatan, antrean, tanda fisik, penerimaan dan pencocokan kode. |
| src/features/scene/ | Poster, batas kegagalan, pemuat GLB dan kontrol kamera. |
| src/domain/ | Tipe, clock, keputusan murni, aturan validasi dan selektor turunan. |
| src/data/ | Antarmuka repositori, adaptor simulasi IndexedDB dan sinyal pembaruan. |
| src/content/ | Data simulasi terpisah dari konten publik terverifikasi. |
| public/models/ | Hanya GLB dan poster yang diizinkan, tanpa berkas kerja atau referensi pihak ketiga. |

**Antarmuka internal.** Gunakan readSnapshot(), execute(command), subscribe(onRevision) serta clock.now(). Setiap command membawa action_id, jenis aksi, ID objek dan versi yang dibaca jika ada. Fungsi decide(snapshot, command, now) menghasilkan keadaan baru atau alasan penolakan. Pisahkan pemilihan visual selectedAreaId dari reservasi activeReservation. Mengetuk pin tidak melakukan penulisan.

**Mode distribusi** dipilih saat membangun aplikasi. Mode guide sebagai default hanya memuat informasi disetujui. Mode demo memakai data fiktif dan banner permanen. Gunakan penanda build publik, misalnya VITE_APP_MODE. Bila nilainya tidak dikenal, pilih guide. Jangan taruh rahasia, bukti izin, akun staf atau data privat di lingkungan frontend. Parameter URL tidak boleh mengaktifkan layanan riil. Tidak ada mode pilot yang bisa diaktifkan dari frontend saja.

## 4. Simulasi dua tab

1. Gunakan satu basis data IndexedDB khusus demo dengan object store state dan kunci demo-v1. Isi awal hanya bila belum ada rekaman. Simpan revision, area, intake, reservasi, alokasi dan hasil tindakan dalam satu snapshot kecil. ID sesi simulasi tamu disimpan di sessionStorage agar tahan muat ulang pada tab yang sama. Pisahkan peran tampilan dari identitas. Seluruh data harus fiktif.
2. Buka transaksi readwrite yang sama untuk membaca snapshot terkini, menuntaskan tenggat, mengecek action_id dan versi, memeriksa syarat, menulis perubahan serta menaikkan revision. Jangan melakukan operasi jaringan dalam transaksi. Bila tindakan diulang secara identik, kembalikan hasil pertama tanpa alokasi baru. Tolak penggunaan kunci sama untuk tindakan berbeda.
3. Setelah transaksi berhasil, perbarui tampilan asal dan umumkan revision lewat kanal antheng-demo-v1. Penerima membaca ulang data dan mengabaikan revisi tertinggal. Saat kanal tidak tersedia, baca ulang setiap lima detik selama tab terlihat. Saat fokus kembali, baca ulang sebelum tindakan. Hentikan timer, langganan dan kanal ketika komponen dilepas.
4. Hitung tampilan tiap detik dari tenggat absolut, tanpa menulis ke penyimpanan setiap detik. Jalankan rekonsiliasi saat tenggat terdekat, setiap baca atau aksi dan saat tab kembali. Semua tab tertutup berarti tidak ada proses latar yang dijamin berjalan. Pada pembukaan berikutnya, proses tenggat sebelum menampilkan data. Gunakan waktu perangkat untuk demo saja.
5. Bila penyimpanan gagal atau hasil tulis meragukan, jangan tampilkan sukses. Baca ulang, tawarkan coba lagi dengan action_id yang sama atau hanya tampilkan panduan. Jangan mengganti data demo dengan status Longgar. Reset simulasi dilakukan dengan konfirmasi eksplisit dan hanya pada rekaman demo.
6. Profil, origin, perangkat, atau partisi penyimpanan berbeda tidak berbagi transaksi demo. Penggantian peran dalam tab adalah alat demonstrasi dan tidak membuktikan otorisasi staf.

## 5. Kontrak produk yang wajib sama

- Kondisi area open, limited, full atau closed diatur oleh staf. unknown muncul jika laporan hilang, rusak, terlalu lama, atau perlu pemeriksaan ulang. Label sesuai PRD. Waktu pengamatan berlaku kurang dari 600 detik. Periksa ulang area setelah aktivasi kembali.
- Terima pengajuan hanya untuk area aktif dan segar berstatus open atau limited, penerimaan terbuka, jumlah 1–4 orang dan perkiraan 1–15 menit. Maksimal satu alokasi aktif per area dan per sesi. Periksa syarat lagi di dalam transaksi.
- Alur waktu, alasan, operasi dan prioritas konflik ada di [kontrak reservasi](../04-Integrasi/Reservasi.md). Simpan instan UTC, tampilkan Asia/Jakarta. Angka 120 dan 600 detik, batas orang dan kebijakan kuota adalah usulan uji.
- Pemetaan, contoh JSON dan data demo tidak memuat fakta yang boleh diasumsikan sebagai keadaan usaha. Tanggal tetap pada fixture dipakai dengan jam uji. Untuk demo berjalan, buat waktu awal relatif terhadap jam awal tanpa memperbarui laporan setiap muat ulang.

## 6. Jika kelak diuji di dua ponsel

Pilot memerlukan keputusan baru dari pengelola dan tim. Pertahankan React dan antarmuka repositori, lalu ganti adaptor lokal dengan layanan bersama. Layanan harus mengelola sesi tamu, otorisasi staf gerai, kunci unik aktif per sesi dan area, tindakan idempoten, waktu tepercaya, transaksi dan penanganan tenggat meskipun semua tab tertutup. Akses data hanya sesuai peran. Data area publik tidak mengandung kode atau identitas pemohon. Uji isolasi antarperangkat, pembatalan, pencatatan kejadian, pemulihan saat koneksi hilang dan masa simpan. Jangan membuat klaim layanan ini tersedia. Pemilihan penyedia dan implementasinya di luar paket React ini.

## 7. Target mutu internal

Muatan awal maksimal 1 MB, gambar utama sekitar 250 KB, GLB baru diminta saat dipilih. Ukur hasil nyata pada build produksi di ponsel. Jaga menu dan daftar area di luar komponen 3D agar kegagalan visual tidak menutup halaman. Sediakan alamat dan petunjuk dasar dalam elemen noscript bila disetujui. Uji 320, 390, 768 dan 1440 px. Lihat [matriks uji](../06-Uji-Lomba/Matriks-uji.csv).

## Rujukan teknis

- [React dari awal](https://react.dev/learn/build-a-react-app-from-scratch), [Vite](https://vite.dev/guide/), [konfigurasi lingkungan Vite](https://vite.dev/guide/env-and-mode) dan [React lazy](https://react.dev/reference/react/lazy).
- [IndexedDB](https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API) dan [Broadcast Channel](https://developer.mozilla.org/en-US/docs/Web/API/Broadcast_Channel_API). Cocokkan selalu dengan versi dan peramban uji.