# TASKS.md — Checklist pengerjaan

Centang butir saat selesai, lalu tulis perubahan penting di `CHANGELOG.md`. Format: `- [ ] Tugas (pemilik, target)`.

## 0. Fondasi

- [x] Petakan alur siswa dan admin serta prioritas isi halaman di [flowchart.md](flowchart.md).
- [x] Terapkan susunan bagian beranda, dashboard siswa, dan dashboard admin dari diagram alur.
- [x] Verifikasi urutan bagian dashboard siswa dan admin di Chrome pada 1440 × 900 dan 390 × 844 dengan akun uji terpisah.

- [x] Setup Next.js, JavaScript, Tailwind (Krisna)
- [x] Pasang shadcn/ui: komponen tombol dan kartu (Krisna)
- [x] Uji grafik Recharts dengan data dummy (Krisna)
- [x] Struktur dokumen proyek: `AGENTS.md` (kini `docs/ATURAN_KERJA.md`), `TASKS.md`, `CHANGELOG.md`, `docs/` (Satria, 25 Nov)
- [x] Tanya panitia: apakah library komponen (shadcn/ui) termasuk "template" yang dilarang — dibolehkan asal tidak langsung comot (Semua)
- [x] Perbaiki `README.md` (saat ini UTF-16 dan hanya judul) (Satria)
- [x] `src/app/layout.js`: judul "UniPath", `lang="id"` (Krisna, dikerjakan Satria, 25 Nov)
- [x] `StressTrendChart.jsx`: perbaiki `text-slade-800` menjadi `text-slate-800`; nama zona ikut token (Aman, Realistis, Menantang, Data terbatas) (Krisna, dikerjakan Satria, 25 Nov)

## 1. Desain (Dika, 27 Nov)

- [x] Ukur artwork saat bob/hop berjalan terhadap divider Hero: beri bleed statis 32 px dan perbarui anchor saat resize; verifikasi 480 sampel desktop + 480 sampel ponsel dengan gap 0 px tanpa perubahan animasi/SVG (17 Des).

- [x] Pangkas padding bawah viewBox 20 SVG siswa-v2 sesuai batas artwork/stroke dan mask, kunci anchor bawah HeroKerumunan, serta verifikasi baseline desktop/ponsel tanpa perubahan animasi (17 Des).

- [x] Audit akhir 20 karakter Figma termasuk mata siswa-18; ekspor SVG transparan dengan prefix ID unik ke siswa-v2 dan hanya ganti path aset HeroKerumunan tanpa mengubah animasi, CSS, tata letak, atau logika (17 Des).

- [x] Refactor hero dan 20 master Figma menjadi badan penuh tanpa clone, pisahkan rig, perbaiki mata/lengan/kamen, dan ukur baseline 0 px pada desktop/ponsel (17 Des; kemudian dibatalkan, lihat butir berikut).

- [x] Batalkan rig dan seluruh geometri buatan siswa-v2; salin kembali 20 aset asli, terapkan fill/pattern-only, bersihkan hidung tambahan, bandingkan 20 pasangan asli-v2, dan bangun ulang figma-sheet (17 Des).

- [x] Buat file Figma UniPath - Hero Siswa XII v2, verifikasi 20 frame vektor, ekspor SVG seragam katalog dan grid Figma, sesuaikan hero badan penuh serta cek aplikasi lokal (17 Des).

- [x] Audit 20 SVG siswa hero, pertahankan pose asli, tambah variasi kultur dan idle/hover CSS dengan dukungan reduced motion; cek preview dan browser lokal (17 Des).

- [x] Wireframe 18 layar ukuran mobile, tablet, desktop di Figma
- [x] Prototipe yang bisa diklik (alur siswa, admin, orang tua)
- [x] Desain visual final dengan logo UniPath dan token warna

## 2. Backend (Satria, 5 Des)

- [x] Koneksi MongoDB Atlas dengan Mongoose (`src/lib/db.js`)
- [x] Model 10 koleksi sesuai `docs/DATABASE.md`
- [x] Impor `data_prodi.csv` (133 prodi) dan `roadmap_langkah.csv` (71 baris)
- [x] Daftar, login, logout: bcrypt, cookie httpOnly, validasi Zod
- [x] Rate limit di login dan `/api/ai/konsul`
- [x] Middleware peran: siswa, admin
- [x] `GET /api/prodi`, `GET/PUT /api/profile`, `POST/GET /api/checkin`
- [x] `DELETE /api/account` (hapus seluruh data privat)
- [x] `POST/DELETE/GET /api/share-parent` (tautan orang tua F6)
- [x] `GET /api/admin/aggregates`, `POST/PUT /api/admin/public-data`

## 3. Mesin zona (data dan backend, 8 Des)

- [x] Modul `src/lib/zona/` terpisah dari tampilan
- [x] Pita rapor, pita UTBK, keketatan, matriks zona, data terbatas
- [x] Cek mapel TKA (cocok 2/2, 1/2, 0/2) dan saran konsistensi rapor × TKA
- [x] Validator pilihan SNBP (2, minimal 1 seprovinsi) dan SNBT (matriks vokasi/D3)
- [x] Skenario lockout F3
- [x] Saran Rencana B serumpun
- [x] Tes otomatis semua kasus di `docs/TEST_PLAN.md` bagian A
- [x] `POST /api/zone/calculate`

## 4. Halaman (Krisna dan Satria, 8 Des)

- [x] Publik: 01 Landing, 02 Daftar/login, 15 Data publik prodi
  - [x] UI Landing, Masuk, Daftar, Lupa sandi, Verifikasi, Akun siap terhubung `/api/auth/daftar` & `/api/auth/masuk` (Satria, 12 Des)
  - [x] 15 Data publik prodi (`/prodi`, terhubung `GET /api/prodi`) (Satria, 12 Des)
- [x] Onboarding: 03 Persetujuan, 04 Check-in, 05 Profil, 06 Target prodi (terintegrasi di `/profil`, `/daftar`, Satria 12 Des)
- [x] Hasil: 07 Hasil zona, 07b Skema Mandiri, 08 Portofolio, 16 Simulasi F3 (terintegrasi di `/profil` & `/dashboard`, Satria 12 Des)
- [x] Lanjutan: 09 Roadmap, 10 Bandingkan, 11 Rencana B, 12 Dashboard, 13 Pengaturan (`/dashboard`, `/roadmap`, `/pengaturan`, Satria 12 Des)
- [x] 17 Halaman orang tua (hanya-baca) (`/ortu/[token]`, Satria 12 Des)
- [x] 14 Dashboard admin (`/admin`, Satria 12 Des)
- [x] 18 Drawer Bot Konsul AI dan fallback template (terintegrasi di `/profil`, Satria 12 Des)

## 5. Rilis (9–18 Des)

- [x] Bekukan fitur inti — PR #16 selesai: Google Sans penuh, avatar Inkfolk Folk `#F7FAFD`, upload ImageKit CDN, Smart Routing AI 3 provider (Semua, 14 Des)
- [x] Jalankan `docs/TEST_PLAN.md` penuh, catat hasilnya (Dika)
- [x] Deploy produksi HTTPS di Vercel (`https://unipath-gules.vercel.app`) sebagai tautan utama menggantikan VPS/Docker Compose (Satria, 14 Des)
- [x] Pasang key produksi (ImageKit + 3 provider multi-key AI) di Vercel Environment Variables + uji live upload & AI lulus (Satria, 14 Des)
- [x] Akun demo dengan data contoh (`juri.demo@unipath.id`) (Satria)
- [ ] Video demo (Dika, sebelum 17 Des)
- [ ] Cek tautan publik dari perangkat lain & kumpulkan karya (Semua, sebelum 18 Des 2026, 23.59 WIB) — cek dari laptop/jaringan lain lulus 15 Des (lihat `docs/TEST_PLAN.md` K4), tinggal kumpulkan karya

## Performa beranda (Satria, 15 Des · branch satria/performa-beranda-100)

- [x] Ukur baseline PSI: Performance 61 mobile / 60 desktop, TBT 16.360 ms (`docs/PERFORMA.md`)
- [x] Hentikan loop WebGL tak berujung dan inisialisasi ganda canvas di `GradientASCII.jsx`
- [x] `CountUp`/`SpotlightCard` tanpa `setState` per frame; `FadeContent` dibatasi delay/durasi
- [x] Optimasi gambar `next/image` + `localPatterns`, hapus `unoptimized` pada hero dan LogoLoop
- [x] `BlurText`, `LogoLoop`, `Reveal` menjadi Server Component murni CSS (`reveal.jsx`)
- [x] Poster statis ASCII untuk perangkat lemah; animasi hanya saat interaksi pointer
- [x] Kontras label kecil lolos AA → Accessibility 100 di PSI
- [x] Median 3 run mobile + 3 run desktop = **100/100/100/100** (15 Des 17:57, LCP mobile 1,3 s, TBT 0–20 ms)
- [x] Mode gelap & `prefers-reduced-motion` di produksi: poster tetap, animasi tidak hidup (diverifikasi puppeteer)
- [x] Throttle CPU 6× (Chrome, 390 px): siap ketuk 468 ms, ketuk → pindah 689 ms, LCP 300 ms, 0 long task
- [ ] Uji HP Android fisik (throttle emulasi tidak mewakili perangkat kelas bawah nyata)
- [x] Verifikasi PSI di produksi `unipath-gules.vercel.app` — median 100 mobile & desktop
- [x] PR #28 ke `main`
- [x] Regresi `docs/TEST_PLAN.md` A–F di produksi, hasil di bagian G: Z/V 25/25 tes, P1–P9, A1–A2 & A4, U1–U6, K1–K5 lulus; A3 menyimpang (25 pesan/jam), K4 belum

## Performa katalog dan dashboard · 16 Desember 2026

- [x] Pisahkan kueri roadmap dashboard dari daftar prodi dan batasi render awal katalog menjadi 20 hasil.
- [x] Mulai permintaan roadmap publik bersamaan dengan profil dan check-in saat membuka dashboard.
