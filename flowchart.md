# Flowchart UniPath — User, Admin, dan Orang Tua

Dokumen ini memetakan alur aktual WebApp UniPath di `https://unipath-gules.vercel.app/` per 16 Desember 2026, berdasarkan route dan komponen di repo. Aturan SNPMB 2027 sebagai target produk dicatat di `docs/PRD.md`; aturan UX tersirat per halaman dicatat di `docs/UX-RESEARCH.md`.

## 1. Peta besar

```mermaid
flowchart TD
    A[Pengunjung] --> B[Beranda /]
    B --> C[/Prodi/]
    B --> D[/Masuk/]
    B --> E[/Daftar/]
    C --> F[Tab Data prodi]
    C --> G[Tab Cek zona cepat]
    G --> H[POST /api/zone/preview]
    D --> I{Login berhasil?}
    I -- admin --> J[/Admin/]
    I -- siswa --> K{Sudah punya profil?}
    K -- belum --> L[/Persetujuan/]
    K -- punya profil, belum portofolio --> M[/Pilih-prodi/]
    K -- lengkap --> N[/Dashboard/]
    E --> L
    L --> O[/Check-in/]
    O --> P[/Profil/]
    P --> M
    M --> Q[/Hasil/]
    Q --> R[/Portofolio/]
    Q --> S[/Roadmap/]
    Q --> T[/Bandingkan/]
    Q --> U[/Rencana B/]
    Q --> V[/Simulasi/]
    Q --> W[/Konsul/]
    Q --> X[/Hasil/Mandiri/]
    N --> Q
    N --> R
    N --> S
    N --> T
    N --> U
    N --> V
    N --> W
    N --> Y[/Halaman-orang-tua/]
    Y --> Z[/ortu/:token/]
    J --> AA[Agregat]
    J --> AB[Aturan jalur]
    J --> C
    J --> AC[/Roadmap/]
```

## 2. Alur pengunjung publik

```mermaid
flowchart LR
    A[Beranda] --> A1[Hero + CTA Mulai cek peluang]
    A1 --> Daftar[/Daftar/]
    A --> A2[CTA Lihat data prodi]
    A2 --> Prodi[/Prodi/]
    A --> A3[Anchor Cara kerja / Peluang / FAQ / Tentang]
    Prodi --> T1[Tab Data prodi]
    T1 --> Filter[Cari, PTN, jenjang, rumpun, urutkan]
    Filter --> Detail[Detail prodi + tautan resmi PTN]
    Prodi --> T2[Tab Cek zona cepat]
    T2 --> Form[Isi rapor/UTBK/prodi]
    Form --> Preview[Hasil preview + Rencana B]
    Preview --> CTA[Simpan ke akun gratis -> /daftar]
    Prodi --> Privasi[/Privasi/]
```

Rute publik: `/`, `/prodi`, `/privasi`, `/masuk`, `/daftar`, `/lupa-sandi`, `/verifikasi`, `/konfirmasi`.

- `/lupa-sandi` hanya menampilkan informasi bahwa reset kata sandi lewat email belum aktif.
- `/verifikasi` adalah halaman statis; tidak ada backend OTP.
- `/konfirmasi` hanya layar informatif setelah verifikasi; pendaftaran aktual mengarah ke `/persetujuan`.

## 3. Autentikasi dan onboarding siswa

```mermaid
flowchart TD
    Start[Masuk / Daftar] -->|POST /api/auth/masuk| Cek{Role?}
    Start -->|POST /api/auth/daftar| Setuju[Setuju privasi F7]
    Setuju --> Persetujuan[/Persetujuan/]
    Persetujuan -->|Setuju dan lanjut| Checkin[/Check-in/]
    Persetujuan -->|Tolak| Batal[Akun tidak dibuat / kembali publik]
    Checkin -->|POST /api/checkin| Profil[/Profil/]
    Profil -->|PUT /api/profile| Pilih[/Pilih-prodi/]
    Pilih -->|POST /api/zone/calculate| Hasil[/Hasil/]
    Cek -- admin --> Admin[/Admin/]
    Cek -- siswa, belum profil --> Persetujuan
    Cek -- siswa, sudah profil & belum portofolio --> Pilih
    Cek -- siswa, lengkap --> Dashboard[/Dashboard/]
    Profil -->|401| Login[/Masuk?next=/profil/]
    Pilih -->|401| Login2[/Masuk?next=/pilih-prodi/]
    Hasil -->|401| Login3[/Masuk?next=/hasil/]
```

Aturan akses:

- `src/proxy.js` mengalihkan rute siswa/admin tanpa cookie sesi ke `/masuk?next=...`.
- Verifikasi sesi, akun masih ada, dan peran tetap dilakukan di server oleh `requireSession`, `requireStudent`, dan `requireAdmin`.
- Semua query data privat memakai `user_id` dari sesi.

## 4. Alur inti siswa

```mermaid
flowchart TD
    Dashboard[/Dashboard/] --> Profil[/Profil/]
    Dashboard --> Pilih[/Pilih-prodi/]
    Dashboard --> Hasil[/Hasil/]
    Dashboard --> CheckinUlang[Modal check-in sesudah]
    Dashboard --> Fitur[Roadmap / Bandingkan / Rencana B / Simulasi / Konsul / Halaman orang tua]
    Profil --> Pilih
    Pilih --> Hasil
    Hasil --> TabSNBP[Tab SNBP]
    Hasil --> TabSNBT[Tab SNBT]
    Hasil --> TabMandiri[Tab Mandiri]
    Hasil --> Portofolio[/Portofolio/]
    Hasil --> Roadmap[/Roadmap/]
    Hasil --> Simulasi[/Simulasi/]
    Portofolio -->|POST /api/zone/calculate| Hasil
    RencanaB[/Rencana B/] -->|simpan ke portofolio| Portofolio
    Simulasi -->|skenario lolos SNBP/SNBT| Hasil
    Konsul[/Konsul/] -->|POST /api/ai/konsul| Jawaban[AI / fallback template]
    HalamanOrtu[/Halaman orang tua/] -->|POST /api/share-parent| Link[/ortu/:token/]
```

Perilaku penting:

- `/check-in` menyimpan `tahap: SEBELUM`. Jika tekanan lingkungan ≥ 4, tampil pesan dukungan tenang; setelah itu lanjut ke `/profil`.
- `/profil` menyimpan profil dan status persetujuan F7, lalu mengarah ke `/pilih-prodi`.
- `/pilih-prodi` memilih target SNBP/SNBT/Mandiri lalu menghitung zona lewat `POST /api/zone/calculate`.
- `/hasil` menampilkan zona perkiraan, validasi, skema Mandiri, Rencana B, dan pintasan ke fitur lain.
- `/portofolio`, `/rencana-b`, dan `/simulasi` memakai ulang `POST /api/zone/calculate`.
- `/konsul` menyaring PII sebelum konteks dikirim ke AI dan memakai fallback template bila AI gagal.

## 5. Alur admin

```mermaid
flowchart TD
    Login[/Masuk/] -->|role admin| Admin[/Admin/]
    Admin --> Guard{requireAdmin}
    Guard -- gagal --> AdminDenied[Akses Admin Diperlukan]
    Guard -- lolos --> Agregat[Tab Dashboard agregat]
    Admin --> Prodi[/Prodi/]
    Admin --> Roadmap[/Roadmap/]
    Admin --> Aturan[Tab Aturan jalur]
    Admin --> Keluar[POST /api/auth/keluar -> /masuk/]
    Agregat --> KPI[Pengguna, simulasi, portofolio, model AI]
    Agregat --> CheckinDelta[Delta check-in sebelum vs sesudah]
    Agregat --> AI[Pemakaian AI dan fitur]
    Aturan --> Form[Ubah ambang pita rapor & UTBK]
    Form -->|PUT /api/admin/public-data| Update[(aturan_jalur default_2026)]
    Update --> Revalidasi[revalidateTag prodi]
```

Catatan aktual:

- Admin tidak melihat biodata, nilai, atau check-in per siswa; hanya angka agregat.
- UI admin saat ini hanya mengubah ambang `pita_rapor` dan `pita_utbk` pada `default_2026`. Endpoint admin juga menerima tipe `prodi`, `mapel_pendukung_tka`, dan `roadmap_langkah`, tetapi tampilan form khusus untuk itu belum tersedia.
- Menu **Data prodi** mengarah ke halaman publik `/prodi`; menu **Langkah roadmap** mengarah ke `/roadmap`.

## 6. Alur orang tua / wali

```mermaid
flowchart TD
    Siswa[/Halaman orang tua/] -->|Buat tautan| Token[Token acak 32 hex]
    Token --> URL[/ortu/:token/]
    URL --> Valid{Token ada, tidak dicabut, belum kedaluwarsa?}
    Valid -- tidak --> Nonaktif[Tautan sudah tidak aktif]
    Valid -- ya --> Baca[Ringkasan hanya-baca]
    Baca --> Bagian[Zona, portofolio, skenario F3, Rencana B, check-in sesuai bagian_dibagikan]
    Baca --> Cetak[Cetak / Simpan PDF]
    Siswa -->|DELETE /api/share-parent| Cabut[Tautan dicabut]
    Cabut --> Nonaktif
```

- Membuat tautan baru otomatis mencabut tautan aktif sebelumnya.
- Orang tua tidak perlu akun.
- Halaman hanya-baca tanpa tombol edit, dengan tombol cetak.

## 7. Inventaris halaman, section, dan aturan UX tersirat

Tabel ini adalah ringkasan kerja untuk `flowchart.md`. Riset lengkap dengan sumber prinsip UX ada di `docs/UX-RESEARCH.md`.

| Halaman | Section wajib | Aturan UX tersirat | Alasan |
|---|---|---|---|
| Beranda `/` | Hero + CTA utama, bukti/kepercayaan, cara kerja, peluang, FAQ, CTA akhir, footer | Satu CTA utama, maksimal satu CTA sekunder; pesan pertama menjelaskan nilai dalam sekali baca; bukti sumber dan tahun terlihat | Hukum Jakob: pengunjung memakai mental model situs lain; hierarki visual mengarahkan ke satu langkah |
| `/prodi` | Header, tab Data/Cek cepat, pencarian + filter, ringkasan hasil, tabel/kartu, detail expandable, sumber data | Filter mengelompok, hasil langsung terlihat, empty/error state jelas, pencarian dominan | Hukum Hick: banyak pilihan harus dibagi; pengenalan lebih mudah daripada mengingat |
| `/masuk`, `/daftar` | Judul, form, error validasi, CTA, tautan silang, privasi | Input minimal, label jelas, error dekat isian, tidak ada janji fitur yang belum ada | Mengurangi beban kognitif dan friksi; WCAG error identification |
| `/lupa-sandi`, `/verifikasi` | Ilustrasi, judul, penjelasan jujur, CTA kembali | Jangan menjanjikan email/OTP yang tidak dikirim | Kepercayaan dan konsistensi status sistem |
| `/persetujuan` | Ringkasan data disimpan, data tidak dikirim ke AI, hak hapus, tombol setuju/tolak | Persetujuan eksplisit; pilihan menolak tetap memberi jalan keluar | Privasi F7 dan kontrol pengguna |
| `/check-in` | 3 skala 1–5, tips, pesan dukungan jika tekanan tinggi, CTA lanjut | Form singkat, skala berlabel, bahasa non-diagnosis, feedback setelah simpan | Mengurangi beban dan menjaga wellbeing |
| `/profil` | Form sekolah, rapor, TKA, UTBK, prestasi, minat; status eligible; CTA simpan | Kelompokkan per jalur, tampilkan estimasi secara jelas, validasi dekat field | Progressive disclosure dan pengenalan |
| `/pilih-prodi` | Filter PTN/jenjang, daftar prodi, pilihan terpilih, CTA lihat hasil | Batasi pilihan sesuai aturan, tampilkan jumlah terpilih, cegah aksi tanpa data | Hukum Hick dan pencegahan error |
| `/hasil` | Tab SNBP/SNBT/Mandiri, kartu zona, penjelasan glass-box, what-if, Rencana B, tautan lanjutan | Label "perkiraan", sumber/tahun, warna bukan satu-satunya penanda, empty state | Transparansi dan aksesibilitas |
| `/portofolio` | Daftar pilihan per jalur, ubah urutan/hapus, ringkasan validasi, CTA tambah/simulasi | Urutan jelas, aksi berbahaya dikonfirmasi, ringkasan konsisten dengan hasil | Recognition over recall |
| `/roadmap` | Tab jalur/PTN, filter belum selesai, checklist langkah, daftar berkas, unduh | Progres terlihat, status tersimpan lokal, filter tidak menyembunyikan konteks | Umpan balik dan kontrol |
| `/bandingkan` | Pemilih prodi, tabel kriteria, highlight perbedaan | Perbandingan berdampingan, kriteria konsisten, batasi jumlah | Memudahkan keputusan |
| `/rencana-b` | Pilihan utama, saran cadangan, alasan, CTA simpan | Pisahkan utama vs cadangan, jelaskan alasan saran | Pengenalan pola dan kejelasan |
| `/simulasi` | 3 babak jalur, status terkunci, skenario, hasil, reset | Status lockout harus eksplisit; satu langkah aktif; reset mudah | Model mental aturan dan pencegahan error |
| `/dashboard` | Sapaan, aksi cepat, progres target, insight Pathy, kartu jalur, analitik, check-in, pintasan | Ringkasan dulu, satu next action, kepadatan rendah | Hukum Miller dan prioritas informasi |
| `/pengaturan`, `/profil-akun` | Avatar/identitas, tautan orang tua, privasi, logout, hapus akun | Zona berbahaya terpisah, konfirmasi hapus, aksi reversibel vs ireversibel jelas | Pencegahan error dan kepercayaan |
| `/halaman-orang-tua` | Status tautan, buat/salin/buka/cabut, apa yang dilihat, apa yang privat | Jelaskan konsekuensi berbagi sebelum tombol | Kontrol privasi |
| `/konsul` | Area percakapan, pertanyaan cepat, chat baru, lampiran, penjelasan konteks, bantuan | Rotasi status jelas, tidak ada error merah saat fallback, label mode | Transparansi dan feedback |
| `/admin` | Sidebar/tab, KPI agregat, grafik fitur, delta check-in, pemakaian AI, form aturan | Agregat dulu, kontrol terpisah, status simpan terlihat, tanpa data individu | Privasi F7 dan efisiensi admin |
| `/ortu/[token]` | Ringkasan anak, zona/portofolio/F3/Rencana B/check-in, cetak, status nonaktif | Hanya-baca jelas, tanpa kontrol edit, pesan kedaluwarsa ramah | Model mental orang tua |
| `/privasi` | Poin data, AI, hak pengguna, kontak | Bahasa sederhana, tidak ada klaim berlebihan | Transparansi |

## 8. Kontrak API utama

| Aksi | Endpoint | Aktor | Efek |
|---|---|---|---|
| Daftar | `POST /api/auth/daftar` | Publik | Buat user + cookie sesi |
| Masuk | `POST /api/auth/masuk` | Publik | Validasi bcrypt + cookie sesi + `next_step` |
| Keluar | `POST /api/auth/keluar` | Sesi | Naikkan `sesi_versi`, hapus cookie |
| Data publik | `GET /api/prodi` | Publik | 133 prodi + roadmap; di-cache |
| Preview zona | `POST /api/zone/preview` | Publik | Hitung zona tanpa simpan PII |
| Profil | `GET/PUT /api/profile` | Siswa | Baca/simpan profil |
| Check-in | `GET/POST /api/checkin` | Siswa | Riwayat (maks. 200) + simpan check-in |
| Hitung zona | `POST /api/zone/calculate` | Siswa | Hitung + simpan portofolio |
| Konsul | `POST /api/ai/konsul` | Siswa | Jawaban AI/fallback, tanpa simpan isi chat |
| Tautan orang tua | `POST/DELETE /api/share-parent` | Siswa | Buat/cabut token |
| Ringkasan orang tua | `GET /api/share-parent/[token]` | Pemegang token | Data hanya-baca |
| Hapus akun | `DELETE /api/account` | Sesi | Hapus data privat + cookie |
| Agregat admin | `GET /api/admin/aggregates` | Admin | Angka agregat |
| Data publik admin | `POST/PUT /api/admin/public-data` | Admin | Ubah prodi/aturan/roadmap + revalidate cache |

## 9. Aturan lintas halaman yang harus dijaga

1. **Mobile-first:** target utama 390 px, tidak ada scroll horizontal, target ketuk minimal 24×24 px.
2. **Satu tujuan per layar:** setiap halaman punya satu aksi utama yang jelas; aksi sekunder tidak bersaing secara visual.
3. **Kejujuran status:** jangan tampilkan fitur, kode OTP, email reset, atau data 2027 yang belum ada.
4. **Label perkiraan:** zona dan peluang selalu memakai kata "perkiraan", sumber, dan tahun.
5. **Error dekat aksi:** pesan validasi/error muncul di dekat isian atau aksi, bukan hanya di console.
6. **Aksesibilitas:** kontras teks minimal 4,5:1, fokus keyboard terlihat, status tidak hanya lewat warna, `aria-label` pada tombol ikon.
7. **Privasi:** data privat tidak pernah diminta ulang di halaman publik; admin hanya melihat agregat; AI hanya menerima konteks anonim.
8. **Konsistensi istilah:** gunakan istilah yang sama di UI dan dokumen (`eligible`, `SNBP`, `SNBT`, `Mandiri`, `Rencana B`, `zona perkiraan`).

## 10. Ekspor ke Figma

Diagram di atas sudah diekspor ke `docs/figma/*.svg` (satu berkas per diagram). Cara memasukkan ke Figma:

1. Buka file Figma/FigJam baru.
2. Tarik semua `.svg` dari `docs/figma/` ke kanvas, atau **File → Place image** satu per satu.
3. Simpan per diagram di frame terpisah, lalu beri nama sesuai nomor berkas.

Label di SVG berupa `<text>` asli, jadi teks tetap bisa diedit di Figma. Kotak dan panah berupa vektor.

Render ulang setelah `flowchart.md` diubah:

```bash
python3 - <<'PY'
import re, pathlib
b = re.findall(r'```mermaid\n(.*?)```', pathlib.Path('flowchart.md').read_text(), re.S)
n = ['01-peta-besar','02-alur-publik','03-auth-onboarding','04-alur-siswa','05-alur-admin','06-alur-orang-tua']
pathlib.Path('.figtmp').mkdir(exist_ok=True)
for a, c in zip(n, b): pathlib.Path(f'.figtmp/{a}.mmd').write_text(c)
PY
for f in .figtmp/*.mmd; do npx -y @mermaid-js/mermaid-cli@latest -i "$f" -o "docs/figma/$(basename "${f%.mmd}").svg" -c docs/figma/mermaid-config.json -b white -s 2 -q; done
```

`docs/figma/mermaid-config.json` memakai `htmlLabels: false` dan `securityLevel: strict`; tanpa keduanya, label dirender sebagai `foreignObject` yang hilang saat di-import ke Figma.

## 11. Sumber dan dokumen terkait

- `docs/PRD.md` — target produk dan aturan SNPMB 2027.
- `docs/SPECS.md` — alur pengguna dan penanganan error.
- `docs/ARCHITECTURE.md` — struktur kode dan kontrak API.
- `docs/system_Design.md` — pemetaan desain per layar.
- `docs/UX-RESEARCH.md` — riset aturan UX tersirat per halaman beserta sumber.
