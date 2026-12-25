# Antheng Sengon · Ruang kerja tim VibeIT

> **Repo ini harus tetap privat.** Isinya memuat foto dari Instagram dan TikTok yang izin publikasinya belum tercatat, serta catatan internal. Lomba meminta repo publik yang terpisah, khusus karya. Lihat [Repo publik untuk lomba](#repo-publik-untuk-lomba).

Prototipe web untuk melihat ruang Warkop Antheng Sengon dalam 3D dan mengajukan tempat duduk. Semua status, menu, harga dan reservasinya simulasi.

## Mengambil repo pertama kali

Butuh [Git](https://git-scm.com), [Git LFS](https://git-lfs.com) dan [Node.js 24](https://nodejs.org). Pasang Git LFS **sebelum** clone. Tanpa itu berkas Blender dan gambar hanya berisi teks penunjuk beberapa baris.

```powershell
git lfs install
```

```powershell
git clone https://github.com/afwaadzkia/antheng-sengon-vibeit.git
```

Unduhannya sekitar 2 GB. Kalau hanya mau mengerjakan web, ambil versi ringan. Aset aplikasinya sudah ikut:

```powershell
$env:GIT_LFS_SKIP_SMUDGE = '1'; git clone https://github.com/afwaadzkia/antheng-sengon-vibeit.git; $env:GIT_LFS_SKIP_SMUDGE = $null
```

Berkas besar bisa menyusul per folder, misalnya master Blender terbaru:

```powershell
git lfs pull --include "Kerja-Antheng/F09/antheng-final-v10.blend"
```

## Menjalankan web

```powershell
npm --prefix Kerja-Antheng/developing/antheng-web ci
```

```powershell
npm --prefix Kerja-Antheng/developing/antheng-web run dev
```

Buka http://localhost:5173 untuk tamu dan http://localhost:5173/#staf-simulasi untuk staf, di peramban yang sama. Rincian lain ada di [README aplikasi](Kerja-Antheng/developing/antheng-web/README.md).

## Isi

| Folder | Isi |
| --- | --- |
| `Antheng-VibeIT/` | Paket acuan: PRD, desain, panduan tiap fase, guidebook lomba, foto referensi. **Jangan diubah** |
| `Kerja-Antheng/developing/antheng-web/` | Kode aplikasi React |
| `Kerja-Antheng/developing/sumber-blender/` | Salinan master Blender dan galeri render untuk aplikasi |
| `Kerja-Antheng/F03/` | Blok awal bangunan, v01 sampai v11 |
| `Kerja-Antheng/F08/` | Hasil pemeriksaan, koreksi model, catatan izin aset |
| `Kerja-Antheng/F09/` | Produksi 3D. Master terbaru `antheng-final-v10.blend`, versi web `antheng-web-v10b.blend` |
| `Kerja-Antheng/F10/tur/` | Render tiap sudut tur dan skripnya |
| `Kerja-Antheng/F11/` | Hasil uji 33 kasus, daftar cacat, tangkapan layar |
| `Kerja-Antheng/F12/` | Draf naskah demo, bahan poster, daftar yang harus dikerjakan manusia |

Mulai membaca dari [kewajiban manusia](Kerja-Antheng/F12/kewajiban-manusia.md) dan [keputusan kesiapan](Kerja-Antheng/F11/keputusan-rilis.md).

## Bekerja bersama

1. Tarik dulu perubahan terbaru, lalu buat cabang: `git switch -c nama/hal-yang-dikerjakan`.
2. Kirim cabangnya dan buka pull request ke `main`.
3. Untuk web, jalankan `npm run build` dan `npm test` di folder aplikasi sebelum mengirim.

**Berkas Blender tidak bisa digabung.** Kalau dua orang menyunting berkas yang sama, salah satu hasilnya hilang. Kunci berkasnya sebelum mulai menyunting:

```powershell
git lfs lock "Kerja-Antheng/F09/antheng-final-v10.blend"
```

Lepas dengan `git lfs unlock` setelah selesai. `git lfs locks` memperlihatkan siapa yang sedang memegang apa.

**Kuota.** Akun gratis punya 10 GiB penyimpanan LFS dan 10 GiB unduhan per bulan, dihitung ke pemilik repo. Satu clone penuh memakai sekitar 2 GB, dan setiap versi `.blend` baru menambah sekitar 120 MB. Tarik perubahan, jangan clone berulang kali.

## Repo publik untuk lomba

Jangan mengubah repo ini menjadi publik. Riwayatnya tetap memuat foto privat walau berkasnya sudah dihapus. Buat repo baru berisi folder aplikasi saja:

```powershell
git subtree split --prefix Kerja-Antheng/developing/antheng-web -b rilis-web
```

Sebelum mendorong cabang `rilis-web` ke repo publik, selesaikan izin nama, alamat dan aset di [daftar aset](Kerja-Antheng/F12/daftar-aset.csv).
