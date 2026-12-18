# Aturan UX Tersirat per Halaman UniPath

Dokumen pendamping `flowchart.md`. Isinya: prinsip UX yang dipakai, section wajib per halaman, dan aturan tersirat yang berlaku pada tiap section. Dipakai saat memutuskan "halaman ini butuh section apa" dan "apa yang tidak boleh ada".

Semua prinsip di bawah dikutip dari sumber primer (Laws of UX, NN/g, W3C WCAG 2.2). Daftar URL di bagian akhir.

Catatan: daftar section per halaman disusun dari komponen di `src/app/**` dan `src/components/**` per 16 Desember 2026. Sebelum mengubah UI, cocokkan dengan tampilan nyata di 390 px.

## 1. Kosakata prinsip

| Prinsip | Arti satu baris | Paling sering dipakai untuk |
|---|---|---|
| **Jakob's Law** | Pengguna menghabiskan waktunya di situs lain, jadi ia membawa ekspektasi dari sana | Tata letak header/footer, posisi tombol utama, perilaku form dan tabel |
| **Hick's Law** | Waktu memutuskan naik seiring jumlah dan rumitnya pilihan | Menu, filter, daftar prodi, pemilih jalur |
| **Fitts's Law** | Waktu mencapai target bergantung pada jarak dan ukuran target | Ukuran tombol, jarak CTA di mobile, target ketuk minimal |
| **Miller's Law** | Memori kerja manusia terbatas; orang mengelompokkan informasi | Jumlah item per grup, pemecahan form panjang, ringkasan dashboard |
| **Law of Proximity** | Benda yang berdekatan dianggap satu kelompok | Jarak antar-section, label vs isian, kartu vs tombol aksinya |
| **Recognition over recall** | Mengenali lebih mudah daripada mengingat | Menampilkan pilihan yang sudah ada, ringkasan status, riwayat |
| **Progressive disclosure** | Tampilkan yang perlu dulu, sisanya atas permintaan | Detail prodi, penjelasan zona, form lanjutan, bantuan |
| **Aesthetic-Usability Effect** | Tampilan rapi dianggap lebih mudah dipakai | Konsistensi visual; jangan dipakai menutupi alur yang membingungkan |
| **WCAG 1.4.3 Contrast** | Teks minimal 4,5:1 (3:1 untuk teks besar) | Warna teks sekunder, label, placeholder, teks di atas gambar |
| **WCAG 2.5.8 Target Size** | Target ketuk minimal 24×24 CSS px | Tombol ikon, tautan di dalam teks, kontrol di mobile |
| **WCAG 3.3.1 Error Identification** | Error dijelaskan dalam teks, bukan hanya warna | Validasi form di auth, profil, pilih-prodi |
| **WCAG 2.4.7 Focus Visible** | Fokus keyboard harus terlihat | Semua tombol, tautan, tab, drawer |

## 2. Aturan global (berlaku di semua halaman)

1. **Satu aksi utama per layar.** Aksi sekunder tidak boleh sekuat aksi utama secara visual (Hick's Law + hierarki).
2. **Header dan footer konsisten.** Pengunjung memakai mental model situs lain; jangan pindahkan navigasi antar halaman (Jakob's Law).
3. **Mobile-first 390 px.** Tidak ada scroll horizontal, CTA utama terjangkau ibu jari, target ketuk ≥ 24×24 px (Fitts's Law, WCAG 2.5.8).
4. **Kelompokkan dengan jarak, bukan garis saja.** Jarak dalam satu kelompok lebih kecil daripada jarak antar-kelompok (Law of Proximity).
5. **Status selalu punya teks.** Zona, lockout, dan progres tidak boleh dibedakan hanya lewat warna (WCAG 1.4.1/1.4.3).
6. **Error di dekat penyebabnya**, dalam kalimat yang menyebut apa yang salah dan apa langkah berikutnya (WCAG 3.3.1).
7. **Fokus keyboard terlihat** pada tombol, tab, drawer, dan tautan (WCAG 2.4.7).
8. **Jujur soal status sistem.** Jangan tampilkan fitur, email reset, OTP, atau data 2027 yang belum berjalan.
9. **Setiap angka punya sumber dan tahun**, dan zona selalu berlabel "perkiraan".
10. **Data privat tidak diminta ulang di halaman publik**; admin hanya melihat agregat.

## 3. Section wajib dan aturan tersirat per halaman

Kolom "Aturan tersirat" adalah hal yang harus benar agar halaman terasa jelas, bukan sekadar daftar komponen.

| Halaman | Section wajib (urut) | Aturan tersirat | Prinsip |
|---|---|---|---|
| **Beranda** `/` | Header → Hero (h1 + 1 CTA utama + 1 CTA sekunder) → Bukti singkat (angka/sumber) → Cara kerja (3–4 langkah) → Peluang/zona (3 pita) → FAQ → CTA akhir → Footer | Hero menjawab "ini apa dan untuk siapa" dalam satu kali baca; hanya satu tombol dominan; angka menyebut sumber dan tahun; FAQ menutup keraguan sebelum mendaftar | Jakob's Law, Hick's Law, Aesthetic-Usability |
| **Data prodi** `/prodi` (tab 1) | Judul → Pencarian + filter (PTN, jenjang, rumpun, urutkan) → Jumlah hasil → Daftar/tabel → Detail expandable → Sumber data | Pencarian adalah kontrol paling menonjol; filter mengelompok, bukan deret panjang; jumlah hasil berubah saat filter berubah; keadaan kosong menyebut cara melonggarkan filter | Hick's Law, Progressive disclosure, Recognition over recall |
| **Cek zona cepat** `/prodi` (tab 2) | Penjelasan singkat → Form rapor/UTBK → Pilih prodi → Hasil perkiraan + alasan → CTA simpan ke akun | Hasil tampil tanpa memaksa daftar; label "perkiraan" dan sumber terlihat; CTA daftar muncul setelah nilai terasa, bukan sebelum | Progressive disclosure, Aesthetic-Usability |
| **Masuk** `/masuk` | Judul → Form (2 isian) → Error → CTA → Tautan ke daftar/lupa sandi | Isian sesedikit mungkin; error di atas form dan di dekat isian; `next` dihormati agar pengguna kembali ke halaman yang tadi dibuka | Hick's Law, WCAG 3.3.1, Recognition over recall |
| **Daftar** `/daftar` | Judul → Form → Ringkasan privasi singkat → CTA → Tautan masuk | Sebut apa yang disimpan sebelum tombol, bukan sesudah; tidak ada janji fitur | Jakob's Law, kepercayaan |
| **Lupa sandi** `/lupa-sandi` | Judul → Penjelasan jujur → CTA kembali | Jangan tampilkan form email jika email tidak dikirim | Konsistensi status sistem |
| **Verifikasi** `/verifikasi` | Judul → Penjelasan status → CTA lanjut | Halaman informatif; jangan berpura-pura ada OTP | Konsistensi status sistem |
| **Konfirmasi** `/konfirmasi` | Judul → Ringkasan langkah berikutnya → CTA | Satu jalan keluar yang jelas, tanpa dua tombol bersaing | Hick's Law |
| **Persetujuan** `/persetujuan` | Ringkasan data yang disimpan → Data yang tidak dikirim ke AI → Hak pengguna (hapus/ubah) → Tombol setuju/tolak | Persetujuan eksplisit dan bisa ditolak; menolak tetap punya jalan keluar | Kontrol pengguna, privasi F7 |
| **Check-in** `/check-in` | 3 skala 1–5 berlabel → Tips singkat → Pesan dukungan bila tekanan tinggi → CTA lanjut | Skala bernomor dan berlabel kata; bahasa menenangkan, tanpa istilah klinis; konfirmasi setelah simpan | Miller's Law, Law of Proximity |
| **Profil** `/profil` | Kelompok: sekolah → rapor → TKA → UTBK → prestasi → minat → status eligible → CTA simpan | Form panjang dipecah per jalur; hanya field yang relevan tampil; validasi dekat isian; ringkasan status di akhir | Miller's Law, Progressive disclosure, WCAG 3.3.1 |
| **Pilih prodi** `/pilih-prodi` | Filter PTN/jenjang → Daftar prodi → Pilihan terpilih (jumlah + hapus) → CTA hitung | Batasi jumlah pilihan sesuai aturan jalur; jumlah terpilih selalu terlihat; tombol hitung nonaktif sampai syarat cukup | Hick's Law, Pencegahan error, Recognition over recall |
| **Hasil** `/hasil` | Tab SNBP/SNBT/Mandiri → Kartu zona + label perkiraan → Penjelasan glass-box (faktor & ambang) → What-if → Rencana B → Pintasan fitur | Warna bukan satu-satunya penanda zona; sumber dan tahun tampil; angka bisa ditelusuri ke faktornya; keadaan kosong menjelaskan langkah berikutnya | Transparansi, WCAG 1.4.1, Progressive disclosure |
| **Hasil Mandiri** `/hasil/mandiri` | Skema seleksi → Perkiraan peluang → Syarat berkas → CTA | Bedakan aturan resmi vs perkiraan; tandai "data terbatas" bila aturan belum tersedia | Kejujuran data |
| **Portofolio** `/portofolio` | Daftar pilihan per jalur → Urutan/ubah/hapus → Ringkasan validasi → CTA tambah/simulasi | Urutan penting dibuat eksplisit; aksi hapus dikonfirmasi; ringkasan konsisten dengan `/hasil` | Recognition over recall, Pencegahan error |
| **Roadmap** `/roadmap` | Tab jalur/PTN → Filter belum selesai → Checklist langkah → Daftar berkas → Unduh | Progres terlihat sekilas; centang tersimpan; filter tidak menyembunyikan konteks jalur | Umpan balik, Miller's Law |
| **Bandingkan** `/bandingkan` | Pemilih prodi (maks. kecil) → Tabel kriteria konsisten → Sorotan perbedaan | Kriteria sama untuk semua kolom; batasi 2–3 prodi; bedakan selisih, bukan mengulang semua data | Hick's Law, Recognition over recall |
| **Rencana B** `/rencana-b` | Pilihan utama → Saran cadangan + alasan → CTA simpan ke portofolio | Pisahkan utama vs cadangan secara visual; alasan saran ditulis, bukan hanya peringkat | Progressive disclosure, Kejujuran data |
| **Simulasi** `/simulasi` | 3 babak jalur → Status terkunci → Input skenario → Hasil → Reset | Status lockout eksplisit ("terkunci karena sudah lolos SNBP"); satu babak aktif; reset mudah ditemukan | Model mental aturan, Pencegahan error |
| **Dashboard siswa** `/dashboard` | Sapaan + status profil → Aksi berikutnya (1 tombol) → Progres target → Insight Pathy → Kartu jalur → Ringkasan analitik → Check-in terakhir → Pintasan fitur | Ringkasan dulu, detail belakangan; satu next action; kepadatan rendah; widget yang sama bentuknya tiap kunjungan | Miller's Law, Hick's Law, Recognition over recall |
| **Pengaturan** `/pengaturan` | Identitas → Keamanan → Privasi/berbagi → Zona berbahaya (hapus akun) | Aksi ireversibel dipisah dan dikonfirmasi; status simpan terlihat | Pencegahan error, Law of Proximity |
| **Profil akun** `/profil-akun` | Avatar/identitas → Tautan orang tua → Privasi → Keluar | Keluar dan hapus akun tidak berdampingan tanpa pembeda | Pencegahan error |
| **Halaman orang tua** `/halaman-orang-tua` | Status tautan → Buat/salin/buka/cabut → Apa yang dilihat orang tua → Apa yang tetap privat | Konsekuensi berbagi dijelaskan sebelum tombol; tautan aktif hanya satu | Kontrol privasi, Kejujuran data |
| **Konsul** `/konsul` | Area percakapan → Pertanyaan cepat → Chat baru → Lampiran → Penjelasan konteks yang dikirim → Bantuan fallback | Status "sedang menulis" jelas; fallback template tidak tampil sebagai error merah; sebut konteks apa yang dikirim ke AI | Transparansi, Umpan balik |
| **Admin** `/admin` | Sidebar/tab → KPI agregat → Grafik fitur → Delta check-in → Pemakaian AI → Form aturan jalur → Status simpan | Angka agregat dulu, kontrol belakangan; tidak ada data individu; konfirmasi sebelum mengubah ambang; status simpan dan waktu revalidasi terlihat | Miller's Law, Privasi F7, Pencegahan error |
| **Orang tua** `/ortu/[token]` | Identitas anak + tanggal → Zona → Portofolio → Skenario → Rencana B → Check-in → Cetak | Hanya-baca: tidak ada tombol ubah; pesan token kedaluwarsa ramah dan tanpa detail data | Jakob's Law, Kontrol privasi |
| **Privasi** `/privasi` | Data yang disimpan → Penggunaan AI → Hak pengguna → Kontak | Bahasa sederhana; klaim sama dengan perilaku sistem | Transparansi |

## 4. Empat halaman yang paling sering salah

### Beranda
Aturan tersirat: ini halaman **pitching**, bukan ringkasan produk.
- Hero: satu kalimat nilai + satu CTA. CTA sekunder (`Lihat data prodi`) harus lebih ringan secara visual.
- Bukti: angka + sumber + tahun. Tanpa sumber, angka jadi klaim.
- Cara kerja: 3–4 langkah, bukan 7 (Miller's Law).
- FAQ: menjawab keberatan ("apakah akurat", "apakah data saya aman").
- Jangan: menaruh form panjang, semua fitur dalam grid besar, atau dua CTA bersaing.

### Dashboard siswa
Aturan tersirat: halaman **kelanjutan**, bukan katalog fitur.
- Buka dengan status ("kamu di tahap apa") lalu **satu** aksi berikutnya.
- Widget tetap di tempat yang sama tiap kunjungan (Jakob's Law); jangan acak urutan.
- Analitik dan insight diletakkan setelah aksi, bukan menggantikannya.
- Jangan: belasan kartu setara bobot, atau shortcut ke semua fitur tanpa prioritas (Hick's Law).

### Admin
Aturan tersirat: halaman **pemantauan + satu kontrol berisiko**.
- Agregat lebih dulu (KPI), kontrol setelahnya.
- Perubahan ambang adalah aksi berisiko: tampilkan nilai lama vs baru dan konfirmasi.
- Tidak ada biodata, nilai, atau check-in per siswa (F7).
- Jangan: menyamakan admin dengan siswa (menu, warna, dan kepadatan berbeda).

### Auth
Aturan tersirat: halaman **friksi terendah**.
- Dua isian, satu tombol, error dekat isian.
- Tanpa janji fitur yang belum ada.
- Splash/animasi tidak boleh menunda interaksi pertama secara berarti; hormati `prefers-reduced-motion`.

## 5. Pola lintas halaman

| Pola | Aturan | Prinsip |
|---|---|---|
| Navigasi | Header sama di publik, sidebar sama di siswa, sidebar admin terpisah | Jakob's Law |
| Tab | Tab aktif terlihat jelas, isi tab tidak mengubah header | Recognition over recall |
| Kartu | Satu kartu = satu keputusan; aksi di dalam kartu, bukan di header halaman | Law of Proximity |
| Form | Satu kolom di mobile; label di atas isian; bantuan sebelum error | Miller's Law, WCAG 3.3.1 |
| Keadaan kosong | Sebut sebab + satu tombol untuk mengisi | Hick's Law |
| Keadaan error | Kalimat manusia + jalan keluar; jangan hanya kode | WCAG 3.3.1 |
| Angka & zona | Selalu "perkiraan", sumber, tahun | Kejujuran data |
| Dark mode | Kontras tetap ≥ 4,5:1 di kedua tema | WCAG 1.4.3 |

## 6. Status penerapan (16 Des 2026)

Yang sudah dijalankan di kode, per aturan:

| Aturan | Wujud di kode | Bukti |
|---|---|---|
| Fokus keyboard terlihat | `globals.css`: `:focus-visible` 3 px `#028DEE` (`#7CC8FF` di mode gelap), di luar `@layer` agar tidak dikalahkan `focus:outline-none` | berlaku di semua halaman, termasuk komponen yang belum menulis `dark:`/`focus:` |
| Target ketuk ≥ 24 px | tombol lihat sandi 24×24, label "Ingat saya" 24 px, "Lupa kata sandi?" 24 px, tautan footer `min-h-6`, CTA beranda 44–48 px | diukur di `/`, `/prodi`, `/masuk`, `/daftar`, `/lupa-sandi`, `/konfirmasi`, `/verifikasi`, `/privasi`; satu-satunya sisa di `/masuk` adalah checkbox 16 px yang duduk di dalam `<label>` (label = target) |
| Satu aksi utama per layar | `/konfirmasi`: tombol kedua diturunkan jadi tautan teks; section CTA beranda: satu tombol, tanpa form email | — |
| Jujur soal status sistem | `/lupa-sandi` tidak lagi menampilkan form email yang tidak mengirim apa pun; isinya penjelasan + tombol kembali ke Masuk. `/verifikasi` sudah menyatakan verifikasi email belum aktif | — |
| Dark mode kontras ≥ 4,5:1 | token `.dark` navy, pemetaan kelas lama, kelas `dark` dipasang dari `localStorage` sebelum cat pertama | diuji di `/prodi` dan `/masuk` |

## 7. Ketidaksesuaian yang masih terbuka

Daftar ini bukan audit visual penuh; hanya yang sudah tercatat.

1. Form admin baru mengubah `pita_rapor` dan `pita_utbk`, sementara endpoint menerima `prodi`, `mapel_pendukung_tka`, dan `roadmap_langkah`. Risiko: admin mengira sudah mengubah data padahal belum.
2. Splash hanya ada di halaman auth (2400 + 400 ms) sementara beranda tampil tanpa splash; pengalaman pertama tidak konsisten.
3. `public/images/logo-unipath.svg` masih 66 KB (base64 PNG di dalam SVG) sehingga LCP beranda tertunda.
4. `/konsul` jatuh ke template saat AI gagal; pastikan fallback tidak tampil seperti error.
5. [TERPENUHI 18 Des] Halaman siswa, admin, dan orang tua sudah diukur target ketuknya dengan akun demo di database lokal `unipath_uji` (bukan Atlas produksi): nol pelanggaran di 15 halaman siswa + admin dan halaman orang tua. Tautan footer `min-h-6`, node stepper roadmap 24 px, tautan progres dashboard `min-h-6`.
6. Lebar 390 px belum diemulasi di browser sungguhan; belum ada Playwright/Puppeteer di repo, dan alat browser yang ada tidak bisa mengatur viewport.

## 8. Sumber

- Jakob's Law — https://lawsofux.com/jakobs-law/
- Hick's Law — https://lawsofux.com/hicks-law/
- Fitts's Law — https://lawsofux.com/fittss-law/
- Miller's Law — https://lawsofux.com/millers-law/
- Law of Proximity — https://lawsofux.com/law-of-proximity/
- Aesthetic-Usability Effect — https://lawsofux.com/aesthetic-usability-effect/
- Recognition and Recall — https://www.nngroup.com/articles/recognition-and-recall/
- Progressive Disclosure — https://www.nngroup.com/articles/progressive-disclosure/
- WCAG 2.2 SC 1.4.3 Contrast (Minimum) — https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html
- WCAG 2.2 SC 2.5.8 Target Size (Minimum) — https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html
- WCAG 2.2 SC 3.3.1 Error Identification — https://www.w3.org/WAI/WCAG22/Understanding/error-identification.html
- WCAG 2.2 SC 2.4.7 Focus Visible — https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html

Dokumen terkait: `flowchart.md` (alur user/admin/ortu), `docs/PRD.md` (target produk 2027), `docs/SPECS.md` (alur dan penanganan error), `docs/system_Design.md` (pemetaan desain per layar).
