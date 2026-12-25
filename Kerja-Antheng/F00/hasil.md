# F00 · Inventaris dan keputusan ruang kerja

**Simulasi · Tidak memesan tempat di warung**

26 Desember 2026 WIB · Claude Code · Selesai

## Masukan

Paket `developing/`, F03, F08, F09, F10/persiapan-developing.md. Belum ada keluaran F01, F02 atau survei lapangan.

## Keputusan

- Aplikasi hanya di `developing/antheng-web/`. Laporan ini dan bukti tetap di luar repositori aplikasi. Folder ini belum menjadi repositori git.
- Dua build dari satu sumber. `demo` prototipe privat, `guide` hanya info disetujui dan saat ini kosong.
- Paket yang dipasang sesuai izin pengguna: react, react-dom, three, vite, @vitejs/plugin-react, typescript dan empat paket tipe. Tanpa ESLint, Vitest atau Playwright, jadi **lint tidak dijalankan**. Uji memakai `node --test` dan Microsoft Edge lewat DevTools.
- **Arah visual diganti atas permintaan pengguna.** Prompt awal meminta krem, Georgia dan foto pintu. Setelah melihat hasil pertama, pengguna meminta rancang ulang mengikuti video referensi dan 3D yang bisa dijelajahi. Gaya baru dicatat di [F05](../F05/hasil.md).

## Bukti

| Tugas | Hasil diharapkan | Hasil aktual | Status | Bukti privat |
| --- | --- | --- | --- | --- |
| Aset utuh | 25 berkas sesuai acuan | 25 berkas, 6 simpul, 194/194 titik, 3/3 pin | Lulus | `node periksa-aset.mjs` |
| Sumber tidak berubah | F03, F08, F09 dan master Blender tetap | Tidak ada berkas di sana yang ditulis. Render tur membuka master hanya-baca | Lulus | [render.log](../F10/tur/render.log) |

## Instruksi untuk sesi berikut

Putuskan apakah `antheng-web/` dijadikan repositori git, lalu buat commit pertama dari keadaan ini.
