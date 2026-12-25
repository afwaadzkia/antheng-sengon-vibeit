# F05 · Tampilan tamu dan staf

**Simulasi · Tidak memesan tempat di warung**

26 Desember 2026 WIB · Claude Code · Selesai secara teknis. Belum ditinjau pengguna akhir

## Arah visual

Versi pertama mengikuti prompt: krem, Georgia, foto pintu. Pengguna menilainya terlalu polos. Versi sekarang mengambil bahan warungnya sendiri: beton, roster, papan kuning dan sofa hijau, dengan Poppins tebal dan bidang warna penuh. Alur panggungnya mengikuti [video Kopi Sela](https://www.instagram.com/p/DhPvDfqhxRI/): denah garis, dinding naik, warna menyapu, maket, lalu kamera masuk.

Rujukan lain: [redesain Indomie](https://www.instagram.com/p/DhK8RZJJZiM/), [Cumulus](https://www.awwwards.com/sites/cumulus), [Caffè Design](https://www.awwwards.com/sites/caffe-design). Yang diambil hanya gagasan susunan dan gerak, bukan aset.

## Penyimpangan dari prompt

- Warna dasar `#DFDBD3` dan `#17201C`, bukan `#FFF7E8` dan `#251E19`. Warna status tetap persis.
- Huruf Poppins lokal, bukan Georgia. Judul 44 px di ponsel, sampai 104 px di desktop.
- Pembuka memakai maket, bukan foto pintu. Pintu serong menjadi perhentian pertama tur.
- Menu dan Lokasi ada di navigasi atas, tidak menjadi tombol di bawah judul.

## Bukti

| Tugas | Hasil diharapkan | Hasil aktual | Status | Bukti privat |
| --- | --- | --- | --- | --- |
| 320, 390, 768, 1440, zoom 200% | Tanpa luapan atau potongan | 45/45 pemeriksaan | Lulus | [tangkapan](../F11/bukti/) |
| Layar pendek dan melintang | Tombol tidak tertutup | 36/36 kombinasi, 12 ukuran | Lulus | `panggung*.jpg` |
| Kontras dan sasaran sentuh | 4,5:1, 44 dan 48 px | Sesuai untuk teks di atas warna polos | Lulus | json F11 |
| Teks di atas foto | Terbaca | Dilihat pada tangkapan, tidak diukur otomatis | Lulus | `*-02-area.jpg` |
| Keyboard dan pengurangan gerak | Fungsi inti terjangkau | Pengajuan selesai tanpa tetikus, intro dilewati | Lulus | json F11 |
| Pembaca layar sungguhan | Urutan dan pengumuman wajar | Belum dicoba dengan NVDA atau TalkBack | Belum diuji | |

## Instruksi untuk sesi berikut

Buka demo di satu ponsel Android murah lewat jaringan lokal dan coba gulir turnya dengan jempol.
