# CHANGELOG.md — Riwayat perubahan

Format: tanggal, branch, lalu ringkasan. Baru di atas. Kategori: **Tambah**, **Ubah**, **Perbaiki**, **Hapus**.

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
