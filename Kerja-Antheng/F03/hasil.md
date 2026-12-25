# F03 · Bentuk dasar Antheng Sengon

25 Desember 2026 WIB · Codex · v11 · Selesai untuk simulasi geometri

Simulasi · Tidak memesan tempat di warung

## Sumber dan tujuan

Acuan privat dari paket Antheng-VibeIT, indeks 07-Referensi, dokumen produksi Blender, kontrak simulasi, prompt-master.txt dan koreksi U1–U11 dalam ../F08/koreksi-model.md. Tidak ada hasil ukur F02. Semua 46 berkas JPG berhasil dibaca. Sampul hanya dinilai pada bingkai yang tersimpan. Pemeriksaan mata dilakukan lewat lembar kontak dan detail ukuran asli yang relevan. P01–P10 menunjukkan proses konstruksi. IG-R08/09 belum pasti lokasinya. Gambar IG-R01 berisi halaman dan IG-R02 berisi konter, walau catatan indeks membahas adegan lain. Foto pengunjung tetap di arsip privat.

Buka [antheng-blockout-v11.blend](antheng-blockout-v11.blend) di Blender 5.2 LTS. Periksa [denah](preview-v11/TOP.png), [akses](preview-v11/ENTRY.png), [tampak depan](preview-v11/FRONT.png), [tanpa atap](preview-v11/ISO.png) dan [dengan atap](preview-v11/ATAP.png). Direktori preview tanpa versi merupakan arsip v01. Jangan memakai angka parameter.json lama di F03 untuk melanjutkan revisi. Masukan aktif ada di [../F09/src/parameter.json](../F09/src/parameter.json). Generator dan petunjuk ada di [laporan ekspor](../F09/laporan-ekspor.md).

## Keputusan dan batas

- Nol dunia di tengah mulut masuk. Meter, Z ke atas, Y ke dalam berdasarkan sketsa, tanpa orientasi kompas. CAM_TOP menaruh parkir di atas. X negatif bergerak ke kanan gambar.
- Koreksi manusia menempatkan ruang utama sebelum halaman dan teras baja di belakang. Selasar memiliki tempat duduk. Di luar selasar ada ruang dalam tamu setelah batas dapur. Jalur turun di ujung kasir mengarah serong ke kanan bawah. Ruang privat tetap dibatasi. Bukaan ilustratif ruang tamu menghadap sela tempat duduk di galeri. F09 memberi contoh penataan dengan koleksi terpisah atas permintaan U11.
- Arah sudah dijelaskan pengguna. Nilai panjang, tinggi, lebar, kemiringan dan jumlah pengulangan merupakan asumsi agen. 39 masukan dicatat di [asumsi-geometri.csv](asumsi-geometri.csv). Tinggi tiap turunan berasal dari front_rise dibagi steps. Kedalaman lintasan di samping dapur berasal dari kitchen_depth dikurangi front_depth. Jarak antarkolom adalah acuan pengulangan. Lebar mulut akses melintang dipakai sebagai pengecekan bebas, tanpa kalibrasi piksel ke meter.
- Alternatif lama v01 dan lateral v03 tersedia di berkas terdahulu serta sebagai bentuk pembanding di QA. Bentuk dasar menguji hubungan ruang. Kursi, kisi dan instrumen terperinci ada dalam F09.

| Tugas | Diharapkan | Hasil aktual | Status | Bukti privat |
|---|---|---|---|---|
| Referensi | Seluruh ID dapat dilacak | 46/46, konflik per ID | Lulus | referensi.csv, kontak0.jpg hingga kontak6.jpg, cek.py, bukti.py |
| Bentang | Sumbu kolom mengikuti modul | Dari 3,86 ke 4,01 m pada proses terpisah, kepala kolom mencapai balok, tetap dalam batas | Lulus | ../F09/qa/bentang11.log |
| Berkas | Bisa dibuka lagi | Kamera dan node terbaca lewat proses bersih | Lulus | ../F09/qa/block11.log dan ../F09/qa/blok.json |
| Pengukuran | Dua arah tapak dan perbedaan tinggi | Tidak ada data ukur | Belum diuji | ../F08/koreksi-model.md |

## Langkah berikutnya

Mulai dari foto frontal siang yang menampilkan kedua ujung atap, akses, pagar dan parkir sekaligus dari tempat aman. Cocokkan sketsa U1, U3 dan U7. Validasi F08 sebelum menyatakan ukuran, ID pemantauan atau fasilitas sebagai fakta. F09 v10 sudah menggunakan koreksi percakapan yang tersedia.
