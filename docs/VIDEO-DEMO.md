# Naskah & Shotlist Video Demo UniPath

Untuk: Dika (rekam layar, sebelum 17 Des 2026). Acuan gambar statis: `docs/screenshots/`.
Produksi: https://unipath-gules.vercel.app — akun demo: `juri.demo@unipath.id` (kata sandi dari env tim, jangan ditampilkan).

Durasi target ±3–4 menit. Satu take per adegan, potong di editor.

| Waktu | Adegan (layar) | Aksi di layar | Narasi singkat |
|---|---|---|---|
| 0:00 | Beranda `/` | Scroll pelan hero → fitur → footer | "UniPath, pemandu jalur masuk PTN di Bali untuk 133 prodi UNUD, Undiksha, dan PNB." |
| 0:20 | `/prodi` | Cari "Informatika", filter UNUD | "Semua data publik bisa dilihat tanpa login, lengkap sumber & tahun datanya." |
| 0:40 | Cek zona cepat (`/prodi`) | Isi rapor 88, UTBK 620, pilih prodi, hitung | "Tanpa daftar pun siswa bisa simulasi cepat — hasilnya selalu berlabel perkiraan." |
| 1:00 | `/daftar` → `/masuk` | Daftar akun demo baru / masuk | "Registrasi hanya butuh email dan kata sandi. Data privat hanya milik pemilik akun." |
| 1:20 | `/persetujuan` → `/check-in` | Setujui F7, isi check-in 1–5 | "Check-in kesejahteraan bersifat non-diagnosis, dengan pesan dukungan yang menenangkan." |
| 1:40 | `/profil` | Isi rapor, TKA, subtes UTBK, eligible | "Nilai mentah tidak pernah dikirim ke AI — hanya pita kategorinya." |
| 2:00 | `/pilih-prodi` | Pilih SNBP 2, SNBT 4, Mandiri | "Validator menjaga aturan SNPMB: maksimal pilihan dan variasi provinsi." |
| 2:20 | `/hasil` | Tunjukkan zona Aman/Realistis/Menantang + Rencana B | "Zona deterministik dihitung server dari daya tampung & peminat resmi; AI hanya menjelaskan." |
| 2:45 | `/simulasi` | Jalankan skenario lolos SNBP | "Simulasi F3 menunjukkan efek lockout: lulus SNBP menutup SNBT dan Mandiri." |
| 3:05 | `/bandingkan` + `/rencana-b` | Bandingkan 2 prodi, buka saran serumpun | "Perbandingan berdampingan dan Rencana B serumpun selalu tersedia." |
| 3:25 | `/roadmap` | Centang berkas langkah | "Roadmap langkah demi langkah sampai hari pendaftaran." |
| 3:40 | `/halaman-orang-tua` → `/ortu/[token]` | Buat tautan, buka di tab penyamaran | "Orang tua menerima ringkasan hanya-baca yang bisa dicabut kapan saja." |
| 4:00 | `/konsul` | Tanya Bot Pathy soal zona | "Bot Konsul menjawab dari konteks anonim, tanpa nama, email, atau NISN." |
| 4:20 | `/dashboard` + `/admin` | Gulir dashboard siswa, lalu admin agregat | "Admin hanya melihat angka agregat anonim — bukan data individu siswa." |
| 4:40 | Beranda | Kembali ke hero | "UniPath — jalur masuk PTN yang terukur, jujur soal data, dan menenangkan. Terima kasih." |

Catatan rekaman:
- Mode gelap once (toggle) supaya juri lihat dukungannya; `prefers-reduced-motion` tidak perlu didemokan.
- Jangan tampilkan alamat email/NISN asli; pakai akun demo.
- Teks "perkiraan"/"data terbatas" sempat terlihat jelas (±1 detik) di adegan hasil — sesuai aturan jujur soal data.
