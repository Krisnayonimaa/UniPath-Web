# UniPath — Pemandu Jalur Masuk PTN di Bali

UniPath adalah aplikasi web gratis yang membantu siswa kelas XII SMA/SMK/MA di Bali memahami peluang masuk **PTN** lewat **SNBP**, **SNBT**, dan **Mandiri**. Data mencakup **133 program studi** di **UNUD** (54), **Undiksha** (52), dan **PNB** (27), lengkap dengan daya tampung 2026, peminat 2025, rasio keketatan, aturan seleksi 2027, serta langkah tindak lanjut.

Dikembangkan untuk **TECHCOMFEST 2027** — *Web Application Competition*, Sub-Tema 3: *Smart Lifestyle & Digital Wellbeing*.

**Live Demo:** [https://unipath-gules.vercel.app/](https://unipath-gules.vercel.app/) · domain utama [https://www.unipath.my.id/](https://www.unipath.my.id/)

![Tampilan beranda UniPath](docs/screenshots/01-home.png)

## Fitur Utama

- **Estimator Zona SNBP/SNBT 2027 (`/hasil`):** menghitung posisi kesiapan **Aman**, **Realistis**, **Menantang**, atau **Data terbatas** dari rapor, nilai TKA, dan skor UTBK. Semua angka berlabel *perkiraan*, bukan jaminan kelulusan.
- **Alur siswa 5 langkah:** persetujuan data → check-in perasaan → isi profil → pilih target prodi → hasil zona dan langkah lanjut.
- **Rencana B (`/rencana-b`):** menyarankan prodi cadangan serumpun saat pilihan utama terlalu ketat atau jalur SNBP tertutup.
- **Portofolio (`/portofolio`):** menyusun pilihan SNBP (maks. 2) dan SNBT (maks. 4), memvalidasi aturan pemilihan, serta menandai kewajiban portofolio untuk prodi seni/olahraga.
- **Simulasi strategi (`/simulasi`):** membandingkan skenario SNBP → SNBT → Mandiri, termasuk efek *lockout* bila lulus SNBP dan aturan SMBJM CBT Undiksha.
- **Roadmap (`/roadmap`):** 72 langkah persiapan per jalur dengan progres yang bisa ditandai siswa.
- **Parent View (`/ortu/[token]`):** ringkasan hanya-baca untuk orang tua lewat tautan bertoken yang bisa dicabut kapan saja.
- **Bot Konsul AI “Pathy” (`/konsul`):** tanya jawab dengan konteks data siswa yang sudah dianonimkan, tanpa nama/email/NISN, dengan *fallback* template deterministik bila kuota atau penyedia AI tidak tersedia.
- **Refleksi & Guru BK (`/check-in`, `/dashboard`):** check-in tiga skala (kejelasan arah, tekanan, kesiapan) sebelum dan sesudah memakai UniPath, plus ajakan bercerita ke Guru BK atau orang tua. Bukan alat diagnosis.
- **Data publik 133 prodi (`/prodi`):** pencarian dan filter prodi tanpa login, menampilkan sumber dan tahun data.

## Tech Stack

| Lapisan | Teknologi |
|---|---|
| Framework | Next.js 16.4.6 (App Router, JavaScript), React 19.3.0 |
| Tampilan | Tailwind CSS 4.3.3, shadcn/ui di atas Base UI, Lucide Icons, Recharts 3.11.0, Motion |
| Backend | Route Handlers Next.js (`src/app/api/*`) |
| Database | MongoDB Atlas dengan Mongoose 9 |
| Validasi | Zod 4 (klien dan server) |
| Autentikasi | `bcryptjs` + cookie `httpOnly` bertanda tangan HMAC-SHA256 |
| Font | Plus Jakarta Sans lewat `next/font/google` (di-host sendiri saat build) |
| AI | Smart routing multi-provider: Google AI Studio → Groq → OpenRouter, dengan kuota per pengguna dan fallback template |

## Struktur Folder

```text
.
├── src/
│   ├── app/                 # Rute App Router (publik, siswa, admin, ortu, api)
│   ├── components/          # Komponen UI per area + primitif shadcn/ui
│   └── lib/                 # Mesin zona, validasi, model Mongoose, AI, sesi
├── data/                    # data_prodi.csv, roadmap_langkah.csv, aturan seleksi
├── tests/                   # Tes otomatis Node.js (node --test)
├── scripts/                 # Seed data, pemeriksa rahasia, cek model AI
├── public/images/           # Logo, ilustrasi, avatar, foto, logo lembaga
├── docs/                    # PRD, arsitektur, database, pengujian, performa, deploy
└── vercel.json              # Konfigurasi region produksi (sin1)
```

## Menjalankan Lokal

Prasyarat: Node.js 20+ dan database MongoDB (lokal atau Atlas).

```bash
npm install
touch .env.local
chmod 600 .env.local
# Isi MONGODB_URI dan SESSION_SECRET (acak, minimal 32 karakter) di .env.local.
node scripts/seed.js
npm run dev
```

Untuk akun demo, isi `DEMO_USER_PASSWORD` dengan sandi pengujian lalu jalankan `node scripts/seed.js --with-demo`.

Buka `http://localhost:3000`. Kunci AI bersifat opsional; tanpa kunci, Bot Konsul tetap berjalan memakai jawaban template.

## Pengujian & Verifikasi

```bash
npm run lint      # ESLint
npm test          # seluruh tes di tests/ (node --test)
npm run build     # build produksi Next.js
```

Tes mencakup mesin zona, validasi pilihan SNBP/SNBT, filter PII, batas laju login, timeout/fallback AI, dan progres roadmap.

## Sumber Data Resmi

`data/data_prodi.csv` (133 prodi) dan `data/roadmap_langkah.csv` disusun dari sumber resmi:

- **SNPMB:** [snpmb.id](https://snpmb.id) dan [portal.snpmb.id](https://portal.snpmb.id) — daya tampung 2026, peminat 2025, serta aturan dan jadwal SNBP/SNBT 2027.
- **KIP Kuliah:** [kip-kuliah.kemdiktisaintek.go.id](https://kip-kuliah.kemdiktisaintek.go.id) dan [dtsen-form.bps.go.id](https://dtsen-form.bps.go.id).
- **Data PTN (akreditasi, UKT, jalur Mandiri):** portal PMB masing-masing PTN (UNUD, Undiksha, PNB).

Tiap baris CSV mencantumkan kolom `sumber` dan `tahun_data` (prodi) atau `sumber` dan `status` (roadmap) agar asal angkanya bisa ditelusuri. Dasar hukum: **Permendiktisaintek No. 3/2026** (SNPMB 2027) dan **No. 2/2026** (KIP Kuliah 2027).

## Font, Logo, Ikon, dan Avatar

- **Font:** Plus Jakarta Sans (SIL Open Font License 1.1) lewat `next/font/google`, di-host sendiri saat build. Google Sans (font milik Google dengan lisensi tidak terbuka) tidak dipakai.
- **Logo UniPath dan maskot Pathy:** aset tim UniPath dari file Figma proyek (component set `maskot/Pathy rajut`, lihat `docs/system_Design.md`), bukan logo pihak ketiga.
- **Ikon antarmuka:** `lucide-react` (ISC); ikon kustom di `src/components/` digambar tim.
- **Avatar:** Inkfolk (MIT) dimuat sebagai SVG dari layanan pihak ketiga; foto unggahan siswa disimpan di ImageKit.
- **Logo lembaga di `public/images/sumber/`** (SNPMB, Kemendikbud, PDDIKTI, UNUD, Undiksha, PNB): milik masing-masing lembaga, dipakai hanya sebagai keterangan sumber data.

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

## Penggunaan Alat Bantu AI

Tim menggunakan alat bantu AI — antara lain **Claude Code**, **Codex**, dan asisten AI lainnya — untuk mempercepat penulisan kode, debugging, refactoring, penyusunan dokumentasi, dan pembuatan skenario pengujian.

Seluruh arsitektur sistem, pemilihan teknologi, validasi terhadap data resmi SNPMB/KIP Kuliah, pengujian fungsional, keputusan produk, serta peninjauan akhir kode tetap dilakukan dan dipertanggungjawabkan sepenuhnya oleh tim pengembang. Setiap keluaran AI diperiksa, diuji, dan disesuaikan sebelum masuk ke repositori.

## Tim Pengembang

| Nama | Peran |
|---|---|
| Ngakan Putu Satria Dewangga | Pengembangan aplikasi, API, keamanan, dan performa |
| Krisnayonima | Pengelolaan repositori, integrasi, dan deployment |
| Dika | Pengujian manual dan validasi alur pengguna |

## Peta Dokumen

- [`CHANGELOG.md`](CHANGELOG.md) — Riwayat perubahan
- [`docs/PRD.md`](docs/PRD.md) — Masalah, tujuan, dan ruang lingkup produk
- [`docs/SPECS.md`](docs/SPECS.md) — Alur layar dan penanganan error
- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) — Struktur kode dan kontrak API
- [`docs/DATABASE.md`](docs/DATABASE.md) — Skema koleksi dan aturan akses
- [`docs/TEST_PLAN.md`](docs/TEST_PLAN.md) — Skenario dan hasil pengujian
- [`docs/PERFORMA.md`](docs/PERFORMA.md) — Hasil pengukuran PageSpeed Insights
- [`docs/DEPLOY.md`](docs/DEPLOY.md) — Panduan rilis dan environment
- [`docs/system_Design.md`](docs/system_Design.md) — Katalog komponen dan system design
- [`docs/KREDIT_FOTO.md`](docs/KREDIT_FOTO.md) — Kredit foto Unsplash
