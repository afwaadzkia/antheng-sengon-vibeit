# Warkop Antheng Sengon

Panduan memilih tempat duduk sebelum datang. Satu kode sumber menghasilkan dua situs yang terpisah:

| Build | Isi | Keadaan sekarang |
| --- | --- | --- |
| `demo` | Prototipe privat: tur 3D, pilih area, ajukan tempat, panel staf. Seluruh datanya fiktif. | Bisa dicoba |
| `guide` | Hanya info yang sudah disetujui pengelola. Tidak punya status, form, staf, atau 3D. | Masih kosong, menunggu persetujuan |

Setiap layar demo membawa pita **"Simulasi · Tidak memesan tempat di warung"**. Tidak ada yang terkirim ke warung mana pun.

## Menjalankan

Butuh Node.js 24 dan npm 11.

```powershell
npm ci
npm run build
npm run preview:demo
```

| Perintah | Alamat |
| --- | --- |
| `npm run dev` | http://localhost:5173 (demo, pengembangan) |
| `npm run dev:guide` | http://localhost:5174 |
| `npm run preview:demo` | http://localhost:4173 (hasil build) |
| `npm run preview:guide` | http://localhost:4174 |

Port sengaja dikunci. Kalau sedang dipakai program lain, Vite berhenti dan memberi tahu.

`npm run build` menjalankan pemeriksaan tipe, membangun kedua mode, lalu `check:dist` yang menolak build bila guide memuat teks simulasi, ada berkas privat, atau Three.js ikut muatan awal.

## Mencoba dua tab

1. Buka demo. Tekan **Pilih area**, pilih Area A, isi 4 orang dan 10 menit, **Lanjutkan**, **Kirim permintaan**.
2. Tekan **Staf simulasi · Buka di tab kedua pada perangkat ini**, atau buka alamat yang sama dengan akhiran `#staf-simulasi`.
3. Di tab staf, centang tandanya lalu **Setujui 15 menit**. Kode muncul di tab tamu.
4. Ketik kode itu di tab staf, **Sudah tiba**, **Ya, catat tiba**.
5. Area A terkunci sampai staf mengetuk kondisi yang terlihat.

Kalau area tertulis "Belum ada info terbaru", laporan contohnya sudah lewat 10 menit. Ketuk kondisi area di tab staf, atau atur ulang data simulasi.

Kedua tab harus di peramban, profil, dan alamat yang persis sama. `localhost` dan `127.0.0.1` dianggap berbeda.

**Mengulang dari awal:** tab staf, paling bawah, **Atur ulang data simulasi**. Hanya data demo di peramban itu yang dihapus.

## Aturan waktu

| Batas | Lama | Setelah lewat |
| --- | --- | --- |
| Laporan kondisi area | 10 menit | Menjadi "Belum ada info terbaru", pengajuan terkunci |
| Jawaban staf | 2 menit | Permintaan berakhir tanpa kode |
| Kedatangan | 15 menit **sejak disetujui** | Kode mati, tempat dilepas |

Tepat di detik batasnya, tenggat menang. Satu area dan satu tab tamu hanya memegang satu permintaan. Setelah reservasi yang disetujui berakhir, area wajib dicek ulang.

## Kalau ada yang gagal

| Yang terlihat | Artinya dan langkahnya |
| --- | --- |
| Penyimpanan peramban tidak bisa dipakai | IndexedDB diblokir, biasanya mode privat atau kebijakan perangkat. Panduan tetap terbuka, pengajuan tidak. |
| Data simulasi di perangkat ini rusak | Atur ulang dari tab staf. Data rusak tidak pernah diganti diam-diam. |
| Penyimpanan belum terkonfirmasi | Tekan **Kirim ulang permintaan yang sama**. ID aksinya sama, jadi tidak tercatat dua kali. |
| Tampilan 3D belum bisa dibuka | WebGL mati atau unduhan terputus. Pilih area lewat daftar, atau **Coba lagi**. |
| Tab lain terlambat berubah | Tanpa BroadcastChannel, tab membaca ulang tiap 5 detik selama terlihat. |

## Batas demo

- Data hanya ada di peramban ini. Tidak ada server, akun, atau sinkronisasi antarperangkat.
- Panel staf tidak dilindungi. Siapa pun yang membuka alamatnya bisa menekan tombolnya. Ini peran contoh, bukan bukti otorisasi.
- Jam mengikuti perangkat dan ditampilkan sebagai WIB.
- Batas waktu, kuota, menu, harga, alamat dan nama area belum disahkan pengelola.
- Pin peta belum dikonfirmasi, jadi tidak ada tombol rute.

## Susunan kode

```
src/domain/      aturan reservasi murni, tanpa peramban
src/data/        IndexedDB, kanal antartab, store tampilan
src/content/     teks dan data. demo/ fiktif, guide.ts untuk yang disetujui
src/features/    tour, scene (Three.js), areas, booking, staff, venue
src/app/         halaman DemoApp dan GuideApp
public-demo/     model, poster dan render dari Blender. Jangan diubah di sini
src/assets/tur/  gambar tiap perhentian tur dan denah garis
```

Mode ditentukan saat build lewat alias `@app-entry`. Guide tidak pernah mengimpor kode demo, jadi URL atau localStorage tidak bisa membukanya.

## Memperbarui isi

- **Guide.** Isi `src/content/guide.ts` hanya dengan info yang bukti persetujuannya sudah ada. Bagian bernilai `null` tidak tampil. Jangan menulis nama narasumber atau tautan bukti di sana.
- **Rute.** Isi `routeUrl` dengan tujuan peta yang sudah diperiksa di lokasi. Demo punya nilai serupa di `src/content/demo/venue.ts`.
- **Menu dan area demo.** `src/content/demo/`. Uji `content.test.ts` memastikan bentuknya tetap benar.
- **Model atau kamera.** Ekspor ulang dari Blender harus mempertahankan enam nama simpul: `AREA_A`, `AREA_B`, `HIT_A`, `HIT_B`, `LANDMARK_CASHIER`, `ROOF_MAIN`. Posisi kamera tiap perhentian ada di `src/features/tour/path.ts` dan harus sama dengan kamera rendernya.
- **Denah garis.** Jalankan `npm run dev`, lalu `node scripts/make-line-art.mjs`. Butuh ffmpeg.

## Uji

```powershell
npm test
npm run test:browser
```

`npm test` menguji aturan dan penyimpanan. `test:browser` membuka Microsoft Edge atau Chrome sungguhan terhadap `dist/`, jadi jalankan `npm run build` lebih dulu. Jam dibekukan di dalam uji untuk memeriksa detik 119/120, 599/600, dan 899/900. Satu kelompok saja: `node tests/browser/run.mjs konflik`. Tangkapan layar: tambahkan `--bukti nama-folder`. Peramban lain: isi `BROWSER_PATH`.

## Kredit

- Enam model kendaraan dari Sketchfab, CC BY 4.0, sudah diubah. Pembuat, tautan dan perubahannya ada di kaki halaman demo dan `public-demo/sketchfab/kredit.md`. Wajib ikut bila gambar atau modelnya dibagikan.
- Pohon, permukaan dan langit dari Poly Haven, CC0.
- Huruf Poppins oleh Indian Type Foundry, SIL Open Font License 1.1. Berkas di `src/assets/fonts/` hanya memuat karakter yang dipakai.
- React, Three.js dan Vite, lisensi MIT.

Kendaraan, jenis pohon dan ruang dalam pada gambar hanya ilustrasi, bukan keadaan warung yang sudah diperiksa.
