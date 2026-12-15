# CHANGELOG.md — Riwayat perubahan

Format: tanggal, branch, lalu ringkasan. Baru di atas. Kategori: **Tambah**, **Ubah**, **Perbaiki**, **Hapus**.

## 2026-12-15 · perbaikan review PR #6

- **Perbaiki:** `PilihTargetProdi.jsx` tidak lagi menimpa pilihan SNBP/SNBT/Mandiri yang sudah tersimpan; pilihan lama tetap di jalurnya dan prodi baru mengisi slot kosong.
- **Perbaiki:** `POST /api/zone/calculate` tidak menyimpan hasil simulasi "lolos SNBP" (F3) sebagai hasil zona asli, sehingga `/hasil` dan tautan orang tua tetap menampilkan hasil nyata.
- **Perbaiki:** `docker-compose.yml` mengikat panel admin Nginx Proxy Manager (port 81) ke `127.0.0.1` saja.
- **Perbaiki:** teks "Tidak sekarang" di `/persetujuan` tidak lagi menyebut akun tidak dibuat; siswa diarahkan ke Pengaturan untuk menghapus akun.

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
