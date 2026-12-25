# F04 · Fondasi dan dua build

**Simulasi · Tidak memesan tempat di warung**

26 Desember 2026 WIB · Claude Code · antheng-web 0.1.0 · Selesai

Node 24.13.1, npm 11.8.0, React 19.3.1, Vite 8.4.6, TypeScript 7.1.2, Three.js 0.188.0. Satu `package-lock.json`.

Mode dipilih saat build lewat alias `@app-entry`. Hanya nilai persis `demo` yang membuka simulasi. Guide tidak mengimpor satu pun berkas demo, jadi tidak ada sakelar yang bisa dibalik dari URL.

| Tugas | Hasil diharapkan | Hasil aktual | Status | Bukti privat |
| --- | --- | --- | --- | --- |
| `npm run typecheck` | Bersih | Bersih, dua tsconfig | Lulus | keluaran perintah |
| `npm run build` | Dua folder terpisah | demo 48 berkas 7,22 MB, guide 5 berkas 0,26 MB | Lulus | `dist/` |
| `npm run check:dist` | Guide tanpa simulasi, tanpa berkas privat | Sesuai | Lulus | `scripts/check-dist.mjs` |
| Jalur relatif | Jalan di subfolder | `/coba/warkop/` termuat penuh termasuk 3D | Lulus | [json](../F11/bukti/peramban-alur-tenggat-konflik-gagal-guide-akses.json) |
| Lint | Tidak ada temuan | Tidak dijalankan, ESLint di luar izin paket | Belum diuji | |

Dua puluh gambar katalog di `public-demo/images` ikut tersalin ke dist karena isi folder itu harus dipertahankan, tetapi halaman tidak lagi mengunduhnya.

## Instruksi untuk sesi berikut

Putuskan apakah ESLint boleh ditambahkan.
