# DEPLOY — Panduan rilis dan environment

## 1. Lingkungan

| Lingkungan | Alamat | Cara jalan |
|---|---|---|
| Lokal | `http://localhost:3000` | `npm run dev` |
| Produksi | `https://unipath.my.id` | Docker Compose di VPS, di belakang Nginx Proxy Manager |
| Deployment Vercel | `https://unipath-gules.vercel.app` | Vercel, region `sin1` (`vercel.json`), `next build` |

## 2. Variabel environment

Simpan rahasia lokal di `.env.local`, rahasia VPS di `runtime.env`, dan rahasia Vercel di Environment Variables proyek. Jangan simpan nilainya di Git.

| Variabel | Fungsi |
|---|---|
| `MONGODB_URI` | String koneksi MongoDB Atlas |
| `SESSION_SECRET` | Kunci tanda tangan sesi (acak, minimal 32 karakter) |
| `AI_API_KEY` | Kunci model AI free tier |
| `AI_MODEL` | Nama model yang dipakai |
| `AI_TIMEOUT_MS` | Batas waktu panggilan AI, `6000` |
| `NODE_ENV` | `production` (diisi otomatis oleh Vercel) |
| `MAINTENANCE_MODE` | `true` menayangkan pemeliharaan. Default `false`. |
| `MAINTENANCE_BYPASS_TOKEN` | Opsional, token acak minimal 32 karakter untuk akses selama pemeliharaan. |

## 3. Menjalankan lokal

```bash
git clone https://github.com/Krisnayonimaa/project-lomba-web.git
cd project-lomba-web
git checkout <branch-mu>
npm install
touch .env.local
chmod 600 .env.local
# Isi MONGODB_URI dan SESSION_SECRET sebelum menjalankan aplikasi.
npm run dev
```

## 4. Rilis ke Vercel

1. Gabungkan ke `main` lewat pull request. Tes bagian A di `docs/TEST_PLAN.md` harus lulus.
2. Deploy produksi dari `main` (`vercel --prod`, atau otomatis bila integrasi Git Vercel aktif).
3. Buka situs dari HP dan jaringan lain. Jalankan bagian F di `docs/TEST_PLAN.md`.
4. Tambah satu baris di `CHANGELOG.md`.

Cadangan tanpa Vercel: `docker compose up -d --build` memakai `Dockerfile` (multi-stage: `npm ci`, `npm run build`, `npm start`) dan `docker-compose.yml` (app hanya di `127.0.0.1:3000`, di belakang reverse proxy HTTPS).

### Pemeliharaan di VPS produksi

Jalankan perintah ini di VPS. Ganti `true` menjadi `false` untuk membuka layanan lagi.

```bash
cd "$HOME/unipath-release-20261218" && sed -i 's/^MAINTENANCE_MODE=.*/MAINTENANCE_MODE=true/' runtime.env && docker compose up -d --no-build --force-recreate --no-deps app
```

Halaman dan API mengembalikan HTTP 503 dengan `Retry-After: 300`. Aset halaman tetap tersedia. Untuk pengujian privat, gunakan nilai `MAINTENANCE_BYPASS_TOKEN` lewat header `X-UniPath-Maintenance-Bypass` atau cookie `unipath_maintenance_bypass` pada HTTPS. Bypass tetap mengikuti pemeriksaan login dan peran yang berlaku.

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
