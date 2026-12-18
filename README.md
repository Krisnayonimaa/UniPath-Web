# UniPath — Pemandu Jalur Masuk PTN di Bali

Aplikasi web pemandu strategi jalur masuk Perguruan Tinggi Negeri (**SNBP**, **SNBT**, dan **Mandiri**) sesuai aturan **SNPMB 2027** untuk **133 program studi** di **UNUD** (54), **Undiksha** (52), dan **PNB** (27) bagi siswa kelas XII SMA/SMK/MA di Bali.

Dikembangkan untuk **TECHCOMFEST 2027** — *Web Application Competition*, Sub-Tema 3: *Smart Lifestyle & Digital Wellbeing*.

**Live Demo:** [https://www.unipath.my.id](https://www.unipath.my.id)

## Tampilan

| Beranda (Desktop) | Katalog Prodi |
|---|---|
| ![Beranda UniPath](docs/screenshots/01-beranda-hero.webp) | ![Katalog Prodi](docs/screenshots/03-katalog-prodi.webp) |

| Tenang memilih kampus | Beranda (Mobile) |
|---|---|
| ![Section Tenang memilih kampus](docs/screenshots/02-tenang-memilih-kampus.webp) | ![Beranda Mobile](docs/screenshots/04-beranda-mobile.webp) |

## Fitur Utama

- **Data Publik 133 Prodi (`/prodi`):** pencarian dan filter prodi tanpa login lengkap dengan daya tampung 2026, peminat 2025, rasio keketatan, serta sumber dan tahun data.
- **Mesin Zona Deterministik:** menghitung posisi kesiapan (*Aman*, *Realistis*, *Menantang*, *Data terbatas* — berlabel *perkiraan*) berdasarkan aturan SNPMB 2027 dengan data prodi 2025–2026, pengecekan mapel pendukung TKA, validator pilihan SNBP/SNBT, dan saran Rencana B serumpun.
- **Simulasi Strategi Jalur (F3):** membandingkan 3 skenario jalur berdampingan termasuk efek *lockout* lulus SNBP dan aturan wajib SMBJM CBT Undiksha.
- **Wellbeing & Dukungan Keluarga (F6):** check-in kebingungan (sebelum & sesudah, non-diagnosis) dan tautan ringkasan orang tua hanya-baca (`/ortu/[token]`) yang dapat dicabut kapan saja.
- **Privasi by Design (F7):** isolasi data privat per `user_id` sesi, penghapusan akun tuntas, admin hanya melihat metrik agregat, serta Bot Konsul AI dengan penyamaran pola data pribadi dengan *fallback* template.

## Tech Stack

- **Frontend & Fullstack:** Next.js 16 (App Router, JavaScript), React 19, Tailwind CSS 4, shadcn/ui, Lucide Icons, Recharts.
- **Backend & Database:** Route Handlers Next.js (`src/app/api/*`), MongoDB Atlas dengan Mongoose, validasi Zod, autentikasi `bcryptjs` + cookie `httpOnly` bertanda tangan HMAC-SHA256.

## Menjalankan Lokal

```bash
npm install
touch .env.local
chmod 600 .env.local
# Isi MONGODB_URI dan SESSION_SECRET (acak, minimal 32 karakter) di .env.local.
node scripts/seed.js
npm run dev
```

Buka `http://localhost:3000`. Untuk membuat akun demo, isi `DEMO_USER_PASSWORD` di `.env.local` dengan sandi khusus pengujian, lalu jalankan `node scripts/seed.js --with-demo`.

## Higgsfield API

SDK resmi Higgsfield tersedia untuk generasi melalui model pilihan Anda. Tambahkan
`HF_CREDENTIALS=key-id:key-secret` ke `.env.local`, lalu periksa konfigurasi
dengan `npm run higgsfield -- --check` (tanpa panggilan API). Lihat
[`docs/HIGGSFIELD.md`](docs/HIGGSFIELD.md) untuk menjalankan model dengan input
JSON dan memakai modul server Next.js.

## Pengujian & Verifikasi

```bash
node --test tests/zona.test.js tests/pii-fallback.test.js
npm run lint
npm run build
```

## Tim Pengembang

| Nama | Peran |
|---|---|
| Ngakan Putu Satria Dewangga | Pengembangan aplikasi, API, keamanan, dan performa |
| Krisnayonima | Pengelolaan repositori, integrasi, dan deployment |
| Dika | Pengujian manual dan validasi alur pengguna |

## Peta Dokumen

- [`CHANGELOG.md`](CHANGELOG.md) — Riwayat perubahan
- [`docs/`](docs/) — `PRD.md`, `SPECS.md`, `ARCHITECTURE.md`, `DATABASE.md`, `TEST_PLAN.md`, `DEPLOY.md`

## Atribusi & Pustaka UI

UniPath tidak memakai template halaman, template dashboard, atau website builder. Logika inti
(mesin zona deterministik, validasi jalur SNPMB 2027, Bot Konsul dengan filter PII, check-in,
dan halaman orang tua) ditulis tim. Beberapa pola komponen kecil mengambil ide dari referensi
terbuka, lalu ditulis ulang dalam JavaScript dengan palet, copy, dan dukungan
`prefers-reduced-motion` milik UniPath. Sumbernya juga dicatat di komentar tiap berkas.

### Referensi pola komponen

| Berkas | Referensi | Catatan |
|---|---|---|
| `src/components/publik/FooterPanel.jsx`, `src/components/ui/MunculBlur.jsx` | 21st.dev, `@shaban/components/footer-section` | Susunan footer dan efek muncul dari blur, ditulis ulang tanpa pustaka animasi |
| `src/components/publik/FaqPemandu.jsx` | 21st.dev, komponen Accordion02 | Susunan accordion FAQ |
| `src/components/publik/PanahCta.jsx` | 21st.dev, ide "Arrow CTA" | Panah SVG digambar ulang mengikuti kursor |
| `src/app/(publik)/page.js` (bagian galeri) | 21st.dev, `@clevision/components/shadcn-studio-gallery-component-01` | Tata letak satu foto besar dan empat foto kecil |
| `src/components/ui/BlurHighlight.jsx`, `src/components/ui/reveal.jsx` (`BlurText`, `FadeContent`, `CountUp`, `SpotlightCard`) | React Bits | Efek teks dan kartu, ditulis ulang tanpa pustaka tambahan |
| `src/components/publik/SiteHeader.jsx` (menu samping ponsel) | React Bits, StaggeredMenu | Pola menu bertahap |
| `src/components/ui/GradientASCII.*` | React Bits | Latar gradien ASCII berbasis WebGL dengan poster statis |
| `src/components/ui/hero-kerumunan.jsx` | Komponen referensi terbuka "cold-email-crowd-hero" | URL sumber asli belum terverifikasi. Gaya ilustrasi siswa mengikuti Open Peeps (CC0); 20 ilustrasi siswa di `public/images/siswa` digambar tim sebagai vektor dengan bantuan AI Figma |
| `src/components/ui/button.jsx`, `card.jsx`, `tabs.jsx`, `slider.jsx`, `chart.jsx`, `components.json` | Pola shadcn/ui di atas Base UI | Kode komponen disalin ke repo lalu disesuaikan |

Halaman 21st.dev dan React Bits mencantumkan lisensinya masing-masing. Lisensi itu perlu
dicek di halaman sumber karena tidak tercatat di repo ini.

### Pustaka npm (lisensi dari `package.json` paket)

| Paket | Versi | Lisensi | Kegunaan |
|---|---|---|---|
| `next` | 16.4.6 | MIT | Framework (App Router) |
| `react`, `react-dom` | 19.3.0 | MIT | UI |
| `@base-ui/react` | 1.9.0 | MIT | Primitive aksesibel (button, tabs, slider) |
| `shadcn` (dev) | 4.24.1 | MIT | CLI dan `shadcn/tailwind.css` saat build |
| `cn` | 0.5.2 | MIT | Penggabung class Tailwind |
| `class-variance-authority` | 0.7.1 | Apache-2.0 | Varian komponen |
| `tw-animate-css` | 1.4.0 | MIT | Utilitas animasi CSS |
| `motion` | 15.0.3 | MIT | Animasi hero |
| `recharts` | 3.11.0 | MIT | Grafik check-in dan radar UTBK |
| `lucide-react` | 1.77.0 | ISC | Ikon |
| `mongoose` | 9.13.4 | MIT | Akses MongoDB |
| `zod` | 4.6.7 | MIT | Validasi input |
| `bcryptjs` | 3.0.3 | BSD-3-Clause | Hash kata sandi |

Font Google Sans dimuat lewat `next/font/google` (di-host sendiri saat build). Logo UniPath dan
maskot Pathy adalah aset tim dari file Figma proyek (component set `maskot/Pathy rajut`, lihat
`docs/system_Design.md`).
