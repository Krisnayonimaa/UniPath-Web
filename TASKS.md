# TASKS.md — Checklist pengerjaan

Centang butir saat selesai, lalu tulis perubahan penting di `CHANGELOG.md`. Format: `- [ ] Tugas (pemilik, target)`.

## 0. Fondasi

- [x] Setup Next.js, JavaScript, Tailwind (Krisna)
- [x] Pasang shadcn/ui: komponen tombol dan kartu (Krisna)
- [x] Uji grafik Recharts dengan data dummy (Krisna)
- [x] Struktur dokumen proyek: `AGENTS.md`, `TASKS.md`, `CHANGELOG.md`, `docs/` (Satria, 25 Nov)
- [x] Tanya panitia: apakah library komponen (shadcn/ui) termasuk "template" yang dilarang — dibolehkan asal tidak langsung comot (Semua)
- [x] Perbaiki `README.md` (saat ini UTF-16 dan hanya judul) (Satria)
- [x] `src/app/layout.js`: judul "UniPath", `lang="id"` (Krisna, dikerjakan Satria, 25 Nov)
- [x] `StressTrendChart.jsx`: perbaiki `text-slade-800` menjadi `text-slate-800`; nama zona ikut token (Aman, Realistis, Menantang, Data terbatas) (Krisna, dikerjakan Satria, 25 Nov)

## 1. Desain (Dika, 27 Nov)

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
- [ ] Cek tautan publik dari perangkat lain & kumpulkan karya (Semua, sebelum 18 Des 2026, 23.59 WIB)

## 6. Audit keamanan repo publik (Satria, 15–17 Des)

Rencana lengkap: `docs/AUDIT_PLAN.md`.

- [x] Susun rencana audit dan daftar temuan awal (Satria, 15 Des)
- [x] Pindahkan pola berkas sensitif ke `.gitignore` tingkat repo (T-01, T-02)
- [x] Tambah pemindai rahasia `scripts/check-secrets.js` dan hook pre-commit (T-06)
- [x] Hapus `SESSION_SECRET` cadangan dari source, ganti rahasia acak per proses (T-07)
- [ ] Aktifkan `git config core.hooksPath .githooks` di mesin Krisna, Satria, Dika
- [ ] Nyalakan secret scanning + push protection dan branch protection `main` (Krisna)
- [ ] Putuskan status `graphify-out/` (T-03) dan `.env.example` (T-08)
- [ ] Matikan demo VPS HTTP atau pasang HTTPS (T-04)
- [ ] Tambah security header di `next.config.mjs` (T-05)
- [ ] Jalankan audit penuh fase 1–6 dan catat hasilnya di `CHANGELOG.md`
