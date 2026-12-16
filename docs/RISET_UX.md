# Navigasi dan dasbor UniPath

## Temuan

- **Jakob’s Law.** Pengguna membawa ekspektasi dari situs yang sudah mereka kenal. Jakob Nielsen menyarankan mengikuti konvensi umum dalam penamaan, interaksi, dan susunan informasi. [Jakob Nielsen, End of Web Design](https://www.nngroup.com/articles/end-of-web-design/)
- **Navigasi konsisten.** WCAG 2.2 kriteria 3.2.3 tingkat AA mensyaratkan urutan relatif yang sama untuk navigasi yang berulang dalam satu kumpulan halaman, kecuali pengguna memulai perubahan. [W3C, Consistent Navigation](https://www.w3.org/WAI/WCAG22/Understanding/consistent-navigation.html)
- **Prioritas dasbor.** Microsoft menyarankan agar informasi terpenting mudah terlihat dan tampilan tetap ringkas. [Microsoft Learn, Tips for designing a great Power BI dashboard](https://learn.microsoft.com/en-us/power-bi/create-reports/service-dashboards-design-tips)

## Usulan penerapan

Usulan ini perlu diuji bersama pengguna UniPath. Pertahankan urutan menu yang berulang meski isi utama berganti. Misalnya, jika “Bandingkan” mendahului “Rencana B” di hasil zona, pertahankan urutan itu di dasbor siswa. [W3C, contoh penerapan](https://www.w3.org/WAI/WCAG22/Understanding/consistent-navigation.html)

| Halaman | Prioritas tampilan | Acuan produk |
|---|---|---|
| Beranda publik | Jelaskan fungsi UniPath dan batas perkiraan kelulusan. Tonjolkan “Mulai cek strategi” dan sediakan “Lihat data prodi” tanpa login. | [Alur siswa, langkah 1](SPECS.md#2-alur-siswa) |
| Dasbor siswa | Tampilkan langkah berikutnya sesuai progres, misalnya “Pilih target prodi” setelah profil lengkap. Setelah hasil tersedia, tampilkan label “perkiraan” bersama zona dan sediakan akses ke roadmap, perbandingan, Rencana B, serta check-in. | [Alur siswa, langkah 5–11](SPECS.md#2-alur-siswa) |
| Dasbor admin | Pisahkan perubahan check-in kelompok, pemakaian AI, dan trafik. Tampilkan periode pengukuran pada ringkasan. Batasi rincian pada angka agregat tanpa tautan ke profil siswa. | [Alur admin](SPECS.md#3-alur-admin) |
