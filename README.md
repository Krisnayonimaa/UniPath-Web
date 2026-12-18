# UniPath

Pemandu jalur masuk PTN untuk siswa kelas XII SMA/SMK/MA di Bali, dibuat untuk **SNPMB 2027**. Masalahnya nyata: aturan SNBP, SNBT, dan Mandiri berubah tiap tahun, kuotanya beda-beda, dan lulus SNBP menutup jalur lain. Karena nilai batas lulus tidak pernah diumumkan, siswa akhirnya menebak.

UniPath menghitung posisi kesiapan siswa per prodi dari data daya tampung dan peminat, memvalidasi pilihan sesuai aturan SNPMB 2027, dan memberi Rencana B serumpun. Cakupan data: **133 prodi** di UNUD, Undiksha, dan PNB.

**Live:** https://www.unipath.my.id

## Tampilan

| Beranda (Desktop) | Katalog Prodi |
|---|---|
| ![Beranda UniPath](docs/screenshots/01-beranda-hero.webp) | ![Katalog Prodi](docs/screenshots/03-katalog-prodi.webp) |

| Tenang memilih kampus | Beranda (Mobile) |
|---|---|
| ![Section Tenang memilih kampus](docs/screenshots/02-tenang-memilih-kampus.webp) | ![Beranda Mobile](docs/screenshots/04-beranda-mobile.webp) |

## Fitur

- **Katalog 133 prodi** (`/prodi`) — cari dan filter tanpa login, lengkap dengan daya tampung, peminat, rasio keketatan, sumber, dan tahun data.
- **Mesin zona** — memetakan siswa ke *Aman*, *Realistis*, *Menantang*, atau *Data terbatas* berdasar aturan SNPMB 2027, cek mapel pendukung TKA, validator pilihan SNBP/SNBT, dan saran Rencana B.
- **Simulasi 3 skenario jalur** — bandingkan jalur berdampingan, termasuk efek *lockout* lulus SNBP dan kewajiban SMBJM CBT Undiksha.
- **Check-in kebingungan** — skala sebelum/sesudah (non-diagnosis) dan tautan ringkasan hanya-baca untuk orang tua, bisa dicabut kapan saja.
- **Privasi by design** — data privat terisolasi per sesi, hapus akun tuntas, admin hanya lihat agregat, dan bot konsul menyaring PII sebelum memanggil model.

## Stack

- Next.js 16 (App Router), React 19, Tailwind CSS 4, shadcn/ui, Lucide Icons, Recharts.
- Route Handlers (`src/app/api/*`), MongoDB Atlas + Mongoose, validasi Zod, bcryptjs + cookie `httpOnly` bertanda tangan HMAC-SHA256.

## Menjalankan lokal

```bash
npm install
touch .env.local
chmod 600 .env.local
# Isi MONGODB_URI dan SESSION_SECRET (acak, minimal 32 karakter).
node scripts/seed.js
npm run dev
```

Buka `http://localhost:3000`. Akun demo: isi `DEMO_USER_PASSWORD` lalu `node scripts/seed.js --with-demo`.

## Verifikasi

```bash
node --test tests/zona.test.js tests/pii-fallback.test.js
npm run lint
npm run build
```

## Tim Pengembang

| Nama | Peran |
|---|---|
| Ngakan Putu Satria Dewangga | Aplikasi, API, keamanan, dan performa |
| Krisnayonima | Repositori, integrasi, dan deployment |
| Dika | Pengujian manual dan validasi alur pengguna |

Dokumen pendukung: [CHANGELOG.md](CHANGELOG.md) dan [docs/](docs/) (`PRD.md`, `SPECS.md`, `ARCHITECTURE.md`, `DATABASE.md`, `TEST_PLAN.md`, `DEPLOY.md`).

## Atribusi

UniPath tidak memakai template halaman, template dashboard, atau website builder. Logika inti (mesin zona, validasi jalur SNPMB 2027, bot konsul dengan filter PII, check-in, dan halaman orang tua) ditulis tim. Sebagian pola komponen kecil mengambil ide dari referensi terbuka (21st.dev, React Bits, shadcn/ui), lalu ditulis ulang dengan palet dan copy UniPath; sumbernya dicatat di komentar tiap berkas dan di bawah ini. Logo UniPath dan maskot Pathy adalah aset tim.

| Berkas | Referensi |
|---|---|
| `src/components/publik/FooterPanel.jsx`, `src/components/ui/MunculBlur.jsx` | 21st.dev — susunan footer dan efek muncul dari blur |
| `src/components/publik/FaqPemandu.jsx` | 21st.dev — susunan accordion FAQ |
| `src/components/publik/PanahCta.jsx` | 21st.dev — ide "Arrow CTA" |
| `src/app/(publik)/page.js` (galeri) | 21st.dev — tata letak satu foto besar dan empat kecil |
| `src/components/ui/BlurHighlight.jsx`, `reveal.jsx`, `GradientASCII.*` | React Bits — efek teks, kartu, dan latar ASCII |
| `src/components/publik/SiteHeader.jsx` (menu ponsel) | React Bits — pola menu bertahap |
| `src/components/ui/hero-kerumunan.jsx` | Gaya Open Peeps (CC0); ilustrasi siswa digambar tim sebagai vektor |
| `src/components/ui/button.jsx`, `card.jsx`, `tabs.jsx`, `slider.jsx`, `chart.jsx` | Pola shadcn/ui di atas Base UI |

Lisensi tiap paket tercantum di `package.json`; lisensi referensi 21st.dev dan React Bits perlu dicek di halaman sumber masing-masing karena tidak tercatat di repo ini.

Dibuat untuk **TECHCOMFEST 2027** — *Web Application Competition*, Sub-Tema 3: *Smart Lifestyle & Digital Wellbeing*.
