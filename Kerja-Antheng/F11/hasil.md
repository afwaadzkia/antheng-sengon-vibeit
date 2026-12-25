# F11 · Uji di aplikasi jadi

**Simulasi · Tidak memesan tempat di warung**

26 Desember 2026 WIB · Claude Code · antheng-web 0.1.0 · Selesai untuk yang bisa diuji tanpa peserta

- [matriks-hasil.csv](matriks-hasil.csv): 33 kasus beserta hasil aktual, origin, ukuran layar dan bukti
- [bugs.md](bugs.md): sepuluh cacat yang diperbaiki dan yang masih terbuka
- [keputusan-rilis.md](keputusan-rilis.md): kesiapan tiap lingkup
- [bukti/](bukti/): 105 tangkapan dan dua berkas json

Lingkungan: Windows 11 Pro, Edge 159.0.4402.78 tanpa jendela, RTX 3050. Semua ukuran ponsel adalah emulasi. Diorama 194 titik diuji di server pengembangan, sisanya pada hasil build.

Mengulang dari `developing/antheng-web/`: `npm run build`, `npm test`, `npm run test:browser`. Seluruh kelompok sekaligus memakan sekitar satu menit.

## Belum berjalan

U27 butuh peserta. U28 butuh penanggung jawab menu. U33 butuh materi final dan URL. Safari, Firefox, ponsel sungguhan dan pembaca layar belum dicoba.

## Instruksi untuk sesi berikut

Jalankan demo di hadapan pengelola, lalu isi U28 bersama mereka memakai tabel menu yang asli.
