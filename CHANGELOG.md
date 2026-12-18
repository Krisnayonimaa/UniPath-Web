# CHANGELOG.md — Riwayat perubahan

Format: tanggal, branch, lalu ringkasan. Baru di atas. Kategori: **Tambah**, **Ubah**, **Perbaiki**, **Hapus**.

## 2026-12-18 · main

- **Ubah** — Tipografi kembali ke Plus Jakarta Sans (SIL OFL 1.1) lewat `next/font/google`; Google Sans adalah font milik Google dengan lisensi tidak terbuka. Variabel CSS `--font-inter` yang menyesatkan diganti `--font-plus-jakarta` di `layout.js`, `globals.css`, dan `SplashScreen.jsx`.
- **Tambah** — README mencatat lisensi aset yang sebelumnya tersirat: avatar Inkfolk (MIT), kepemilikan logo UniPath dan maskot Pathy, ikon Lucide (ISC), logo lembaga di `public/images/sumber/`, serta sumber resmi `data/data_prodi.csv` dan `data/roadmap_langkah.csv` (snpmb.id, portal.snpmb.id, KIP Kuliah).
- **Perbaiki** — Baris duplikat `/graphify-out/` di `.gitignore` dihapus.
- **Ubah** — README dilengkapi untuk penilaian: tautan Live Demo, screenshot beranda, ringkasan seluruh fitur (termasuk alur 5 langkah, Parent View, Pathy, Refleksi/Guru BK), tech stack, struktur folder, cara instalasi dan pengujian, bagian Penggunaan Alat Bantu AI, serta Tim Pengembang.
- **Tambah** — `.env.example` melengkapi `NEXT_PUBLIC_APP_URL` dan variabel override endpoint AI agar sesuai pemakaian kode.
- **Hapus** — Rencana audit internal (`docs/AUDIT_PLAN.md`) dan artefak lokal alat AI (`.claude/`, `.agents/`, `.opencode/`, `graphify-out/`, `CLAUDE.local.md`, `skills-lock.json`) yang bukan bagian produk.
- **Perbaiki** — Rujukan font di `docs/system_Design.md` disamakan ke Plus Jakarta Sans (`--font-plus-jakarta`).

## 2026-12-17 · main

- **Hapus** — Catatan kerja internal tim yang bukan bagian produk: checklist tugas, aturan kerja, rencana performa, catatan riset navigasi, usulan alur, dan naskah video demo. README, `docs/PERFORMA.md`, dan komentar kode tidak lagi merujuk berkas itu.
- **Perbaiki** — Zona gagal dihitung untuk 19 dari 133 prodi ("Maksimal 40 karakter."): batas `kode_prodi` di `src/lib/validasi/portfolio.js` dinaikkan ke 180 dengan pesan "Kode prodi terlalu panjang."; kode terpanjang hasil seed 66 karakter. Test memvalidasi seluruh 133 kode dari `data/data_prodi.csv`.
- **Perbaiki** — Memilih 3–4 prodi S1 di `/pilih-prodi` tidak lagi memblokir hitung zona: pembagian otomatis (`bagiPilihanJalur` di `src/lib/zona/validator.js`) hanya memasukkan prodi ke SNBT bila susunannya tetap sah. Kartu "Pilihanmu" menampilkan jenjang, penanda SNBT, dan aturan SNBT 2027 (3 pilihan: maks. 2 S1, wajib D3 bila ketiganya vokasi; 4 pilihan: 1–2 S1 dan minimal 1 D3; D4 tidak dihitung sebagai D3).
- **Perbaiki** — Bot Konsul: label balasan AI tetap "Pathy" dan sumbernya "SNPMB (peminat 2025, daya tampung 2026)", bukan "API Resmi SNPMB 2026" yang tampil dua kali. Tombol kamera dihapus dan lampiran dibatasi ke catatan teks (.txt, .csv, .md, .json) karena gambar memang tidak dibaca AI demi privasi.
- **Perbaiki** — Halaman terang menjadi bawaan dengan `color-scheme: only light` di `:root` (mencegah auto-dark browser); toggle gelap tetap memakai `.dark`.
- **Ubah** — Teks publik tanpa nuansa lomba: label sub-tema/SDG di beranda, footer "dibuat untuk TECHCOMFEST 2027", dan label Masalah/Solusi/Dampak diganti. Pesan tautan orang tua tidak aktif kini netral. Fallback sumber "API Resmi SNPMB 2026" di lib zona, `/api/prodi`, dan model `Prodi` diganti keterangan data yang benar.

## 2026-12-17 · satria/rapikan-repo

- **Hapus** — Berkas kerja lokal yang tidak dipakai aplikasi (`graphify-out/` 884 KB, catatan rencana, salinan juknis mentah) dan `public/images/siswa/` (20 SVG lama yang tidak dipakai kode; hero memakai `siswa-v2`, aslinya tetap di riwayat git `9ed68ce`). Pola berkas ini masuk `.gitignore`.
- **Ubah** — Aturan kerja tim dipindah ke folder `docs/`; `next.config.mjs` memakai `agentRules: false` agar `next dev` tidak menulis berkas lokal editor ke root repo.
- **Perbaiki** — Dokumen dan komentar yang masih menyebut VPS (`docs/DEPLOY.md`, `ARCHITECTURE.md`, `DATABASE.md`, `PLAN-100-PSI.md`, `quota-guard.js`, `must-fix.test.js`) kini sesuai produksi Vercel; rujukan mati ke `docs/HERO_AUDIT.md`, `siswa-v2/grounded/`, dan `figma-sheet.svg` di `docs/system_Design.md` dan `TASKS.md` dibuang.

## 2026-12-17 · main

- **Perbaiki** — Celah ilustrasi hero saat animasi berjalan: anchor lama hanya rata saat diam, sementara hop -26 px, bob, dan rotasi mengangkat artwork. Ditambahkan bleed statis 32 px yang terklip di divider dan anchor dihitung ulang saat resize; SVG, durasi/kurva/transform animasi, tinggi hero, dan section lain tetap utuh. Pengukuran raster + DOM selama 24 detik per viewport menghasilkan gap 0 px pada 960 sampel.

- **Perbaiki** — Ilustrasi bawah hero tidak lagi memiliki padding bawah SVG yang berbeda-beda: viewBox dan tinggi intrinsik 20 aset dipangkas mengikuti batas artwork termasuk stroke (siswa-13 mengikuti mask). Wrapper meratakan gambar ke bawah tanpa margin/padding dan offset dasar +1 px dihapus. Path, warna, mata, proporsi, serta semua parameter dan logika animasi tetap utuh.

- **Ubah** — Hero memakai 20 SVG final Figma yang transparan dengan prefix ID s01–s20; mata siswa-18 dipulihkan dari bentuk mata siswa-17. Aset asli tetap utuh. Perubahan komponen hanya mengganti path /images/siswa/ menjadi /images/siswa-v2/; animasi, CSS, tata letak, struktur komponen, dan logika bawaan tetap sama.

- **Tambah** — Bagian "Atribusi & Pustaka UI" di `README.md`: daftar berkas yang mengambil pola dari 21st.dev, React Bits, dan shadcn/ui, asal `hero-kerumunan.jsx` (referensi terbuka "cold-email-crowd-hero", URL belum terverifikasi; gaya siswa mengikuti Open Peeps CC0), serta lisensi pustaka npm dari `package.json` tiap paket.
- **Perbaiki** — Pesan validasi bawaan Zod kini berbahasa Indonesia ringkas (`src/lib/validasi/zod-id.js`, misalnya "Wajib diisi.", "Minimal 2 karakter.", "Format email belum tepat.", "Maksimal 4 pilihan."). Sebelumnya pesan seperti "Invalid input: expected object, received null" tampil ke pengguna. Pesan khusus di schema, logika validasi, dan status 400 tidak berubah; kasus lain jatuh ke locale `id` milik Zod. Test `zod-id.test.js`.
- **Perbaiki** — Batas validasi `POST /api/zone/calculate`: pilihan SNBP maks 2, SNBT maks 4 (SNPMB 2027), Mandiri maks 6 (sama dengan batas prodi incaran di UI), `nama_prodi` maks 160 karakter, `kode_prodi` maks 40. Sebelumnya array tanpa batas dan string 200 KB lolos lalu tersimpan. Data production dicek: 3 portofolio, tidak ada yang melebihi batas. Test `a3-a13-batas.test.js`.
- **Tambah** — Metadata SEO: `metadataBase` (dari `NEXT_PUBLIC_APP_URL`, default `https://unipath-gules.vercel.app`), Open Graph dan Twitter card, `robots.txt` (blokir `/api/`, `/admin`, dan rute siswa; `/ortu/` sengaja tidak diblokir agar `X-Robots-Tag: noindex` tetap terbaca), `sitemap.xml` (beranda, `/prodi`, `/daftar`, `/masuk`, `/privasi`), dan OG image 1200×630 (`opengraph-image.js`) yang di-prerender menjadi PNG statis saat build.
- **Perbaiki** — Rate limit tambahan: `PUT /api/profile` 120/jam per siswa (longgar karena tiap centang roadmap memanggil PUT), `DELETE /api/share-parent` 30/jam per siswa, dan `GET /api/share-parent/[token]` 300 akses/15 menit per IP plus 20 token salah/15 menit per IP. Hanya token salah yang dihitung ketat, jadi banyak orang tua atau juri di satu Wi-Fi tetap bisa membuka tautan sah.
- **Tambah** — Halaman 404 berbahasa Indonesia (`src/app/not-found.js`) dengan Pathy dan tombol "Ke beranda" / "Ke dashboard". Sebelumnya production menampilkan "404: This page could not be found" bawaan Next.
- **Perbaiki** — Proteksi brute-force login. Selain batas per IP+email (5/15 menit), kini hanya percobaan *gagal* yang dihitung per email (10/15 menit, menahan tebakan dari banyak IP) dan per IP (30/15 menit, menahan password spraying). Login yang benar tidak menambah hitungan, jadi banyak juri/peserta di satu Wi-Fi tidak ikut terkunci. Fungsi baru `isRateLimited` membaca batas tanpa menambah hitungan. Test `login-limit.test.js`.
- **Perbaiki** — Tautan halaman orang tua tidak boleh diindeks mesin pencari: `/ortu/[token]` memakai `robots: noindex, nofollow` dan header `X-Robots-Tag`, `Referrer-Policy: no-referrer`; `/api/share-parent/[token]` juga `Cache-Control: private, no-store`. Akses langsung lewat tautan sah tidak berubah. Sengaja tidak memakai `robots.txt` karena crawler yang diblokir tidak bisa membaca `noindex`.
- **Perbaiki** — `npm audit` bersih (sebelumnya 1 critical `cross-spawn`, 4 moderate `minimatch`). `shadcn` (CLI, hanya `shadcn/tailwind.css` yang dipakai saat build) dipindah ke `devDependencies`, lalu `npm audit fix` tanpa `--force`; Next, React, Mongoose, dan Zod tidak berubah versi.
- **Perbaiki** — Akses pertama `/prodi` lambat (≈2,1 detik saat cold start) karena `connection()` memaksa halaman dinamis di setiap request. `ambilProdiSaatRequest` kini hanya menunda ke waktu request bila `MONGODB_URI` tidak ada saat build (Docker) atau DB gagal saat prerender; di Vercel `/prodi`, `/pilih-prodi`, `/bandingkan`, dan `/rencana-b` di-prerender dengan revalidate 1 jam (tag `prodi`).
- **Perbaiki** — Sinkronisasi teks 2027: roadmap SNBT kini memuat langkah masa sanggah keikutsertaan UTBK 7–11 Mei 2027 (`rm072`, urutan rm026–rm028 bergeser), dua langkah KIP Kuliah (`rm004`, `rm016`) menyebut sasaran DTSEN maksimum Desil 4 serta portal kip-kuliah.kemdiktisaintek.go.id dan dtsen-form.bps.go.id, jumlah langkah roadmap di landing dan metadata menjadi 72. Label sumber "SNPMB 2026"/"API Resmi SNPMB 2026" di halaman orang tua dan portofolio diganti "SNPMB · peminat 2025, daya tampung 2026", dan label "aturan 2025" pada kesesuaian mapel TKA menjadi "acuan Kepmendikdasmen 102/M/2025". Perubahan CSV roadmap baru tampil setelah enam `kode_langkah` tersebut di-upsert ke MongoDB (logika sama dengan `seedRoadmap` di `scripts/seed.js`).
- **Perbaiki** — Microcopy prioritas hasil audit UX: tips Check-in tidak lagi mengklaim jawaban memengaruhi jalur (zona tetap dihitung mesin deterministik); tips Pathy di Hasil Zona menyebut zona dihitung sistem, bukan Pathy, dan menunjuk "Kenapa zona ini muncul?"; FAQ Bot Konsul kini menjawab data apa yang dibaca AI (pilihan prodi, zona, kategori pita nilai, tanpa angka rapor/skor UTBK) dan FAQ check-in tanpa klaim "tanpa stres"; heading landing "Tiga langkah, lima menit." diganti karena angka lima menit tidak bersumber; "Portofolio pilihan" menjadi "Portofolio pilihan prodi" agar tidak tertukar dengan portofolio seni/olahraga. Panel "Konteks yang dikirim ke AI" di `/konsul` disesuaikan dengan isi `buildAiContext`.
- **Perbaiki** — Pemeriksa label keketatan kini juga menangkap format `(label = …)`, `(label *…*)`, `(pita: …)`, dan persentase bertanda tebal (`**9.8 %**`). Prompt Bot Konsul membedakan zona peluang prodi (Aman / Realistis / Menantang) dari pita nilai rapor/UTBK (Kuat / Sedang / Kurang), karena bot sempat menyebut zona Informatika UNUD sebagai "Sedang". Test A20.
- **Perbaiki** — Pemeriksa label keketatan mengenali tanda hubung Unicode (U+2010–U+2013) yang dipakai model, misalnya "Moderat‑ketat". Sebelumnya label benar seperti itu bisa terbaca sebagai "Moderat" dan berubah menjadi "Moderat-ketat‑ketat".
- **Perbaiki** — Bot Konsul melabeli keketatan Informatika UNUD 9,8% dan 12,68% sebagai "longgar" (data: Moderat-ketat). Server kini memeriksa label keketatan yang menempel pada persentase keketatan (`koreksiLabelKeketatan` di `src/lib/ai/index.js`) dan menggantinya dengan `keketatan_pita` dari data tanpa memotong kalimat. Perbandingan relatif ("lebih longgar dibanding SNBP", "cukup ketat") dan persentase yang bukan keketatan tidak disentuh. Test A17–A19.
- **Perbaiki** — Bot Konsul menyarankan portofolio "untuk menambah nilai" SNBT pada Informatika UNUD. Prompt kini menegaskan portofolio SNBP 2027 maupun SNBT 2027 hanya wajib untuk prodi seni dan/atau olahraga, dan melarang menyebut atau menyarankan portofolio untuk prodi lain; prestasi opsional SNBP dibedakan dari portofolio. Test A16.
- **Tambah** — Pemeriksa angka di server (`saringAngkaKarangan` di `src/lib/ai/index.js`). Setiap angka di jawaban model dicocokkan dengan DATA SISWA, `JUKNIS_2027`, dan pesan siswa; kalimat berisi angka tanpa dasar (misal "nilai rapor ≥ 80%" atau "skor UTBK ≥ 650", yang masih muncul di production walau dilarang prompt) dibuang sebelum dikirim dan di-cache. Penomoran daftar, rujukan urutan (pilihan 2, Babak 3), dan tahun 2025–2027 tetap lolos; daftar dinomori ulang. Bila sebagian besar jawaban terbuang, server memakai panduan deterministik (`alasan_fallback: angka_tidak_terverifikasi`). Test A14–A15.
- **Ubah** — Indikator tunggu Bot Konsul (drawer dan `/konsul`) kini bertahap: "Pathy sedang mengecek data prodi & Juknis 2027…" → "Membandingkan zona dan keketatan pilihanmu…" → "Menyusun analisis untukmu…", dengan ikon Pathy berdenyut dan kilau lembut. Animasi mati saat `prefers-reduced-motion`, warna eksplisit untuk light/dark, dan timer dibersihkan saat jawaban tiba.
- **Perbaiki** — Bot Konsul menyamakan rapor dengan TKA ("nilai rapor (TKA)") dan menebak mapel pendukung ("biasanya Matematika & Fisika atau Kimia") walau datanya kosong. Prompt kini membedakan rapor (komponen seleksi SNBP) dari nilai TKA Kemendikdasmen (syarat wajib eligible SNBP 2027), dan hanya boleh menyebut mapel pendukung yang ada di `tka_mapel_disarankan`; bila kosong, bot menyatakan mapel pendukung ditetapkan tiap PTN dan mengarahkan ke snpmb.id. Test A13 mengunci aturan ini.
- **Perbaiki** — Bot Konsul salah membaca arah keketatan (menyebut SNBP Informatika UNUD 9,8% "lebih longgar" daripada SNBT 12,68%). Prompt kini menjelaskan rumus keketatan = daya tampung ÷ peminat × 100% dan bahwa persentase lebih kecil berarti lebih ketat; konteks AI mengirim `keketatan_pita` (Ketat / Moderat-ketat / Moderat / Longgar beserta rasionya) menggantikan kategori mentah.
- **Ubah** — `JUKNIS_2027` dikunci ke fakta resmi SNPMB 2027 (Permendiktisaintek No. 3/2026) dan KIP Kuliah 2027 (Inpres No. 4/2025, Permendiktisaintek No. 2/2026): kuota jalur PTN BLU/Satker dan PTNBH, jadwal lengkap SNBP dan UTBK-SNBT (termasuk akun sekolah, unduh kartu, masa sanggah UTBK, unduh sertifikat), aturan pilihan SNBP 1/2 prodi dan SNBT 1–2 bebas/3–4 kombinasi, rincian soal UTBK, serta prioritas, pertimbangan khusus, dan syarat eligible KIP Kuliah berbasis DTSEN. Test A12 mengunci isi ini.
- **Perbaiki** — Bot Konsul mengarang angka dan salah fakta jalur (contoh di production: "skor ≈90–95% dari nilai tertinggi UTBK" untuk SNBP, dan "4 sub-tes IPA" di UTBK). Aturan 4 system prompt kini melarang setiap angka (persentase, skor, passing grade, skor minimum, kuota, peluang) yang tidak tertulis di DATA SISWA atau aturan resmi; bila tidak ada, bot menjawab "data tidak tersedia" atau "belum ada data resmi". Ditambah larangan mengaitkan SNBP dengan skor UTBK.
- **Ubah** — Acuan SNPMB 2027 di `JUKNIS_2027` dilengkapi agar sama dengan UI dan `docs/PRD.md`: syarat SNBP (rapor, nilai TKA wajib, maksimal 2 prodi dengan aturan seprovinsi, kuota akreditasi A 40%/B 30%/C 20% + 5% e-Rapor, lockout SNBT dan Mandiri), syarat SNBT (lulusan 2025–2027, maksimal 4 prodi), dan susunan UTBK 2027 (TPS 4 subtes + Literasi Ilmu Pengetahuan, Literasi Bahasa Inggris, Penalaran Matematika; tanpa Saintek/Soshum). Label subtes PPU dan LBE di profil dan radar disamakan dengan nama resmi. Test A11 mengunci isi prompt ini.
- **Perbaiki** — Kontras dark theme: latar terang yang belum dipetakan (`#F8FAFC`, `#F1F5F9`, `#F5F5F5`, `#F7FAFD/70`, `#E8F4FF/70`, `#E2E8F0`, `#DCE6F2`) kini berubah gelap. Kartu Babak 2/3 terkunci di Simulasi, kartu langkah "Selesai" dan item Daftar berkas di Roadmap, header dan baris tabel Bandingkan (zebra dihapus, garis pemisah halus), serta checkbox tercentang di Halaman Orang Tua (latar aksen biru transparan, teks putih) diberi varian `dark:` sendiri.
- **Perbaiki** — Efek hover yang mati di dark theme. Aturan pengganti warna di `globals.css` tidak berlapis sehingga mengalahkan `hover:bg-*`, `hover:text-*`, dan `hover:border-*`; kini hover terang dipetakan ke warna gelap. Tombol "Perbarui refleksi" dan "Buka pilihan untuk dibahas" di Dashboard juga mendapat perubahan garis saat hover dan `cursor-pointer`.
- **Perbaiki** — Tombol melayang "Tanya Bot Konsul" tidak lagi menutupi aksi terakhir halaman: slot sticky dibuat setinggi nol dan `<main>` siswa diberi ruang bawah `pb-20`/`md:pb-24`.
- **Ubah** — Copy Rencana B diganti dari kalimat motivasi klise ke penjelasan lugas tentang prodi alternatif yang persaingannya lebih longgar.
- **Ubah** — Bot Konsul: data siswa dipindah ke pesan sistem sebagai rujukan, pesan user dikirim sebagai teks biasa (sebelumnya JSON berisi pertanyaan + seluruh data, sehingga model cenderung merangkum data). System prompt mewajibkan balasan singkat untuk sapaan. Sapaan pembuka ("hello pathy", "hai kak") dijawab instan tanpa memanggil model. Rute pertanyaan standar kini mulai dari Groq (tercepat), lalu Gemma, OpenRouter, dan Hydrogen; pesan lanjutan tidak lagi otomatis dianggap kompleks.
- **Ubah** — Ritme splash diperlambat ke 3,5 detik dalam empat fase: masuk 0–750 ms (logo, Pathy, judul, bilah bertahap dengan `cubic-bezier(0.22, 1, 0.36, 1)`), progres 750–2550 ms (melambat di 65–85%), tahan di 100% sampai 2950 ms, lalu memudar 550 ms. Durasi hanya ditulis di konstanta `SplashScreen.jsx` dan dibaca CSS lewat `--masuk`, `--progres`, `--keluar`. Timer keluar memperhitungkan animasi yang sudah berjalan sebelum hydration. Dengan reduced motion splash tampil diam 850 ms lalu memudar 250 ms.
- **Hapus** — Parameter `kecepatan`/`--tempo` splash dan override splash di `globals.css` (logo memantul 520 ms dan aturan keluar) yang menimpa ritme di atas.
- **Perbaiki** — Seed avatar Inkfolk lama yang diturunkan dari `username` dimigrasi ke seed netral (`scripts/migrate-legacy-avatars.mjs`, sudah dijalankan di database production), dan fallback `username` sebagai seed avatar dihapus dari API akun, masuk, profil, `PengaturanAkun`, dan `SiswaNav` (`b9cc9bc`).

## 2026-12-17 · performa-katalog

- **Perbaiki** — Hero tidak lagi membuat clone/pencerminan, bobbing, atau lompatan. Kini enam karakter unik desktop/tiga ponsel berganti per halaman dan telapak menempel divider. Dua puluh master Figma dan SVG badan penuh memakai rig semantik; mata peci dan siswa 17 dipulihkan, lengan/sleeve 03/14/15 dibersihkan, siswa udeng memakai kamen. Gerak Motion hanya pada tubuh atas/kepala/mata, dengan reduced motion dan ID SVG per instance.

- **Perbaiki** — Batalkan seluruh rig/geometri buatan dan karakter 21–24. Siswa-v2 kembali dari salinan asli dengan hanya fill/pattern seragam serta penghapusan garis hidung tambahan. Seluruh koordinat yang tersisa, outline, pose, warna kulit/aksesori, urutan layer, dan viewBox asli dipertahankan. Sheet dibangun ulang; hero kembali ke rasio setengah badan dengan URL versi baru.

- **Ubah** — Ilustrasi siswa hero dikerjakan dan diperiksa pada file Figma baru, lalu 20 SVG diekspor ke siswa-v2: 6 harian, 4 batik, 2 pramuka, 2 almamater, 2 kotak-kotak, 2 olahraga, 1 Paskibra, 1 PDH. Pose asli dipertahankan, bawahan/sepatu dan tangan pada crop dilengkapi, bidang mask duplikat siswa 13 dihapus. Ditambahkan figma-sheet.svg, rasio badan penuh, versi URL cache, serta pemilihan seragam berbeda dari tetangga terdekat saat penempatan.

- **Ubah** — Hero memakai 20 pose siswa asli dengan variasi putih-abu, batik, pramuka, jaket angkatan, warna kulit dan aksesori; stroke dirapikan, viewBox diberi ruang aman, dan mask pemotong torso siswa 13 dihapus. URL aset v2 diberi versi cache. Idle/hover memakai CSS transform, berhenti di luar viewport, dan menghormati perubahan reduced motion.

- **Perbaiki** — Rencana B menerima daftar prodi dari server seperti Pilih prodi dan Bandingkan, tidak lagi mengambilnya di browser. `ensureProdi` dihapus dari `SiswaDataProvider`, dan tes `prodi-perf` kini juga menjaga `/rencana-b`.

## 2026-12-16 · performa-katalog

- **Ubah** — Progres roadmap tersimpan di akun (`Profile.roadmap_selesai`) lewat `PUT /api/profile`; progres lama di localStorage dipindahkan otomatis sekali. Dashboard menampilkan langkah roadmap berikutnya sesuai jalur dan PTN pilihan.
- **Perbaiki** — Tombol Tanya Bot Konsul berhenti di atas footer, kartu Refleksi singkat terisi rincian skor, dan menu aktif di beranda mengikuti seksi yang dilihat.
- **Ubah** — Splash beranda diperlambat dan kecepatannya berparameter: `kecepatan` di `SplashScreen` (bawaan 0.7, 1 = kecepatan lama, 0.5 = dua kali lebih lambat). Semua durasi dan jeda di `splash-screen.css` dikali `--tempo`; lama tampil dan penutupan ikut menyesuaikan.
- **Ubah** — Hero: siswa kini 20–25 di desktop (8–11 di ponsel), tersebar di 3 baris dengan jarak minimum agar tidak menumpuk. Parameter ada di `KEPADATAN` (`hero-kerumunan.jsx`). Dasar gambar siswa menempel tepi bawah hero, tidak melayang.
- **Ubah** — Kerumunan hero tidak lagi menumpuk: jumlah siswa di panggung acak 1–15 (maks 8 di ponsel) dan berganti tiap 4–8 detik. Siswa tampil setengah badan utuh, dasar gambar dekat tepi bawah panggung.
- **Ubah** — Tanya-jawab di hero diacak tanpa pengulangan dan kini 6 pasangan yang jawabannya cocok dengan zona (pertanyaan siswa, jawaban UniPath, balasan siswa).
- **Hapus** — Pathy tidak lagi berjalan di kerumunan siswa hero beranda. Kerumunan hanya berisi siswa SMA. Logika `pathy` di `hero-kerumunan.jsx` dibuang (posisi, ukuran, pemilihan sorotan).
- **Perbaiki** — Katalog menampilkan 20 prodi pertama dengan pencarian pada seluruh hasil. Dashboard dan katalog kini membaca koleksi roadmap dan prodi secara terpisah. Dashboard memuat roadmap bersamaan dengan profil dan check-in.

## 2026-12-16 · main

- **Ubah** — Kerumunan hero beranda kini berisi 20 siswa SMA berseragam (`public/images/siswa`) dan Pathy. Siswa digambar sebagai vektor dengan AI Figma mengikuti gaya Open Peeps dan palet UniPath. Berkas peeps lama dihapus.
- **Ubah** — Ilustrasi `/daftar`, `/lupa-sandi`, dan `/verifikasi` diganti siswa SMA bersama Pathy.
- **Ubah** — Semua halaman memakai Pathy gaya rajut. `maskot-burung.svg` dan `maskot-rayakan.svg` dihapus.
- **Ubah** — Splash bergerak: Pathy melompat masuk lalu melambai, judul muncul per kata, dan layar menutup membentuk lingkaran. Ditulis dengan CSS agar mulai sebelum JavaScript termuat.
- **Perbaikan** — Muat ulang beranda tidak lagi menampilkan kedipan biru splash yang sudah dilihat.
- **Perbaikan** — Header beranda di Vercel dirender sebagai halaman biasa lalu berganti saat hidrasi (React error #418), karena server membaca rute `/index`. `SiteHeader` kini menyamakan `/index` dengan `/`.
- **Ubah** — Maskot Pathy di splash memakai gaya boneka rajut (wol biru, visor gelap, mata pie-cut). Sumber: component set `maskot/Pathy rajut` di Figma, 44 varian pose dan gerak, diekspor ke `public/images/pathy/` sebagai SVG berlatar transparan.
- **Tambah** — Halaman `/splash` dari frame Figma "00a Splash screen" (mobile, tablet, desktop): gradasi biru, logo, maskot Pathy, bilah progres, lalu pindah ke beranda. Tampil sekali per sesi tab di awal beranda (`SplashAwal`) dan tetap bisa dibuka di `/splash`.
- **Perbaiki** — Foto galeri beranda tidak lagi terpotong: kartu memakai rasio 4:3 (bukan tinggi tetap), posisi gambar condong ke atas agar kepala utuh, dan foto "Menuju kampus tujuan" dipotong ulang agar wajah terlihat.
- **Ubah** — Teks footer ditulis ulang agar lebih lugas.
- **Ubah** — Footer didesain ulang: logo dan keterangan di kiri, tiga kolom tautan di kanan yang muncul dari kabur saat digulir, catatan data di bawah. Pita arsir dihapus.
- **Ubah** — Kalimat di bawah hero muncul kata demi kata dari kabur dan frasa "bukan data siswa sungguhan" serta "perkiraan" disorot (`BlurHighlight`).
- **Ubah** — Foto badge hero dan lima kartu galeri diganti foto siswa SMA di Indonesia dari Unsplash (webp), kredit di `docs/KREDIT_FOTO.md`. Nama dan label palsu di badge dihapus; foto tetap berlabel ilustrasi.
- **Ubah** — CTA beranda menjadi judul besar tanpa kotak dengan satu tombol utama. Di desktop, panah putus-putus mengikuti kursor dan menunjuk tombol "Buat akun gratis" (`PanahCta`); tidak tampil di layar sentuh atau saat gerak dikurangi.
- **Ubah** — FAQ beranda memakai akordeon tanpa garis tepi (baris berupa kartu berlatar warna): ikon plus/minus, isi dua kolom dengan topik terkait, dan tombol ke halaman yang sesuai di tiap jawaban. Kartu "Masih ada pertanyaan?" dihapus.
- **Perbaiki** — Cincin kotak Pathy di hero tidak lagi terpotong, kerumunan siswa menyentuh tepi bawah hero di desktop dan ponsel, dan keterangan ilustrasi pindah ke bawah hero agar terbaca.
- **Ubah** — FAQ beranda (`FaqPemandu`) menjadi akordeon di tengah tanpa JavaScript, dengan ajakan ke Bot Konsul. Pencarian dan akordeon lama (`scroll-faqaccordion`) dihapus.
- **Ubah** — CTA "Gratis untuk siswa Bali" menjadi panel ajakan di tengah dengan tombol "Coba tanpa akun" dan "Buat akun gratis". Formulir email dihapus dari beranda. Galeri foto pindah ke bawah CTA dengan satu foto besar dan empat foto kecil, diberi keterangan ilustrasi.
- **Ubah** — Footer publik, siswa, admin, dan orang tua memakai `FooterPanel` yang sama: logo dan tautan di tengah, pita arsir selebar layar, lalu keterangan tahun data.
- **Ubah** — Hero beranda dirancang ulang: judul di tengah dan panggung kerumunan siswa beranimasi (`hero-kerumunan`, dimuat lazy, berhenti saat di luar layar, patuh `prefers-reduced-motion`). Ilustrasi diberi keterangan bukan data sungguhan. Tambah dependensi `motion` untuk animasi.
- **Ubah** — Susun ulang beranda, dashboard siswa, dan dashboard admin agar sumber data, langkah siswa, dan statistik agregat lebih mudah ditemukan.
- **Perbaiki** — Sesi yang sah kembali memuat data siswa dan admin. Periode dashboard admin tampil sebelum ringkasan agregat.
- **Perbaiki** — Jaga kontras navigasi, arahkan menu ke bagian beranda yang tepat, pertahankan poster ASCII saat WebGL belum siap, dan terapkan tema gelap pada halaman yang masih memakai warna tetap.

## 2026-12-16 · aturan-snpmb-2027

- **Ubah:** aturan seleksi memakai SNPMB 2027 (`default_2027`, `src/lib/zona/defaults.js`): SNBT menerima lulusan 2025–2027, `tahun_lulus` bawaan profil 2027, kode aturan di loader, admin, dan seed ikut `default_2027`. Dokumen `docs/PRD.md` diganti dengan PRD 2027.
- **Tambah:** profil punya `sekolah.riwayat_lulus_snbp` (`null | 2025 | 2026 | 2027`) dan form "Pengaturan lanjutan" punya pilihan tahun lulus serta riwayat SNBP. Riwayat 2025/2026/2027 menutup SNBT; riwayat 2027 juga menutup Mandiri.
- **Perbaiki:** SNBP tertutup untuk tahun lulus selain 2027. Validator SNBT menolak 4 pilihan tanpa prodi akademik. Roadmap SNBP/SNBT nasional memakai tanggal 2027 (Mandiri tetap referensi 2026). Label "SNPMB 2026" yang menyesatkan diganti; daya tampung 2026 dan peminat 2025 tetap diberi label tahun aslinya.
- **Catatan rilis:** akun lama bertahun lulus 2026 (bawaan lama) harus memilih tahun lulus 2027 di Pengaturan lanjutan agar SNBP terbuka. Jalankan `node scripts/seed.js` (dengan `MONGODB_URI` di environment) agar roadmap 2027 masuk database.

## 2026-12-15 · rencana-b-cari-cadangan

- **Tambah:** `/rencana-b` (`RencanaBView.jsx`) punya bagian "Pilih cadanganmu sendiri": siswa mencari prodi dari 133 prodi lalu menyimpannya ke portofolio SNBT dengan tombol dan pesan yang sama seperti saran sistem. Zona prodi pilihan sendiri dihitung server setelah disimpan.

## 2026-12-15 · perbaikan-rencana-b

- **Perbaiki:** tombol "Simpan ke portofolio" di `/rencana-b` (`RencanaBView.jsx`) kini menampilkan pesan sukses/gagal langsung di kartu yang diklik (termasuk "Slot SNBT penuh" dengan tautan ke Portofolio), status "Menyimpan…" muncul benar, dan rasio keketatan saran cadangan tidak lagi selalu tertulis "data terbatas".

## 2026-12-15 · perbaikan review PR #6

- **Perbaiki:** `PilihTargetProdi.jsx` tidak lagi menimpa pilihan SNBP/SNBT/Mandiri yang sudah tersimpan; pilihan lama tetap di jalurnya dan prodi baru mengisi slot kosong.
- **Perbaiki:** `POST /api/zone/calculate` tidak menyimpan hasil simulasi "lolos SNBP" (F3) sebagai hasil zona asli, sehingga `/hasil` dan tautan orang tua tetap menampilkan hasil nyata. `SimulasiStrategiView.jsx` juga menyimpan hasil skenario di state halamannya sendiri, bukan di `SiswaDataProvider`.
- **Perbaiki:** teks "Tidak sekarang" di `/persetujuan` tidak lagi menyebut akun tidak dibuat; siswa diarahkan ke Pengaturan untuk menghapus akun.

## 2026-12-15 · perbaikan-navigasi

- **Perbaiki:** siswa yang sudah punya hasil zona tidak lagi kehilangan sidebar saat membuka `/profil`, `/pilih-prodi`, atau `/check-in` dari Dashboard (`SiswaNav.jsx`); header onboarding hanya untuk siswa baru.
- **Ubah:** menu siswa dikelompokkan (Utama, Strategi, Bantuan) dan mendapat item "Pilih prodi"; Dashboard menampilkan satu tombol "Langkah berikutnya" dari daftar progres.

## 2026-12-15 · audit/review (perbaikan ponytail-audit)

- **Perbaiki (Fase 1 Must fix):** rate limit (login, daftar, preview zona, batas AI per siswa) kini disimpan di MongoDB (`rate_limits`, update atomik + TTL index) sehingga berlaku lintas instance Vercel; `PUT /api/profile` menolak simpan bila persetujuan F7 belum ada dan `consent_f7: true` tidak dikirim; isi gambar lampiran Bot Konsul tidak lagi dikirim ke AI (foto rapor/kartu memuat nama & NISN). Test A9 dan `getClientIp` diperbarui.
- **Perbaiki (Fase 2 Should fix):** hapus akun menghapus data siswa dulu baru akun (tidak ada data yatim bila gagal di tengah); peran (`student`/`admin`) dibaca dari DB, bukan dari token; daftar ganda bersamaan membalas 409, bukan 500; `GET /api/checkin` menyertakan check-in SEBELUM pertama walau riwayat >200; satu `toUserJson` menggantikan 5 salinan; test sesi kini menguji perilaku (`isSessionCurrent`), `tests/fase3.test.js` (cek teks) dihapus; komponen FAQ mati di `reactbits.jsx` dihapus (−269 baris).
- **Ubah (Fase 3 Nice to have):** tautan orang tua memakai data prodi dari cache `getCachedZoneData()`; satu `getClientIp` untuk login dan preview zona.

## 2026-12-15 · satria/performa-beranda-100

- **Perbaiki (Fase 3 performa):** `GET /api/checkin` dibatasi 200 catatan terbaru; `requireSession`/`requireStudent`/`requireAdmin` kini meneruskan user ramping tanpa `password_hash`, sehingga `GET /api/profile` tidak query user yang sama dua kali. Rate-limit tetap keputusan `shortcut:` per proses. Test `tests/fase3.test.js`, total 37/37 lulus.
- **Perbaiki (Fase 2 performa):** batas total rantai Bot Konsul default turun 20.000 → 12.000 ms, selaras `.env.example`; override `AI_TOTAL_TIMEOUT_MS` tetap dihormati. Test `tests/ai-timeout.test.js`, total 36/36 lulus.
- **Perbaiki (Fase 1 performa):** data publik untuk mesin zona (`Prodi`, `MapelPendukungTka`, `AturanJalur`) kini dibaca lewat `getCachedZoneData()` (`"use cache"`, `cacheTag("prodi")`) di `POST /api/zone/preview` dan `/api/zone/calculate`; profil dan hasil zona pengguna tetap tidak di-cache. Baseline produksi preview ±5,2 s (Fase 0); test `tests/zone-cache.test.js`, total 35/35 lulus, build sukses.
- **Perbaiki (Must fix & Nice to have review):** statistik publik menghitung `role:'student'` (sebelumnya `'siswa'`, selalu 0); token sesi bisa dicabut saat logout (`revokeSessionToken`) dan token akun terhapus ditolak di `requireSession` (cek user ada di DB); `requireStudent` kini wajib peran `student` (403 untuk admin); seed demo/juri wajib `DEMO_USER_PASSWORD`/`JURI_DEMO_PASSWORD` dari env (tanpa fallback hardcoded, token ortu juri dibuat acak); rate-limit login per email (header IP bisa dipalsukan) & daftar baru dibatasi 5×/15 menit; kunci tanggal agregat memakai `Asia/Makassar`; komponen mati `AuthShell`/`AuthForm`/`KodeOtp` dihapus (−212 baris). Test: `tests/must-fix.test.js`, total 33/33 lulus.
- **Perbaiki (Should fix review):** matcher proxy kini menutup semua rute siswa (`/bandingkan`, `/check-in`, `/konsul`, `/persetujuan`, `/pilih-prodi`, `/rencana-b`, `/roadmap`); halaman `/verifikasi` & lupa sandi tidak lagi menjanjikan email yang tidak dikirim backend (ditandai "belum aktif", diarahkan ke guru BK/admin); batas in-memory rate-limit & kuota AI ditandai `shortcut:` per proses; tambah `tests/should-fix.test.js` (27/27 tes lulus).
- **Perbaiki:** kontras WCAG 2.2 AA di tiga halaman (axe-core 4.13): hapus `opacity-90` pada kartu terkunci `/simulasi` (teks 4,24–4,46:1), `#0277CF` → `#0266B0` pada tautan `/privasi` (4,41:1), latar tombol aktif grafik `#5B7CFA` → `#4462D6` di `/dashboard` (3,68:1). Sekarang 8 rute bersih.
- **Tambah:** hasil regresi `docs/TEST_PLAN.md` bagian G — 15 Des, diukur di produksi (Z/V 25/25 tes otomatis, P1–P9, A1–A2/A4, U1–U6, K1–K5). Dua butir terbuka: A3 (batas AI 25 pesan/jam, bukan pesan ke-11) dan K4 (perangkat/jaringan lain).

- **Deploy:** produksi `unipath-gules.vercel.app` diperbarui; PSI produksi median 100/100/100/100 mobile dan desktop (3 run, satu run 98). PR #28 ke `main`.
- **Tambah:** hasil akhir di `docs/PERFORMA.md` — **100/100/100/100 pada mobile dan desktop** (median 3 run), dari baseline 61/60. Kunci terakhir: poster LCP memakai aset 480 px (10–12 KiB) dengan `next/image preload`, dua kapsul samping kembali lazy, dan animasi WebGL hanya aktif saat pointer masuk hero.

- **Perbaiki:** LCP mobile 1,4 s → 2,3 s → dikejar ≤1,2 s dengan memindahkan poster ASCII ke HTML awal (`gradient-ascii-poster` + media query), karena sebelumnya poster baru dipasang setelah hidrasi. Elemen LCP sebelumnya `indo-student-2.jpg` yang `loading="lazy"` kini `loading="eager"` + `fetchPriority="high"`. Hasil PSI preview: **Performance 99, TBT 20 ms** (baseline 61 dan 16.360 ms).
- **Ubah:** `BlurText`, `LogoLoop`, dan `Reveal` dipindah ke `src/components/ui/reveal.jsx` sebagai Server Component murni CSS (11 subtree tidak lagi ikut hidrasi); `reactbits.jsx` me-re-export agar konsumen lama tidak berubah.
- **Tambah:** poster statis `public/images/hero/ascii-poster-{light,dark}.jpg` (720 px, ±35 KiB) hasil render frame asli, dipakai pada layar ≤768 px, CPU ≤4 inti, dan `prefers-reduced-motion` — tampilan ASCII tetap ada tanpa biaya WebGL.
- **Perbaiki:** kontras teks kecil untuk target Accessibility 100: `text-white/85` dan `/90` menjadi putih penuh, label kecil `#0277CF` menjadi `#0266B0`, pill `Belum bisa dihitung` `#64748B` menjadi `#475569`, host LogoLoop menjadi `#475569`, dan `opacity-80` pada tautan LogoLoop dihapus.

- **Tambah:** `docs/PLAN-100-PSI.md`, rencana mencapai 100% PageSpeed Insights untuk beranda (baseline PSI 15 Des: Performance 61 mobile / 60 desktop, Accessibility 96, Best Practices 100, SEO 100).
- **Perbaiki:** `GradientASCII.jsx` tidak lagi menjalankan loop WebGL selamanya. Loop berhenti setelah intro dan 3 detik tanpa interaksi (`idleAfterMs`), hanya canvas yang terlihat yang menginisialisasi WebGL (varian `display:none` dilewati), draw dibatasi 30 fps dengan DPR maksimal 1,5, serta layar kecil/CPU sedikit/`prefers-reduced-motion` cukup merender satu frame statis. Ini menangani penyebab utama TBT 16.360 ms di PSI (20 long task dari chunk GradientASCII).
- **Ubah:** `CountUp` menulis angka langsung ke DOM dan `SpotlightCard` menggambar sorotan lewat style dengan throttle rAF, keduanya tanpa `setState` per frame/mousemove; `FadeContent` membatasi delay 150 ms dan durasi 350 ms. `BlurText` tidak diubah karena sudah berbasis animasi CSS.

## 2026-12-14 · main

- **Ubah:** `/roadmap` (`RoadmapView.jsx`) kini memakai timeline stepper vertikal bergaya shadcn, segmented pill tabs, progress bar langkah & checklist berkas tersimpan di `localStorage`, serta filter `Hanya yang belum selesai`.
- **Ubah:** `/simulasi` (`SimulasiStrategiView.jsx`) didesain ulang menjadi papan permainan strategi 3 babak (SNBP → UTBK-SNBT → Mandiri) dengan penguncian cabang otomatis dan kartu hasil skenario langsung.
- **Tambah:** komponen reusable `Slider` (`src/components/ui/slider.jsx`) bergaya shadcn/ui dengan bar progres aktif dan dukungan keyboard/touch.
- **Ubah:** `/check-in` (`CheckinAwal.jsx`) dan form refleksi di `DashboardSiswa.jsx` kini memakai slider interaktif 1–5 beserta label bahasa manusiawi (bukan kotak angka atau `<select>`).
- **Ubah:** tata letak `DashboardSiswa.jsx` didesain ulang menjadi Bento Grid 12 kolom dengan ring progres, panel Arahan Pathy & Insight, kartu peluang terakhir, refleksi singkat, serta grafik analitik.
- **Ubah:** `/hasil` (`HasilZonaView.jsx`, `GlassBoxBreakdown.jsx`, `WhatIfSlider.jsx`) memakai segmented pill tabs, kartu Bento, dan penyegaran teks Humanizer tanpa jargon kaku.
- **Tambah:** halaman khusus `/halaman-orang-tua` (`HalamanOrangTuaView.jsx`) agar menu **Halaman orang tua** tidak lagi mengarah ke `/pengaturan`.
- **Ubah:** app-shell statis (`lg:h-dvh lg:overflow-hidden`) pada `SiswaNav.jsx` dan `AdminDashboard.jsx` agar sidebar tetap diam dan hanya area konten yang digulir.
- **Ubah:** optimasi failover Bot Konsul AI (langsung pindah tier lebih cepat saat `503`/timeout) serta penyegaran gaya bahasa sehari-hari dan penanganan fallback intent spesifik.

## 2026-12-14 · satria

- **Tambah:** unggah foto profil custom via ImageKit CDN (`POST /api/account/avatar`, `src/lib/imagekit.js`) di `/profil-akun` & `/pengaturan`, sekaligus hapus foto lama saat ganti/hapus akun (privasi F7).
- **Ubah:** selaraskan avatar acak Inkfolk ke mode `style=folk` latar `#F7FAFD`, serta hapus font lama `public/fonts/fredoka-one-latin.woff2`.
- **Ubah:** seluruh tipografi situs (judul `<h1>`/`<h2>`, subjudul, paragraf, kalimat, tombol, dan FAB Bot Konsul) kini memakai **Google Sans** di `layout.js` dan `globals.css` tanpa `Fredoka One` agar lebih mudah dibaca.
- **Ubah:** Bot Konsul AI (`src/lib/ai/index.js`, `src/app/api/ai/konsul/route.js`) memakai rantai fallback multi-provider (`gemma-4-31b-it` Google AI Studio -> `openai/gpt-oss-120b` & `qwen/qwen3.8-27b` Groq -> `nvidia/nemotron-3-ultra:free` & `openrouter/free` OpenRouter -> template deterministik) dan kuota dinaikkan menjadi 25 pesan/jam per `user:<uid>`.
- **Ubah:** percepat durasi animasi UX (`src/app/globals.css`), cache daftar prodi dan roadmap di `SiswaDataProvider.jsx`, serta ganti tipografi tombol/CTA dari `font-heading` ke `font-sans` Google Sans agar bebas bayangan *faux-bold*.
- **Tambah:** avatar profil dinamis Inkfolk (MIT) berbasis gender (`L`/`P`) pada `User`, registrasi `/daftar`, mini-card profil di bawah sidebar `SiswaNav.jsx` menggantikan item Pengaturan, dan halaman gabungan `/profil-akun` & `/pengaturan`.

## 2026-12-13 · satria

- **Ubah:** seluruh visualisasi grafik (`RadarSubtesUtbk.jsx`, `CheckinTrendChart.jsx`) kini memakai primitive **shadcn/ui Charts** (`src/components/ui/chart.jsx`) dengan mode default *Range Bar* modern, palet soft *Nordic Pastel*, dan perbaikan jarak label 390px; serta akordeon *Glass-Box* di tab *Cek Zona Cepat* (`CekZonaCepat.jsx`).
- **Tambah:** skrip seed akun demo khusus juri `scripts/seed-juri.js` (`juri.demo@unipath.id` lengkap profil 7 subtes, portofolio SNBP/SNBT/Mandiri, 2 check-in, dan tautan `/ortu/...`).
- **Ubah:** `GET /api/share-parent/[token]` dan `OrtuView.jsx` kini menampilkan badge Akreditasi, rentang UKT/semester, kartu *"3 Pertanyaan Diskusi Sehat untuk Orang Tua"*, serta tombol *"Cetak / Simpan PDF"* dengan `@media print` di `src/app/globals.css`.
- **Tambah:** penjelasan *Glass-Box* matriks 3×3 (`GlassBoxBreakdown.jsx`) dan simulasi *What-If* server-side (`WhatIfSlider.jsx`) di `/hasil`; grafik nyata Recharts `RadarSubtesUtbk.jsx` (7 subtes UTBK) dan `CheckinTrendChart.jsx` (tren check-in F6) di `/dashboard` dan `/hasil`; serta input opsional 7 subtes UTBK di `/profil` (`ProfilWireframe.jsx`).
- **Hapus:** komponen uji dummy `src/components/StressTrendChart.jsx` karena digantikan grafik nyata dari database.
- **Tambah:** tab "Cek zona cepat (tanpa daftar)" di `/prodi` (`src/components/publik/CekZonaCepat.jsx`), skema validasi `src/lib/validasi/preview.js`, endpoint stateless `POST /api/zone/preview` dengan rate limit per IP tanpa simpan PII, dan unit test `tests/zone-preview.test.js`.
- **Ubah:** `ProdiExplorer.jsx` kini menampilkan filter Rumpun/Fakultas, dropdown Urutkan, pill rasio keketatan (%), akreditasi, rentang UKT/semester, serta panel detail expandable (perbandingan kuota SNBP vs SNBT, syarat khusus, dan tautan portal PTN resmi).
- **Ubah:** refactor penuh seluruh shell dan halaman agar sesuai desain Figma 1:1 (sidebar kiri `#123B70` di ruang siswa dan admin, logo UniPath resmi, footer landing 4 kolom & footer ringkas, `ZoneBadge` pil + aksen kiri kartu, tip Pathy, layar `01`–`18` lengkap) tanpa mengubah backend/API/database.

## 2026-12-12 · satria

- **Tambah:** halaman siswa (`/profil`, `/dashboard`, `/roadmap`, `/pengaturan`), halaman orang tua hanya-baca (`/ortu/[token]`), dan dashboard admin agregat (`/admin`) yang seluruhnya terhubung ke MongoDB Atlas.
- **Ubah:** `GET /api/profile` ikut mengembalikan `portfolio` tersimpan; halaman `/masuk` mengarahkan siswa ke `/dashboard`.
- **Tambah:** layar `15` Data publik 133 prodi di `src/app/(publik)/prodi/page.js` dan `src/components/publik/ProdiExplorer.jsx` (filter PTN, jenjang S1/D4/D3, tab SNBP/SNBT, pencarian, rasio keketatan dengan ikon + teks, sumber & tahun data) terhubung ke `GET /api/prodi`.
- **Ubah:** `AuthForm.jsx`, `daftar/page.js`, dan `masuk/page.js` kini terhubung langsung ke `POST /api/auth/daftar` dan `POST /api/auth/masuk` dengan pesan galat validasi ramah.
- **Ubah:** tombol utama kedua di Landing (`src/app/(publik)/page.js`) dan navigasi `SiteHeader.jsx` diarahkan ke `/prodi`.
- **Perbaiki:** `README.md` ditulis ulang dalam UTF-8 dengan panduan lokal, tech stack, dan peta dokumen.
- **Tambah:** fondasi backend di `src/lib/` (`db.js`, 10 model Mongoose di `src/lib/models/`, skema validasi Zod di `src/lib/validasi/`, auth `bcryptjs` + cookie `httpOnly` HMAC-SHA256, rate limit, `src/proxy.js`, modul AI + filter PII + fallback template di `src/lib/ai/`).
- **Tambah:** mesin zona deterministik (`src/lib/zona/`) lengkap dengan pita rapor/UTBK, keketatan, matriks zona, cek mapel TKA, validator SNBP/SNBT, simulasi lockout F3, Rencana B, dan aturan SMBJM CBT Undiksha.
- **Tambah:** 13 Route Handlers API di `src/app/api/` (`/api/auth/*`, `/api/account`, `/api/prodi`, `/api/profile`, `/api/zone/calculate`, `/api/checkin`, `/api/share-parent`, `/api/share-parent/[token]`, `/api/ai/konsul`, `/api/admin/aggregates`, `/api/admin/public-data`).
- **Tambah:** skrip seed `scripts/seed.js` + data resmi di `data/` (`data_prodi.csv` 133 prodi & `roadmap_langkah.csv` 71 baris) sudah diimpor ke MongoDB Atlas beserta akun demo.
- **Tambah:** unit test otomatis `tests/zona.test.js` dan `tests/pii-fallback.test.js` (14/14 lulus: Z1–Z13, V1–V6, P5, A1–A4) serta verifikasi integrasi live P1–P9 terhadap MongoDB Atlas.

## 2026-12-11 · satria

- **Tambah:** halaman publik sebelum login di route group `src/app/(publik)/`: Landing (`/`), Masuk (`/masuk`), Daftar (`/daftar`), Lupa kata sandi (`/lupa-sandi`), Verifikasi email (`/verifikasi`), dan Akun siap (`/konfirmasi`). Isi mengikuti Figma 00b–00f dan 01, warna memakai token Navy Kompas.
- **Tambah:** komponen `src/components/publik/` (`SiteHeader`, `SiteFooter`, `AuthShell`, `AuthForm`).
- **Hapus:** halaman uji shadcn di `src/app/page.js`, diganti Landing. `StressTrendChart.jsx` tetap ada, belum dipakai.
- **Catatan:** form auth belum terhubung ke backend. `AuthForm` hanya pindah ke langkah berikutnya, dan tombol Google serta "Kirim ulang" dinonaktifkan sampai endpoint siap.

## 2026-12-10 · satria

- **Ubah:** token warna di `src/app/globals.css` kini memakai palet "Navy Kompas" dari Figma (paint style `Unipath / *`), menggantikan abu-abu bawaan shadcn. Tambah token `gold`, `success`, `warning`, `danger`, `neutral`, `primary-hover`, dan `disabled`.
- **Ubah:** font utama menjadi Plus Jakarta Sans (`src/app/layout.js`).
- **Perbaiki:** `--font-sans` di `globals.css` merujuk ke dirinya sendiri sehingga `font-sans` tidak pernah aktif.
- **Ubah:** `page.js` dan `StressTrendChart.jsx` memakai token (`bg-background`, `text-muted-foreground`, `border-border`, `bg-card`, `text-card-foreground`, `--chart-1`) menggantikan warna `slate` dan hex hardcode.

## 2026-11-25 · satria

- **Perbaiki:** `layout.js`: judul "UniPath", deskripsi, dan `lang="id"`. `StressTrendChart.jsx`: `text-slade-800` menjadi `text-slate-800`, nama zona dummy menjadi Aman, Realistis, Menantang.
- **Tambah:** struktur dokumen proyek: `TASKS.md`, `CHANGELOG.md`, dan `docs/` (`PRD.md`, `SPECS.md`, `ARCHITECTURE.md`, `DATABASE.md`, `TEST_PLAN.md`, `DEPLOY.md`).
- **Ubah:** aturan kerja tim kini memuat konteks UniPath, peta dokumen, dan aturan kerja.

## Sebelum 2026-11-25 · krisna → main

- **Tambah:** setup shadcn/ui dengan komponen tombol dan kartu.
- **Tambah:** komponen uji grafik `StressTrendChart.jsx` dengan data dummy (Recharts).
- **Tambah:** setup awal Next.js 16 dengan JavaScript dan Tailwind 4.

## Bug yang diketahui, belum diperbaiki

- `README.md` berenkode UTF-16 dan hanya berisi judul.
- Demo VPS berjalan dengan `next dev`, bukan build produksi.
