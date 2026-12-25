# F10 · Diorama dan tur di aplikasi

**Simulasi · Tidak memesan tempat di warung**

26 Desember 2026 WIB · Claude Code · Model v10b · Selesai secara teknis

Lanjutan dari [persiapan-developing.md](persiapan-developing.md). GLB, poster, manifest dan katalog tidak diubah.

## Cara kerjanya

1. Halaman terbuka dengan denah garis yang disapu warna menjadi poster. Three.js dan GLB belum diunduh.
2. **Jelajahi 3D** mengunduh keduanya, lalu memutar denah rata, menaikkan dinding dan menyapukan warna.
3. Maket bisa diputar, diperbesar, dibuka atapnya dan diketuk per area.
4. Menggulir membawa kamera turun lewat pintu serong ke kasir, halaman, teras, selasar dan usulan ruang dalam.
5. Di tiap perhentian, kamera 3D berhenti tepat pada sudut render Blender, lalu render penuh menggantikannya.

Tanpa 3D, tur yang sama berjalan memakai delapan render. Render dibuat dari salinan baca master v10 oleh [render_tur.py](tur/render_tur.py), ±25 detik per sudut.

## Q19 di peramban

| Tugas | Hasil diharapkan | Hasil aktual | Status | Bukti privat |
| --- | --- | --- | --- | --- |
| Sinar tegak | 194 sesuai acuan | 194/194 | Lulus | [json](../F11/bukti/peramban-tampilan-panggung-diorama-jelajah-transfer.json) |
| Kamera miring, gulir, ukuran, atap | A dan B tidak tertukar | 172/172 area, 22/22 bukan area di lima keadaan | Lulus | json yang sama |
| Atap tertutup | Klik tidak menembus | 37 dari 87 titik B masih terlihat lewat celah dan memang bisa diketuk, sisanya terhalang | Lulus | [gambar](../F11/bukti/diorama-atap-tertutup.jpg) |
| Lima siklus buka-tutup | 1 lalu 0 kanvas | Sesuai di build dan dev, listener tetap | Lulus | json |
| Gagal muat | Daftar tetap jalan | GLB 404, WebGL mati, konteks hilang, batal cepat | Lulus | [gambar](../F11/bukti/gagal-3d.jpg) |

## Ukuran transfer, cache mati

| Saat | Ponsel 390 | Desktop 1440 |
| --- | --- | --- |
| Muatan awal | 617 KB | 617 KB |
| Setelah 3D terbuka | 3.459 KB | 3.459 KB |
| Seluruh tur dan halaman | 4.638 KB | 4.638 KB |

GLB 2.676.140 byte. Three.js 166 KB setelah gzip. Gambar awal terbesar adalah poster, 238 KB.

## Kelancaran

| Perangkat | Siap | Median per bingkai | p95 |
| --- | --- | --- | --- |
| Desktop RTX 3050 | 0,6 dtk | 10,0 ms | 10,2 ms |
| Emulasi 390 px, CPU 4× lebih lambat | 2,0 dtk | 12,4 ms | 22,1 ms |

Nol gambar ulang saat diam. Emulasi tetap memakai GPU desktop, jadi **kelancaran di ponsel sungguhan belum diketahui**.

## Instruksi untuk sesi berikut

Ukur tur di satu ponsel Android kelas bawah. Bila tersendat, turunkan rasio piksel di `viewer.ts` lebih dulu.
