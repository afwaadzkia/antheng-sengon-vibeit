# Kontrak reservasi • waktu dan konflik

Contoh demo menggunakan tab A untuk tamu dan tab B untuk staf simulasi. Kedua tab menggunakan origin, profil, penyimpanan dan perangkat yang sama. Tidak ada komunikasi dengan warung. Pada setiap aksi, selesaikan transaksi penyimpanan sebelum menampilkan hasil.

## Transisi

| Awal | Peristiwa | Hasil yang disimpan |
| --- | --- | --- |
| Tanpa alokasi | Syarat terpenuhi, sesi dan area bebas | pending dengan respond_by = requested_at + 120 detik. Tidak ada kode. |
| pending | Tanda cukup untuk seluruh rombongan sudah dipasang dan waktu belum habis | confirmed, kode simulasi unik di antara yang aktif dan hold_until = confirmed_at + 900 detik |
| pending | Petugas menolak dengan alasan | rejected, lepaskan alokasi |
| pending | Waktu mencapai respond_by | unanswered, lepaskan alokasi |
| pending atau confirmed | Pemilik membatalkan sebelum batas | cancelled, catat aktor |
| confirmed | Staf membatalkan karena kendala dan memberi alasan | cancelled dengan alasan yang bisa dilihat pemohon |
| confirmed | Kode sesuai dan waktu kurang dari hold_until | arrived, kode dinonaktifkan |
| confirmed | Waktu mencapai hold_until | expired, kode dinonaktifkan |

Semua status akhir melepas alokasi tepat sekali dan tidak dapat dibuka ulang. Setiap keluar dari confirmed juga menetapkan needs_recheck. Catat bahwa tanda fisik perlu dilepas. Sembunyikan status lama sampai ada pengamatan baru. Jika tanda sudah terpasang saat persetujuan gagal karena waktu habis atau tab lain membatalkan, petugas harus mengecek hasil, melepas tanda dan mengamati ulang.

## Keputusan deterministik

1. Baca keadaan terkini serta waktu. Selesaikan tenggat lebih dahulu. Pada detik 120 atau 900, kedaluwarsa menang. Usia laporan 600 detik menghasilkan unknown. Kedaluwarsa laporan tidak membatalkan reservasi yang sudah berlaku.
2. Aksi ulangan ber-ID dan isi identik tidak membuat efek kedua. Tampilkan kondisi terbaru jika hasil pertama sudah berubah. Bila versi yang dibaca salah, tolak perubahan, baca ulang, dan minta penilaian baru. Jangan memutar ulang keputusan staf tanpa tindakan baru.
3. Kelayakan pengajuan dihitung ulang dari status, kesegaran, kuota, sesi dan intake. Tolak bila salah satu tidak sesuai. Jeda intake menahan pengajuan baru. Permintaan berjalan tetap dapat diproses.
4. Saat menyetujui, wajib ada pengecekan fisik baru dan tempat bagi seluruh rombongan. Tolak persetujuan untuk area nonaktif, full atau closed. Validasi formulir, versi dan kuota di transaksi yang sama. Perubahan kondisi selanjutnya tidak menghapus komitmen aktif.
5. Tampilkan batas WIB sampai detik. Hitung sisa berdasarkan tenggat tersimpan. Muat ulang, membuka menu, atau mengganti kamera tidak memperpanjang waktu. Hanya tampilkan kode bila confirmed dan belum kedaluwarsa.

## Contoh terukur

Gunakan [alur waktu](alur.simulasi.json) dengan jam uji. Jam 18.40 WIB pengajuan masuk, 18.41 disetujui dan 18.56 mencapai batas. Tamu yang tiba 18.55.59 masih tepat waktu. Jalankan kasus 18.56 dengan salinan keadaan terpisah. Setiap pengulangan demo memerlukan waktu dasar baru. Tanggal fixture tidak boleh membuat laporan kedaluwarsa ketika pertama dibuka.

**Pilot masa depan.** Respons publik hanya memuat data area. Kode dan data rombongan hanya ada pada respons privat yang berwenang. Untuk layanan bersama diperlukan sumber waktu server, validasi akses, pembatasan tindakan, transaksi, pemulihan jaringan dan proses kedaluwarsa independen. Demo frontend tidak memberi jaminan tersebut.