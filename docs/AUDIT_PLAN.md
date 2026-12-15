# AUDIT_PLAN — Rencana audit keamanan repo publik

Repo `Krisnayonimaa/project-lomba-web` berstatus **publik**. Apa pun yang lolos ke commit akan langsung terbaca di internet, termasuk lewat riwayat Git, fork, dan cache mesin pencari. Dokumen ini mengatur audit sebelum pengumpulan karya (18 Desember 2026, 23.59 WIB).

## 1. Tujuan

1. Memastikan **tidak ada rahasia** (kunci API, string koneksi, sesi, sertifikat) di berkas terlacak maupun riwayat Git.
2. Memastikan **data pribadi pengguna** tidak ikut terpublikasi (aturan F7 di `AGENTS.md`).
3. Menutup celah proses yang membuat kebocoran bisa terulang.
4. Menyiapkan bukti audit singkat untuk juri: apa yang diperiksa, hasilnya, dan tindak lanjutnya.

## 2. Ruang lingkup

| Aset | Yang diperiksa |
|---|---|
| Berkas terlacak (220 berkas) | isi berkas, pola rahasia, data pribadi |
| Riwayat Git (`main` + semua branch) | commit lama, berkas yang pernah ditambah lalu dihapus |
| `.gitignore`, `.git/info/exclude`, `.dockerignore` | apakah pola sensitif di-ignore di tingkat repo, bukan hanya lokal |
| Konfigurasi deploy | `Dockerfile`, `docker-compose.yml`, `.vercel`, environment Vercel |
| Kode aplikasi | autentikasi, cookie sesi, validasi input, pesan galat, endpoint admin |
| Dependensi | `npm audit`, versi paket, lockfile |
| Data | `data/*.csv` (publik), koleksi MongoDB (privat), unggahan ImageKit |

Di luar ruang lingkup: uji penetrasi menyeluruh, audit infrastruktur VPS, tinjauan hukum lisensi.

## 3. Kebijakan berkas sensitif

Berkas berikut **tidak pernah** boleh masuk commit, PR, issue, tangkapan layar, maupun pesan grup.

| Kelas | Contoh | Penanganan |
|---|---|---|
| A — Rahasia kunci | `.env`, `.env.local`, `.env.*.local`, `*.pem`, `*.key`, `*.p12`, `*.pfx`, `*.crt`, `*.keystore` | hanya di mesin lokal / Vercel Environment Variables |
| A — Kunci pihak ketiga | `MONGODB_URI`, `SESSION_SECRET`, `GOOGLE_AI_API_KEY*`, `GROQ_API_KEY*`, `OPENROUTER_API_KEY*`, `IMAGEKIT_PRIVATE_KEY` | idem, nilai asli tidak boleh ditulis di dokumen |
| B — Data pribadi | biodata siswa, nilai, check-in, email, NISN, nama sekolah, alamat, IP pengguna | hanya di database, keluar sebagai agregat (F7) |
| C — Infrastruktur | data Nginx Proxy Manager (`npm/`, berisi private key TLS), `.vercel/`, `CLAUDE.local.md`, `.claude/` | di-ignore di tingkat repo, tidak dibagikan |
| D — Publik | `data/data_prodi.csv`, `data/roadmap_langkah.csv`, `docs/`, `.env.example` (nama variabel tanpa nilai) | boleh masuk repo |

Aturan penulisan: di dokumen, PR, dan tangkapan layar, tulis **nama variabel** saja (`MONGODB_URI`), jangan pernah potongan nilainya.

## 4. Hasil pemindaian cepat (15 Desember 2026)

Pemeriksaan awal sebelum audit penuh dijalankan.

| Pemeriksaan | Hasil |
|---|---|
| `.env*` di berkas terlacak | **Lulus** — hanya `.env.example` |
| `.env*` di riwayat Git | **Lulus** — hanya `.env.example` |
| `node_modules/`, `.next/`, `.vercel/` di riwayat | **Lulus** — tidak ada |
| Pola kunci (`sk-`, `AIza`, `ghp_`, `AKIA`, `BEGIN PRIVATE KEY`, atau `mongodb://` diikuti `pengguna:sandi@`) | **Lulus** — 0 kecocokan |
| Rahasia yang ditulis langsung di kode | **Gagal** — 1 temuan (T-07) |
| `.env.local` ter-ignore | **Lulus** — `.gitignore:34` |
| Cookie sesi | **Lulus** — `httpOnly`, `sameSite: lax`, `secure` saat produksi (`src/lib/auth.js:28-32`) |

### 4.1 Temuan yang harus ditutup

| ID | Temuan | Tingkat | Tindakan |
|---|---|---|---|
| T-01 | `.claude/` dan `CLAUDE.local.md` hanya di-ignore lewat `.git/info/exclude`. Berkas ini **lokal per clone** — clone baru atau anggota lain tidak mewarisinya, jadi berkas itu muncul sebagai untracked dan bisa ikut ter-commit. | Sedang | Pindahkan pola ke `.gitignore` |
| T-02 | `npm/` (data Nginx Proxy Manager: private key TLS, database, sertifikat) tidak di-ignore sama sekali. | Kritis (bila muncul) | Tambahkan `npm/` ke `.gitignore` |
| T-03 | `graphify-out/` (884 KB: `graph.json`, `graph.html`, `GRAPH_REPORT.md`) terlacak dan memuat peta kode internal. Bukan rahasia, tetapi artefak alat, bukan bagian produk. | Rendah | Putuskan: pertahankan atau keluarkan dari repo |
| T-04 | Demo VPS `http://157.20.96.193:3000/` masih `next dev` tanpa HTTPS, sehingga cookie `secure` tidak aktif. Tautan utama sudah pindah ke Vercel HTTPS (14 Des). | Tinggi | Matikan demo VPS atau pasang HTTPS lewat proxy |
| T-05 | `next.config.mjs` belum memasang security header (CSP, `X-Frame-Options`, `Referrer-Policy`, `X-Content-Type-Options`). | Sedang | Tambahkan `headers()` |
| T-06 | Belum ada pemeriksa rahasia otomatis sebelum commit atau push. | Tinggi | Ditambahkan `scripts/check-secrets.js` + hook `.githooks/pre-commit` |
| T-07 | `src/lib/session-token.js` menyimpan `SESSION_SECRET` cadangan langsung di source. Karena repo publik, nilai itu diketahui siapa pun. Pada instance yang berjalan dengan `NODE_ENV` bukan produksi — termasuk demo VPS `next dev` — token sesi bisa dipalsukan, bahkan dengan peran admin. | Kritis | Diganti rahasia acak per proses; demo VPS wajib dimatikan |
| T-08 | `.env.example` sengaja tidak dilacak (commit `9473329`), tetapi `docs/DEPLOY.md` masih menyuruh `cp .env.example .env.local`. Clone baru tidak mendapat contoh nama variabel. | Rendah | Putuskan: lacak kembali berkas tanpa nilai, atau perbarui `DEPLOY.md` |

Status tindak lanjut per 15 Desember 2026: T-01, T-02, T-06 ditutup di PR ini. T-07 ditutup di sisi kode (nilai lama tetap ada di riwayat dan dicatat di `.rahasia-baseline.txt`); sisa kewajibannya mematikan demo VPS. T-03, T-04, T-05, T-08 menunggu keputusan pemilik repo.

## 5. Tahapan audit

Total perkiraan 4–5 hari kerja, dijalankan 15–17 Desember 2026.

### Fase 0 — Inventaris (0,5 hari, Krisna)

- [ ] Kunci daftar branch aktif dan pastikan tidak ada branch eksperimen yang berisi berkas lokal.
- [ ] Catat semua environment variable Vercel dan cocokkan namanya dengan `.env.example`.
- [ ] Pastikan `.env.local` milik tiap anggota tidak berada di dalam folder repo.

### Fase 1 — Berkas terlacak saat ini (0,5 hari, Satria)

- [ ] Jalankan pemindai otomatis: `npm run cek:rahasia`.
- [ ] Periksa manual semua berkas non-kode: `AGENTS.md`, `TASKS.md`, `CHANGELOG.md`, `docs/*.md`, `graphify-out/*`.
- [ ] Cari alamat IP internal, nama host, jalur direktori pribadi, dan nama akun pada dokumen.
- [ ] Pastikan `.env.example` hanya berisi nama variabel tanpa nilai.
- [ ] Pastikan tangkapan layar di `docs/screenshots/` tidak memuat email asli, token di URL, atau panel admin dengan data siswa nyata.

### Fase 2 — Riwayat Git dan turunannya (1 hari, Krisna)

- [ ] Pindai seluruh riwayat: `node scripts/check-secrets.js --history` atau gitleaks.
- [ ] Periksa berkas yang pernah ditambah lalu dihapus (`--diff-filter=D`), karena isinya tetap ada di riwayat.
- [ ] Periksa daftar fork dan release; hapus fork yang tidak dipakai tim.
- [ ] Periksa tab **Security → Secret scanning** di GitHub, tutup semua peringatan.

### Fase 3 — Kode aplikasi (1,5 hari, Satria)

- [ ] Semua route `/api/*` memeriksa sesi sebelum membaca atau menulis data.
- [ ] Endpoint admin hanya menerima angka agregat, tidak mengembalikan data per siswa (F7).
- [ ] Pesan galat tidak membocorkan stack trace, nama koleksi, atau isi query.
- [ ] Input divalidasi dengan `zod` di setiap route yang menerima badan permintaan.
- [ ] Tidak ada `console.log` berisi objek pengguna, token, atau hasil query penuh.
- [ ] Kunci AI hanya dipakai di server (`src/lib/ai/*`), tidak pernah dikirim ke klien.
- [ ] Rate limit aktif pada login, daftar, dan Bot Konsul AI.
- [ ] Unggahan berkas membatasi tipe dan ukuran sebelum dikirim ke ImageKit.

### Fase 4 — Dependensi dan build (0,5 hari, Satria)

- [ ] `npm audit --omit=dev` — catat temuan tinggi/kritis dan rencana perbaikannya.
- [ ] Pastikan `package-lock.json` ikut ter-commit dan tidak diubah manual.
- [ ] Konfirmasi `.dockerignore` mengecualikan `.env*`, `.git`, `npm/`, dan `CLAUDE.local.md`.
- [ ] Pastikan image Docker memakai user non-root.

### Fase 5 — Deploy dan runtime (1 hari, Krisna)

- [ ] Tautan juri memakai HTTPS (Vercel) dan HTTP dialihkan ke HTTPS.
- [ ] Demo VPS dimatikan, atau dipasangi HTTPS + `NODE_ENV=production`.
- [ ] Environment Vercel berisi nilai produksi, bukan nilai uji.
- [ ] Log server tidak menyimpan header otorisasi atau badan permintaan berisi biodata.
- [ ] Akses MongoDB Atlas dibatasi IP dan memakai user khusus aplikasi (bukan admin).

### Fase 6 — Data pribadi (0,5 hari, Dika)

- [ ] Akun demo `juri.demo@unipath.id` hanya berisi data fiktif.
- [ ] Hapus data uji nyata dari database sebelum pengumpulan.
- [ ] `data/*.csv` hanya berisi data program studi publik (tidak ada data pendaftar).
- [ ] Halaman `/ortu/[token]` memakai token acak panjang dan bisa dicabut.

## 6. Perintah audit

```bash
# 1. Pemindai rahasia bawaan repo (berkas staged)
npm run cek:rahasia

# 2. Semua berkas terlacak + berkas sensitif di disk yang belum di-ignore
node scripts/check-secrets.js --all

# 3. Seluruh riwayat Git
node scripts/check-secrets.js --history

# 4. Pola rahasia manual, tanpa menampilkan isi berkas
git grep -nE '(mongodb(\+srv)?://[^ ]*:[^ @]+@|sk-[A-Za-z0-9]{16,}|AIza[0-9A-Za-z_-]{30,}|ghp_[A-Za-z0-9]{20,}|BEGIN [A-Z ]*PRIVATE KEY)' \
  -- . ':!package-lock.json'

# 5. Berkas yang pernah ditambah lalu dihapus
git log --all --diff-filter=D --name-only --pretty=format: | sort -u

# 6. Dependensi
npm audit --omit=dev

# 7. Alat pihak ketiga (opsional, tanpa dependensi proyek)
npx --yes gitleaks detect --no-banner --redact
```

Mode `--history` membaca `.rahasia-baseline.txt`: daftar temuan riwayat yang sudah ditinjau manual dan dinilai tidak berbahaya, satu baris `<sha-pendek>:<jalur>`. Tambah baris hanya setelah membaca temuannya dan menuliskan alasan sebagai komentar di berkas itu. Jangan pernah menulis nilai rahasianya.

## 7. Kriteria lulus

Audit dinyatakan lulus bila seluruh butir berikut benar.

1. `node scripts/check-secrets.js --all` bersih pada berkas terlacak, dan `--history` bersih selain temuan yang tercatat di `.rahasia-baseline.txt`.
2. Tidak ada `.env`, kunci, atau sertifikat di seluruh riwayat dan semua branch.
3. `.gitignore` memuat seluruh pola pada bagian 3, sehingga clone baru ikut aman tanpa konfigurasi tambahan.
4. Hook pre-commit aktif di mesin Krisna, Satria, dan Dika.
5. GitHub Secret scanning tidak menyisakan peringatan terbuka.
6. Tautan yang diserahkan ke juri memakai HTTPS.
7. Tidak ada rahasia yang ditulis langsung di kode, termasuk nilai cadangan `SESSION_SECRET` (T-07).
8. Semua temuan T-01 sampai T-08 berstatus tertutup atau diterima dengan alasan tertulis.

## 8. Prosedur bila rahasia telanjur ter-commit

Urutannya penting: **rotasi dulu, bersihkan riwayat kemudian.**

1. **Hentikan.** Jangan `git push` lagi dari mesin tersebut.
2. **Catat.** Buat baris temuan di `CHANGELOG.md` dengan ID (`T-xx`), jenis rahasia, dan berkasnya. Tanpa nilai rahasianya.
3. **Rotasi.** Buat kunci baru di penyedia (MongoDB, Google AI, Groq, OpenRouter, ImageKit), pasang di Vercel, lalu hapus kunci lama. Anggap kunci lama sudah bocor.
4. **Bersihkan.** Setelah rotasi, hapus dari riwayat dengan `git filter-repo` atau BFG Repo-Cleaner, lalu `git push --force-with-lease` ke branch yang terdampak. Koordinasikan dengan seluruh anggota: semua clone harus di-clone ulang.
5. **Lapor.** Jika rahasia sempat publik, beri tahu pemilik repo untuk memeriksa log penyedia (pemakaian tidak wajar).
6. **Tutup celah.** Tambahkan pola yang lolos ke `.gitignore` dan ke pemindai, lalu jalankan `npm run cek:rahasia -- --all`.

Catatan: mengubah riwayat **tidak** menghapus salinan di fork, cache, atau mesin pencari. Karena itu rotasi kunci selalu langkah pertama.

## 9. Pencegahan berkelanjutan

| Lapis | Cara | Status |
|---|---|---|
| 1. Ignore di tingkat repo | Pola di `.gitignore`, bukan `.git/info/exclude` | Terpasang |
| 2. Pemeriksa sebelum commit | `.githooks/pre-commit` → `scripts/check-secrets.js --staged` | Terpasang, perlu `git config core.hooksPath .githooks` per clone |
| 3. Pemeriksa manual | `npm run cek:rahasia` | Terpasang |
| 4. GitHub Push protection | Settings → Code security → aktifkan secret scanning + push protection | Perlu dicek Krisna |
| 5. Branch protection | `main` hanya menerima PR dengan 1 review | Perlu dicek Krisna |
| 6. Kebiasaan | Tidak menempel nilai rahasia di chat, issue, PR, atau tangkapan layar | Semua |

Cara mengaktifkan hook di clone masing-masing (sekali saja):

```bash
git config core.hooksPath .githooks
```

## 10. Peran

| Orang | Tanggung jawab |
|---|---|
| Krisna | Riwayat Git, fork, pengaturan keamanan GitHub, deploy |
| Satria | Kode aplikasi, endpoint API, dependensi, pencegahan otomatis |
| Dika | Data pribadi, akun demo, tangkapan layar, uji akhir |

## 11. Catatan risiko

- Repo publik tetap publik walau berkas dihapus belakangan; yang menentukan adalah isi riwayat.
- `graphify-out/` dan `report.pdf` bukan rahasia, tetapi menambah permukaan informasi. Pertahankan hanya bila memang ingin dibaca juri.
- Audit ini memeriksa kebersihan repo dan konfigurasi, bukan menggantikan uji keamanan menyeluruh.
