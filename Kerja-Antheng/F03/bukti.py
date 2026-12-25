from pathlib import Path
import json,csv
from PIL import Image
d=Path(__file__).resolve().parent
r=d.parent.parent/'Antheng-VibeIT'/'07-Referensi'
rows=list(csv.DictReader(open(r/'Indeks-46.csv',encoding='utf-8-sig')))
cat="""R01|menuju ujung|batang ramping, sandaran bilah, papan atas|alas pagar|H03 pagar terang dan jarak huruf di atas|indeks rak dan modul biru berbeda|gunakan siluet halaman
R02|serong konter|kisi, panel, antrean malam|lantai|K04 kisi dan baris botol|indeks AC dan ruang lain berbeda|tanpa AC
R03|searah selasar|titik cahaya di lorong, logam kiri dan kayu kanan|pangkal terjauh|T03 jendela memanjang dan rangka|sampul saja|dua baris berbeda
R04|menyeberang teras|plafon putih, titik lampu dan kolom|perabot tertutup orang|T02 deret kolom dan plafon rata|padat sesaat|pisahkan lampu
R05|serong di bawah atap|tepi baja, jendela seberang, pangkas|pertemuan penuh|R06 meja dekat paving dan garis jendela|basah|kilau hujan diabaikan
R06|menyeberang halaman|dudukan bulat, bangku blok dan kerikil|sisi jauh|H05 pohon kurus dan tepi blok|eksposur malam|modul bundar
R07|serong sepanjang paving|balok, cermin kanan, rak terang|isi rak|B03 kolom beton dan rangka teras|posisi absolut ambigu|braket dan ambalan
R08|dari teduh|lantai kotak dan pohon pangkas|kedua ujung|H04 paving dan cabang|lokasi belum pasti|tak mengunci posisi
R09|parkir malam|pohon besar, motor dan cahaya panjang|akses|D01 motor dan garis terang|lokasi belum pasti|hanya pembanding
P01|sejajar pagar|roster memanjang, celah dan rangka atap|ujung|B01 kisi dan alas rendah|roster lama|ritme saja
P02|sudut luar|pertemuan atap, ambang bertingkat|bagian dalam|H02 dua arah bidang dan kolom|tangga sementara mungkin berubah|beda elevasi saja
P03|ke tetangga|batas rendah dan dinding tinggi|tepi akses|P09 pembatas dan atap tetangga|kepemilikan tak jelas|keluarkan tetangga
P04|sepanjang koridor|bukaan kiri dan plafon|ujung koridor|P05 sudut plester dan bukaan|label fungsi|tanpa fungsi
P05|melalui bukaan|ambang lebar dan plafon rata|sisi kiri|P04 plester dan garis atas|label lama|tanpa ruang tambahan
P06|ke batas belakang|tanah kosong dan fondasi|hubungan ke aula|P07 pisang dan sisi lahan|label biliar|tanpa meja permainan
P07|sisi luar|kolom dan lis tinggi|sambungan depan|P06 tanah dan rumpun|label permainan|abaikan fungsi
P08|sejajar jalan|pohon, garis kolom dan bahu jalan|akses aktif|D01 pohon dan garis atap|belum ada pagar akhir|banding lapisan
P09|di sela atap|pohon muda dan dua bidang atap|ujung kiri|H02 pertemuan dan pohon tipis|vegetasi berubah|cek bentuk saja
P10|dari bawah|kuda-kuda dan silang logam|penutup jadi|T06 kisi dan rusuk|bagian sudah tertutup|abaikan perancah
D01|serong malam|motor, pagar dan cahaya tepi|ujung kiri kanan|D02 bilah dan pohon muda|akses belum jelas|pagar terbagi
D02|jalan menuju pagar|potongan huruf, motor, batu|awal tulisan|D01 motor dan lis atap|pantulan terbalik|pelat kosong dekat jalan
D03|samping jalan|paving, saluran dan pohon rindang|ujung gerai|D02 bibir batu dan motor|pelana belum terikat|hilangkan pelana
H01|aksial ke pagar|paving, kerikil, deret meja dan ujung papan|kiri kanan bangunan|H03 dua lorong dan pagar|perspektif lebar berbeda|sumbu COURT
H02|diagonal ke sayap|dua tepi atap, tiang, pipa balik|tumpuan jauh|H07 bilah dan lengan|jumlah lepas|modul hitam
H03|aksial|papan tinggi, dua jalur dan bilah|bagian belakang papan|H01 pagar dan paving|bukan D02|pelat ujung
H04|serong dari paving|bayang, kerikil, pangkas dan blok|kolom dekat|H05 batang tipis dan blok|bayang bergeser|jalur tepi
H05|ke ujung malam|pohon tipis, bangku, jalur|batas sisi jauh|H04 blok dan batas kerikil|warna lampu|bedakan bahan
H06|malam dari teduh|cabang pangkas, meja, cahaya|detail depan|H03 pagar dan papan|lampu silau|cek siluet
H07|dari meja|lengan pipa, lipatan bilah dan batu|sambungan bawah|H02 celah dan lengkung|barang pribadi|modelkan rangka saja
T01|ke sudut teras|plafon lebar, rongga bangku dan tiang|ujung plafon|T02 lampu dan kolom|arah kasir tak pasti|plafon rata
T02|sepanjang lorong|panel kaki melengkung, slot, jalur|belakang baris|T03 slot dan tepi pirang|variasi kursi|potongan nyata
T03|sepanjang baja|jendela panjang, rusuk dan dua baris|ujung rangka|R03 logam kiri dan kayu kanan|kaca buram|tanpa ruang di balik
T04|malam di bawah plafon|titik cahaya, pembagi dan panel|tepi luar|T01 deret bangku dan lampu|kursi anak lepas|tanpa aksesori sementara
T05|tinggi duduk|bibir gelap, penyekat dan kursi|plafon dekat|T02 celah dan bukaan samping|perspektif rendah|meja berpanel
T06|dari bawah baja|kipas, sorot, kisi dan tiang|banyak kaki|T03 dinding panjang dan rusuk|teks layar|braket di atap
K01|frontal jauh|bangku dekat, panel, bidang merek dan kisi|sisi kiri|K02 lis panel dan kisi|bangku terpisah|pisahkan meja
K02|frontal rendah|lis ganda, tiang bundar dan sabuk|ujung konter|K03 metal dan sabuk|logo belum diizinkan|pelat netral
K03|serong kiri|terminal, kipas dan bukaan kanan|belakang alat|K02 lis dan antrean|arah akses tidak pasti|sisakan jalur
K04|serong malam|kisi, botol, cahaya bawah|pangkal belakang|R02 kisi dan ritme panel|paparan tinggi|pisah cahaya
K05|serong dekat|serat, pompa dan tumpukan|kaki konter|K04 sambungan dan kisi|isi berubah|wadah netral
K06|dari dudukan|tepi atap, kolom dan sisi terbuka|sebagian muka|K01 bangku dan kisi|bangunan lain|cek bukaan saja
B01|serong ke batas|papan dua kaki, blok dan bangku|ujung kaki|H05 tepi dan bangku|tulisan privat|kuning kosong
B02|frontal dinding|panel kuning, bidang gelap dan undak|fungsi bidang|R07 sorot dan kuning|kaca belum pasti|bidang netral
B03|ke atas tiang|cermin, pelindung dan silang|braket belakang|R07 kisi dan kolom|pantulan distorsi|tanpa kalibrasi pantulan
B04|dari atas konter|baki, takik, kotak bertutup|dasar|B05 bibir dan bungkus|kaca lokal|tanpa etalase besar
B05|diagonal ke baki|slot, kemasan dan roti|isi jauh|B04 baki dan tutup|stok sesaat|siluet tanpa merek"""
def write(file,head,data):
 with open(file,'w',newline='',encoding='utf-8-sig') as f:
  w=csv.writer(f);w.writerow(head.split('|'));w.writerows(data)
ref=[]
for row,s in zip(rows,cat.splitlines(),strict=True):
 id=row['ID'];key,*rest=s.split('|');assert id[3:]==key
 with Image.open(r/row['Berkas dari folder 07-Referensi']) as im:im.load();dim=str(im.size)
 ref.append([id,'terbuka '+dim,'arsip konstruksi, lokasi dan kondisi akhir perlu dicek' if key[0]=='P' else row['Jenis'],*rest])
write(d/'referensi.csv','ID|status|sumber|arah|terlihat|tertutup|patokan cocok|konflik|keputusan',ref)
pars=json.loads((d.parent/'F09/src/parameter.json').read_text(encoding='utf-8-sig'))
geo="""H01 H03|tepi kiri kerikil|tepi kanan|lima sumbu contoh|baris dan sayap
H01 H04|nat pertama|nat akhir|dua lorong|lantai dan HIT
D01 D02|pagar kiri|pagar kanan|celah simulasi|ambang dan pagar
D01 H01|pusat halaman|pusat masuk|garis pandang|tapak dan HIT
H01 H04|nat|nat berikut|pola persegi|paving
H04 H07|paving|kerikil|bahan terpisah|kaki luar
H01 H04|ambang|kerikil|jalur silang|tepi dan kursi
B02 R07|paving|lantai teduh|ada beda level|seluruh teras
T01 T06|sumbu 1|sumbu 2|modul utama|kolom rangka lampu
R07 T02|sisi kolom|sisi lawan|profil persegi|struktur
T01 T06|lantai|kepala tiang|ruang bebas|atap perangkat
H02 P02|tepi|naik per meter|arah lembar|penutup
H02 R07|batas lantai|tepi atap|naungan|lis
H02 T02|kiri dudukan|kanan dudukan|pasangan|kursi
T02 H02|telapak|dudukan|postur rendah|kaki
T03 H01|lantai|atas daun|ruang lutut|meja
H03 T04|sumbu meja|sumbu berikut|barisan|grup dan HIT
H01 H03|modul dasar|sumbu tambahan|ruang jalan|lorong
K01 K02|ujung kiri|ujung kanan|ritme lis|panel dan antre
K03 K05|muka|belakang|ruang baki|konter
K02 K04|lantai|atas|relasi dengan sabuk|panel dispenser
K06 K01|sumbu teras|sumbu konter|belum ada ikatan|kasir
B01 D01|bilah|bilah berikut|pola celah|pagar
D02 D03|sumbu masuk|sumbu pelat|potongan depan|pelat jalan
D01 D03|pagar|bibir saluran|lapisan parkir|alas jalan pohon"""
base=json.loads((d/'v01/parameter.json').read_text(encoding='utf-8-sig'))
tab=dict(zip(base,geo.splitlines(),strict=True))
tab.update({
'court_width':'H01 H03 U3|sisi depan halaman|sisi belakang|sumbu dalam|jalur dan baris',
'court_depth':'H01 H04 U3|kiri kerikil|kanan kerikil|sumbu melintang|lantai dan HIT',
'counter_offset':'K01 K06 U7|pembatas dapur|sumbu panjang kasir|panah mendatar ke kanan dengan celah petugas|kasir dan antrean',
'front_depth':'U1 U3|ambang|tepi podium|ruang utama di depan|batas halaman dan atap',
'walk_depth':'U3|tepi kanan halaman|fasad ruang dalam|selasar beratap|jalur dan kursi samping',
'kitchen_depth':'U4 U6|garis depan|awal indoor tamu|termasuk lintasan ke kamar mandi|batas ruang kanan',
'front_rise':'U6 U7 U8|lantai selasar|lantai depan|podium naik relatif|pondasi dan tangga',
'kitchen_span':'U4 U7|tepi kanan halaman|sekat dapur|mendekatkan konter|panel dan dinding',
'steps':'U6 U7 U8|bordes atas|lantai selasar|tiga kali turun sebagai contoh|jumlah beda tinggi',
'stair_angle':'U7|sumbu masuk +Y|arah turun ke kanan|serong dari ujung konter|bordes dan tepi undak',
'stair_width':'U7|sisi tangga|sisi lainnya|ruang untuk melintas|undak dan bordes',
'tread':'U7|hidung atas|hidung bawah|pijakan antara|panjang lintasan',
'room_depth':'U3 U4|kaca|dinding luar|selubung netral|ruang tamu dan dapur',
'entry_run':'U1 U5|pangkal panel|ujung proyeksi melintang|akses serong|bingkai masuk',
'entry_rise':'U1 U5|pangkal panel|ujung proyeksi ke dalam|jarak mendatar searah +Y|bingkai masuk',
'entry_height':'U5|ambang|profil atas|bidang buram|pintu',
'screen_height':'U5|ambang|atas kisi|proporsi bukaan|kisi pagar'})
assert set(tab)==set(pars)
data=[]
for k,v in pars.items():
 st=tab[k]
 ids,a,b,why,affected=st.split('|')
 data.append([k,v,{'roof_pitch':'m/m','steps':'turunan','stair_angle':'derajat'}.get(k,'m'),'dugaan',' '.join(('IG-' if x[0] in 'RP' else '' if x[0]=='U' else 'TT-')+x for x in ids.split()),a,b,why,affected,'Ukur '+a+' ke '+b+' dan foto kedua titik pada bidang sama'])
write(d/'asumsi-geometri.csv','parameter|nilai|satuan|status|ID bukti|titik awal|titik akhir|alasan|komponen terdampak|cara memeriksa ulang',data)
