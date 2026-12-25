# F06 · Data lokal dan sinkronisasi dua tab

**Simulasi · Tidak memesan tempat di warung**

26 Desember 2026 WIB · Claude Code · Selesai

Satu snapshot di IndexedDB `antheng-demo`, store `state`, kunci `demo-v1`. Tiap aksi membaca, menuntaskan tenggat, memutuskan dan menulis dalam satu transaksi. Sukses baru ditampilkan setelah `oncomplete`. Kanal `antheng-demo-v1` hanya mengirim nomor revisi.

| Tugas | Hasil diharapkan | Hasil aktual | Status | Bukti privat |
| --- | --- | --- | --- | --- |
| Dua tab satu origin | Berubah bersama | Kode, waktu dan status sama | Lulus | U32, U05 |
| Kanal mati | Menyusul sendiri | Baca ulang 5 detik | Lulus | U22 |
| Penyimpanan diblokir, penuh, rusak | Jujur dan bisa pulih | Tidak ada status rekaan | Lulus | U21 |
| Hasil tulis tidak jelas | ID sama, satu catatan | Satu permintaan, satu alokasi | Lulus | U08 |

Uji peramban menemukan satu kelemahan nyata: baca ulang berkala semula bergantung pada jam dinding dan berhenti bila jam perangkat dimundurkan. Sekarang memakai hitungan detak. Lihat [bugs.md](../F11/bugs.md).

**Batas.** Data hanya berada di satu profil peramban. Ini bukan bukti untuk layanan banyak perangkat.

## Instruksi untuk sesi berikut

Bila pilot disetujui, ganti `src/data/` dengan server. `src/domain/` bisa dipakai ulang apa adanya.
