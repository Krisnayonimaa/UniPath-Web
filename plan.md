# Rencana Verifikasi & Rilis Audit Fix 1–9 — UniPath

Dibuat 17 Des 2026. Batas: tidak ada `git push`, tidak ada perubahan data production tanpa konfirmasi Satria.

## Kondisi awal (hasil cek)

- Fix 1–9 **sudah ter-commit** di `main` lewat `f235b1a` dan `6b41934`, dan `main` sudah sama dengan `origin/main` (sudah ter-push).
- Commit itu juga memuat perubahan hero (`docs/system_Design.md`, `hero-kerumunan.*`, `public/images/siswa-v2/`).
- Working tree sekarang hanya berisi pekerjaan hero yang masih berjalan (CHANGELOG, TASKS, `docs/system_Design.md`, `hero-kerumunan.jsx`, SVG siswa-v2).
- Berkas Fix 1–9: `next.config.mjs`, `vercel.json`, `src/app/admin/page.js`, `src/app/api/ai/konsul/route.js`, `src/app/api/auth/daftar/route.js`, `src/components/publik/KrisnaAuthView.jsx`, `src/components/siswa/DashboardSiswa.jsx`, `src/lib/ai/pii-filter.js`, `src/lib/avatar.js`, `tests/prodi-perf.test.js`.

## Fase 1 — Verifikasi sebelum commit

### 1.1 Header CSP (production lokal)
- [x] `npm run build && npm run start` berjalan.
- [x] Uji Playwright rute `/`, `/masuk`, `/daftar`, `/dashboard`, `/admin`: 0 error Console CSP, 0 `ERR_BLOCKED_BY_CSP`.
- [x] Uji `/dashboard` dan `/admin` dengan sesi login (skeleton, avatar, guard redirect).
- [x] Bila aset sah terblokir: perbaiki directive. Tidak perlu: tidak ada aset terblokir, `next.config.mjs` tidak diubah.

### 1.2 Migrasi seed avatar lama
- [x] Audit skema `users` (`avatar_seed`, `avatar_url`, `avatar_source`, `jenis_kelamin`).
- [x] Buat `scripts/migrate-legacy-avatars.mjs` (default `--dry-run`, tulis hanya dengan `--apply`).
- [x] Jalankan `--dry-run` saja, tampilkan daftar akun.
- [x] `--apply` ke DB `unipath` (disetujui 17 Des): 4 akun diperbarui, dry-run ulang 0.

### 1.3 Isolasi working tree
- [x] Pastikan `docs/system_Design.md`, `src/components/ui/hero-kerumunan.jsx`, `public/images/siswa-v2/` (dan CHANGELOG/TASKS milik pekerjaan hero) tidak ikut di-stage.

## Fase 2 — Stabilitas build & commit

- [x] `rm -rf .next && npm run build` run 1: exit 0.
- [x] `rm -rf .next && npm run build` run 2: exit 0.
- [x] `npm test`: 48/48 lulus.
- [x] Stage hanya berkas Fix 1–9 (atau perbaikan lanjutannya), tampilkan `git diff --staged --stat`.
- [x] Commit lanjutan audit: `fix(security): migrasi seed avatar lama dan hapus fallback username` (Fix 1–9 sendiri sudah ada di `f235b1a`/`6b41934`).
- [ ] (Menunggu konfirmasi) `git push`.

## Fase 3 — Verifikasi production (17 Des, `unipath-gules.vercel.app`)

Catatan: project Vercel `unipath` **tidak terhubung ke Git**. Push `b9cc9bc` ke `origin/main` tidak memicu deploy. Pengujian awal Fase 3 memakai deploy CLI 12.58 (sudah berisi Fix 1–9). `b9cc9bc` kemudian di-deploy manual pukul 13.47 (lihat di bawah).

- [x] `x-vercel-id` = `sin1::sin1::…` untuk halaman, `/api/prodi`, dan `/api/share-parent`.
- [x] Latensi `GET /api/share-parent/<token>` (token acak 48 hex, lewat lookup DB, 404): 0,18–0,23 detik dalam 6 percobaan (sebelumnya 2,8–6,4 detik). `POST` tanpa sesi → 401 dalam 0,23 detik. Jalur token valid dengan data penuh belum diukur.
- [x] Rate limit `/api/auth/daftar`: 2 request memakai email yang sudah terdaftar → 409 (tidak ada user baru, tidak ada 500). Dokumen `daftar-ip:<ip>` dan `daftar:<email>` tercatat di koleksi `rate_limits` (count 2, index `key_1` unique + `resetAt_1` TTL). Header `x-real-ip` palsu diabaikan Vercel: tidak ada key untuk IP palsu. Uji request ke-11 → 429 sengaja tidak dijalankan agar tidak membebani DB production.
- [ ] Guard `/admin`: tamu → `/masuk?next=%2Fadmin` (307) ✔; `/dashboard` → `/masuk?next=%2Fdashboard` ✔. Siswa → `/dashboard` hanya terverifikasi di lokal; di production perlu login akun siswa.
- [ ] Avatar akun hasil migrasi: 4 URL Inkfolk baru dimuat di halaman production `/masuk` dengan CSP asli, semua termuat, 0 pesan CSP. Tampilan di dashboard setelah login belum dicek.
- [x] Deploy `b9cc9bc` ke production (17 Des 13.47 WITA) dari worktree bersih `origin/main`, tanpa berkas hero yang belum di-commit. Deployment `https://unipath-ggn03dix0-stactraproject.vercel.app` READY, alias `unipath-gules.vercel.app`. Worktree sementara sudah dihapus.
- [x] Cek cepat setelah deploy: `/` dan `/masuk` 200 (header CSP ada, `x-vercel-id` `sin1`), `GET /api/share-parent/<token acak>` 404 dalam 0,18–0,21 detik (request pertama 1,16 detik, cold start), `POST` tanpa sesi 401, region `sin1::sin1`. Playwright: 0 pesan CSP di `/` dan `/masuk`, 0 respons gambar ≥400 (12 gambar `loading="lazy"` di luar viewport memang belum dimuat).

## Catatan temuan

- **CSP (1.1):** diuji di `next start` port 3977 dengan MongoDB QA sementara (bukan DB production). Tamu, siswa, admin: 0 pesan CSP di Console, 0 `ERR_BLOCKED_BY_CSP`. 23/23 SVG hero termuat (200), avatar Inkfolk termuat, `fetch('/api/ai/konsul')` sampai ke server (400 karena payload uji, bukan CSP). `ERR_ABORTED` yang tercatat adalah prefetch RSC yang dibatalkan saat navigasi.
- **Guard (lokal):** tamu `/dashboard` dan `/admin` → `/masuk?next=…`; siswa `/admin` → `/dashboard`; admin `/admin` → 200.
- **Migrasi (1.2):** diuji penuh di DB QA (dry-run → apply → dry-run = 0; avatar imagekit dan seed pool tidak disentuh). Dry-run ke DB `unipath` (Atlas, dari `.env.local`): 4 dari 4 user perlu migrasi. 3 akun avatar kosong, 1 akun juri dengan seed `juri-demo-bali-…`. Belum ada yang ditulis.
- **Fallback username ke Inkfolk (ditutup):** `SiswaNav.jsx`, `PengaturanAkun.jsx`, route `masuk`, `profile`, `account` kini memakai `avatar_seed`; bila kosong jatuh ke `DEFAULT_AVATAR_SEED` (`unipath-siswa`) di `src/lib/avatar.js`. Argumen `username` ke `pickRandomAvatar` juga dihapus. Tes 48/48, build exit 0.
- **Rate limit (Fase 3):** `src/lib/rate-limit.js` memakai update atomik MongoDB (koleksi `rate_limits`, index TTL) bila `MONGODB_URI` ada, jadi hitungan dibagi antar-instance serverless. Map memori hanya untuk tes/dev offline.
- **Commit:** Fix 1–9 sudah ada di `f235b1a`/`6b41934` dan sudah di `origin/main`. Yang di-stage sekarang hanya lanjutan audit: `scripts/migrate-legacy-avatars.mjs`, ekspor `SEED_POOL_NETRAL` di `src/lib/avatar.js`, dan `plan.md`.
