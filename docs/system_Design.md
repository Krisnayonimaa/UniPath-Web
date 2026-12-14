# System Design & Component Gallery — UniPath

Dokumen ini menjadi katalog terpusat untuk seluruh **alur halaman**, **section**, **komponen UI**, **grafik**, **aset (font, ikon, SVG)**, **API & mesin logika**, **galeri screenshot verifikasi**, serta **hasil audit arsitektur & UX** pada aplikasi **UniPath** (*TECHCOMFEST 2027 — Sub-Tema 3: Smart Lifestyle & Digital Wellbeing*).

---

## 1. Identitas Visual, Token Desain, Font, Ikon & Aset

### A. Palet Warna

1. **Navy Kompas (UI Utama — `src/app/globals.css`)**
   - `--background`: `#F7FAFD` (kanvas lembut aplikasi)
   - `--foreground`: `#123B70` (teks utama & sidebar siswa `#123B70`)
   - `--primary`: `#0277CF` (`hover`: `#0266B0`) — tombol aksi utama, fokus, menu aktif
   - `--secondary`: `#E8F4FF` — kartu ringkasan, banner informatif
   - `--accent` / teks sorotan heading: `#028DEE`
   - `--muted` / teks sekunder: `#6B6B6B` / `#4A6585`
   - `--border`: `#D5DEE9` (garis kartu 1px `rounded-[10px]`)
   - `--gold`: `#D2A24E` (aksen hangat)
2. **Nordic Pastel (Visualisasi Data & Zona — `RadarSubtesUtbk.jsx`, `CheckinTrendChart.jsx`, `ZoneBadge.jsx`)**
   - **Chart / Grafik (shadcn/ui Charts + Recharts):**
     - Pita Kuat / Target (`>= 650` / Kejelasan & Kesiapan tinggi): Teal `#3D9A9B` / Indigo `#5B7CFA` / Rose Coral `#D67D6B`
     - Ambang & garis grid lembut: `#D5DEE9`, pita bantu `#E8F4FF` / `#F7FAFD`
   - **Badge Zona Deterministik (`ZoneBadge.jsx`):**
     - `Aman`: `#E4F3EA` / teks `#1D7347`
     - `Realistis`: `#EAF0FD` / teks `#2456D3`
     - `Menantang`: `#FCEDE2` / teks `#A84B14`
     - `Data terbatas`: netral abu-abu `#F1F5F9` / teks `#475569`

### B. Tipografi (`src/app/layout.js` & `src/app/globals.css`)

- **Seluruh Teks (`font-heading`, `font-sans`, `--font-inter`):** 100% **Google Sans** (`next/font/google`, bobot `400`, `500`, `600`, `700`) untuk judul `<h1>`/`<h2>` (`font-bold tracking-[-0.02em]`), subjudul, paragraf, tombol, dan FAB `Tanya Bot Konsul` (aset `Fredoka One` lama sudah dihapus agar lebih mudah dibaca tanpa *faux-bold*).

### C. Aset SVG (`public/images/`)

| Berkas | Fungsi / Pemakaian |
|---|---|
| `public/images/logo-unipath.svg` | Wordmark mode terang (`SiteHeader`, `SiswaNav` mobile) |
| `public/images/logo-unipath3.svg` | Wordmark mode gelap (`SiswaNav` sidebar `#123B70`, `AdminDashboard` sidebar) |
| `public/images/maskot-burung.svg` | Maskot Pathy pada `SplashScreen.jsx` dan drawer konsul |
| `public/images/maskot-rayakan.svg` | Ilustrasi perayaan pada `/konfirmasi` (`KonfirmasiPage`) |
| `public/images/ilustrasi-daftar.svg` | Ilustrasi halaman autentikasi (`KrisnaAuthView.jsx`) |
| `public/images/ilustrasi-verifikasi.svg` | Ilustrasi halaman OTP (`/verifikasi`) |
| `public/images/ilustrasi-lupa-sandi.svg` | Ilustrasi halaman reset sandi (`KrisnaAuthView.jsx` / `/lupa-sandi`) |

### D. Ikon (`lucide-react` v1.77.0)

| Kelompok | Ikon yang Dipakai (`lucide-react`) | Lokasi Utama |
|---|---|---|
| Navigasi & Aksi | `ArrowRight`, `ArrowLeft`, `ChevronDown`, `ChevronUp`, `ChevronRight`, `Menu`, `X`, `ExternalLink`, `LogOut` | `SiteHeader`, `SiswaNav`, `ProdiExplorer`, `AdminDashboard`, `LandingPage` |
| Sidebar Siswa (9 menu + kartu profil bawah) | `LayoutDashboard`, `Target`, `Briefcase`, `Route`, `GitCompareArrows`, `Lightbulb`, `Split`, `Users`, `Bot` + mini-card avatar Inkfolk/ImageKit menuju `/profil-akun` | `SiswaNav.jsx`, `DashboardSiswa.jsx`, `AdminDashboard.jsx` |
| Status & Zona | `Check`, `AlertTriangle`, `AlertCircle`, `Info`, `Lock`, `Compass`, `ShieldCheck`, `ShieldAlert`, `Sparkles` | `ZoneBadge`, `LandingPage`, `SkemaMandiriView`, `RoadmapView` |
| Input, Form & Aksi Kartu | `Eye`, `EyeOff`, `Mail`, `Pencil`, `Plus`, `Trash2`, `ArrowUp`, `ArrowDown`, `Copy`, `Link2`, `Download`, `Printer`, `RotateCcw`, `SlidersHorizontal`, `RefreshCw`, `Upload` | `KrisnaAuthView`, `PortofolioView`, `PengaturanAkun`, `OrtuView`, `WhatIfSlider`, `RoadmapView` |
| Grafik, AI & Refleksi | `BarChart3`, `TrendingUp`, `CalendarClock`, `Calculator`, `HeartHandshake`, `MessageCircleHeart`, `Bot`, `Send`, `GraduationCap`, `Database`, `ListChecks`, `Code2`, `MapPin`, `UsersRound`, `Bookmark` | `DashboardSiswa`, `CheckinAwal`, `BotKonsulDrawer`, `SiteFooter`, `OrtuView`, `RencanaBView`, `AdminDashboard` |

---

## 2. Galeri Screenshot Verifikasi & Layout Aplikasi

Seluruh screenshot full-page (`1280x800`, CSS scale) untuk **23 layout aktif** disimpan langsung di dalam repositori pada folder [`docs/screenshots/`](./screenshots/) dan disematkan di tiap layout pada **Bagian 3** di bawah. Dokumentasi bukti uji bertahap juga tersimpan lokal di `/Users/aasp/Documents/UniPath-Screenshots/` (`01-live-test-awal.png` s.d. `06-final-shadcn-charts.png`).

---

## 3. Galeri Layout, Screenshot & Penjelasan Fungsi (`01` – `18`)

### A. Halaman Publik & Autentikasi (`src/app/(publik)/`)

Dibungkus oleh `PublikLayout` ([`src/app/(publik)/layout.js`](../src/app/(publik)/layout.js)) -> `SiteHeader` ([`src/components/publik/SiteHeader.jsx`](../src/components/publik/SiteHeader.jsx)) + `<main id="konten">` + `PublikFooter` ([`src/components/publik/PublikFooter.jsx`](../src/components/publik/PublikFooter.jsx)).

#### Layout 01 — Beranda (`/`)
![Layout 01 — Beranda](./screenshots/01-home.png)
- **Rute & Berkas:** `/` — [`src/app/(publik)/page.js`](../src/app/(publik)/page.js) (`LandingPage`)
- **Fungsi Utama:** Pintu masuk publik untuk memperkenalkan konsep pemetaan zona peluang SNBP/SNBT/Mandiri (UNUD, Undiksha, PNB) dengan bahasa tenang dan transparan.
- **Section di Layout:**
  1. **Hero + Preview Zona:** Judul *Pilih jalur PTN dengan kepala dingin*, dua CTA (`/daftar` & `/prodi`), serta kartu visual contoh `Zona peluangmu`.
  2. **Cara Kerjanya (`#cara-kerja`):** 3 kartu langkah berurutan + kotak komparasi jujur `Apa ini, dan bukan apa`.
  3. **FAQ (`#faq`):** 5 accordion `<details>` penjelasan cara kerja, sumber SNPMB 2026, dan pemakaian nilai estimasi.
  4. **Footer 4 Kolom:** [`SiteFooter`](../src/components/publik/SiteFooter.jsx) (`variant="landing"`).
- **Komponen & Fungsi Kunci:** `LandingPage()`, `<SiteHeader />`, `<SiteFooter variant="landing" />`.

#### Layout 02 — Eksplorasi 133 Prodi & Sandbox Coba Hitung Zona (`/prodi`)
![Layout 02 — Explorer 133 Prodi](./screenshots/02-prodi.png)
- **Rute & Berkas:** `/prodi` — [`src/app/(publik)/prodi/page.js`](../src/app/(publik)/prodi/page.js) (`ProdiPublikPage`, [`ProdiExplorer`](../src/components/publik/ProdiExplorer.jsx), [`CekZonaCepat`](../src/components/publik/CekZonaCepat.jsx))
- **Fungsi Utama:** Membuka akses data daya tampung, peminat, keketatan, portofolio, dan rentang UKT 133 prodi resmi SNPMB 2026 **tanpa wajib login**, serta menyediakan tab **Coba Hitung Zona** (*Sandbox*) untuk simulasi cepat oleh tamu.
- **Section di Layout:**
  1. Header & tab switcher (`Jelajahi 133 Prodi` vs `Coba Hitung Zona`).
  2. Filter PTN (`Semua`, `UNUD`, `Undiksha`, `PNB`), jenjang, dan kolom cari.
  3. Grid kartu 133 prodi lengkap dengan metrik SNBP/SNBT dan sumber tahun data.
  4. Panel *Sandbox* (`CekZonaCepat`) untuk menguji zona sementara dari rata-rata rapor/UTBK.
- **Fungsi & API:** `GET /api/prodi` (di-cache per jam), `POST /api/zone/preview`, `tambahProdi()`, `hapusProdi()`.

#### Layout 03a — Masuk Akun (`/masuk`)
![Layout 03a — Masuk](./screenshots/03a-masuk.png)
- **Rute & Berkas:** `/masuk` — [`src/app/(publik)/masuk/page.js`](../src/app/(publik)/masuk/page.js) (`MasukPage`, [`KrisnaAuthView`](../src/components/publik/KrisnaAuthView.jsx))
- **Fungsi Utama:** Autentikasi pengguna (siswa / juri / admin) menggunakan email & kata sandi dengan pembatasan percobaan login (*rate limit*).
- **Section di Layout:** Form login (email, kata sandi + toggle `Eye`/`EyeOff`, `Ingat saya`, tautan `/lupa-sandi` & `/daftar`) + panel ilustrasi samping `ilustrasi-daftar.svg`.
- **Fungsi & API:** `handleSubmitMasuk()` -> `POST /api/auth/masuk` -> cookie `HttpOnly` `unipath_session` -> redirect ke `/dashboard` atau `/admin`.

#### Layout 03b — Daftar Akun Siswa (`/daftar`)
![Layout 03b — Daftar](./screenshots/03b-daftar.png)
- **Rute & Berkas:** `/daftar` — [`src/app/(publik)/daftar/page.js`](../src/app/(publik)/daftar/page.js) (`DaftarPage`, [`KrisnaAuthView`](../src/components/publik/KrisnaAuthView.jsx))
- **Fungsi Utama:** Pendaftaran akun siswa baru kelas XII di Bali sekaligus persetujuan awal kebijakan privasi F7.
- **Section di Layout:** Form nama lengkap, email, dropdown autocomplete 100+ SMA/SMK Bali (`DAFTAR_SEKOLAH_BALI`), sandi + ulangi sandi, checkbox F7, serta ilustrasi samping `ilustrasi-daftar.svg`.
- **Fungsi & API:** `handleSubmitDaftar()` -> `POST /api/auth/daftar` -> redirect awal ke `/persetujuan`.

#### Layout 03c — Lupa Kata Sandi (`/lupa-sandi`)
![Layout 03c — Lupa Sandi](./screenshots/03c-lupa-sandi.png)
- **Rute & Berkas:** `/lupa-sandi` — [`src/app/(publik)/lupa-sandi/page.js`](../src/app/(publik)/lupa-sandi/page.js) (`LupaSandiPage`, [`KrisnaAuthView`](../src/components/publik/KrisnaAuthView.jsx))
- **Fungsi Utama:** Layar pemulihan kata sandi satu kolom dengan instruksi pengiriman tautan reset ke email terdaftar.
- **Section di Layout:** Ilustrasi `ilustrasi-lupa-sandi.svg`, input email pemulihan, alert konfirmasi status, dan tautan kembali ke `/masuk`.
- **Fungsi & API:** `handleSubmitLupaSandi()`.

#### Layout 03d — Verifikasi Kode OTP (`/verifikasi`)
![Layout 03d — Verifikasi](./screenshots/03d-verifikasi.png)
- **Rute & Berkas:** `/verifikasi` — [`src/app/(publik)/verifikasi/page.js`](../src/app/(publik)/verifikasi/page.js) (`VerifikasiPage`, [`AuthForm`](../src/components/publik/AuthForm.jsx), [`KodeOtp`](../src/components/publik/KodeOtp.jsx))
- **Fungsi Utama:** Antarmuka verifikasi kode 6 digit dengan navigasi fokus keyboard otomatis antar kotak angka dan dukungan paste OTP sekaligus.
- **Section di Layout:** Ilustrasi `ilustrasi-verifikasi.svg`, 6 kotak input digit (`KodeOtp`), tombol `Verifikasi`, serta tautan `/daftar` (`Ganti email`).
- **Fungsi & API:** `isi()`, `tekan()` -> meneruskan ke `/konfirmasi`.

#### Layout 03e — Akun Siap / Konfirmasi (`/konfirmasi`)
![Layout 03e — Konfirmasi](./screenshots/03e-konfirmasi.png)
- **Rute & Berkas:** `/konfirmasi` — [`src/app/(publik)/konfirmasi/page.js`](../src/app/(publik)/konfirmasi/page.js) (`KonfirmasiPage`)
- **Fungsi Utama:** Layar selamat datang setelah akun aktif, merangkum 3 langkah awal sebelum menghitung zona peluang.
- **Section di Layout:** Maskot `maskot-rayakan.svg`, daftar langkah berikutnya (`1–3`), serta dua tombol CTA ke `/persetujuan` dan `/prodi`.
- **Fungsi & API:** `KonfirmasiPage()`.

---

### B. Alur Onboarding & Ruang Kerja Siswa (`src/app/(siswa)/`)

Seluruh layout di bawah dibungkus oleh `SiswaLayout` ([`src/app/(siswa)/layout.js`](../src/app/(siswa)/layout.js)) -> [`SiswaNav`](../src/components/siswa/SiswaNav.jsx) (sidebar kiri `#123B70` pada desktop / topbar menu pada mobile), `<main id="konten">`, tombol/drawer [`BotKonsulDrawer`](../src/components/siswa/BotKonsulDrawer.jsx), dan [`SiteFooter`](../src/components/publik/SiteFooter.jsx) (`variant="compact"`).

#### Layout 04a — Persetujuan Privasi F7 (`/persetujuan`)
![Layout 04a — Persetujuan Data](./screenshots/04a-persetujuan.png)
- **Rute & Berkas:** `/persetujuan` — [`src/app/(siswa)/persetujuan/page.js`](../src/app/(siswa)/persetujuan/page.js) ([`PersetujuanData`](../src/components/siswa/PersetujuanData.jsx))
- **Fungsi Utama:** Transparansi penuh mengenai data apa saja yang disimpan (`nilai`, `pilihan prodi`, `check-in`) dan siapa yang bisa melihatnya sebelum siswa mengisi biodata nilai.
- **Section di Layout:** Kartu `Yang kami simpan`, kartu `Siapa yang melihat`, catatan hak hapus data kapan saja, tombol lanjut ke `/check-in`, dan opsi menolak tanpa kehilangan akses melihat 133 prodi publik.
- **Fungsi & API:** `PersetujuanData()`.

#### Layout 04b — Check-in Refleksi Awal (`/check-in`)
![Layout 04b — Check-in Awal](./screenshots/04b-checkin.png)
- **Rute & Berkas:** `/check-in` — [`src/app/(siswa)/check-in/page.js`](../src/app/(siswa)/check-in/page.js) ([`CheckinAwal`](../src/components/siswa/CheckinAwal.jsx))
- **Fungsi Utama:** Mengukur kondisi kesejahteraan emosional awal (`SEBELUM`) pada 3 dimensi (skala 1–5) dan menampilkan pesan dukungan tenang jika tekanan lingkungan terdeteksi tinggi.
- **Section di Layout:** 3 blok skala 1–5 (`Seberapa bingung memilih jalur`, `Tekanan pilihan prodi`, `Kesiapan langkah berikutnya`), kartu dukungan non-klinis opsional, dan tombol lanjut ke `/profil`.
- **Fungsi & API:** `pilihSkor()`, `handleSubmit()` -> `POST /api/checkin` (`tahap: 'SEBELUM'`).

#### Layout 05 — Profil Akademik Berlabel Jalur (`/profil`)
![Layout 05 — Profil Akademik](./screenshots/05-profil.png)
- **Rute & Berkas:** `/profil` — [`src/app/(siswa)/profil/page.js`](../src/app/(siswa)/profil/page.js) ([`ProfilWireframe`](../src/components/siswa/ProfilWireframe.jsx))
- **Fungsi Utama:** Pusat input parameter akademik berlabel jalur (SNBP, TKA, SNBT) yang menjadi bahan baku kalkulasi zona deterministik dan konteks AI.
- **Section di Layout:**
  1. Identitas sekolah, jurusan, dan status eligible SNBP.
  2. Nilai rapor semester 1–5 (untuk jalur SNBP).
  3. Mapel pendukung TKA pilihan.
  4. Estimasi skor UTBK + panel **7 Subtes UTBK** (`PU, PPU, PBM, PK, LBI, LBE, PM`).
- **Fungsi & API:** `GET /api/profile`, `PUT /api/profile` -> navigasi ke `/pilih-prodi`.

#### Layout 06 — Pilih Target Prodi (`/pilih-prodi`)
![Layout 06 — Pilih Target Prodi](./screenshots/06-pilih-prodi.png)
- **Rute & Berkas:** `/pilih-prodi` — [`src/app/(siswa)/pilih-prodi/page.js`](../src/app/(siswa)/pilih-prodi/page.js) ([`PilihTargetProdi`](../src/components/siswa/PilihTargetProdi.jsx))
- **Fungsi Utama:** Memilih maksimal 6 program studi incaran lintas UNUD, Undiksha, dan PNB sekaligus memicu perhitungan zona deterministik pertama di server.
- **Section di Layout:** Filter PTN + pencarian nama/fakultas, grid pilihan 133 prodi dengan kuota & status portofolio, serta ringkasan keranjang pilihan (`terpilih`).
- **Fungsi & API:** `togglePilihan()`, `GET /api/prodi`, `POST /api/zone/calculate` -> redirect ke `/hasil`.

#### Layout 07a — Hasil Zona 3 Jalur, Glass-Box & What-If (`/hasil`)
![Layout 07a — Hasil Zona](./screenshots/07a-hasil.png)
- **Rute & Berkas:** `/hasil` — [`src/app/(siswa)/hasil/page.js`](../src/app/(siswa)/hasil/page.js) ([`HasilZonaView`](../src/components/siswa/HasilZonaView.jsx), [`GlassBoxBreakdown`](../src/components/siswa/GlassBoxBreakdown.jsx), [`WhatIfSlider`](../src/components/siswa/WhatIfSlider.jsx), [`ZoneBadge`](../src/components/siswa/ZoneBadge.jsx))
- **Fungsi Utama:** Menampilkan klasifikasi zona peluang (`Aman`, `Realistis`, `Menantang`, `Data terbatas`) secara transparan (*Glass-Box*, bukan *black box*) serta simulasi geser nilai lokal (*What-If*).
- **Section di Layout:**
  1. Kartu ringkasan **Pita Nilai** (Rapor & UTBK) dan label sumber SNPMB 2026.
  2. 3 Tab jalur (`SNBP`, `SNBT`, `Mandiri`) + daftar prodi pilihan ber-badge zona.
  3. Accordion **Glass-Box Breakdown** (rincian pita siswa vs rasio keketatan vs kecocokan TKA).
  4. **What-If Simulator** untuk uji skenario perubahan nilai rapor/UTBK.
- **Fungsi & API:** `GET /api/profile`, `hitungStrategiZona()` di server, `GlassBoxBreakdown()`, `WhatIfSlider()`.

#### Layout 07b — Skema Jalur Mandiri PTN (`/hasil/mandiri`)
![Layout 07b — Skema Mandiri](./screenshots/07b-mandiri.png)
- **Rute & Berkas:** `/hasil/mandiri` — [`src/app/(siswa)/hasil/mandiri/page.js`](../src/app/(siswa)/hasil/mandiri/page.js) ([`SkemaMandiriView`](../src/components/siswa/SkemaMandiriView.jsx))
- **Fungsi Utama:** Memetakan aturan spesifik Jalur Mandiri tiap PTN Bali (6 skema UNUD, 6 skema Undiksha, dan status data PNB), termasuk aturan wajib SMBJM CBT bagi prodi kesehatan Undiksha.
- **Section di Layout:** 3 kartu PTN (`UNUD`, `Undiksha`, `PNB`), radio group skema Mandiri masing-masing PTN, peringatan wajib CBT bila target kesehatan terpilih, serta ringkasan skema aktif.
- **Fungsi & API:** `SkemaMandiriView()`, `cekTargetKesehatan()` via `GET /api/profile`.

#### Layout 08 — Portofolio Pilihan Per Jalur (`/portofolio`)
![Layout 08 — Portofolio Pilihan](./screenshots/08-portofolio.png)
- **Rute & Berkas:** `/portofolio` — [`src/app/(siswa)/portofolio/page.js`](../src/app/(siswa)/portofolio/page.js) ([`PortofolioView`](../src/components/siswa/PortofolioView.jsx))
- **Fungsi Utama:** Mengatur urutan prioritas prodi pilihan 1 & 2 di tiap jalur (`SNBP`, `SNBT`, `Mandiri`), menghapus slot, dan memvalidasi batas aturan kuota nasional SNPMB.
- **Section di Layout:** 3 panel jalur berisi daftar prodi berurutan dengan tombol naik/turun/hapus, badge zona, serta banner peringatan aturan lockout/slot.
- **Fungsi & API:** `ubahUrutan()`, `simpanPerubahan()` -> `POST /api/zone/calculate`.

#### Layout 09 — Roadmap 71 Langkah & Berkas Wajib (`/roadmap`)
![Layout 09 — Roadmap](./screenshots/09-roadmap.png)
- **Rute & Berkas:** `/roadmap` — [`src/app/(siswa)/roadmap/page.js`](../src/app/(siswa)/roadmap/page.js) ([`RoadmapView`](../src/components/siswa/RoadmapView.jsx))
- **Fungsi Utama:** Panduan langkah persiapan SNBP, SNBT, dan Mandiri dalam checklist terfilter beserta daftar berkas yang bisa diunduh.
- **Section di Layout:** Filter tab jalur (`SNBP, SNBT, Mandiri`) & PTN (`Semua, Nasional, UNUD, Undiksha, PNB`), kartu daftar berkas wajib + tombol unduh `.txt`, checklist **71 langkah** (status selesai tersimpan di `localStorage`), dan banner `data belum tersedia` khusus Mandiri PNB.
- **Fungsi & API:** `GET /api/prodi?roadmap=1`, `toggleSelesai()`, `unduhDaftarBerkas()`.

#### Layout 10 — Bandingkan Prodi Berdampingan (`/bandingkan`)
![Layout 10 — Bandingkan Prodi](./screenshots/10-bandingkan.png)
- **Rute & Berkas:** `/bandingkan` — [`src/app/(siswa)/bandingkan/page.js`](../src/app/(siswa)/bandingkan/page.js) ([`BandingkanProdiView`](../src/components/siswa/BandingkanProdiView.jsx))
- **Fungsi Utama:** Membandingkan hingga 3 program studi secara objektif dalam satu tabel metrik sejajar agar siswa mengambil keputusan berbasis angka.
- **Section di Layout:** 3 dropdown selector slot prodi (otomatis terisi pilihan siswa) + tabel perbandingan 12 baris metrik (PTN, jenjang, akreditasi, daya tampung/peminat/keketatan SNBP & SNBT, syarat portofolio, UKT, sumber).
- **Fungsi & API:** `GET /api/prodi`, `GET /api/profile`, `formatKeketatan()`.

#### Layout 11 — Rencana B / Prodi Cadangan (`/rencana-b`)
![Layout 11 — Rencana B](./screenshots/11-rencana-b.png)
- **Rute & Berkas:** `/rencana-b` — [`src/app/(siswa)/rencana-b/page.js`](../src/app/(siswa)/rencana-b/page.js) ([`RencanaBView`](../src/components/siswa/RencanaBView.jsx))
- **Fungsi Utama:** Memberikan rekomendasi otomatis prodi alternatif berzona `Realistis` / `Aman` sebagai jaring pengaman apabila pilihan utama berada pada zona ketat/menantang.
- **Section di Layout:** Penjelasan fungsi Rencana B yang menenangkan, daftar kartu rekomendasi prodi cadangan dengan zona & alasan singkat, serta tombol `Simpan ke portofolio SNBT`.
- **Fungsi & API:** `GET /api/profile`, `simpanKePortofolio()` -> `POST /api/zone/calculate`.

#### Layout 12 — Dashboard Siswa, Grafik shadcn/ui & Check-in (`/dashboard`)
![Layout 12 — Dashboard Siswa](./screenshots/12-dashboard.png)
- **Rute & Berkas:** `/dashboard` — [`src/app/(siswa)/dashboard/page.js`](../src/app/(siswa)/dashboard/page.js) ([`DashboardSiswa`](../src/components/siswa/DashboardSiswa.jsx), [`RadarSubtesUtbk`](../src/components/siswa/RadarSubtesUtbk.jsx), [`CheckinTrendChart`](../src/components/siswa/CheckinTrendChart.jsx))
- **Fungsi Utama:** Pusat kendali siswa menampilkan kesiapan daftar (% ring), ringkasan Insight AI, hasil zona 3 jalur, grafik kekuatan 7 subtes UTBK, perbandingan check-in `SEBELUM` vs `SESUDAH`, serta navigasi langkah lanjutan.
- **Section di Layout:**
  1. Header sapaan & banner maskot penyemangat.
  2. Kartu **Progres target PTN** (ring SVG % + 4 item checklist) & kartu **Insight AI**.
  3. Banner **Check-in refleksi sekarang** (form skor `SESUDAH` inline).
  4. Dua kartu grafik **shadcn/ui Charts** (*Nordic Pastel*): **Nilai 7 subtes UTBK** (`Range Bar` | `Radar`) dan **Perasaanmu dari awal sampai sekarang** (`Range Bar` | `Tren Garis`).
  5. Grid **Hasil terakhir** (SNBP, SNBT, Mandiri) + peringatan aturan lockout.
  6. Panel **Langkah berikutnya** & CTA cepat ubah profil/prodi.
- **Fungsi & API:** `GET /api/profile`, `GET /api/checkin`, `simpanCheckinSesudah()` -> `POST /api/checkin`.

#### Layout 13 — Profil Akun, Avatar, Privasi F7 & Tautan Orang Tua (`/profil-akun` & `/pengaturan`)
![Layout 13 — Pengaturan Akun](./screenshots/13-pengaturan.png)
- **Rute & Berkas:** `/profil-akun` & `/pengaturan` — [`src/app/(siswa)/profil-akun/page.js`](../src/app/(siswa)/profil-akun/page.js), [`src/app/(siswa)/pengaturan/page.js`](../src/app/(siswa)/pengaturan/page.js) ([`PengaturanAkun`](../src/components/siswa/PengaturanAkun.jsx))
- **Fungsi Utama:** Mengelola profil akun dan avatar (ilustrasi dinamis **Inkfolk** mode `Folk` latar `#F7FAFD` berbasis gender `L`/`P` dengan tombol **Acak avatar**, atau unggah foto sendiri ke **ImageKit CDN** via **Unggah foto**), membuat/mencabut tautan berbagi privat ke orang tua dengan kontrol granular 5 bagian data, serta menghapus akun beserta aset avatar dan seluruh datanya secara permanen (F7).
- **Section di Layout:** Kartu Profil Akun & Avatar (preview, **Unggah foto**, **Acak avatar**, pilih gender `Laki-laki`/`Perempuan`, ubah sandi), generator tautan `/ortu/[token]` + checklist 5 izin + pilih masa aktif, dan dialog zona berbahaya hapus akun.
- **Fungsi & API:** `GET /api/profile`, `PATCH /api/account`, `POST /api/account/avatar`, `GET/POST/DELETE /api/share-parent`, `DELETE /api/account`.

#### Layout 16 — Simulasi Keputusan Jalur F3 (`/simulasi`)
![Layout 16 — Simulasi Strategi](./screenshots/16-simulasi.png)
- **Rute & Berkas:** `/simulasi` — [`src/app/(siswa)/simulasi/page.js`](../src/app/(siswa)/simulasi/page.js) ([`SimulasiStrategiView`](../src/components/siswa/SimulasiStrategiView.jsx))
- **Fungsi Utama:** Mensimulasikan skenario sebab-akibat aturan **lockout SNBP nasional** (jika diterima di SNBP, jalur SNBT dan Mandiri otomatis terkunci) agar siswa matang sebelum mengunci pilihan.
- **Section di Layout:** Toggle interaktif `Simulasi Jika Lolos SNBP` + diagram langkah keputusan berurutan (1. Jika lolos SNBP -> 2. Alternatif SNBT -> 3. Langkah Mandiri).
- **Fungsi & API:** `GET /api/profile`, `toggleSimulasi()` -> `POST /api/zone/calculate` (`simulasi_lolos_snbp`).

#### Layout 18 — Halaman Penuh Bot Konsul AI (`/konsul`)
![Layout 18 — Bot Konsul AI](./screenshots/18-konsul.png)
- **Rute & Berkas:** `/konsul` — [`src/app/(siswa)/konsul/page.js`](../src/app/(siswa)/konsul/page.js) ([`BotKonsulDrawer`](../src/components/siswa/BotKonsulDrawer.jsx) dengan `inline={true}`)
- **Fungsi Utama:** Asisten konsultasi jalur PTN ramah siswa & privasi F7 — AI hanya menerima konteks anonim (zona, pita, keketatan, TKA) tanpa PII, dilengkapi batas **25 pesan/jam per user**, **Smart Routing**, rantai fallback **3 provider** (Google AI Studio → Groq → OpenRouter), dan mode *fallback* template terverifikasi.
- **Section di Layout:** Banner konteks aktif (`jalur`, `prodi`, `zona`), 3 tombol pertanyaan cepat (*Quick Prompts*), jendela riwayat chat dengan label sumber data, dan input kirim pertanyaan. *(Pada halaman siswa selain `/konsul`, komponen yang sama tampil sebagai FAB + Drawer mengambang di pojok kanan bawah).*
- **Fungsi & API:** `kirimPertanyaan()` -> `POST /api/ai/konsul` -> `buildAiContext()` + `stripPii()` + `jawabKonsulAi()`.

---

### C. Halaman Orang Tua & Admin

#### Layout 17 — Halaman Orang Tua Read-Only & Cetak PDF (`/ortu/[token]`)
![Layout 17 — Halaman Orang Tua](./screenshots/17-ortu.png)
- **Rute & Berkas:** `/ortu/[token]` — [`src/app/ortu/[token]/page.js`](../src/app/ortu/[token]/page.js) ([`OrtuView`](../src/components/ortu/OrtuView.jsx))
- **Fungsi Utama:** Memungkinkan orang tua/wali membaca ringkasan strategi PTN anaknya **tanpa perlu membuat akun** melalui tautan bertoken rahasia, hanya menampilkan bagian yang diizinkan siswa, disertai panduan komunikasi yang menenangkan dan fitur cetak PDF.
- **Section di Layout:** Header mode baca-saja + tombol **Cetak / Simpan PDF** (`window.print()`), kartu zona peluang & daftar pilihan prodi, simulasi F3, saran Rencana B, skor check-in (bila diizinkan), serta panduan diskusi tenang orang tua–anak.
- **Fungsi & API:** `GET /api/share-parent/[token]`.

#### Layout 14 — Dashboard Admin Agregat (`/admin`)
![Layout 14 — Dashboard Admin](./screenshots/14-admin.png)
- **Rute & Berkas:** `/admin` — [`src/app/admin/page.js`](../src/app/admin/page.js) ([`AdminDashboard`](../src/components/admin/AdminDashboard.jsx))
- **Fungsi Utama:** Panel pengelolaan data publik (133 prodi, aturan ambang jalur, 71 langkah roadmap) dan pemantauan metrik agregat tanpa PII. *(Catatan screenshot: saat tangkapan layar diambil dengan sesi akun siswa `juri.demo@unipath.id`, sistem F7/RBAC memblokir akses dan menampilkan gerbang **"Akses Admin Diperlukan"** yang sesuai keamanan).*
- **Section di Layout:** Sidebar `#123B70` (4 menu: `Dashboard agregat`, `Data prodi`, `Aturan jalur`, `Langkah roadmap` + `Keluar`) dan area konten utama untuk statistik anonim atau editor aturan jalur.
- **Fungsi & API:** `GET /api/admin/aggregates`, `PUT /api/admin/public-data`.

---

## 4. Galeri Komponen & Modul Backend

### A. Komponen Grafik & Primitif UI (`src/components/`)

| Berkas | Ekspor / Fungsi | Peran di Sistem |
|---|---|---|
| `src/components/ui/chart.jsx` | `useChart()`, `ChartContainer`, `ChartTooltip`, `ChartTooltipContent`, `ChartLegend`, `ChartLegendContent` | Primitif **shadcn/ui Charts** (JS murni berbasis Recharts v3.11) untuk container responsif, CSS variable `--color-*`, dan tooltip bergaya kartu putih. |
| `src/components/ui/button.jsx` | `Button`, `buttonVariants` | Tombol dasar `@base-ui/react/button` + `cva`. |
| `src/components/ui/card.jsx` | `Card`, `CardHeader`, `CardTitle`, `CardDescription`, `CardAction`, `CardContent`, `CardFooter` | Primitif kartu standar. |
| `src/components/siswa/RadarSubtesUtbk.jsx` | `RadarSubtesUtbk()`, `getBarColor()`, `formatDelta()` | Visualisasi 7 subtes UTBK (`PU, PPU, PBM, PK, LBI, LBE, PM`) dengan switch mode **Range Bar** (default, membandingkan skor ke ambang 550 & 650) dan **Radar**. |
| `src/components/siswa/CheckinTrendChart.jsx` | `CheckinTrendChart()`, `getRangeCapsuleColor()` | Visualisasi refleksi kesejahteraan digital skala 1–5 (`Kejelasan arah`, `Ketenangan`, `Kesiapan keputusan`) membandingkan `SEBELUM` -> `SESUDAH` lewat switch **Range Bar** / **Tren Garis**. |
| `src/components/siswa/GlassBoxBreakdown.jsx` | `GlassBoxBreakdown()` | Accordion transparansi kalkulasi zona per prodi (membuktikan zona tidak berasal dari kotak hitam). |
| `src/components/siswa/WhatIfSlider.jsx` | `WhatIfSlider()` | Slider interaktif lokal untuk eksperimen "bagaimana jika nilai rapor / UTBK naik/turun" sebelum mengubah data asli. |
| `src/components/siswa/ZoneBadge.jsx` | `ZoneBadge()`, `getZoneAccentClass()` | Pill & warna aksen konsisten untuk status `Aman`, `Realistis`, `Menantang`, dan `Data terbatas`. |
| `src/components/SplashScreen.jsx` | `SplashScreen()` | Layar pembuka animasi gradien `#04409A` -> `#0266B0` dengan progress bar dan transisi halus. |
| `src/components/publik/SiteHeader.jsx` | `Wordmark`, `SiteHeader` | Header navigasi publik sticky + menu drawer mobile. |
| `src/components/publik/SiteFooter.jsx` | `SiteFooter` (`variant="landing"` atau `"compact"`) | Footer 4 kolom penuh di beranda dan 1 baris ringkas di halaman sekunder/siswa. |
| `src/components/publik/PublikFooter.jsx` | `PublikFooter` | Client wrapper yang memilih `variant="landing"` hanya bila `pathname === '/'`. |

### B. Mesin Logika, AI, Keamanan & API (`src/lib/` & `src/app/api/`)

| Lapisan | Berkas & Fungsi | Peran |
|---|---|---|
| **Mesin Zona Deterministik** (`src/lib/zona/`) | `index.js` (`hitungStrategiZona`), `pita.js` (`hitungPitaRapor`, `hitungPitaUtbk`), `keketatan.js` (`hitungKeketatan`), `matriks.js` (`cekGerbangSyarat`, `hitungZonaDariMatriks`), `catatan.js` (`cekMapelTka`, `susunCatatanPendamping`, `evaluasiMandiri`), `validator.js` (`validasiPilihanSnbp`, `validasiPilihanSnbt`, `susunSkenarioF3`, `cariRencanaB`), `defaults.js` | Seluruh zona & aturan lockout dihitung 100% deterministik di server. AI tidak pernah menentukan zona atau angka. |
| **Layanan AI & Privasi F7** (`src/lib/ai/`) | `config.js`, `providers.js`, `quota-guard.js`, `context-builder.js` (`SYSTEM_PROMPT`, `buildAiContext`), `pii-filter.js` (`stripPii`), `fallback.js` (`buildFallbackAnswer`, `sanitizeDiagnosisWords`), `index.js` (`jawabKonsulAi`) | Menyusun konteks anonim tanpa PII, Smart Routing + multi-provider failover (`Google AI Studio -> Groq -> OpenRouter`), kuota **25 pesan/jam/user**, fallback otomatis, dan blokir kata klinis. |
| **Avatar & Media CDN** (`src/lib/avatar.js`, `src/lib/imagekit.js`) | `pickRandomAvatar()`, `buildInkfolkAvatarUrl()`, `normalizeInkfolkAvatarUrl()`, `uploadAvatarToImageKit()`, `destroyImageKitAsset()`, `buildOptimizedAvatarUrl()` | Avatar dinamis Inkfolk (`style=folk`, `background=F7FAFD`, `gender=masculine/feminine`) dan unggah foto profil JPG/PNG/WebP maks 2 MB ke **ImageKit CDN** (`?tr=w-256,h-256,fo-face,q-auto,f-auto`) tanpa dependensi npm baru. |
| **Autentikasi & Sesi** | `src/lib/auth.js` (`hashPassword`, `verifyPassword`, `setSessionCookie`, `getSession`, `requireStudent`, `requireAdmin`), `src/lib/session-token.js` (`signSessionToken`, `verifySessionToken`), `src/proxy.js` | Cookie `HttpOnly` bertanda tangan (`unipath_session`), TTL 7 hari, middleware proteksi rute `/admin`, `/dashboard`, `/profil`, `/hasil`, `/portofolio`, `/simulasi`, `/pengaturan`, `/profil-akun`. |
| **Skema Database (MongoDB)** (`src/lib/models/`) | `User`, `Profile`, `Portfolio`, `Checkin`, `ShareLink`, `Prodi`, `MapelPendukungTka`, `AturanJalur`, `RoadmapLangkah`, `AiUsageAggregate` | Terhubung via `connectDB()` (`src/lib/db.js`). Data privat terikat `user_id`; admin hanya mengakses `AiUsageAggregate` + hasil `$group`. |
| **Validasi Zod** (`src/lib/validasi/`) | `auth.js`, `profile.js`, `portfolio.js`, `preview.js`, `checkin.js`, `konsul.js`, `share.js`, `admin.js` | Validasi payload ketat di seluruh API route. |
| **Route Handlers** (`src/app/api/`) | `/api/auth/{daftar,masuk,keluar}`, `/api/account`, `/api/account/avatar`, `/api/profile`, `/api/prodi`, `/api/zone/{calculate,preview}`, `/api/checkin`, `/api/ai/konsul`, `/api/share-parent`, `/api/share-parent/[token]`, `/api/admin/{aggregates,public-data}` | REST JSON endpoint memakai helper `jsonOk()`, `jsonError()`, `jsonZodError()`, `handleRouteError()` (`src/lib/http.js`). |

---

## 5. Hasil Audit Arsitektur & Alur UX (5 Temuan Utama)

Bagian ini mendokumentasikan 5 temuan audit terhadap aplikasi serta status tindak lanjutnya:

### 1. Halaman Belum Statis / Sidebar Ikut Ter-Scroll
- **Status:** **Selesai diperbaiki** ([`src/components/siswa/SiswaNav.jsx`](../src/components/siswa/SiswaNav.jsx))
- **Fakta Kode:** `RootLayout` (`src/app/layout.js:31`) memakai `min-h-full flex flex-col`, sedangkan sidebar `<aside>` di `SiswaNav.jsx` sebelumnya tidak memakai `sticky`, sehingga ikut ter-scroll ke atas pada halaman panjang.
- **Perbaikan Diterapkan:** Menambahkan kelas `lg:sticky lg:top-0 lg:h-dvh lg:overflow-y-auto` pada `<aside aria-label="Sidebar siswa">` di `SiswaNav.jsx` agar panel navigasi kiri tetap diam saat konten utama digulir.

### 2. Alur User Onboarding vs Login Langsung ke Dashboard + Sumber Parameter AI
- **Status:** **Selesai diperbaiki** ([`src/app/api/auth/masuk/route.js`](../src/app/api/auth/masuk/route.js), [`src/components/publik/KrisnaAuthView.jsx`](../src/components/publik/KrisnaAuthView.jsx))
- **Fakta Kode & Sumber Parameter AI:**
  - Alur **Daftar** mengarahkan user baru ke `/persetujuan` -> `/check-in` -> `/profil` -> `/pilih-prodi` -> `/hasil`. Parameter diisi bertahap lewat `/profil` (`PUT /api/profile`) dan `/pilih-prodi` (`POST /api/zone/calculate`), lalu `buildAiContext()` (`src/lib/ai/context-builder.js`) membungkus hasil zona non-PII untuk AI.
  - Sebelumnya `POST /api/auth/masuk` dan `KrisnaAuthView.jsx` selalu mengarahkan login siswa ke `/dashboard` tanpa mengecek kelengkapan `Profile`/`Portfolio`.
- **Perbaikan Diterapkan:** `/api/auth/masuk` kini mengecek `Profile.exists` & `Portfolio.exists` lalu mengembalikan `onboarding_complete` dan `next_step` (`/persetujuan` bila belum ada profil, `/pilih-prodi` bila belum ada portofolio, `/dashboard` bila sudah lengkap); `KrisnaAuthView.jsx` juga menghormati query `?next=` internal yang aman atau memakai `data.next_step`.

### 3. Loading Lama Saat Pindah Halaman Siswa (Next.js App Router)
- **Status:** **Selesai diperbaiki** ([`src/components/siswa/SiswaDataProvider.jsx`](../src/components/siswa/SiswaDataProvider.jsx), [`src/app/(siswa)/layout.js`](../src/app/(siswa)/layout.js))
- **Fakta Kode:** Sebelumnya ke-12 komponen siswa masing-masing melakukan `fetch('/api/profile')` (dan `/api/checkin`) dari awal lewat `useEffect` di tiap perpindahan tab.
- **Perbaikan Diterapkan:** Menambahkan `SiswaDataProvider` (`useSiswaData()`) di `(siswa)/layout.js` untuk meng-cache `user`, `profile`, `portfolio`, `checkins`, serta `ensureProdi()` dan `ensureRoadmap()` secara terpusat di level layout siswa, dan memadatkan durasi transisi `.ux-fade-up`/`.ux-scale-in`/`.ux-drawer-in` di `src/app/globals.css` menjadi 120–160ms. Terverifikasi live tanpa skeleton & tanpa *re-fetch* API saat berpindah `/dashboard` -> `/hasil` -> `/portofolio` -> `/roadmap` -> `/simulasi` -> `/profil-akun`.

### 4. Footer Lengkap Hanya Muncul di Home (`/`)
- **Status:** **Selesai diperbaiki** ([`src/components/publik/PublikFooter.jsx`](../src/components/publik/PublikFooter.jsx), [`src/components/siswa/SiswaNav.jsx`](../src/components/siswa/SiswaNav.jsx))
- **Perbaikan Diterapkan:** Kedua wrapper footer kini memakai `<SiteFooter variant="landing" />` agar footer 4 kolom (`UniPath`, `Jelajahi`, `Sumber resmi`, `Tentang kami`) tampil konsisten di seluruh rute publik dan ruang siswa.

### 5. Mengapa Image #2 Langsung Menampilkan `100% siap daftar` dan Data Sudah Terisi Semua
- **Status:** **Terjelaskan (Bukan Bug)** (`DashboardSiswa.jsx` & `scripts/seed-juri.js`)
- **Fakta Kode & Penjelasan:** Persentase dihitung dari 4 tonggak × 25% (`profilLengkap` + `targetCount > 0` + `portofolioSiap` + `checkins.length > 0`). Tampilan **`100% siap daftar`**, **`Ilmu Komputer · Undiksha`**, **`Profil & nilai: Lengkap`**, **`Target prodi: 5 prodi`**, **`Portofolio pilihan: Tersimpan`**, dan **`Check-in refleksi: 2x`** muncul karena sesi uji coba tersebut login memakai akun **Demo Juri** (`juri.demo@unipath.id`) yang sengaja sudah di-*seed* penuh lewat `scripts/seed-juri.js`. Akun baru dari `/daftar` tetap memulai progres dari **0%**.
