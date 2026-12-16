# Rencana Desain Beranda (Hero + CTA)

Turunan dari `docs/UX-RESEARCH.md` (riset UX) dan hasil `ui-ux-pro-max` untuk landing pendidikan.

Hasil pencarian design system: pola **Hero + Features + CTA**, gaya **Minimalism & Swiss**, syarat aksesibilitas `contrast-text-4.5`, `keyboard`, `visible-focus`, `reduced-motion`. Palet teal/amber dari tool tidak dipakai karena merek UniPath sudah navy biru; yang diambil polanya, bukan warnanya.

## 1. Yang sudah dikerjakan

| Bagian | Perubahan |
|---|---|
| `SiteHeader.jsx` | Tombol tema dan tombol menu tidak lagi punya latar putih saat di atas hero. Latar baru muncul setelah scroll 40 px, terang maupun gelap. |
| Hero h1 | `#0E2A4F` (terang) dan putih (gelap). Kata aksen `#0266B0` / `#8ED0FF`. Sebelumnya `#028DEE` di atas glyph biru, kontras jatuh. |
| Scrim hero | Opasitas radial dinaikkan (terang 0,96/0,84; gelap 0,93/0,68) supaya teks tidak bertabrakan dengan glyph ASCII. |
| Bukti sosial | "Anak SMA/SMK di Bali sudah cek peluang di sini" dan "SNBP, SNBT, Mandiri. Semua gratis." |
| `PublikFooter.jsx` | Tautan daftar dapat `min-h-6` (24 px, WCAG 2.5.8). |

## 2. Kenapa ASCII terasa diam

Tiga pembatas di `src/components/ui/GradientASCII.jsx`, semuanya sengaja:

1. `autoStart = false` → yang tampil poster statis sampai pointer masuk area hero (baris 498 dan 519-538).
2. `hematDaya` → layar ≤ 768 px, `prefers-reduced-motion`, atau CPU ≤ 4 inti tidak pernah animasi (baris 612-617).
3. Loop berhenti setelah `idleAfterMs = 3000` tanpa interaksi (baris 867-873).

Versi ReactBits berjalan terus. Kalau ingin mirip, ubah di pemanggilan hero: `autoStart` dan `idleAfterMs={60000}`. Biayanya TBT dan baterai; ini bertentangan dengan catatan di `docs/PERFORMA.md`. Belum diubah.

## 3. Rencana hero, tiga pilihan

Anti-slop yang dilarang di ketiganya: gradien ungu-biru generik, tumpukan glassmorphism, tiga kartu fitur beremoji, ikon stok berbeda gaya, dua CTA bersaing, teks tengah semua, animasi masuk serentak tanpa jeda.

**A. Editorial split (rekomendasi).**
Kiri: label kecil, h1 dua baris, satu kalimat penjelas, satu CTA solid + satu tautan teks. Kanan: satu foto besar 4:5 dengan bingkai tipis, bukan tiga kapsul. Bukti sosial jadi satu baris di bawah CTA. ASCII tetap di belakang, opasitas diturunkan di area teks. Alasan: satu fokus, hierarki jelas, tidak terasa template.

**B. Data-first.**
Kanan hero diganti kartu mini "cek cepat": dua isian (rapor, prodi) dan satu tombol. Hasil kecil muncul langsung di kartu. CTA utama jadi aksi di dalam kartu, bukan tombol terpisah. Alasan: nilai produk langsung terasa. Risiko: kartu di atas ASCII sulit dijaga kontras.

**C. Statement.**
Teks di tengah, lebar terbatas, satu CTA, tanpa foto. ASCII jadi satu-satunya visual. Paling murah dan paling cepat. Risiko: terasa kosong di desktop besar.

Ukuran: h1 50/38 px, sub 16/15 px, jarak antarelemen 16 px, satu CTA utama, tautan sekunder tanpa bingkai.

## 4. Rencana section CTA

Masalah sekarang: form email memakai `action="/daftar"` GET, jadi email tidak diproses, hanya diteruskan. Form terlihat seperti pendaftaran padahal bukan.

Dua opsi:

1. **Ganti form jadi satu tombol** "Buat akun gratis" + tautan "Sudah punya akun? Masuk". Jujur, satu aksi, hilang satu field. Paling murah.
2. **Pertahankan email** hanya kalau `/api/auth/daftar` benar-benar memakainya di halaman `/daftar`. Butuh kerja backend.

Rekomendasi: opsi 1.

Isi section: label kecil, h2 34/28 px, satu kalimat, satu tombol, satu baris penguat ("gratis, tanpa kartu kredit" hanya jika benar). Galeri foto di bawahnya dipertahankan, tapi 5 foto cukup 3; 5 membuat section jadi galeri, bukan CTA.

## 5. 21st.dev

Belum bisa dipakai: tidak ada MCP server terdaftar di lingkungan ini (`.opencode/` hanya berisi `skills`, tidak ada konfigurasi MCP). Komponen tidak bisa diimpor langsung. Kalau MCP ditambahkan, urutannya: hero → bukti → CTA.
