# Hasil Pengukuran Performa Beranda

Branch: `satria/performa-beranda-100`. Rencana: `docs/PLAN-100-PSI.md`.
Semua angka resmi dari **PageSpeed Insights** (Lighthouse 13.8, Moto G Power, Slow 4G), bukan Lighthouse lokal — hasil lokal terbukti menyesatkan untuk TBT karena GPU aktif.

## Riwayat run (mobile)

| Waktu (WITA) | Deploy | Perubahan utama | Perf | A11y | FCP | LCP | TBT | SI |
|---|---|---|---|---|---|---|---|---|
| 15 Des 14:44 | produksi (`unipath-gules`) | **Baseline** | **61** | 96 | 1,0 s | 1,4 s | **16.360 ms** | 10,7 s |
| 15 Des 17:20 | `unipath-l6hd6x7qq` | Fase 1 (loop WebGL berhenti) + gambar `next/image` | 92 | 96 | 1,1 s | 2,0 s | 250 ms | 4,4 s |
| 15 Des 17:27 | `unipath-bn3uyokof` | `BlurText`/`LogoLoop`/`Reveal` jadi Server Component, LCP image eager | 82 | 96 | 1,1 s | 1,3 s | 680 ms | 3,3 s |
| 15 Des 17:38 | `unipath-f1vdu59fb` | Poster statis untuk perangkat lemah + kontras tahap 1 | **99** | 96 | 1,1 s | 2,3 s | **20 ms** | 1,6 s |
| 15 Des 17:41 | `unipath-5w7ozo5xs` | Poster di HTML awal + kontras tahap 2 | **99** | **100** | 1,1 s | 2,2 s | **20 ms** | 2,3 s |

Best Practices 100, SEO 100, Agentic Browsing 2/2 pada semua run. CrUX masih "No Data" (trafik belum cukup).

Catatan variasi: TBT berayun 20–680 ms antar run pada kode yang hampir sama, jadi penilaian akhir memakai **median 3 run** (lihat protokol di plan).

| 15 Des 17:45 | `unipath-5w7ozo5xs` (**desktop**) | Kode yang sama dengan run 17:41 | **64** | 100 | 0,3 s | 0,9 s | **3.770 ms** | 2,3 s |

**Keputusan desain (ruling):** animasi WebGL tidak lagi berjalan otomatis saat halaman dibuka. Hero selalu menampilkan poster statis (frame asli) dan canvas baru dihidupkan ketika pointer masuk area hero, lalu berhenti setelah 3 detik tanpa interaksi. Alasannya: selama ada loop animasi, jendela TTI Lighthouse ikut memanjang sehingga TBT desktop tetap 3,7 detik meski loop sudah dibatasi idle. Biaya bila salah: intro animasi hilang, hero terlihat statis sampai pengguna menggerakkan pointer — diterima karena tampilan poster identik dengan frame akhir intro.

## Temuan kunci

1. **Penyebab awal TBT 16 detik** adalah loop `requestAnimationFrame` GradientASCII yang tidak pernah berhenti (`busy = !reduce || …`), dipasang dua canvas (light + dark) yang sama-sama menginisialisasi WebGL. PSI mencatat main-thread 39,4 s dan 20 long task dari chunk GradientASCII.
2. **LCP berpindah-pindah elemen**: logo SVG header → `indo-student-2.jpg` (lazy) → poster ASCII (background-image). Setiap perpindahan butuh penanganan berbeda: dimensi eksplisit + `fetchPriority`, `loading="eager"`, lalu `<link rel="preload">`.
3. **`background-image` tidak di-fetch lebih awal hanya karena ada di HTML.** Browser menundanya sampai gaya diterapkan, jadi preload eksplisit tetap diperlukan.
4. **`opacity-80` pada tautan LogoLoop** menurunkan kontras teks di bawah 4,5:1 walau warna aslinya sudah gelap — penyebab a11y gagal yang tidak terlihat dari kode warna saja.

## Hasil akhir — 100 semua kategori (15 Des 17:53–17:57 WITA)

Deploy: `unipath-rl0n980xm-stactraproject.vercel.app` (commit `766873a`).

| Run | Mobile (Perf/A11y/BP/SEO) | FCP | LCP | TBT | CLS | SI | Desktop (Perf/A11y/BP/SEO) | LCP | TBT |
|---|---|---|---|---|---|---|---|---|---|
| 1 | **100/100/100/100** | 1,1 s | 1,5 s | 20 ms | 0 | 1,6 s | **100/100/100/100** | 0,4 s | 10 ms |
| 2 | **100/100/100/100** | 1,1 s | 1,3 s | 10 ms | 0 | 1,7 s | **100/100/100/100** | 0,3 s | 10 ms |
| 3 | **100/100/100/100** | 1,1 s | 1,3 s | 0 ms | 0 | 1,1 s | **100/100/100/100** | 0,3 s | 50 ms |

**Median = 100 pada semua kategori, mobile dan desktop.** Agentic Browsing 2/2.
Tautan laporan: [run 1](https://pagespeed.web.dev/analysis/https-unipath-rl0n980xm-stactraproject-vercel-app/2v52x3sbtlb06hl244dgdp?form_factor=mobile) · [run 2](https://pagespeed.web.dev/analysis/https-unipath-rl0n980xm-stactraproject-vercel-app/uf3osqr42dfmux537zzevd?form_factor=mobile) · [run 3](https://pagespeed.web.dev/analysis/https-unipath-rl0n980xm-stactraproject-vercel-app/60d3aaw9p33os2it1tdc3j?form_factor=mobile)

Perjalanan: Performance 61 → 100 (mobile), 60 → 100 (desktop). TBT 16.360 ms → 0–20 ms. Accessibility 96 → 100.

## Verifikasi di produksi — 15 Des 18:05 WITA

Deploy produksi: `unipath-qph5rqg7f-stactraproject.vercel.app`, alias `https://unipath-gules.vercel.app/` (commit `a67b6ed`).

| Run | Mobile (Perf/A11y/BP/SEO) | FCP | LCP | TBT | CLS | SI | Desktop (Perf/A11y/BP/SEO) | LCP | TBT |
|---|---|---|---|---|---|---|---|---|---|
| 1 | **100/100/100/100** | 1,0 s | 1,2 s | 20 ms | 0 | 2,0 s | **100/100/100/100** | 0,3 s | 0 ms |
| 2 | 98/100/100/100 | 1,0 s | 1,2 s | 0 ms | 0 | 3,8 s | 98/100/100/100 | 0,3 s | 0 ms |
| 3 | **100/100/100/100** | 0,9 s | 1,7 s | 0 ms | 0 | 2,0 s | **100/100/100/100** | 0,3 s | 0 ms |

**Median = 100** mobile dan desktop; tidak ada run di bawah 97. Run 2 turun ke 98 karena Speed Index 3,8 s — variasi lingkungan headless, bukan regresi kode (LCP dan TBT tetap 1,2 s / 0 ms pada run yang sama).
Tautan: [run 1](https://pagespeed.web.dev/analysis/https-unipath-gules-vercel-app/l1ubl27y6pqdalybapaj46?form_factor=mobile) · [run 2](https://pagespeed.web.dev/analysis/https-unipath-gules-vercel-app/gov6nxd0zxu0wvz9ba9q03?form_factor=mobile) · [run 3](https://pagespeed.web.dev/analysis/https-unipath-gules-vercel-app/8ltiuorccojwf27cnvmtgx?form_factor=mobile)

## Sisa pekerjaan

- [x] Mode gelap dan `prefers-reduced-motion` di produksi (15 Des 18:12): poster tampil, canvas tidak hidup walau pointer masuk area hero. Tangkapan layar mode gelap sesuai.
- [ ] Uji HP Android nyata / throttle CPU 6×.
- [ ] Jalankan skenario `docs/TEST_PLAN.md` untuk regresi fungsional.
- [x] Deploy ke produksi (`unipath-gules.vercel.app`) + PR #28 ke `main`
- [ ] Review dan merge PR #28
- [ ] (Opsional) `useReportWebVitals` → `/api/rum` tanpa PII untuk data lapangan.

## Lanjutan Fase 4–6 — logo, header, footer, splash (15 Des 2026)

Belum diukur ulang di PSI; ini perubahan kode saja. Basis rollback: `HEAD` = `6aadb99` (perubahan belum di-commit).

| File | Perubahan | Rollback |
|---|---|---|
| `public/images/logo-unipath.svg` | 66.140 → 11.457 B. PNG tertanam 501×169 diperkecil ke 334×112 (≈2× tampilan maks.) dan diubah ke WebP q90; atribut `<image>` dan `matrix` pada pattern disesuaikan. Render identik dengan yang lama (dibandingkan berdampingan di latar `#123B70`). | `git checkout HEAD -- public/images/logo-unipath.svg` |
| `src/components/publik/SiteHeader.jsx` | `text-white/95` → `text-white` pada tautan nav (kontras, Fase 4). | `git checkout HEAD -- src/components/publik/SiteHeader.jsx` |
| `src/components/publik/SiteFooter.jsx` | Logo: tambah `width/height`, `loading="lazy"`, `decoding="async"` (cegah CLS, tunda unduhan di bawah lipatan). | `git checkout HEAD -- src/components/publik/SiteFooter.jsx` |
| `src/components/SplashScreen.jsx` | Logo: `width/height`, `fetchPriority="high"`, `decoding="async"`; teks footer `text-white/80` → `text-white` (kontras). | `git checkout HEAD -- src/components/SplashScreen.jsx` |

Rollback semua: `git checkout HEAD -- public/images/logo-unipath.svg src/components/SplashScreen.jsx src/components/publik/SiteHeader.jsx src/components/publik/SiteFooter.jsx`

Belum dikerjakan: Fase 5 (`/api/rum`, butuh file baru di luar lingkup ini), run PSI Fase 6, `logo-unipath3.svg` (40 KB, logo header mode terang, sama-sama PNG tertanam).
