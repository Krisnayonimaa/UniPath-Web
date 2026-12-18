# TEST_PLAN — Skenario pengujian wajib

Bagian A dijalankan sebagai tes otomatis. Bagian B–F diuji manual sebelum bekukan fitur (9 Des) dan sebelum pengumpulan. Catat hasil (lulus/gagal, tanggal, penguji) di tabel bagian G.

## A. Mesin zona (tes otomatis, `src/lib/zona/`)

| ID | Masukan | Hasil yang diharapkan |
|---|---|---|
| Z1 | Keketatan 35%, rapor 92 | Aman |
| Z2 | Keketatan 35%, rapor 80 | Realistis |
| Z3 | Keketatan 8,40%, rapor 89,5 (S1 TI UNUD, SNBP) | Realistis |
| Z4 | Keketatan 8,40%, rapor 84,9 | Menantang |
| Z5 | Keketatan 4%, rapor 95 | Realistis |
| Z6 | Keketatan 4%, rapor 87 | Menantang |
| Z7 | Keketatan 16,53%, UTBK 625 tryout (S1 TI UNUD, SNBT) | Realistis + label estimasi |
| Z8 | Prodi tanpa peminat 2025 | Data terbatas, tanpa angka keketatan |
| Z9 | Batas pita tepat: rapor 90 → kuat, 85 → sedang, 84,99 → kurang; UTBK 650 → kuat, 550 → sedang | Sesuai ambang |
| Z10 | Batas keketatan tepat: 5% dan 30% | 5% ketat, 30% longgar |
| Z11 | Status tidak eligible | SNBP tertutup, zona SNBP tidak dihitung |
| Z12 | Mapel pilihan TKA 2 dari 2 cocok / 1 / 0 | Catatan 2/2, 1/2, 0/2; zona tidak berubah |
| Z13 | Jalur Mandiri | Tidak ada zona; daftar skema dan tautan resmi |

## B. Validator pilihan dan F3

| ID | Skenario | Hasil |
|---|---|---|
| V1 | SNBP 3 prodi | Ditolak, maks. 2 |
| V2 | SNBP 2 prodi, keduanya di luar provinsi sekolah | Peringatan: minimal 1 di PTN seprovinsi |
| V3 | SNBT 3 prodi vokasi tanpa D3 | Peringatan: minimal 1 D3 |
| V4 | SNBT 4 prodi: 2 akademik + 2 vokasi dengan 1 D3 | Sah |
| V5 | Simulasi: lolos SNBP | SNBT dan Mandiri ditandai tertutup |
| V6 | Undiksha Kedokteran di Mandiri | Hanya skema SMBJM CBT yang aktif |

## C. Auth dan privasi (F7)

| ID | Skenario | Hasil |
|---|---|---|
| P1 | Siswa A memanggil `/api/profile` dengan sesi siswa B | Hanya data B yang kembali (`user_id` dari sesi) |
| P2 | Tanpa login memanggil endpoint siswa | 401 |
| P3 | Siswa memanggil `/api/admin/*` | 403 |
| P4 | Respons `/api/admin/aggregates` | Hanya angka, tanpa nama, email, atau nilai per siswa |
| P5 | Payload ke AI (log server di mode uji) | Tidak memuat nama, email, NISN, sekolah, alamat, IP |
| P6 | Hapus akun lalu login lagi | Gagal; semua dokumen privat terhapus |
| P7 | Buka tautan orang tua yang dicabut | Pesan "sudah tidak aktif", tanpa data |
| P8 | Login salah berulang | Rate limit aktif (429) |
| P9 | Respons API mana pun | Tidak pernah berisi `password_hash` |

## D. AI dan fallback

| ID | Skenario | Hasil |
|---|---|---|
| A1 | Kunci API AI dikosongkan | Jawaban dari template, tanpa pesan galat merah |
| A2 | Respons AI lebih dari 6 detik | Fallback template |
| A3 | Pesan ke-11 dalam satu sesi | Jawaban template dengan pesan batas |
| A4 | Jawaban AI | Angka sama dengan hasil mesin zona; tanpa kata diagnosis |

## E. Tampilan dan alur

| ID | Skenario | Hasil |
|---|---|---|
| U1 | Alur penuh 01 → 12 di HP 390 px | Tanpa scroll horizontal, tombol mudah diketuk |
| U2 | Tablet 834 px dan desktop 1440 px | Tata letak rapi |
| U3 | Isian rapor 120 | Pesan galat jelas di bawah isian |
| U4 | Zona dibedakan | Ada ikon dan label, tidak hanya warna |
| U5 | Kontras teks | Minimal 4,5:1 |
| U6 | Tiap angka di layar hasil | Ada sumber dan tahun |

## F. Kinerja dan penerapan

| ID | Skenario | Hasil |
|---|---|---|
| K1 | Lighthouse landing di mode HP | Performance ≥ 80 |
| K2 | Situs produksi | `next build` + `next start`, bukan `next dev` |
| K3 | HTTPS | Sertifikat valid, HTTP dialihkan ke HTTPS |
| K4 | Buka dari perangkat dan jaringan lain | Berjalan |
| K5 | Akun demo | Bisa login dan menampilkan hasil contoh |

## G. Catatan hasil

Pengujian regresi 15 Des 2026 oleh Satria, terhadap produksi `https://unipath-gules.vercel.app` (deploy `unipath-gglgjvhtc`, commit sesudah `05d6fec`) kecuali butir yang ditandai.

| Tanggal | Penguji | ID | Hasil | Catatan |
|---|---|---|---|---|
| 15 Des | Satria | Z1–Z13, V1–V6 | Lulus | `node --test tests/` → 25/25 lulus (zona, pita, validator, preview, rate limit, PII fallback). |
| 15 Des | Satria | P1 | Lulus | `/api/profile` memakai `session.uid`; tidak ada parameter `user_id` dari klien sehingga sesi lain tidak bisa dibaca. |
| 15 Des | Satria | P2 | Lulus | Tanpa sesi: `/api/profile`, `/api/checkin`, `/api/admin/*` → 401. |
| 15 Des | Satria | P3 | Lulus | Sesi siswa ke `/api/admin/aggregates` dan `POST /api/admin/public-data` → 403. |
| 15 Des | Satria | P4 | Lulus sebagian | Siswa 403; respons admin tidak diuji (tidak ada akun admin di lingkungan uji). Agregasi hanya menghitung angka. |
| 15 Des | Satria | P5 | Lulus | `buildAiContext` atas profil berisi nama, email, NISN, sekolah, alamat, IP → keluaran 967 karakter tanpa satu pun nilai itu. `tests/pii-fallback.test.js` ikut lulus. |
| 15 Des | Satria | P6 | Lulus | Akun uji `uji.hapus.<stempel>@example.com`: daftar 201 → profil 200 → hapus 200 → login 401. |
| 15 Des | Satria | P7 | Lulus | `/api/share-parent/ngawur` → 404 "sudah tidak aktif atas permintaan pemilik akun", tanpa data. |
| 15 Des | Satria | P8 | Lulus | Lima login salah → 401; percobaan ke-6 sampai ke-12 → 429. |
| 15 Des | Satria | P9 | Lulus | Respons `/api/profile` dan `/api/auth/masuk` tidak memuat `password_hash`. |
| 15 Des | Satria | A1 | Lulus | Semua kunci AI dikosongkan → `mode panduan_cepat`, `is_fallback true`, alasan `no_api_key`, jawaban template 326 karakter, tanpa pesan galat merah. |
| 15 Des | Satria | A2 | Lulus | Batas waktu tier dipaksa 10 ms → rantai berhenti, fallback template, alasan `timeout`, tidak ada jejak galat ke pengguna. |
| 15 Des | Satria | A3 | **Menyimpang** | Batas nyata 25 pesan/jam (`sisa_pesan` 24, `batas_per_jam` 25), bukan "pesan ke-11 per sesi" seperti tertulis di bagian D. Perlu keputusan: ubah kode atau ubah dokumen ini. |
| 15 Des | Satria | A4 | Lulus | Jawaban memakai angka mesin zona ("Realistis", "Aman", SNBP tertutup untuk akun demo), label `Perkiraan`, tanpa kata diagnosis/gangguan/klinis. |
| 15 Des | Satria | U1 | Lulus | 12 rute pada 390 px: `scrollWidth - innerWidth = 0` di semua rute. Target ketuk lolos SC 2.5.8 (24×24 atau jarak ≥24 px). |
| 15 Des | Satria | U2 | Lulus | 834 px dan 1440 px: tanpa scroll horizontal di 5 rute publik. |
| 15 Des | Satria | U3 | Lulus | Rapor 120 → `role="alert"` "Rata-rata rapor harus di antara 0 dan 100." di bawah formulir. |
| 15 Des | Satria | U4 | Lulus | `ZoneBadge` membedakan zona dengan ikon berbeda (Check, Compass, AlertTriangle, Info, Lock) + label teks, bukan warna saja. |
| 15 Des | Satria | U5 | Lulus setelah perbaikan | axe-core 4.13 (tag WCAG 2.2 AA) bersih di 8 rute. Tiga pelanggaran diperbaiki: `opacity-90` pada kartu terkunci `/simulasi` (4,24–4,46:1), teks `#0277CF` di `/privasi` (4,41:1), tombol aktif grafik `#5B7CFA` di `/dashboard` (3,68:1). |
| 15 Des | Satria | U6 | Lulus | Layar hasil memuat tahun 2026, sumber data, dan label "perkiraan". |
| 15 Des | Satria | K1 | Lulus | PageSpeed Insights produksi: Performance 100 (ambang 80). |
| 15 Des | Satria | K2 | Lulus | Produksi memakai keluaran `next build` + `next start` di Vercel, bukan `next dev`. |
| 15 Des | Satria | K3 | Lulus | `http://unipath-gules.vercel.app/` → 308 ke HTTPS, sertifikat valid. |
| 15 Des | Satria | K4 | Lulus sebagian | Dari laptop di jaringan lain (bukan jaringan uji Satria): semua rute publik `/`, `/prodi`, `/masuk`, `/daftar`, `/lupa-sandi`, `/verifikasi`, `/konfirmasi`, `/privasi` → 200; `/dashboard` & `/admin` → 307 ke login; `/api/prodi` → 200 `total:133`. Hit pertama lambat (cold start, `/` 10 dtk) lalu hangat cepat (`/` 0,38 dtk, `/prodi` 0,25 dtk). Emulasi mobile 412px (Chrome headless): beranda & `/prodi` tampil benar. **Belum** terpenuhi: HP Android fisik & jaringan seluler nyata — tetap dijalankan manual oleh Dika/Satria. |
| 15 Des | Satria | K5 | Lulus | Login dengan akun siswa contoh lewat UI → `/dashboard` dengan profil, portofolio, dan check-in contoh. |
| 15 Des | Satria | Kinerja (throttle 6×) | Lulus | Chrome CPU throttle 6×, viewport 390 px: siap diketuk 468 ms, ketukan → pindah halaman 689 ms, LCP 300 ms, 0 long task, heap JS 5,7 MiB. Belum diuji pada HP Android fisik. |

Catatan metode: axe dijalankan setelah semua animasi masuk selesai (tidak ada elemen ber-`opacity` < 1). Pengukuran saat animasi berjalan menghasilkan rasio kontras palsu (mis. 1,07:1) dan sudah dibuang.
