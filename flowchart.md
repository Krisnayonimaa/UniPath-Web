# UniPath — Alur pengunjung, siswa, dan admin

**Beranda membantu orang memutuskan apakah UniPath berguna. Dashboard siswa membantu melanjutkan rencana. Dashboard admin membantu memantau layanan dan mengelola aturan.** Gunakan pertanyaan di bawah untuk menentukan bagian yang layak tampil pertama.

| Halaman | Pertanyaan pengguna | Urutan bagian yang disarankan, dari atas ke bawah |
|---|---|---|
| Beranda `/` | “Bisa bantu aku memilih jalur masuk PTN di Bali?” | Logo, Prodi, Masuk → manfaat dan cakupan kampus → **Mulai cek strategi** atau Jelajahi prodi → tiga langkah → contoh label perkiraan dan batasnya → sumber dan tahun → FAQ → ajakan mulai dan privasi |
| Dashboard siswa `/dashboard` | “Terakhir sampai mana dan sekarang harus apa?” | Identitas akun dan navigasi → **lanjutkan langkah aktif** → ringkasan target dan perkiraan zona per jalur → progres roadmap → check-in pribadi → pintasan strategi dan berbagi |
| Dashboard admin `/admin` | “Apa yang berubah dan apa yang perlu saya periksa?” | Penanda ruang admin dan keluar → periode dan waktu pembaruan → **ringkasan agregat** → tren check-in kelompok → penggunaan fitur dan AI → akses ke aturan dan referensi publik |

Urutan di atas adalah usulan desain. [Jakob’s Law dan riset navigasi](docs/RISET_UX.md) mendukung penggunaan pola yang familier. Tim tetap menentukan isi berdasarkan tugas pengguna. Pertahankan posisi menu akun dan urutan menu yang berulang dalam tiap ruang. Tandai halaman aktif. Gunakan “Beranda” untuk halaman publik dan “Dashboard” untuk ruang kerja setelah masuk.

## 1. Alur masuk saat ini

Acuan dari [beranda publik](https://unipath-gules.vercel.app/), [form akun](src/components/publik/KrisnaAuthView.jsx), [keputusan setelah masuk](src/app/api/auth/masuk/route.js) dan [pengalihan halaman](src/proxy.js). Halaman privat dipetakan dari kode lokal.

```mermaid
flowchart TD
  Home["Beranda /"] --> Prodi["Jelajahi /prodi tanpa akun"]
  Home --> Daftar["/daftar · persetujuan F7"]
  Home --> Login["/masuk"]
  Privat["Halaman privat tanpa sesi"] --> Login
  Login --> Lupa["/lupa-sandi"]
  Login -->|Berhasil| Role{"Peran akun?"}
  Role -->|Admin| Admin["/admin"]
  Role -->|Siswa| Next{"Ada tujuan internal next?"}
  Next -->|Ya| Tujuan["Kembali ke tujuan · hak akses tetap berlaku"]
  Next -->|Tidak| Profil{"Sudah ada profil?"}
  Profil -->|Belum| Consent["/persetujuan"]
  Daftar -->|Berhasil| Consent
  Consent -->|Jelajahi dulu| Prodi
  Consent -->|Lanjut| Check["/check-in"]
  Check --> Isi["/profil"]
  Isi --> Pilih["/pilih-prodi"]
  Profil -->|Sudah| Porto{"Sudah ada portofolio?"}
  Porto -->|Belum| Pilih
  Porto -->|Sudah| Dash["/dashboard"]
  Pilih --> Hasil["/hasil · perkiraan zona"]
```

Pendaftaran sudah meminta persetujuan F7. Halaman berikutnya menjelaskan penggunaan data. Jangan memberi kesan bahwa membuka katalog mencabut persetujuan. Jika belum bersedia, pengunjung bisa langsung menjelajahi katalog tanpa mendaftar. Verifikasi email belum aktif. Rute `/verifikasi` dan `/konfirmasi` berada di luar urutan daftar yang berjalan.

## 2. Siswa setelah mendapat hasil

Diagram ini menunjukkan pilihan tugas yang disarankan. Siswa bisa kembali ke dashboard tanpa menuntaskan semua cabang.

```mermaid
flowchart TD
  D["Dashboard"] --> H["Hasil zona"]
  H -->|Cek jalur| M["Skema Mandiri"]
  H -->|Masih ragu| B["Bandingkan prodi"]
  H -->|Cari alternatif| R["Rencana B"]
  H -->|Pahami hasil| K["Bot Konsul AI"]
  B --> P["Pilih prodi"]
  R --> P
  P --> H
  H --> V["Validasi portofolio"]
  V --> S["Simulasi strategi"]
  S --> T["Roadmap"]
  T --> D
  D --> O["Kelola tautan orang tua"]
  O -->|Bagikan bila diinginkan| A["Orang tua membaca ringkasan"]
```

**Aturan tombol utama dashboard yang diusulkan** — tampilkan tindakan pertama yang relevan. Jika profil belum ada, tawarkan “Lengkapi profil”. Jika target kosong, tampilkan “Pilih prodi”. Jika hasil tersedia dan belum ditinjau, tampilkan “Lihat hasil zona”. Setelah itu, tampilkan langkah roadmap berikutnya. Bila semua selesai, tawarkan “Tinjau pilihan”. Status hasil sudah dibaca perlu dikonfirmasi sebelum dipakai sebagai kondisi.

| Halaman | Bagian yang disarankan dan keputusan berikutnya |
|---|---|
| `/prodi` | Pencarian → filter kampus dan jenjang → daftar beserta sumber dan tahun → hapus filter jika kosong. Bedakan melihat katalog dari menyimpan target. |
| `/masuk`, `/daftar`, `/lupa-sandi` | Tujuan formulir → isian dan pesan kesalahan dekat kolom → tindakan utama → kembali ke Masuk. Jelaskan kemampuan pemulihan yang tersedia. |
| `/privasi`, `/persetujuan` | Data yang disimpan → tujuan dan batas penggunaan AI → hak hapus → pilihan lanjut atau jelajahi prodi. |
| `/check-in`, `/profil`, `/pilih-prodi` | Tampilkan langkah 1–3 secara konsisten. Masing-masing berisi check-in pribadi, formulir akademik, lalu pencarian dan ringkasan target. Tampilkan status simpan sebelum berpindah. |
| `/hasil`, `/hasil/mandiri` | Target → perkiraan zona dan alasan per jalur → syarat dan konsekuensi kelulusan → sumber, tahun dan tautan resmi. Jika jalur tertutup, jelaskan penyebab dan alternatif. |
| `/bandingkan`, `/rencana-b` | Perbandingan memakai kriteria sejajar. Alternatif disertai alasan relevansi. Keduanya mengarah kembali ke pemilihan target. |
| `/portofolio`, `/simulasi` | Tampilkan urutan pilihan dan hasil validasi dahulu. Pada simulasi, pisahkan skenario lolos dan belum lolos beserta jalur yang masih tersedia. |
| `/roadmap`, `/konsul` | Roadmap menampilkan progres dan langkah berikutnya. Konsul menawarkan pertanyaan sesuai konteks dan penjelasan hasil dari server. AI tidak menghitung zona. |
| `/profil-akun`, `/pengaturan` | Keduanya memakai komponen yang sama. Gunakan satu entri menu “Pengaturan akun”. Pisahkan identitas, privasi, keluar, dan hapus akun dari profil akademik di `/profil`. |
| `/halaman-orang-tua`, `/ortu/[token]` | Siswa meninjau isi dan mengelola tautan. Penerima hanya membaca ringkasan yang dibagikan. Jika tautan tidak berlaku, arahkan penerima untuk meminta tautan baru. |

## 3. Admin dan batas akses

[Panel admin saat ini](src/components/admin/AdminDashboard.jsx) memiliki dua tab dan dua tautan. [Spesifikasi admin](docs/SPECS.md#3-alur-admin) memuat lingkup pengelolaan yang lebih luas.

```mermaid
flowchart TD
  A["/admin"] --> C{"Akses admin diterima?"}
  C -->|Tidak| X["Pesan akses dan tautan masuk"]
  C -->|Ya| G["Dashboard agregat"]
  G --> U["Aturan jalur"]
  U --> E["Ubah ambang rapor"]
  E --> Simpan{"Berhasil disimpan?"}
  Simpan -->|Ya| OK["Konfirmasi perubahan"]
  Simpan -->|Tidak| Err["Pesan kesalahan"]
  G -->|Tautan| P["/prodi · katalog publik"]
  G -->|Tautan| R["/roadmap · halaman siswa"]
```

- **Dashboard agregat** menampilkan angka kelompok. Jangan sediakan rincian yang mengarah ke identitas, nilai atau check-in per siswa.
- **Aturan jalur** sebaiknya menampilkan nilai tersimpan, sumber dan tahun, lalu ringkasan perubahan sebelum simpan. Jika gagal, pertahankan isian agar bisa diperbaiki.
- **Data prodi dan Langkah roadmap** saat ini membuka halaman di luar panel. Gunakan label “Lihat katalog prodi” dan “Lihat roadmap” jika memang dapat diakses. Jika admin tidak dapat membuka ruang siswa, sembunyikan tautan roadmap sampai tersedia tampilan yang sesuai.

## 4. Uji alur sebelum mengubah antarmuka

| Skenario | Tanda alur mudah dipahami |
|---|---|
| Pengunjung ingin mencari prodi tanpa akun | Bisa menemukan katalog dari beranda tanpa melewati formulir. |
| Siswa kembali setelah mengisi profil | Bisa memilih target tanpa mengulang profil. |
| Siswa melihat zona menantang | Bisa menjelaskan arti perkiraan dan menemukan alternatif tanpa merasa jalurnya otomatis tertutup. |
| Data belum tersedia atau gagal dimuat | “Data terbatas” dibedakan dari kegagalan memuat yang menawarkan “Coba lagi”. Angka nol hanya untuk hasil terukur. |
| Admin ingin memperbarui aturan | Bisa membedakan tab edit dari tautan baca dan mengetahui apakah perubahan tersimpan. |
