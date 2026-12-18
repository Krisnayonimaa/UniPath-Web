# CHANGELOG.md — Riwayat perubahan

Format: tanggal, branch, lalu ringkasan. Baru di atas. Kategori: **Tambah**, **Ubah**, **Perbaiki**, **Hapus**.

## 2026-12-18 · satria/performa-beranda-100

- **Perbaiki (bug produksi, regresi login):** `requireSession()` di `src/lib/auth.js` mendeklarasikan `user` di dalam blok `try`, sehingga `return { session, user, ... }` di luar blok melempar `ReferenceError: user is not defined`. Akibatnya semua API yang butuh autentikasi siswa (`/api/profile`, `/api/checkin`, dst.) gagal 500 setelah login, dan halaman siswa tidak bisa dimuat. Variabel dipindah keluar blok `try`.
- **Perbaiki (UX/aturan 2.5.8):** target ketuk ≥ 24 px di semua halaman siswa, admin, dan orang tua: tautan footer (Kebijakan privasi, Sumber data, FAQ) `min-h-6`, node stepper roadmap dinaikkan 20 → 24 px (posisi garis timeline tetap), tautan "Panduan resmi" dan status progres dashboard `min-h-6`. Diukur dengan akun demo di database lokal `unipath_uji` setelah animasi dimatikan: nol pelanggaran di 15 halaman (dashboard, profil, check-in, roadmap, pengaturan, halaman orang tua, hasil, simulasi, konsul, portofolio, pilih prodi, bandingkan, persetujuan, profil akun, rencana-b) + admin dan ortu.

## 2026-12-16 · satria/performa-beranda-100

- **Perbaiki (UX/aturan 2.4.7):** `globals.css` memberi cincin fokus 3 px di semua tombol, tautan, tab, dan isian (`#028DEE`, `#7CC8FF` di mode gelap). Aturan ditaruh di luar `@layer` supaya tidak dikalahkan `focus:outline-none` milik utilitas.
- **Perbaiki (UX/aturan 2.5.8):** target ketuk di `/masuk` dinaikkan: tombol lihat kata sandi 20 → 24 px, label "Ingat saya" 24 px, tautan "Lupa kata sandi?" 24 px, dan isian kata sandi mengisi tinggi kotaknya sehingga seluruh kotak bisa diklik. Diukur di 8 halaman publik; sisanya ≥ 24 px.
- **Perbaiki (UX/kejujuran):** `/lupa-sandi` tidak lagi menampilkan form email yang tidak mengirim apa pun (dulu email hanya memicu dialog "reset belum tersedia"). Sekarang berisi penjelasan dan satu tombol kembali ke Masuk. Dialog dan state terkait di `KrisnaAuthView.jsx` dihapus (54 baris bersih di berkas itu).
- **Perbaiki (UX/aksi utama):** `/konfirmasi` hanya punya satu tombol; "Lihat 133 prodi dulu" turun jadi tautan teks supaya tidak bersaing dengan "Mulai persetujuan & profil".
- **Tambah (dokumen):** `docs/UX-RESEARCH.md` dapat bagian status penerapan per aturan dan daftar ketidaksesuaian yang masih terbuka.
- **Perbaiki (tema gelap):** halaman siswa, admin, orang tua, masuk/daftar/lupa-sandi, dan `/prodi` kini ikut mode gelap. Sebelumnya teks putih bawaan tema tampil di atas kartu putih (judul `/prodi` tak terbaca). `src/app/layout.js` sekarang memasang kelas `dark` sebelum cat pertama dari `localStorage`, jadi pilihan tema bertahan setelah muat ulang halaman mana pun, bukan hanya beranda. Kelas warna lama dipetakan sekali di `globals.css` (aturan `@layer utilities` dengan `:not([class*="dark:"])`), jadi halaman beranda dan `/privasi` yang sudah punya `dark:` sendiri tidak berubah. Token `.dark` juga diganti dari abu-abu shadcn ke palet navy UniPath (`#0B192E`, `#0F2647`, `#1E3A63`).
- **Perbaiki (beranda):** header tidak lagi memakai latar putih atau chip putih saat berada di atas hero, baik mode terang maupun gelap; latar `bg-white/90` baru muncul setelah scroll 40 px. Tombol tema dan tombol menu memakai latar transparan di posisi ini.
- **Perbaiki (beranda):** heading hero `#123B70` di atas glyph ASCII biru diganti `#0E2A4F` (terang) dan putih (gelap), kata aksen `#028DEE` → `#0266B0` / `#8ED0FF`; scrim radial di area teks dinaikkan (terang 0,96/0,84; gelap 0,93/0,68) agar teks terbaca.
- **Ubah (beranda):** copy bukti sosial menjadi "Anak SMA/SMK di Bali sudah cek peluang di sini" dan "SNBP, SNBT, Mandiri. Semua gratis." Lebih dekat ke bahasa harian.
- **Perbaiki (a11y):** tautan daftar di `PublikFooter.jsx` diberi `min-h-6` agar target ketuk 24 px sesuai WCAG 2.2 SC 2.5.8.
- **Ubah (beranda):** form email di section CTA (yang hanya meneruskan `?email=` ke `/daftar` tanpa diproses) diganti satu tombol "Buat akun gratis" dan tautan "Masuk di sini"; copy penjelas tidak lagi meminta email.
- **Tambah (dokumen):** `flowchart.md` (alur pengunjung, siswa, admin, orang tua, kontrak API), `docs/UX-RESEARCH.md` (aturan UX tersirat per halaman + sumber primer), `docs/RENCANA-BERANDA.md` (rencana hero dan CTA), dan `docs/figma/*.svg` (ekspor enam diagram untuk Figma).
## 2026-12-15 · rencana-b-cari-cadangan

- **Tambah:** `/rencana-b` (`RencanaBView.jsx`) punya bagian "Pilih cadanganmu sendiri": siswa mencari prodi dari 133 prodi lalu menyimpannya ke portofolio SNBT dengan tombol dan pesan yang sama seperti saran sistem. Zona prodi pilihan sendiri dihitung server setelah disimpan.

## 2026-12-15 · perbaikan-rencana-b

- **Perbaiki:** tombol "Simpan ke portofolio" di `/rencana-b` (`RencanaBView.jsx`) kini menampilkan pesan sukses/gagal langsung di kartu yang diklik (termasuk "Slot SNBT penuh" dengan tautan ke Portofolio), status "Menyimpan…" muncul benar, dan rasio keketatan saran cadangan tidak lagi selalu tertulis "data terbatas".

## 2026-12-15 · perbaikan review PR #6

- **Perbaiki:** `PilihTargetProdi.jsx` tidak lagi menimpa pilihan SNBP/SNBT/Mandiri yang sudah tersimpan; pilihan lama tetap di jalurnya dan prodi baru mengisi slot kosong.
- **Perbaiki:** `POST /api/zone/calculate` tidak menyimpan hasil simulasi "lolos SNBP" (F3) sebagai hasil zona asli, sehingga `/hasil` dan tautan orang tua tetap menampilkan hasil nyata. `SimulasiStrategiView.jsx` juga menyimpan hasil skenario di state halamannya sendiri, bukan di `SiswaDataProvider`.
- **Perbaiki:** teks "Tidak sekarang" di `/persetujuan` tidak lagi menyebut akun tidak dibuat; siswa diarahkan ke Pengaturan untuk menghapus akun.

## 2026-12-15 · perbaikan-navigasi

- **Perbaiki:** siswa yang sudah punya hasil zona tidak lagi kehilangan sidebar saat membuka `/profil`, `/pilih-prodi`, atau `/check-in` dari Dashboard (`SiswaNav.jsx`); header onboarding hanya untuk siswa baru.
- **Ubah:** menu siswa dikelompokkan (Utama, Strategi, Bantuan) dan mendapat item "Pilih prodi"; Dashboard menampilkan satu tombol "Langkah berikutnya" dari daftar progres.

## 2026-12-15 · audit/review (perbaikan ponytail-audit)

- **Perbaiki (Fase 1 Must fix):** rate limit (login, daftar, preview zona, batas AI per siswa) kini disimpan di MongoDB (`rate_limits`, update atomik + TTL index) sehingga berlaku lintas instance Vercel; `PUT /api/profile` menolak simpan bila persetujuan F7 belum ada dan `consent_f7: true` tidak dikirim; isi gambar lampiran Bot Konsul tidak lagi dikirim ke AI (foto rapor/kartu memuat nama & NISN). Test A9 dan `getClientIp` diperbarui.
- **Perbaiki (Fase 2 Should fix):** hapus akun menghapus data siswa dulu baru akun (tidak ada data yatim bila gagal di tengah); peran (`student`/`admin`) dibaca dari DB, bukan dari token; daftar ganda bersamaan membalas 409, bukan 500; `GET /api/checkin` menyertakan check-in SEBELUM pertama walau riwayat >200; satu `toUserJson` menggantikan 5 salinan; test sesi kini menguji perilaku (`isSessionCurrent`), `tests/fase3.test.js` (cek teks) dihapus; komponen FAQ mati di `reactbits.jsx` dihapus (−269 baris).
- **Ubah (Fase 3 Nice to have):** tautan orang tua memakai data prodi dari cache `getCachedZoneData()`; satu `getClientIp` untuk login dan preview zona.

## 2026-12-15 · satria/performa-beranda-100

- **Perbaiki (Fase 3 performa):** `GET /api/checkin` dibatasi 200 catatan terbaru; `requireSession`/`requireStudent`/`requireAdmin` kini meneruskan user ramping tanpa `password_hash`, sehingga `GET /api/profile` tidak query user yang sama dua kali. Rate-limit tetap keputusan `shortcut:` per proses. Test `tests/fase3.test.js`, total 37/37 lulus.
- **Perbaiki (Fase 2 performa):** batas total rantai Bot Konsul default turun 20.000 → 12.000 ms, selaras `.env.example`; override `AI_TOTAL_TIMEOUT_MS` tetap dihormati. Test `tests/ai-timeout.test.js`, total 36/36 lulus.
- **Perbaiki (Fase 1 performa):** data publik untuk mesin zona (`Prodi`, `MapelPendukungTka`, `AturanJalur`) kini dibaca lewat `getCachedZoneData()` (`"use cache"`, `cacheTag("prodi")`) di `POST /api/zone/preview` dan `/api/zone/calculate`; profil dan hasil zona pengguna tetap tidak di-cache. Baseline produksi preview ±5,2 s (Fase 0); test `tests/zone-cache.test.js`, total 35/35 lulus, build sukses.
- **Perbaiki (Must fix & Nice to have review):** statistik publik menghitung `role:'student'` (sebelumnya `'siswa'`, selalu 0); token sesi bisa dicabut saat logout (`revokeSessionToken`) dan token akun terhapus ditolak di `requireSession` (cek user ada di DB); `requireStudent` kini wajib peran `student` (403 untuk admin); seed demo/juri wajib `DEMO_USER_PASSWORD`/`JURI_DEMO_PASSWORD` dari env (tanpa fallback hardcoded, token ortu juri dibuat acak); rate-limit login per email (header IP bisa dipalsukan) & daftar baru dibatasi 5×/15 menit; kunci tanggal agregat memakai `Asia/Makassar`; komponen mati `AuthShell`/`AuthForm`/`KodeOtp` dihapus (−212 baris). Test: `tests/must-fix.test.js`, total 33/33 lulus.
- **Perbaiki (Should fix review):** matcher proxy kini menutup semua rute siswa (`/bandingkan`, `/check-in`, `/konsul`, `/persetujuan`, `/pilih-prodi`, `/rencana-b`, `/roadmap`); halaman `/verifikasi` & lupa sandi tidak lagi menjanjikan email yang tidak dikirim backend (ditandai "belum aktif", diarahkan ke guru BK/admin); batas in-memory rate-limit & kuota AI ditandai `shortcut:` per proses; tambah `tests/should-fix.test.js` (27/27 tes lulus).
- **Perbaiki:** kontras WCAG 2.2 AA di tiga halaman (axe-core 4.13): hapus `opacity-90` pada kartu terkunci `/simulasi` (teks 4,24–4,46:1), `#0277CF` → `#0266B0` pada tautan `/privasi` (4,41:1), latar tombol aktif grafik `#5B7CFA` → `#4462D6` di `/dashboard` (3,68:1). Sekarang 8 rute bersih.
- **Tambah:** hasil regresi `docs/TEST_PLAN.md` bagian G — 15 Des, diukur di produksi (Z/V 25/25 tes otomatis, P1–P9, A1–A2/A4, U1–U6, K1–K5). Dua butir terbuka: A3 (batas AI 25 pesan/jam, bukan pesan ke-11) dan K4 (perangkat/jaringan lain).

- **Deploy:** produksi `unipath-gules.vercel.app` diperbarui; PSI produksi median 100/100/100/100 mobile dan desktop (3 run, satu run 98). PR #28 ke `main`.
- **Tambah:** hasil akhir di `docs/PERFORMA.md` — **100/100/100/100 pada mobile dan desktop** (median 3 run), dari baseline 61/60. Kunci terakhir: poster LCP memakai aset 480 px (10–12 KiB) dengan `next/image preload`, dua kapsul samping kembali lazy, dan animasi WebGL hanya aktif saat pointer masuk hero.

- **Perbaiki:** LCP mobile 1,4 s → 2,3 s → dikejar ≤1,2 s dengan memindahkan poster ASCII ke HTML awal (`gradient-ascii-poster` + media query), karena sebelumnya poster baru dipasang setelah hidrasi. Elemen LCP sebelumnya `indo-student-2.jpg` yang `loading="lazy"` kini `loading="eager"` + `fetchPriority="high"`. Hasil PSI preview: **Performance 99, TBT 20 ms** (baseline 61 dan 16.360 ms).
- **Ubah:** `BlurText`, `LogoLoop`, dan `Reveal` dipindah ke `src/components/ui/reveal.jsx` sebagai Server Component murni CSS (11 subtree tidak lagi ikut hidrasi); `reactbits.jsx` me-re-export agar konsumen lama tidak berubah.
- **Tambah:** poster statis `public/images/hero/ascii-poster-{light,dark}.jpg` (720 px, ±35 KiB) hasil render frame asli, dipakai pada layar ≤768 px, CPU ≤4 inti, dan `prefers-reduced-motion` — tampilan ASCII tetap ada tanpa biaya WebGL.
- **Perbaiki:** kontras teks kecil untuk target Accessibility 100: `text-white/85` dan `/90` menjadi putih penuh, label kecil `#0277CF` menjadi `#0266B0`, pill `Belum bisa dihitung` `#64748B` menjadi `#475569`, host LogoLoop menjadi `#475569`, dan `opacity-80` pada tautan LogoLoop dihapus.

- **Tambah:** `docs/PLAN-100-PSI.md`, rencana mencapai 100% PageSpeed Insights untuk beranda (baseline PSI 15 Des: Performance 61 mobile / 60 desktop, Accessibility 96, Best Practices 100, SEO 100).
- **Perbaiki:** `GradientASCII.jsx` tidak lagi menjalankan loop WebGL selamanya. Loop berhenti setelah intro dan 3 detik tanpa interaksi (`idleAfterMs`), hanya canvas yang terlihat yang menginisialisasi WebGL (varian `display:none` dilewati), draw dibatasi 30 fps dengan DPR maksimal 1,5, serta layar kecil/CPU sedikit/`prefers-reduced-motion` cukup merender satu frame statis. Ini menangani penyebab utama TBT 16.360 ms di PSI (20 long task dari chunk GradientASCII).
- **Ubah:** `CountUp` menulis angka langsung ke DOM dan `SpotlightCard` menggambar sorotan lewat style dengan throttle rAF, keduanya tanpa `setState` per frame/mousemove; `FadeContent` membatasi delay 150 ms dan durasi 350 ms. `BlurText` tidak diubah karena sudah berbasis animasi CSS.

## 2026-12-14 · main

- **Ubah:** `/roadmap` (`RoadmapView.jsx`) kini memakai timeline stepper vertikal bergaya shadcn, segmented pill tabs, progress bar langkah & checklist berkas tersimpan di `localStorage`, serta filter `Hanya yang belum selesai`.
- **Ubah:** `/simulasi` (`SimulasiStrategiView.jsx`) didesain ulang menjadi papan permainan strategi 3 babak (SNBP → UTBK-SNBT → Mandiri) dengan penguncian cabang otomatis dan kartu hasil skenario langsung.
- **Tambah:** komponen reusable `Slider` (`src/components/ui/slider.jsx`) bergaya shadcn/ui dengan bar progres aktif dan dukungan keyboard/touch.
- **Ubah:** `/check-in` (`CheckinAwal.jsx`) dan form refleksi di `DashboardSiswa.jsx` kini memakai slider interaktif 1–5 beserta label bahasa manusiawi (bukan kotak angka atau `<select>`).
- **Ubah:** tata letak `DashboardSiswa.jsx` didesain ulang menjadi Bento Grid 12 kolom dengan ring progres, panel Arahan Pathy & Insight, kartu peluang terakhir, refleksi singkat, serta grafik analitik.
- **Ubah:** `/hasil` (`HasilZonaView.jsx`, `GlassBoxBreakdown.jsx`, `WhatIfSlider.jsx`) memakai segmented pill tabs, kartu Bento, dan penyegaran teks Humanizer tanpa jargon kaku.
- **Tambah:** halaman khusus `/halaman-orang-tua` (`HalamanOrangTuaView.jsx`) agar menu **Halaman orang tua** tidak lagi mengarah ke `/pengaturan`.
- **Ubah:** app-shell statis (`lg:h-dvh lg:overflow-hidden`) pada `SiswaNav.jsx` dan `AdminDashboard.jsx` agar sidebar tetap diam dan hanya area konten yang digulir.
- **Ubah:** optimasi failover Bot Konsul AI (langsung pindah tier lebih cepat saat `503`/timeout) serta penyegaran gaya bahasa sehari-hari dan penanganan fallback intent spesifik.

## 2026-12-14 · satria

- **Tambah:** unggah foto profil custom via ImageKit CDN (`POST /api/account/avatar`, `src/lib/imagekit.js`) di `/profil-akun` & `/pengaturan`, sekaligus hapus foto lama saat ganti/hapus akun (privasi F7).
- **Ubah:** selaraskan avatar acak Inkfolk ke mode `style=folk` latar `#F7FAFD`, serta hapus font lama `public/fonts/fredoka-one-latin.woff2`.
- **Ubah:** seluruh tipografi situs (judul `<h1>`/`<h2>`, subjudul, paragraf, kalimat, tombol, dan FAB Bot Konsul) kini memakai **Google Sans** di `layout.js` dan `globals.css` tanpa `Fredoka One` agar lebih mudah dibaca.
- **Ubah:** Bot Konsul AI (`src/lib/ai/index.js`, `src/app/api/ai/konsul/route.js`) memakai rantai fallback multi-provider (`gemma-4-31b-it` Google AI Studio -> `openai/gpt-oss-120b` & `qwen/qwen3.8-27b` Groq -> `nvidia/nemotron-3-ultra:free` & `openrouter/free` OpenRouter -> template deterministik) dan kuota dinaikkan menjadi 25 pesan/jam per `user:<uid>`.
- **Ubah:** percepat durasi animasi UX (`src/app/globals.css`), cache daftar prodi dan roadmap di `SiswaDataProvider.jsx`, serta ganti tipografi tombol/CTA dari `font-heading` ke `font-sans` Google Sans agar bebas bayangan *faux-bold*.
- **Tambah:** avatar profil dinamis Inkfolk (MIT) berbasis gender (`L`/`P`) pada `User`, registrasi `/daftar`, mini-card profil di bawah sidebar `SiswaNav.jsx` menggantikan item Pengaturan, dan halaman gabungan `/profil-akun` & `/pengaturan`.

## 2026-12-13 · satria

- **Ubah:** seluruh visualisasi grafik (`RadarSubtesUtbk.jsx`, `CheckinTrendChart.jsx`) kini memakai primitive **shadcn/ui Charts** (`src/components/ui/chart.jsx`) dengan mode default *Range Bar* modern, palet soft *Nordic Pastel*, dan perbaikan jarak label 390px; serta akordeon *Glass-Box* di tab *Cek Zona Cepat* (`CekZonaCepat.jsx`).
- **Tambah:** skrip seed akun demo khusus juri `scripts/seed-juri.js` (`juri.demo@unipath.id` lengkap profil 7 subtes, portofolio SNBP/SNBT/Mandiri, 2 check-in, dan tautan `/ortu/...`).
- **Ubah:** `GET /api/share-parent/[token]` dan `OrtuView.jsx` kini menampilkan badge Akreditasi, rentang UKT/semester, kartu *"3 Pertanyaan Diskusi Sehat untuk Orang Tua"*, serta tombol *"Cetak / Simpan PDF"* dengan `@media print` di `src/app/globals.css`.
- **Tambah:** penjelasan *Glass-Box* matriks 3×3 (`GlassBoxBreakdown.jsx`) dan simulasi *What-If* server-side (`WhatIfSlider.jsx`) di `/hasil`; grafik nyata Recharts `RadarSubtesUtbk.jsx` (7 subtes UTBK) dan `CheckinTrendChart.jsx` (tren check-in F6) di `/dashboard` dan `/hasil`; serta input opsional 7 subtes UTBK di `/profil` (`ProfilWireframe.jsx`).
- **Hapus:** komponen uji dummy `src/components/StressTrendChart.jsx` karena digantikan grafik nyata dari database.
- **Tambah:** tab "Cek zona cepat (tanpa daftar)" di `/prodi` (`src/components/publik/CekZonaCepat.jsx`), skema validasi `src/lib/validasi/preview.js`, endpoint stateless `POST /api/zone/preview` dengan rate limit per IP tanpa simpan PII, dan unit test `tests/zone-preview.test.js`.
- **Ubah:** `ProdiExplorer.jsx` kini menampilkan filter Rumpun/Fakultas, dropdown Urutkan, pill rasio keketatan (%), akreditasi, rentang UKT/semester, serta panel detail expandable (perbandingan kuota SNBP vs SNBT, syarat khusus, dan tautan portal PTN resmi).
- **Ubah:** refactor penuh seluruh shell dan halaman agar sesuai desain Figma 1:1 (sidebar kiri `#123B70` di ruang siswa dan admin, logo UniPath resmi, footer landing 4 kolom & footer ringkas, `ZoneBadge` pil + aksen kiri kartu, tip Pathy, layar `01`–`18` lengkap) tanpa mengubah backend/API/database.

## 2026-12-12 · satria

- **Tambah:** halaman siswa (`/profil`, `/dashboard`, `/roadmap`, `/pengaturan`), halaman orang tua hanya-baca (`/ortu/[token]`), dan dashboard admin agregat (`/admin`) yang seluruhnya terhubung ke MongoDB Atlas.
- **Ubah:** `GET /api/profile` ikut mengembalikan `portfolio` tersimpan; halaman `/masuk` mengarahkan siswa ke `/dashboard`.
- **Tambah:** layar `15` Data publik 133 prodi di `src/app/(publik)/prodi/page.js` dan `src/components/publik/ProdiExplorer.jsx` (filter PTN, jenjang S1/D4/D3, tab SNBP/SNBT, pencarian, rasio keketatan dengan ikon + teks, sumber & tahun data) terhubung ke `GET /api/prodi`.
- **Ubah:** `AuthForm.jsx`, `daftar/page.js`, dan `masuk/page.js` kini terhubung langsung ke `POST /api/auth/daftar` dan `POST /api/auth/masuk` dengan pesan galat validasi ramah.
- **Ubah:** tombol utama kedua di Landing (`src/app/(publik)/page.js`) dan navigasi `SiteHeader.jsx` diarahkan ke `/prodi`.
- **Perbaiki:** `README.md` ditulis ulang dalam UTF-8 dengan panduan lokal, tech stack, dan peta dokumen.
- **Tambah:** fondasi backend di `src/lib/` (`db.js`, 10 model Mongoose di `src/lib/models/`, skema validasi Zod di `src/lib/validasi/`, auth `bcryptjs` + cookie `httpOnly` HMAC-SHA256, rate limit, `src/proxy.js`, modul AI + filter PII + fallback template di `src/lib/ai/`).
- **Tambah:** mesin zona deterministik (`src/lib/zona/`) lengkap dengan pita rapor/UTBK, keketatan, matriks zona, cek mapel TKA, validator SNBP/SNBT, simulasi lockout F3, Rencana B, dan aturan SMBJM CBT Undiksha.
- **Tambah:** 13 Route Handlers API di `src/app/api/` (`/api/auth/*`, `/api/account`, `/api/prodi`, `/api/profile`, `/api/zone/calculate`, `/api/checkin`, `/api/share-parent`, `/api/share-parent/[token]`, `/api/ai/konsul`, `/api/admin/aggregates`, `/api/admin/public-data`).
- **Tambah:** skrip seed `scripts/seed.js` + data resmi di `data/` (`data_prodi.csv` 133 prodi & `roadmap_langkah.csv` 71 baris) sudah diimpor ke MongoDB Atlas beserta akun demo.
- **Tambah:** unit test otomatis `tests/zona.test.js` dan `tests/pii-fallback.test.js` (14/14 lulus: Z1–Z13, V1–V6, P5, A1–A4) serta verifikasi integrasi live P1–P9 terhadap MongoDB Atlas.

## 2026-12-11 · satria

- **Tambah:** halaman publik sebelum login di route group `src/app/(publik)/`: Landing (`/`), Masuk (`/masuk`), Daftar (`/daftar`), Lupa kata sandi (`/lupa-sandi`), Verifikasi email (`/verifikasi`), dan Akun siap (`/konfirmasi`). Isi mengikuti Figma 00b–00f dan 01, warna memakai token Navy Kompas.
- **Tambah:** komponen `src/components/publik/` (`SiteHeader`, `SiteFooter`, `AuthShell`, `AuthForm`).
- **Hapus:** halaman uji shadcn di `src/app/page.js`, diganti Landing. `StressTrendChart.jsx` tetap ada, belum dipakai.
- **Catatan:** form auth belum terhubung ke backend. `AuthForm` hanya pindah ke langkah berikutnya, dan tombol Google serta "Kirim ulang" dinonaktifkan sampai endpoint siap.

## 2026-12-10 · satria

- **Ubah:** token warna di `src/app/globals.css` kini memakai palet "Navy Kompas" dari Figma (paint style `Unipath / *`), menggantikan abu-abu bawaan shadcn. Tambah token `gold`, `success`, `warning`, `danger`, `neutral`, `primary-hover`, dan `disabled`.
- **Ubah:** font utama menjadi Plus Jakarta Sans (`src/app/layout.js`).
- **Perbaiki:** `--font-sans` di `globals.css` merujuk ke dirinya sendiri sehingga `font-sans` tidak pernah aktif.
- **Ubah:** `page.js` dan `StressTrendChart.jsx` memakai token (`bg-background`, `text-muted-foreground`, `border-border`, `bg-card`, `text-card-foreground`, `--chart-1`) menggantikan warna `slate` dan hex hardcode.

## 2026-11-25 · satria

- **Perbaiki:** `layout.js`: judul "UniPath", deskripsi, dan `lang="id"`. `StressTrendChart.jsx`: `text-slade-800` menjadi `text-slate-800`, nama zona dummy menjadi Aman, Realistis, Menantang.
- **Tambah:** struktur dokumen proyek: `TASKS.md`, `CHANGELOG.md`, dan `docs/` (`PRD.md`, `SPECS.md`, `ARCHITECTURE.md`, `DATABASE.md`, `TEST_PLAN.md`, `DEPLOY.md`).
- **Ubah:** `AGENTS.md` kini memuat konteks UniPath, peta dokumen, dan aturan kerja. Blok aturan Next.js tetap ada.

## Sebelum 2026-11-25 · krisna → main

- **Tambah:** setup shadcn/ui dengan komponen tombol dan kartu.
- **Tambah:** komponen uji grafik `StressTrendChart.jsx` dengan data dummy (Recharts).
- **Tambah:** setup awal Next.js 16 dengan JavaScript dan Tailwind 4.

## Bug yang diketahui, belum diperbaiki

- `README.md` berenkode UTF-16 dan hanya berisi judul.
- Demo VPS berjalan dengan `next dev`, bukan build produksi.
