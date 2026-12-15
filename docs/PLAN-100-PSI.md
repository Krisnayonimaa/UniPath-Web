# Rencana 100% PageSpeed Insights — Beranda UniPath

**Tanggal:** 15 Desember 2026
**Branch kerja:** `satria/performa-beranda-100` (dari `origin/main` `44d2122`)
**Keputusan cakupan:** beranda `main` (dengan GradientASCII), **bukan** `design/beranda-v2`. Target 100 hanya untuk beranda (`/`); rute lain cukup diukur dan dicatat.
**Batas waktu:** pengumpulan 18 Des 2026 23.59 WIB. Pekerjaan ini *performance & accessibility hardening*, bukan fitur baru (feature freeze 9 Des).

---

## 1. Baseline terukur

Laporan PSI resmi (Lighthouse 13.8, Moto G Power, Slow 4G, 15 Des 2026 14:44 WITA):
https://pagespeed.web.dev/analysis/https-unipath-gules-vercel-app/7h15tijun6zbzf4zz2q2gd?form_factor=mobile

| Kategori | Mobile | Desktop | Target |
|---|---|---|---|
| Performance | 61 | 60 | **100** |
| Accessibility | 96 | 96 | **100** |
| Best Practices | 100 | 100 | 100 (dijaga) |
| SEO | 100 | 100 | 100 (dijaga) |
| Agentic Browsing | 2/2 | 2/2 | 2/2 (dijaga) |

| Metrik | Mobile | Desktop | Target jalur 100 |
|---|---|---|---|
| FCP | 1,0 s | 0,3 s | ≤ 1,0 s |
| LCP | 1,4 s | 0,8 s | ≤ 1,2 s |
| **TBT** | **16.360 ms** | **3.040 ms** | **≤ 50 ms** |
| CLS | 0 | 0,001 | 0 |
| Speed Index | 10,7 s | 4,1 s | ≤ 1,4 s |
| TTFB dokumen | ±70 ms | ±60 ms | (sudah baik) |

Data lapangan CrUX: **No Data** (trafik belum cukup) — semua angka di atas adalah lab test.

## 2. Akar masalah (terbukti, bukan dugaan)

| # | Penyebab | Bukti | Dampak |
|---|---|---|---|
| A | `GradientASCII` loop WebGL tidak pernah berhenti, dipasang **2×** (light + dark, dua-duanya mount) | `src/app/(publik)/page.js:251` & `276`; `src/components/ui/GradientASCII.jsx:772` → `busy = !reduce \|\| …` selalu true. PSI: main-thread **39,4 s** ("Other" 38.430 ms), 20 long task 197–270 ms dari `_next/static/immutable/chunks/1d02tni9zt4ov.js`; isi chunk terverifikasi = shader ASCII + palet UniPath | TBT (30% skor) |
| B | `BlurText` menganimasikan H1 per huruf via rAF, mulai dari opacity 0 | `src/components/ui/reactbits.jsx`; 3 pemakaian di `page.js:333–341` | LCP, SI |
| C | Gambar `unoptimized`, JPG 540×900 ditampilkan 98×215; logo PTN PNG 46–60 KB | `page.js:390, 428, 441, 452`; PSI "Improve image delivery 272–347 KiB" | LCP, SI |
| D | Google Sans 4 weight (±140 KB) | `src/app/layout.js` | FCP, SI |
| E | Kontras teks kecil gagal | `text-white/85`, `text-white/90`, `#0277CF` @11,5 px, `#6B6B6B` @11,5 px | A11y 96 |

Catatan penting: Lighthouse lokal dengan GPU aktif memberi TBT desktop 0 ms, sedangkan PSI 3.040 ms. **Angka lokal tidak bisa dijadikan patokan TBT** — yang diukur PSI adalah kondisi software rendering, yang justru mewakili HP kelas bawah.

## 3. Protokol pengukuran (wajib)

1. **Angka final hanya dari PSI pada URL deploy Vercel** (preview atau produksi), bukan localhost.
2. Setiap fase: push branch → tunggu preview URL → tes PSI di preview → baru lanjut/merge.
3. **3 run mobile + 3 run desktop.** Selesai = median 100 dan tidak ada run < 97.
4. Alat bantu lokal tanpa dependensi baru (AGENTS.md no. 4): `npx -y lighthouse@13 <url>` atau script `scripts/cek-performa.mjs`. Tidak menambah `@lhci/cli` sebagai devDependency.
5. Simpan JSON + screenshot ke `docs/performa/` untuk lampiran lomba.

## 4. Fase kerja

### Fase 0 — Baseline & alat ukur (±1 jam)
- [ ] Simpan baseline PSI (sudah ada tautan di atas) + JSON ke `docs/performa/baseline-*.json`.
- [ ] Buat `scripts/cek-performa.mjs` (pembungkus `npx lighthouse@13`, 3 run, cetak median).
- [ ] Ukur dan **catat saja** (tanpa kewajiban 100): `/prodi`, `/masuk`, `/daftar`, `/privasi`.
- **Gate:** baseline bisa direproduksi satu perintah.

### Fase 1 — Main thread (P0, ±4 jam) → TBT ≤ 50 ms
File: `src/components/ui/GradientASCII.jsx`, `src/components/ui/reactbits.jsx`, blok hero `src/app/(publik)/page.js`.
- [ ] Tambah `idleAfterMs` (default 3000): setelah intro selesai dan tidak ada pointer/klik, loop berhenti total (`raf = 0`). `wake()` hanya dari interaksi.
- [ ] Mount **satu** canvas saja (warna light/dark lewat prop berdasarkan `prefers-color-scheme`), bukan dua instance. Menghilangkan task init 1.287 ms.
- [ ] `cellSize` 18 → 22, DPR ≤ 1,5, target 30 fps.
- [ ] `BlurText` → animasi CSS murni (`@keyframes` + `animation-delay`), teks ada di DOM sejak paint pertama.
- [ ] `FadeContent`: `delay` ≤ 150 ms, `duration` ≤ 350 ms.
- [ ] Guard perangkat lemah: `max-width: 768px` atau `hardwareConcurrency ≤ 4` → poster statis, tanpa WebGL.
- **Gate:** TBT ≤ 50 ms, main-thread ≤ 1 s, tidak ada long task > 50 ms setelah 5 detik.

### Fase 2 — LCP ≤ 1,2 s (P0, ±3 jam)
- [ ] Identifikasi ulang elemen LCP setelah Fase 1; pastikan tidak tertunda animasi opacity.
- [ ] Hapus `unoptimized` pada gambar hero, avatar, logo PTN; beri `sizes` sesuai tampilan; `priority` hanya untuk elemen LCP.
- [ ] Konfigurasi `images.localPatterns` di `next.config.mjs` — **baca dulu `node_modules/next/dist/docs/` untuk Next 16.4** sebelum mengubah config (aturan repo).
- [ ] Font: 4 weight → 2–3 weight (400, 500, 700).
- [ ] Target ukuran: kapsul hero ≤ 15 KB, logo PTN ≤ 8 KB, avatar ≤ 4 KB, total halaman ≤ 400 KB.
- **Gate:** LCP ≤ 1,2 s.

### Fase 3 — Speed Index ≤ 1,4 s (P1, ±2 jam)
- [ ] Kurangi gambar di atas lipatan pada mobile (sekarang 3 kapsul + 4 avatar + kartu PTN = 8 gambar).
- [ ] Batasi `backdrop-blur` besar di hero mobile.
- [ ] `LogoLoop` sudah CSS-only — biarkan.
- **Gate:** SI ≤ 1,4 s; filmstrip menunjukkan halaman selesai < 1,5 s.

### Fase 4 — Accessibility 100 (P0, ±1,5 jam)
- [ ] `text-white/85` dan `text-white/90` → `text-white`.
- [ ] `#0277CF` pada teks 11,5–12 px uppercase → `#0266B0` + naikkan ukuran/weight.
- [ ] `#6B6B6B` @11,5 px → `#475569` atau ≥ 14 px.
- [ ] Periksa juga mode gelap (`#9BB5D6` di atas `#0B192E`) — tidak diuji Lighthouse, tapi dilihat juri.
- **Gate:** axe DevTools 0 violation; LH a11y 100 mobile & desktop.

### Fase 5 — Data lapangan tanpa dependensi baru (P2, opsional, ±1 jam)
- [ ] Tambah `src/app/web-vitals.js` memakai `useReportWebVitals` (bawaan Next, **tanpa paket baru**) → kirim LCP/INP/CLS ke endpoint `/api/rum` milik sendiri, **tanpa PII** (sesuai aturan privasi F7).
- [ ] Tujuan: mengganti "No Data" dengan angka nyata dan membuktikan lab 100 = pengalaman nyata cepat.

### Fase 6 — Verifikasi & dokumentasi (P1, ±2 jam)
- [ ] 3× mobile + 3× desktop pada URL produksi; median 100, min 97.
- [ ] Uji HP Android kelas bawah atau CPU throttle 6×, mode gelap, `prefers-reduced-motion`.
- [ ] Jalankan skenario wajib `docs/TEST_PLAN.md` untuk memastikan tidak ada regresi fungsional.
- [ ] Tulis `docs/PERFORMA.md` (sebelum/sesudah + tautan laporan), centang `TASKS.md`, tambah baris `CHANGELOG.md`.
- [ ] Best Practices & SEO dijaga tetap 100. Item manual (CSP/COOP/XFO/Trusted Types) tidak dinilai; jika ditambah, pakai `Content-Security-Policy-Report-Only`.

## 5. Pembagian & urutan

| Sesi | Isi | Pemilik | Estimasi |
|---|---|---|---|
| 1 | Fase 0 + Fase 1 | Satria | 5 jam |
| 2 | Fase 2 + Fase 3 | Krisna | 5 jam |
| 3 | Fase 4 | Dika | 1,5 jam |
| 4 | Fase 5 + Fase 6 | Satria + Dika | 3 jam |

Prioritas bila waktu sempit: **Fase 1 → Fase 4 → Fase 2 → Fase 6**. Fase 1 dan 4 memberi kenaikan skor terbesar dengan risiko terkecil.

Koordinasi merge: ada 4 branch aktif Satria (`perbaikan-navigasi`, `perbaikan-rencana-b`, `perbaikan-review-pr6`, `rencana-b-cari-cadangan`) yang menyentuh navigasi, proxy, portofolio, rencana B. Perubahan performa dibatasi ke `GradientASCII.jsx`, `reactbits.jsx`, `next.config.mjs`, dan blok hero `page.js`; rebase setelah branch tersebut merge. Hanya `page.js` yang berpotensi konflik.

## 6. Risiko & rencana cadangan

| Risiko | Mitigasi |
|---|---|
| Kehilangan estetika hero bila WebGL dibatasi | Render satu frame → ekspor `hero-poster.webp` (±30 KB) sebagai background statis; animasi hanya saat interaksi pointer. |
| PSI bergoyang, 100 tidak stabil | Gate median 3 run; kejar margin (TBT 0, LCP < 1,0 s). |
| Perubahan hero 3 hari sebelum submit | Branch terpisah, PR, screenshot sebelum/sesudah, tag `v1-perf-baseline` untuk rollback. |
| Speed Index tidak mencapai 1,4 s | Kurangi lagi gambar di atas lipatan mobile. **Jangan** menyembunyikan konten dari Lighthouse atau memalsukan angka (aturan repo no. 8). |
| Perubahan `next.config` merusak build | Baca docs Next 16.4 di `node_modules/next/dist/docs/`, uji `npm run build` sebelum push. |

## 7. Definition of Done

- [ ] PSI beranda mobile **100/100/100/100** (median 3 run)
- [ ] PSI beranda desktop **100/100/100/100**
- [ ] TBT ≤ 50 ms, LCP ≤ 1,2 s, CLS 0, SI ≤ 1,4 s
- [ ] Tidak ada long task > 50 ms setelah halaman idle
- [ ] axe 0 violation, mode gelap lolos
- [ ] `npm run build` bersih, demo VPS dan produksi tetap jalan
- [ ] `docs/PERFORMA.md`, `TASKS.md`, `CHANGELOG.md` diperbarui
- [ ] Angka rute lain (`/prodi`, `/masuk`, `/daftar`, `/privasi`) terdokumentasi
