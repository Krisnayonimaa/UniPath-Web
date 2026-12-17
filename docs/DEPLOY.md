# DEPLOY — Panduan rilis dan environment

## 1. Lingkungan

| Lingkungan | Alamat | Cara jalan |
|---|---|---|
| Lokal | `http://localhost:3000` | `npm run dev` |
| Produksi | `https://unipath-gules.vercel.app` | Vercel, region `sin1` (`vercel.json`), `next build` |
| Cadangan (tidak aktif) | server sendiri | Docker Compose (`Dockerfile`, `docker-compose.yml`) |

## 2. Variabel environment

Simpan di `.env.local` (lokal) atau Environment Variables proyek Vercel. Jangan di-commit. Buat `.env.example` berisi nama variabel tanpa nilai.

| Variabel | Fungsi |
|---|---|
| `MONGODB_URI` | String koneksi MongoDB Atlas |
| `SESSION_SECRET` | Kunci tanda tangan sesi (acak, minimal 32 karakter) |
| `AI_API_KEY` | Kunci model AI free tier |
| `AI_MODEL` | Nama model yang dipakai |
| `AI_TIMEOUT_MS` | Batas waktu panggilan AI, `6000` |
| `NODE_ENV` | `production` (diisi otomatis oleh Vercel) |

## 3. Menjalankan lokal

```bash
git clone https://github.com/Krisnayonimaa/project-lomba-web.git
cd project-lomba-web
git checkout <branch-mu>
npm install
cp .env.example .env.local   # isi nilainya
npm run dev
```

## 4. Rilis ke Vercel

1. Gabungkan ke `main` lewat pull request. Tes bagian A di `docs/TEST_PLAN.md` harus lulus.
2. Deploy produksi dari `main` (`vercel --prod`, atau otomatis bila integrasi Git Vercel aktif).
3. Buka situs dari HP dan jaringan lain. Jalankan bagian F di `docs/TEST_PLAN.md`.
4. Tambah satu baris di `CHANGELOG.md`.

Cadangan tanpa Vercel: `docker compose up -d --build` memakai `Dockerfile` (multi-stage: `npm ci`, `npm run build`, `npm start`) dan `docker-compose.yml` (app hanya di `127.0.0.1:3000`, di belakang reverse proxy HTTPS).

## 5. Rollback

Promosikan deployment terakhir yang sehat di dashboard Vercel, atau:

```bash
vercel rollback
```

Setelah situs pulih, perbaiki di branch, lalu rilis ulang lewat `main`.

## 6. Keamanan

- Rahasia hanya di Environment Variables Vercel dan `.env.local`; keduanya tidak di-commit.
- MongoDB Atlas: fungsi Vercel tidak memakai IP tetap, jadi Network Access tidak bisa dibatasi ke satu IP. Pakai user database berhak minimum dan kata sandi kuat.
- IP klien untuk rate limit dibaca dari `x-real-ip` yang diisi Vercel (`src/lib/rate-limit.js`).

## 7. Sebelum pengumpulan (sebelum 17 Des 2026)

- [ ] Situs berjalan dari build produksi, bukan `next dev`
- [ ] HTTPS aktif
- [ ] Akun demo siswa dan admin siap
- [ ] Tautan dicek dari perangkat lain
- [ ] Cadangan data Atlas aktif
- [ ] Alamat repo yang dikumpulkan sudah dipastikan satu
