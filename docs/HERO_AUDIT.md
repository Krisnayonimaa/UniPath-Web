# Audit hero siswa — 17 Desember 2026

## Hasil yang diperiksa

- Sumber desain: [UniPath — Hero Siswa XII v2](https://www.figma.com/design/401SBBNt6UHhKg6JMrKrWP?node-id=16-2), page `Hero Siswa XII - v2`.
- 20 master komponen berbeda; enam instance unik dalam frame desktop `16:2`, tiga instance unik dalam frame ponsel `16:663`.
- Seluruh master memiliki rig `head`, `eyes`, `torso`, `arm-left`, `arm-right`, `legs`, `shoes`; kedua rig lengan berisi vektor, bukan label kosong.
- Ekspor aktif: `public/images/siswa-v2/grounded/siswa-01.svg` sampai `siswa-20.svg`, dipakai inline oleh `HeroStudent.jsx` melalui `hero-student-assets.js`. SVG asli dan versi fill-only tetap menjadi referensi.
- Semua ekspor memakai `viewBox="0 0 240 527.6943359375"`. Piksel telapak menyentuh baris terakhir kanvas pada 20/20 aset; kepala mempunyai padding atas 29–54 px.
- Pemeriksaan raster khusus mata menemukan dua bentuk mata terpisah pada 20/20 aset. Pemeriksaan visual dilakukan pada seluruh roster, termasuk kedua tangan, kedua bawahan/kaki dan kedua sepatu yang terlihat.

## Perbaikan terarah

| Siswa | Perubahan pada vektor yang sudah ada |
|---|---|
| 03 | Tangan/lengan istirahat yang sebelumnya terhenti pada crop dilengkapi dari vektor master; lengan melambai dipisahkan ke rig yang benar. |
| 06 | Celana diganti kamen melalui bentuk bawahan yang sudah ada, dua betis disambungkan ke sepatu, umpal dan border geometris ditambahkan. Udeng dan Panganjali dipertahankan. |
| 14 | Lengan kanan yang hilang dipulihkan; tiga layer ghost sleeve di belakang lengan pensil dihapus. Ujung pensil dikeluarkan dari kelompok mata. |
| 15 | Lengan kanan dan tangan yang hilang dipulihkan; dua layer sleeve bertumpuk di pinggang dihapus. |
| 17 | Mata dan alis kedua dipulihkan dari fitur vektor yang sudah ada. |
| 18 | Sepasang mata dipulihkan, alis disejajarkan, aksen tenun geometris pada strap ditambahkan. |
| 01–20 | Rig, urutan layer, constraint frame, baseline sepatu, serta dekorasi lama di luar frame diaudit. Tidak ada pencerminan karakter dalam hero. |

Vektor wajah dan pose asli dipertahankan sejauh sesuai perbaikan di atas. Telinga yang tertutup rambut/jilbab tetap mengikuti gaya ilustrasi sumber; audit ini tidak mengklaim semua organ tersembunyi terlihat. Motif kain adalah aksen geometris ilustratif, bukan reproduksi kain adat tertentu.

## Layout dan gerak

Adegan lama yang membuat sampai 25 siswa dari 20 aset, menggilir clone, mencerminkan gambar, melompat dan melakukan bobbing dihapus. Hero sekarang berisi satu baris `flex` dengan `align-items:flex-end`, enam siswa pada desktop dan tiga pada ponsel. Tombol sebelumnya/berikutnya menampilkan seluruh roster tanpa wrap-around atau duplikasi antarhalaman. Kotak komponen dan placeholder mempunyai tinggi yang sama: 420 px desktop, 360 px ponsel.

`HeroStudent.jsx` memakai Motion yang sudah terpasang. Pernapasan hanya pada `upper-body`, kedip pada `eyes`, dan kemiringan kecil pada `head`. `legs` dan `shoes` berada di luar kelompok yang dianimasikan; tidak ada transformasi naik-turun atau hover yang mengangkat sepatu. ID SVG diberi namespace untuk setiap instance React. Gerak berhenti saat tidak tampak, `animate=false`, atau preferensi reduced motion aktif.

## Bukti verifikasi

- Browser lokal 1280 px: enam ID berbeda, nol ID DOM ganda, gap kotak SVG ke tepi hero 0 px untuk seluruh siswa.
- Browser lokal 390 px: tiga ID berbeda, gap 0 px, tidak ada overflow horizontal atau kepala terpotong.
- Empat halaman desktop menampilkan tepat 20 ID, masing-masing satu kali.
- Transformasi sepatu selama animasi: `none`. Console browser tidak mencatat error.
- Figma: constraint vertikal `MAX` (Bottom), clip content dimatikan, gap sepatu master 0 px; selisih instance karena floating point kurang dari 0.001 px.
- `node --test tests/hero-roster.test.mjs`: tiga pengujian kontrak (paginasi unik, rig/baseline/aset berbeda, pasangan mata).
- ESLint dijalankan pada komponen, helper roster, dan pengujiannya.

Belum dilakukan pengukuran performa pada ponsel fisik atau rekaman metrik CLS tersendiri. Preferensi reduced motion ditangani melalui hook Motion dan aturan CSS; perubahan pengaturan OS tidak diuji dengan mengubah konfigurasi komputer pengguna.
