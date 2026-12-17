# System Design & Component Gallery — UniPath

Dokumen ini menjadi katalog terpusat untuk seluruh **alur halaman**, **section**, **token & utilitas `globals.css`**, **42 komponen UI siap panggil**, **grafik**, **aset (font, ikon, SVG)**, **API & mesin logika**, **galeri screenshot verifikasi**, serta **hasil audit arsitektur & UX** pada aplikasi **UniPath** (*TECHCOMFEST 2027 — Sub-Tema 3: Smart Lifestyle & Digital Wellbeing*).

---

## 0. Indeks Cepat Rute & Bagian

| Rute | Layout / Bagian | Komponen Utama |
|---|---|---|
| `/` | [Layout 01](#layout-01--beranda-) | `LandingPage`, `SiteHeader`, `SiteFooter` |
| `/prodi` | [Layout 02](#layout-02--eksplorasi-133-prodi--sandbox-coba-hitung-zona-prodi) | `ProdiExplorer`, `CekZonaCepat` |
| `/masuk`, `/daftar`, `/lupa-sandi` | [Layout 03a–03c](#layout-03a--masuk-akun-masuk) | `KrisnaAuthView` |
| `/verifikasi`, `/konfirmasi` | [Layout 03d–03e](#layout-03d--verifikasi-kode-otp-verifikasi) | `VerifikasiPage` (halaman statis), `KonfirmasiPage` |
| `/persetujuan`, `/check-in` | [Layout 04a–04b](#layout-04a--persetujuan-privasi-f7-persetujuan) | `PersetujuanData`, `CheckinAwal` |
| `/profil`, `/pilih-prodi` | [Layout 05–06](#layout-05--profil-akademik-berlabel-jalur-profil) | `ProfilWireframe`, `PilihTargetProdi` |
| `/hasil`, `/hasil/mandiri` | [Layout 07a–07b](#layout-07a--hasil-zona-3-jalur-glass-box--what-if-hasil) | `HasilZonaView`, `GlassBoxBreakdown`, `WhatIfSlider`, `SkemaMandiriView` |
| `/portofolio`, `/roadmap`, `/bandingkan`, `/rencana-b` | [Layout 08–11](#layout-08--portofolio-pilihan-per-jalur-portofolio) | `PortofolioView`, `RoadmapView`, `BandingkanProdiView`, `RencanaBView` |
| `/dashboard`, `/simulasi`, `/konsul` | [Layout 12, 16, 18](#layout-12--dashboard-siswa-grafik-shadcnui--check-in-dashboard) | `DashboardSiswa`, `RadarSubtesUtbk`, `CheckinTrendChart`, `SimulasiStrategiView`, `BotKonsulDrawer` |
| `/profil-akun`, `/pengaturan`, `/halaman-orang-tua` | [Layout 13](#layout-13--profil-akun-avatar-privasi-f7--tautan-orang-tua-profil-akun--pengaturan) | `PengaturanAkun`, `HalamanOrangTuaView` |
| `/ortu/[token]`, `/admin` | [Layout 17 & 14](#layout-17--halaman-orang-tua-read-only--cetak-pdf-ortutoken) | `OrtuView`, `AdminDashboard` |

---

## 1. Referensi Lengkap `src/app/globals.css`, Tipografi, Ikon & Aset

### A. Token Warna `src/app/globals.css` (`:root` ↔ Tailwind v4 Class)

Seluruh token didefinisikan di `:root` dan dipetakan lewat `@theme inline` pada [`src/app/globals.css`](../src/app/globals.css). *(Catatan: blok `.dark` adalah bawaan shadcn dan belum diaktifkan — aplikasi berjalan di mode terang).*

| Kelompok | CSS Variable (`:root`) | Hex | Tailwind Class Siap Panggil | Pemakaian |
|---|---|---|---|---|
| Kanvas & Teks | `--background` / `--foreground` | `#F7FAFD` / `#123B70` | `bg-background` / `text-foreground` | Kanvas lembut & teks utama Navy Kompas |
| Kanvas Dashboard | — (hex langsung) | `#F4F7FB` | `bg-[#F4F7FB]` | Latar `/dashboard`, sedikit lebih gelap dari `#F7FAFD` agar kartu putih terpisah jelas |
| Garis & Bayangan Kartu Siswa | — (hex langsung) | `#CBD5E1` | `border border-[#CBD5E1] bg-white shadow-[0_1px_3px_rgba(18,59,112,0.06)]` | Kartu di `DashboardSiswa`, kedua grafik, `AlurLanjutBar`, dan Panduan Hasil Zona. Garis pemisah di dalam kartu tetap `#D5DEE9` |
| Kartu & Popover | `--card` / `--card-foreground` | `#FFFFFF` / `#123B70` | `bg-card` / `text-card-foreground` | Permukaan kartu & modal (`popover` identik) |
| Aksi Utama | `--primary` / `--primary-foreground` | `#0277CF` / `#FFFFFF` | `bg-primary` / `text-primary` / `text-primary-foreground` | Tombol utama, link, garis aksen |
| Hover Utama | `--primary-hover` | `#0266B0` | `hover:bg-primary-hover` | Hover tombol utama |
| Sekunder & Aksen | `--secondary` / `--accent` | `#E8F4FF` / `#123B70` | `bg-secondary` / `bg-accent` / `text-secondary-foreground` | Kartu ringkasan & banner informatif |
| Sekunder Netral | `--muted` / `--muted-foreground` | `#EDF0F3` / `#6B6B6B` | `bg-muted` / `text-muted-foreground` | Teks deskripsi & badge netral |
| Garis & Fokus | `--border` / `--input` / `--ring` | `#D5DEE9` / `#028DEE` | `border-border` / `border-input` / `ring-ring` | Garis kartu 1px, border form, focus ring |
| Nonaktif | `--disabled` | `#E6EAF0` | `bg-disabled` | Latar kontrol nonaktif |
| Gold | `--gold` / `--gold-foreground` | `#D2A24E` / `#8A6420` | `bg-gold` / `text-gold-foreground` | Indikator nav aktif (teks di atasnya `#123B70`) |
| Sukses / Aman | `--success` / `--success-foreground` | `#E2F3E9` / `#216947` | `bg-success` / `text-success-foreground` | Status berhasil & feedback positif |
| Peringatan | `--warning` / `--warning-foreground` | `#FFF0CF` / `#85520F` | `bg-warning` / `text-warning-foreground` | Banner peringatan / lockout |
| Bahaya | `--danger` / `--danger-foreground` / `--destructive` | `#F8E9E6` / `#934B3C` | `bg-danger` / `text-danger-foreground` / `bg-destructive` | Galat validasi & aksi hapus akun |
| Netral | `--neutral` / `--neutral-foreground` | `#EDF0F3` / `#4A5A6B` | `bg-neutral` / `text-neutral-foreground` | Pill netral & metadata sekunder |
| Sidebar Siswa | `--sidebar` / `--sidebar-foreground` | `#123B70` / `#C9D8EA` | `bg-sidebar` / `text-sidebar-foreground` | Latar & teks sidebar kiri `SiswaNav` |
| Sidebar Aktif | `--sidebar-primary` / `--sidebar-primary-foreground` | `#D2A24E` / `#123B70` | `bg-sidebar-primary` / `text-sidebar-primary-foreground` | Item menu aktif di sidebar |
| Sidebar Hover & Garis | `--sidebar-accent` / `--sidebar-border` / `--sidebar-ring` | `#0266B0` / `#0277CF` / `#D2A24E` | `bg-sidebar-accent` / `border-sidebar-border` / `ring-sidebar-ring` | Hover, divider, dan fokus sidebar |
| Grafik (`:root` & Nordic Pastel) | `--chart-1..5` | `#0277CF`, `#028DEE`, `#216947`, `#85520F`, `#6B6B6B` | `var(--chart-1)` .. `var(--chart-5)` | Token grafik dasar; grafik UTBK/Check-in memakai Nordic Pastel yang digelapkan satu tingkat (`#2F8687`, `#4462D6`, `#C9634F`) |

### B. Skala Radius & Tipografi (`src/app/layout.js` & `src/app/globals.css`)

- **Font Utama (`--font-inter`, `font-sans`, `font-heading`):** 100% **Google Sans** (`Google_Sans` via `next/font/google`, bobot `400, 500, 600, 700`). Aturan dasar di `@layer base`: `html { @apply font-sans; }` dan `h1.font-heading, h2.font-heading { font-weight: 700; letter-spacing: -0.02em; }`.
- **Font Monospace (`--font-geist-mono`, `font-mono`):** `ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace`.
- **Skala Border Radius (`--radius: 0.625rem` = `10px`):**

| Token | Rumus | Nilai | Class Tailwind |
|---|---|---|---|
| `--radius-sm` | `calc(var(--radius) * 0.6)` | `6px` | `rounded-sm` |
| `--radius-md` | `calc(var(--radius) * 0.8)` | `8px` | `rounded-md` |
| `--radius-lg` | `var(--radius)` | `10px` | `rounded-lg` (standar kartu `rounded-[10px]`) |
| `--radius-xl` .. `--radius-4xl` | `* 1.4`, `* 1.8`, `* 2.2`, `* 2.6` | `14px`, `18px`, `22px`, `26px` | `rounded-xl`, `rounded-2xl`, `rounded-3xl`, `rounded-4xl` |

### C. Kelas Utilitas, Animasi & Aturan Global (`src/app/globals.css`)

| Selector / Class | Perilaku & Durasi | Cara Panggil / Catatan |
|---|---|---|
| `.ux-fade-up` | `uxFadeUp` 130ms (`translateY(4px) -> 0`, `opacity 0 -> 1`) | Pasang di `<section className="ux-fade-up ...">` pembungkus halaman |
| `.ux-scale-in` | `uxScaleIn` 120ms (`scale(0.985) -> 1`, `opacity 0 -> 1`) | Untuk modal, dialog konfirmasi, banner alert, atau kartu kosong |
| `.ux-drawer-in` | `uxDrawerIn` 150ms (`translateX(10px) -> 0`, `opacity 0 -> 1`) | Untuk `BotKonsulDrawer` & menu mobile admin |
| `.ux-slide-over` | `uxSlideOver` 240ms (`translateX(100%) -> 0`), aktif saat `<dialog open>`; halaman di belakang dikunci lewat `html:has()` | Drawer menu mobile/tablet `SiswaNav` |
| `.splash .splash-logo` & `.splash[data-keluar='true']` | Logo masuk 520ms kurva pegas `cubic-bezier(0.34, 1.56, 0.64, 1)`; keluar 350ms `opacity 1 -> 0`, `scale 1 -> 1.03` | Menimpa `splash-screen.css`; hanya aktif bila pengguna tidak meminta gerak dikurangi |
| `.ux-hover-lift` | `translateY(-2px)` + `box-shadow: 0 8px 20px rgba(18,59,112,0.1)` (160ms, termasuk `scale` dan `border-color`) | Pasang di kartu interaktif (`RencanaBView`, `HasilZonaView`, `DashboardSiswa`) |
| `transition-all duration-200 ease-out active:scale-[0.99]` | Tombol dan tautan mengecil 1% saat ditekan | Utilitas Tailwind, tanpa library. Dipakai di `DashboardSiswa` & `AlurLanjutBar` |
| `.ux-stagger` | Anak ke-1..4 otomatis `uxFadeUp` delay `15ms / 30ms / 45ms / 60ms` | Pasang di parent grid/list (`<div className="ux-stagger grid ...">`) |
| `.dark .recharts-*` | Teks sumbu dan label grafik `#C9D8EA`, pita target transparan 10%, latar batang `#173659` | Otomatis untuk semua grafik Recharts di mode gelap |
| `.no-print` | Disembunyikan (`display: none !important`) saat `@media print` | Untuk tombol aksi cetak & elemen kontrol pada `OrtuView` |
| `select` (global) | `appearance: none`, `padding-right: 2.5rem`, ikon panah `#123B70` di kanan `0.75rem` | Otomatis aktif di seluruh `<select>` (di luar `@layer` agar tidak tertimpa `px-*`) |
| `input[type="search"]` | Menyembunyikan tombol clear bawaan WebKit (`-webkit-search-cancel-button`) | Otomatis aktif di kolom pencarian |
| `@media (prefers-reduced-motion: reduce)` | Mematikan animasi `.ux-fade-up`, `.ux-scale-in`, `.ux-drawer-in`, `.ux-slide-over`, `.ux-stagger`, `.ux-hover-lift`, gerak splash, dan geseran indikator tab. `RollingNumber` langsung menampilkan angka akhir | Otomatis untuk aksesibilitas OS |
| `@media print` | Margin `14mm`, sembunyikan `header/footer/nav/.no-print`, latar `#fff`, `break-inside: avoid` | Mendukung **Cetak / Simpan PDF** di `/ortu/[token]` |

### D. Status `ZoneBadge.jsx` & Pola Aksen Garis Kiri Kartu

Seluruh status zona memakai [`ZoneBadge.jsx`](../src/components/siswa/ZoneBadge.jsx) (`ZoneBadge`, helper `getZoneAccentClass(zona)` untuk garis aksen, dan `getZoneSoftClass(zona)` untuk blok lembut). Pill memakai `ring-1 ring-inset ring-current/20` agar tepinya terlihat di atas putih. Ukuran: `md` (bawaan) dan `lg`:

| Status (`zona`) | Pill Latar (`pillCls`) | Pill Teks & Ikon (`iconBgCls`) | Aksen Kartu (`accentCls`) | Ikon Lucide |
|---|---|---|---|---|
| `Aman` | `#E4F3EA` | `#1D7347` | `bg-[#1D7347]` | `Check` |
| `Realistis` | `#EAF0FD` | `#2456D3` | `bg-[#2456D3]` | `Compass` |
| `Menantang` | `#FCEDE2` | `#A84B14` | `bg-[#A84B14]` | `AlertTriangle` |
| `Tertutup` | `#F8E9E6` | `#934B3C` | `bg-[#934B3C]` | `Lock` |
| `Jalur tertutup` | `#ECEEF2` | `#555D6B` | `bg-[#555D6B]` | `Lock` |
| `Data terbatas` | `#ECEEF2` | `#555D6B` | `bg-[#555D6B]` | `Info` |

**Pola standar kartu beraksen garis kiri** (dipakai di `RencanaBView`, `HasilZonaView`, `CekZonaCepat`, `DashboardSiswa`): parent memakai `relative overflow-hidden rounded-[10px] border border-[#D5DEE9] bg-white p-5 pl-6` dengan strip `<div aria-hidden className={cn('absolute inset-y-0 left-0 w-1', getZoneAccentClass(zona))} />`. *(Catatan: `BandingkanProdiView.jsx` memakai variasi `border-l-4 border-l-[#0277CF]`).*

### E. Aset SVG (`public/images/`)

| `public/images/siswa-v2/grounded/siswa-01..20.svg` | Aset hero badan penuh dari 20 master Figma unik. ViewBox bersama 0 0 240 527.6943359375, telapak pada batas bawah tanpa padding. Rig semantik head/eyes/torso/arm-left/arm-right/legs/shoes; ID diberi namespace saat dipakai inline. `HeroStudent.jsx` dan `hero-student-assets.js` merender enam siswa desktop/tiga ponsel per halaman, tanpa clone/pencerminan. Audit: `docs/HERO_AUDIT.md`. |


| Berkas | Fungsi / Pemakaian |
|---|---|
| `public/images/logo-unipath.svg` | Wordmark mode terang (`SiteHeader`, `SiswaNav` mobile) |
| `public/images/logo-unipath3.svg` | Wordmark mode gelap (`SiswaNav` sidebar `#123B70`, `AdminDashboard` sidebar) |
| `public/images/pathy/pathy-*.svg` | Maskot Pathy gaya boneka rajut, 44 pose dan gerak, latar transparan, 300×310 (Figma: `maskot/Pathy rajut`). `pathy-halo-melambai-1/2.svg` dipakai `SplashScreen.jsx` |
| `public/images/pathy/ikon-*.svg` | Pathy potongan rapat untuk ukuran kecil: kartu tips, drawer konsul, masuk, dan kerumunan beranda |
| `public/images/siswa-v2/siswa-01..20.svg` | Refactor fill-only, 17 Desember 2026. Sumber mutlak: salinan asli `public/images/siswa/siswa-01..20.svg`. Tidak ada koordinat baru, perubahan stroke, penambahan anatomi, atau perubahan viewBox; format setengah badan dan crop bawaan dipertahankan. Hanya fill/pattern seragam dan penghapusan garis hidung tambahan pada 01,03–12,15–20. Pada 01,05,07,12,17 hidung berada dalam path gabungan: hanya subpath hidung dihapus, koordinat telinga/senyum lainnya identik. Skin: harian 01,03,09,12,15,20; batik 02,10,17,19; pramuka 04,11; almamater 06,13; kotak-kotak 07,14; olahraga 05,16; upacara 08; PDH 18. Pattern unik per file (`batik-sXX`, `plaid-sXX`), tanpa path baru. Kulit, rambut, udeng, kacamata, dan aksesori asli tetap; hijab hanya putih/abu. Tidak menambahkan bawahan yang tidak tersedia pada sumber. URL versi `?v=fill-only-20261217`. |
| `public/images/siswa-v2/figma-sheet.svg` | Grid 20 ekspor badan penuh aktif; grup siswa-01..20 dengan namespace ID. |
| `public/images/pathy/pathy-rayakan.svg` | Pathy merayakan pada `/konfirmasi` (`KonfirmasiPage`) |
| `public/images/ilustrasi-daftar.svg` | Siswa SMA melambai bersama Pathy, halaman autentikasi (`KrisnaAuthView.jsx`) |
| `public/images/ilustrasi-verifikasi.svg` | Siswa SMA membuka ponsel bersama Pathy, halaman OTP (`/verifikasi`) |
| `public/images/ilustrasi-lupa-sandi.svg` | Siswi berpikir bersama Pathy, halaman reset sandi (`KrisnaAuthView.jsx` / `/lupa-sandi`) |


**Gerak hero:** baris berpaginasi menggantikan kerumunan berjalan. Kotak SVG selalu menempel dasar hero; Motion hanya menggerakkan upper-body, kepala dan mata, sedangkan kaki/sepatu tetap. Dukungan reduced motion dan penghentian di luar viewport ditangani `HeroStudent.jsx`. Rincian dan bukti pengukuran di `docs/HERO_AUDIT.md`.

### F. Ikon (`lucide-react` v1.77.0)

| Kelompok | Ikon yang Dipakai (`lucide-react`) | Lokasi Utama |
|---|---|---|
| Navigasi & Aksi | `ArrowRight`, `ArrowLeft`, `ChevronDown`, `ChevronUp`, `ChevronRight`, `Menu`, `X`, `ExternalLink`, `LogOut` | `SiteHeader`, `SiswaNav`, `ProdiExplorer`, `AdminDashboard`, `LandingPage` |
| Sidebar Siswa (9 menu + kartu profil bawah) | `LayoutDashboard`, `Target`, `Briefcase`, `Route`, `GitCompareArrows`, `Lightbulb`, `Split`, `Users`, `Bot` + mini-card avatar Inkfolk/ImageKit menuju `/profil-akun` | `SiswaNav.jsx`, `DashboardSiswa.jsx`, `AdminDashboard.jsx` |
| Status & Zona | `Check`, `AlertTriangle`, `AlertCircle`, `Info`, `Lock`, `Compass`, `ShieldCheck`, `ShieldAlert`, `Sparkles` | `ZoneBadge`, `LandingPage`, `SkemaMandiriView`, `RoadmapView` |
| Input, Form & Aksi Kartu | `Eye`, `EyeOff`, `Mail`, `Pencil`, `Plus`, `Trash2`, `ArrowUp`, `ArrowDown`, `Copy`, `Link2`, `Download`, `Printer`, `RotateCcw`, `SlidersHorizontal`, `RefreshCw`, `Upload` | `KrisnaAuthView`, `PortofolioView`, `PengaturanAkun`, `OrtuView`, `WhatIfSlider`, `RoadmapView` |
| Grafik, AI & Refleksi | `BarChart3`, `TrendingUp`, `CalendarClock`, `Calculator`, `HeartHandshake`, `MessageCircleHeart`, `Bot`, `Send`, `GraduationCap`, `Database`, `ListChecks`, `Code2`, `MapPin`, `UsersRound`, `Bookmark` | `DashboardSiswa`, `CheckinAwal`, `BotKonsulDrawer`, `SiteFooter`, `OrtuView`, `RencanaBView`, `AdminDashboard` |

---

## 2. Galeri Screenshot Verifikasi & Layout Aplikasi

Seluruh screenshot full-page (`1280x800`, CSS scale) untuk **23 layout aktif** disimpan langsung di dalam repositori pada folder [`docs/screenshots/`](./screenshots/) dan disematkan di tiap layout pada **Bagian 3** di bawah. Dokumentasi bukti uji bertahap juga tersimpan lokal di `/Users/aasp/Documents/UniPath-Screenshots/` (`01-live-test-awal.png` s.d. `06-final-shadcn-charts.png`).

---

## 3. Galeri Layout, Screenshot & Penjelasan Fungsi (`01` – `18`)

### A. Halaman Publik & Autentikasi (`src/app/(publik)/`)

Dibungkus oleh `PublikLayout` ([`src/app/(publik)/layout.js`](../src/app/(publik)/layout.js)) -> `SiteHeader` ([`src/components/publik/SiteHeader.jsx`](../src/components/publik/SiteHeader.jsx)) + `<main id="konten">` + `PublikFooter` ([`src/components/publik/PublikFooter.jsx`](../src/components/publik/PublikFooter.jsx)).

#### Layout 01 — Beranda (`/`)
![Layout 01 — Beranda](./screenshots/01-home.png)
- **Rute & Berkas:** `/` — [`src/app/(publik)/page.js`](../src/app/(publik)/page.js) (`LandingPage`)
- **Fungsi Utama:** Pintu masuk publik untuk memperkenalkan konsep pemetaan zona peluang SNBP/SNBT/Mandiri (UNUD, Undiksha, PNB) dengan bahasa tenang dan transparan.
- **Section di Layout:**
  1. **Hero + Preview Zona:** Judul *Pilih jalur PTN dengan kepala dingin*, dua CTA (`/daftar` & `/prodi`), serta kartu visual contoh `Zona peluangmu`.
  2. **Cara Kerjanya (`#cara-kerja`):** 3 kartu langkah berurutan + kotak komparasi jujur `Apa ini, dan bukan apa`.
  3. **Panduan Hasil Zona (`#peluang`):** 4 kartu `rounded-[10px]` (`Aman`, `Realistis`, `Menantang`, `Data terbatas`). Tiap kartu berisi garis aksen atas `h-1` dari `getZoneAccentClass()`, `ZoneBadge size="lg"` berikon, satu kalimat arti, dan blok **Saran langkah** berlatar `getZoneSoftClass()`.
  4. **FAQ (`#faq`):** [`FaqPemandu`](../src/components/publik/FaqPemandu.jsx), akordeon `<details>` tanpa garis tepi, baris berupa kartu berlatar warna (satu terbuka) dengan ikon plus/minus, isi dua kolom (jawaban dan topik terkait), dan tombol di pojok kanan bawah. Setelahnya CTA (`#tentang`): judul besar di tengah dengan tombol `/daftar`; di desktop, panah putus-putus ([`PanahCta`](../src/components/publik/PanahCta.jsx)) mengikuti kursor dan menunjuk tombol itu, lalu galeri 5 foto ilustrasi (1 besar, 4 kecil).
  5. **Footer:** [`PublikFooter`](../src/components/publik/PublikFooter.jsx) memakai [`FooterPanel`](../src/components/publik/FooterPanel.jsx): logo dan keterangan di kiri, tiga kolom tautan (Jelajahi, Mulai, Sumber resmi) di kanan yang muncul dari kabur saat digulir ([`MunculBlur`](../src/components/ui/MunculBlur.jsx)), lalu catatan tahun data. Versi ringkas (siswa, admin, orang tua) satu baris.
- **Komponen & Fungsi Kunci:** `LandingPage()`, `<SiteHeader />`, `<FaqPemandu />`, `<PublikFooter />`, `<RollingNumber />` (angka metrik 133 prodi & 71 langkah).

#### Layout 02 — Eksplorasi 133 Prodi & Sandbox Coba Hitung Zona (`/prodi`)
![Layout 02 — Explorer 133 Prodi](./screenshots/02-prodi.png)
- **Rute & Berkas:** `/prodi` — [`src/app/(publik)/prodi/page.js`](../src/app/(publik)/prodi/page.js) (`ProdiPublikPage`, [`ProdiExplorer`](../src/components/publik/ProdiExplorer.jsx), [`CekZonaCepat`](../src/components/publik/CekZonaCepat.jsx))
- **Fungsi Utama:** Membuka akses data daya tampung, peminat, keketatan, portofolio, dan rentang UKT 133 prodi resmi SNPMB 2026 **tanpa wajib login**, serta menyediakan tab **Coba Hitung Zona** (*Sandbox*) untuk simulasi cepat oleh tamu.
- **Section di Layout:**
  1. Header & tab switcher (`Jelajahi 133 Prodi` vs `Coba Hitung Zona`).
  2. Filter PTN (`Semua`, `UNUD`, `Undiksha`, `PNB`), jenjang, dan kolom cari.
  3. Grid kartu 133 prodi lengkap dengan metrik SNBP/SNBT dan sumber tahun data.
  4. Panel *Sandbox* (`CekZonaCepat`) untuk menguji zona sementara dari rata-rata rapor/UTBK.
- **Fungsi & API:** `GET /api/prodi` (di-cache per jam), `POST /api/zone/preview`, `tambahProdi()`, `hapusProdi()`.

#### Layout 03a — Masuk Akun (`/masuk`)
![Layout 03a — Masuk](./screenshots/03a-masuk.png)
- **Rute & Berkas:** `/masuk` — [`src/app/(publik)/masuk/page.js`](../src/app/(publik)/masuk/page.js) (`MasukPage`, [`KrisnaAuthView`](../src/components/publik/KrisnaAuthView.jsx))
- **Fungsi Utama:** Autentikasi pengguna (siswa / juri / admin) menggunakan email & kata sandi dengan pembatasan percobaan login (*rate limit*).
- **Section di Layout:** Form login (email, kata sandi + toggle `Eye`/`EyeOff`, `Ingat saya`, tautan `/lupa-sandi` & `/daftar`) + panel ilustrasi samping `ilustrasi-daftar.svg`.
- **Fungsi & API:** `handleSubmitMasuk()` -> `POST /api/auth/masuk` -> cookie `HttpOnly` `unipath_session` -> redirect ke `/dashboard` atau `/admin`.

#### Layout 03b — Daftar Akun Siswa (`/daftar`)
![Layout 03b — Daftar](./screenshots/03b-daftar.png)
- **Rute & Berkas:** `/daftar` — [`src/app/(publik)/daftar/page.js`](../src/app/(publik)/daftar/page.js) (`DaftarPage`, [`KrisnaAuthView`](../src/components/publik/KrisnaAuthView.jsx))
- **Fungsi Utama:** Pendaftaran akun siswa baru kelas XII di Bali sekaligus persetujuan awal kebijakan privasi F7.
- **Section di Layout:** Form nama lengkap, email, dropdown autocomplete 100+ SMA/SMK Bali (`DAFTAR_SEKOLAH_BALI`), sandi + ulangi sandi, checkbox F7, serta ilustrasi samping `ilustrasi-daftar.svg`.
- **Fungsi & API:** `handleSubmitDaftar()` -> `POST /api/auth/daftar` -> redirect awal ke `/persetujuan`.

#### Layout 03c — Lupa Kata Sandi (`/lupa-sandi`)
![Layout 03c — Lupa Sandi](./screenshots/03c-lupa-sandi.png)
- **Rute & Berkas:** `/lupa-sandi` — [`src/app/(publik)/lupa-sandi/page.js`](../src/app/(publik)/lupa-sandi/page.js) (`LupaSandiPage`, [`KrisnaAuthView`](../src/components/publik/KrisnaAuthView.jsx))
- **Fungsi Utama:** Layar pemulihan kata sandi satu kolom dengan instruksi pengiriman tautan reset ke email terdaftar.
- **Section di Layout:** Ilustrasi `ilustrasi-lupa-sandi.svg`, input email pemulihan, alert konfirmasi status, dan tautan kembali ke `/masuk`.
- **Fungsi & API:** `handleSubmitLupaSandi()`.

#### Layout 03d — Verifikasi Kode OTP (`/verifikasi`)
![Layout 03d — Verifikasi](./screenshots/03d-verifikasi.png)
- **Rute & Berkas:** `/verifikasi` — [`src/app/(publik)/verifikasi/page.js`](../src/app/(publik)/verifikasi/page.js) (`VerifikasiPage`)
- **Fungsi Utama:** Pemberitahuan statis bahwa verifikasi email belum aktif; akun langsung aktif setelah daftar.
- **Section di Layout:** Ilustrasi `ilustrasi-verifikasi.svg`, teks pemberitahuan, serta tautan `/daftar`.
- **Fungsi & API:** Tidak ada panggilan API (backend email belum dibuat).

#### Layout 03e — Akun Siap / Konfirmasi (`/konfirmasi`)
![Layout 03e — Konfirmasi](./screenshots/03e-konfirmasi.png)
- **Rute & Berkas:** `/konfirmasi` — [`src/app/(publik)/konfirmasi/page.js`](../src/app/(publik)/konfirmasi/page.js) (`KonfirmasiPage`)
- **Fungsi Utama:** Layar selamat datang setelah akun aktif, merangkum 3 langkah awal sebelum menghitung zona peluang.
- **Section di Layout:** Maskot `pathy-rayakan.svg`, daftar langkah berikutnya (`1–3`), serta dua tombol CTA ke `/persetujuan` dan `/prodi`.
- **Fungsi & API:** `KonfirmasiPage()`.

---

### B. Alur Onboarding & Ruang Kerja Siswa (`src/app/(siswa)/`)

Seluruh layout di bawah dibungkus oleh `SiswaLayout` ([`src/app/(siswa)/layout.js`](../src/app/(siswa)/layout.js)) -> [`SiswaNav`](../src/components/siswa/SiswaNav.jsx) (sidebar kiri `#123B70` pada desktop; pada mobile/tablet `< 1024px` topbar + drawer 1 kolom dari kanan, `w-[290px] max-w-[85vw]`, berisi grup Utama, Alur Strategi, Alat & Pendamping, dan kartu akun. Memakai `<dialog>` bawaan browser: tertutup lewat tautan, backdrop, tombol X, atau `Escape`), `<main id="konten">`, tombol/drawer [`BotKonsulDrawer`](../src/components/siswa/BotKonsulDrawer.jsx), dan [`SiteFooter`](../src/components/publik/SiteFooter.jsx) (`variant="compact"`).

#### Layout 04a — Persetujuan Privasi F7 (`/persetujuan`)
![Layout 04a — Persetujuan Data](./screenshots/04a-persetujuan.png)
- **Rute & Berkas:** `/persetujuan` — [`src/app/(siswa)/persetujuan/page.js`](../src/app/(siswa)/persetujuan/page.js) ([`PersetujuanData`](../src/components/siswa/PersetujuanData.jsx))
- **Fungsi Utama:** Transparansi penuh mengenai data apa saja yang disimpan (`nilai`, `pilihan prodi`, `check-in`) dan siapa yang bisa melihatnya sebelum siswa mengisi biodata nilai.
- **Section di Layout:** Kartu `Yang kami simpan`, kartu `Siapa yang melihat`, catatan hak hapus data kapan saja, tombol lanjut ke `/check-in`, dan opsi menolak tanpa kehilangan akses melihat 133 prodi publik.
- **Fungsi & API:** `PersetujuanData()`.

#### Layout 04b — Check-in Refleksi Awal (`/check-in`)
![Layout 04b — Check-in Awal](./screenshots/04b-checkin.png)
- **Rute & Berkas:** `/check-in` — [`src/app/(siswa)/check-in/page.js`](../src/app/(siswa)/check-in/page.js) ([`CheckinAwal`](../src/components/siswa/CheckinAwal.jsx))
- **Fungsi Utama:** Mengukur kondisi kesejahteraan emosional awal (`SEBELUM`) pada 3 dimensi (skala 1–5) dan menampilkan pesan dukungan tenang jika tekanan lingkungan terdeteksi tinggi.
- **Section di Layout:** 3 blok skala 1–5 (`Seberapa bingung memilih jalur`, `Tekanan pilihan prodi`, `Kesiapan langkah berikutnya`), kartu dukungan non-klinis opsional, dan tombol lanjut ke `/profil`.
- **Fungsi & API:** `pilihSkor()`, `handleSubmit()` -> `POST /api/checkin` (`tahap: 'SEBELUM'`).

#### Layout 05 — Profil Akademik Berlabel Jalur (`/profil`)
![Layout 05 — Profil Akademik](./screenshots/05-profil.png)
- **Rute & Berkas:** `/profil` — [`src/app/(siswa)/profil/page.js`](../src/app/(siswa)/profil/page.js) ([`ProfilWireframe`](../src/components/siswa/ProfilWireframe.jsx))
- **Fungsi Utama:** Pusat input parameter akademik berlabel jalur (SNBP, TKA, SNBT) yang menjadi bahan baku kalkulasi zona deterministik dan konteks AI.
- **Section di Layout:**
  1. Identitas sekolah, jurusan, dan status eligible SNBP.
  2. Nilai rapor semester 1–5 (untuk jalur SNBP).
  3. Mapel pendukung TKA pilihan.
  4. Estimasi skor UTBK + panel **7 Subtes UTBK** (`PU, PPU, PBM, PK, LBI, LBE, PM`). Mulai 2027 `LBI` berlabel **Literasi Ilmu Pengetahuan**; kunci data `lbi` tidak berubah.
- **Fungsi & API:** `GET /api/profile`, `PUT /api/profile` -> navigasi ke `/pilih-prodi`.

#### Layout 06 — Pilih Target Prodi (`/pilih-prodi`)
![Layout 06 — Pilih Target Prodi](./screenshots/06-pilih-prodi.png)
- **Rute & Berkas:** `/pilih-prodi` — [`src/app/(siswa)/pilih-prodi/page.js`](../src/app/(siswa)/pilih-prodi/page.js) ([`PilihTargetProdi`](../src/components/siswa/PilihTargetProdi.jsx))
- **Fungsi Utama:** Memilih maksimal 6 program studi incaran lintas UNUD, Undiksha, dan PNB sekaligus memicu perhitungan zona deterministik pertama di server.
- **Section di Layout:** Filter PTN + pencarian nama/fakultas, grid pilihan 133 prodi dengan kuota & status portofolio, serta ringkasan keranjang pilihan (`terpilih`).
- **Fungsi & API:** `togglePilihan()`, `GET /api/prodi`, `POST /api/zone/calculate` -> redirect ke `/hasil`.

#### Layout 07a — Hasil Zona 3 Jalur, Glass-Box & What-If (`/hasil`)
![Layout 07a — Hasil Zona](./screenshots/07a-hasil.png)
- **Rute & Berkas:** `/hasil` — [`src/app/(siswa)/hasil/page.js`](../src/app/(siswa)/hasil/page.js) ([`HasilZonaView`](../src/components/siswa/HasilZonaView.jsx), [`GlassBoxBreakdown`](../src/components/siswa/GlassBoxBreakdown.jsx), [`WhatIfSlider`](../src/components/siswa/WhatIfSlider.jsx), [`ZoneBadge`](../src/components/siswa/ZoneBadge.jsx))
- **Fungsi Utama:** Menampilkan klasifikasi zona peluang (`Aman`, `Realistis`, `Menantang`, `Data terbatas`) secara transparan (*Glass-Box*, bukan *black box*) serta simulasi geser nilai lokal (*What-If*).
- **Section di Layout:**
  1. Kartu ringkasan **Pita Nilai** (Rapor & UTBK) dan label sumber SNPMB 2026.
  2. 3 Tab jalur (`SNBP`, `SNBT`, `Mandiri`) + daftar prodi pilihan ber-badge zona.
  3. Accordion **Glass-Box Breakdown** (rincian pita siswa vs rasio keketatan vs kecocokan TKA).
  4. **What-If Simulator** untuk uji skenario perubahan nilai rapor/UTBK.
- **Fungsi & API:** `GET /api/profile`, `hitungStrategiZona()` di server, `GlassBoxBreakdown()`, `WhatIfSlider()`.

#### Layout 07b — Skema Jalur Mandiri PTN (`/hasil/mandiri`)
![Layout 07b — Skema Mandiri](./screenshots/07b-mandiri.png)
- **Rute & Berkas:** `/hasil/mandiri` — [`src/app/(siswa)/hasil/mandiri/page.js`](../src/app/(siswa)/hasil/mandiri/page.js) ([`SkemaMandiriView`](../src/components/siswa/SkemaMandiriView.jsx))
- **Fungsi Utama:** Memetakan aturan spesifik Jalur Mandiri tiap PTN Bali (6 skema UNUD, 6 skema Undiksha, dan status data PNB), termasuk aturan wajib SMBJM CBT bagi prodi kesehatan Undiksha.
- **Section di Layout:** 3 kartu PTN (`UNUD`, `Undiksha`, `PNB`), radio group skema Mandiri masing-masing PTN, peringatan wajib CBT bila target kesehatan terpilih, serta ringkasan skema aktif.
- **Fungsi & API:** `SkemaMandiriView()`, `cekTargetKesehatan()` via `GET /api/profile`.

#### Layout 08 — Portofolio Pilihan Per Jalur (`/portofolio`)
![Layout 08 — Portofolio Pilihan](./screenshots/08-portofolio.png)
- **Rute & Berkas:** `/portofolio` — [`src/app/(siswa)/portofolio/page.js`](../src/app/(siswa)/portofolio/page.js) ([`PortofolioView`](../src/components/siswa/PortofolioView.jsx))
- **Fungsi Utama:** Mengatur urutan prioritas prodi pilihan 1 & 2 di tiap jalur (`SNBP`, `SNBT`, `Mandiri`), menghapus slot, dan memvalidasi batas aturan kuota nasional SNPMB.
- **Section di Layout:** 3 panel jalur berisi daftar prodi berurutan dengan tombol naik/turun/hapus, badge zona, serta banner peringatan aturan lockout/slot.
- **Fungsi & API:** `ubahUrutan()`, `simpanPerubahan()` -> `POST /api/zone/calculate`.

#### Layout 09 — Roadmap 71 Langkah & Berkas Wajib (`/roadmap`)
![Layout 09 — Roadmap](./screenshots/09-roadmap.png)
- **Rute & Berkas:** `/roadmap` — [`src/app/(siswa)/roadmap/page.js`](../src/app/(siswa)/roadmap/page.js) ([`RoadmapView`](../src/components/siswa/RoadmapView.jsx))
- **Fungsi Utama:** Panduan langkah persiapan SNBP, SNBT, dan Mandiri dalam checklist terfilter beserta daftar berkas yang bisa diunduh.
- **Section di Layout:** Filter tab jalur (`SNBP, SNBT, Mandiri`) & PTN (`Semua, Nasional, UNUD, Undiksha, PNB`), kartu daftar berkas wajib + tombol unduh `.txt`, checklist **71 langkah** (status selesai tersimpan di `localStorage`), dan banner `data belum tersedia` khusus Mandiri PNB.
- **Fungsi & API:** `GET /api/prodi?roadmap=1`, `toggleSelesai()`, `unduhDaftarBerkas()`.

#### Layout 10 — Bandingkan Prodi Berdampingan (`/bandingkan`)
![Layout 10 — Bandingkan Prodi](./screenshots/10-bandingkan.png)
- **Rute & Berkas:** `/bandingkan` — [`src/app/(siswa)/bandingkan/page.js`](../src/app/(siswa)/bandingkan/page.js) ([`BandingkanProdiView`](../src/components/siswa/BandingkanProdiView.jsx))
- **Fungsi Utama:** Membandingkan hingga 3 program studi secara objektif dalam satu tabel metrik sejajar agar siswa mengambil keputusan berbasis angka.
- **Section di Layout:** 3 dropdown selector slot prodi (otomatis terisi pilihan siswa) + tabel perbandingan 12 baris metrik (PTN, jenjang, akreditasi, daya tampung/peminat/keketatan SNBP & SNBT, syarat portofolio, UKT, sumber).
- **Fungsi & API:** `GET /api/prodi`, `GET /api/profile`, `formatKeketatan()`.

#### Layout 11 — Rencana B / Prodi Cadangan (`/rencana-b`)
![Layout 11 — Rencana B](./screenshots/11-rencana-b.png)
- **Rute & Berkas:** `/rencana-b` — [`src/app/(siswa)/rencana-b/page.js`](../src/app/(siswa)/rencana-b/page.js) ([`RencanaBView`](../src/components/siswa/RencanaBView.jsx))
- **Fungsi Utama:** Memberikan rekomendasi otomatis prodi alternatif berzona `Realistis` / `Aman` sebagai jaring pengaman apabila pilihan utama berada pada zona ketat/menantang.
- **Section di Layout:** Penjelasan fungsi Rencana B yang menenangkan, daftar kartu rekomendasi prodi cadangan dengan zona & alasan singkat, serta tombol `Simpan ke portofolio SNBT`.
- **Fungsi & API:** `GET /api/profile`, `simpanKePortofolio()` -> `POST /api/zone/calculate`.

#### Layout 12 — Dashboard Siswa, Grafik shadcn/ui & Check-in (`/dashboard`)
![Layout 12 — Dashboard Siswa](./screenshots/12-dashboard.png)
- **Rute & Berkas:** `/dashboard` — [`src/app/(siswa)/dashboard/page.js`](../src/app/(siswa)/dashboard/page.js) ([`DashboardSiswa`](../src/components/siswa/DashboardSiswa.jsx), [`RadarSubtesUtbk`](../src/components/siswa/RadarSubtesUtbk.jsx), [`CheckinTrendChart`](../src/components/siswa/CheckinTrendChart.jsx))
- **Fungsi Utama:** Pusat kendali siswa menampilkan inti hasil + 1 aksi utama, 3 metrik ringkas, hasil zona 3 jalur, grafik kekuatan 7 subtes UTBK, perbandingan check-in `SEBELUM` vs `SESUDAH`, serta navigasi langkah lanjutan.
- **Section di Layout:**
  1. Header sapaan & tombol cepat ubah profil/target prodi.
  2. Kartu **Inti Hasilmu & Aksi Sekarang** ([`KartuIntiHasil`](../src/components/siswa/KartuIntiHasil.jsx)): 1 kalimat kondisi pilihan + 1 tombol aksi utama.
  3. **3 metrik ringkas:** Kesiapan % (`RollingNumber`, 4 langkah dasar @25%, menunjuk langkah yang belum selesai), Target Prodi, dan Progres Roadmap. Tiap kartu bisa diklik.
  4. **Tab 1 — Ringkasan & Alur (bawaan):** **Alur 5 Langkah UniPath** (dari `ALUR_LANGKAH`) + tautan **Update Nilai**, **Refleksi singkat** (form skor `SESUDAH` inline), dan kartu **Bahas bareng Guru BK**.
  5. **Tab 2 — Hasil Zona 3 Jalur:** **Perkiraan peluang terakhir** (SNBP, SNBT, Mandiri) + peringatan aturan lockout.
  6. **Tab 3 — Grafik UTBK & Refleksi:** dua kartu grafik **shadcn/ui Charts**: **Nilai 7 subtes UTBK** (`Batang` | `Radar`) dan **Perasaanmu dari awal sampai sekarang** (`Batang` | `Garis`). Batang mendatar, ujung kanan membulat `radius={[0, 6, 6, 0]}`, label angka 13px tebal.
- **Fungsi & API:** `GET /api/profile`, `GET /api/checkin`, `simpanCheckinSesudah()` -> `POST /api/checkin`.

#### Layout 13 — Profil Akun, Avatar, Privasi F7 & Tautan Orang Tua (`/profil-akun` & `/pengaturan`)
![Layout 13 — Pengaturan Akun](./screenshots/13-pengaturan.png)
- **Rute & Berkas:** `/profil-akun` & `/pengaturan` — [`src/app/(siswa)/profil-akun/page.js`](../src/app/(siswa)/profil-akun/page.js), [`src/app/(siswa)/pengaturan/page.js`](../src/app/(siswa)/pengaturan/page.js) ([`PengaturanAkun`](../src/components/siswa/PengaturanAkun.jsx))
- **Fungsi Utama:** Mengelola profil akun dan avatar (ilustrasi dinamis **Inkfolk** mode `Folk` latar `#F7FAFD` berbasis gender `L`/`P` dengan tombol **Acak avatar**, atau unggah foto sendiri ke **ImageKit CDN** via **Unggah foto**), membuat/mencabut tautan berbagi privat ke orang tua dengan kontrol granular 5 bagian data, serta menghapus akun beserta aset avatar dan seluruh datanya secara permanen (F7).
- **Section di Layout:** Kartu Profil Akun & Avatar (preview, **Unggah foto**, **Acak avatar**, pilih gender `Laki-laki`/`Perempuan`, ubah sandi), generator tautan `/ortu/[token]` + checklist 5 izin + pilih masa aktif, dan dialog zona berbahaya hapus akun.
- **Fungsi & API:** `GET /api/profile`, `PATCH /api/account`, `POST /api/account/avatar`, `GET/POST/DELETE /api/share-parent`, `DELETE /api/account`.

#### Layout 16 — Simulasi Keputusan Jalur F3 (`/simulasi`)
![Layout 16 — Simulasi Strategi](./screenshots/16-simulasi.png)
- **Rute & Berkas:** `/simulasi` — [`src/app/(siswa)/simulasi/page.js`](../src/app/(siswa)/simulasi/page.js) ([`SimulasiStrategiView`](../src/components/siswa/SimulasiStrategiView.jsx))
- **Fungsi Utama:** Mensimulasikan skenario sebab-akibat aturan **lockout SNBP nasional** (jika diterima di SNBP, jalur SNBT dan Mandiri otomatis terkunci) agar siswa matang sebelum mengunci pilihan.
- **Section di Layout:** Toggle interaktif `Simulasi Jika Lolos SNBP` + diagram langkah keputusan berurutan (1. Jika lolos SNBP -> 2. Alternatif SNBT -> 3. Langkah Mandiri).
- **Fungsi & API:** `GET /api/profile`, `toggleSimulasi()` -> `POST /api/zone/calculate` (`simulasi_lolos_snbp`).

#### Layout 18 — Halaman Penuh Bot Konsul AI (`/konsul`)
![Layout 18 — Bot Konsul AI](./screenshots/18-konsul.png)
- **Rute & Berkas:** `/konsul` — [`src/app/(siswa)/konsul/page.js`](../src/app/(siswa)/konsul/page.js) ([`BotKonsulDrawer`](../src/components/siswa/BotKonsulDrawer.jsx) dengan `inline={true}`)
- **Fungsi Utama:** Asisten konsultasi jalur PTN ramah siswa & privasi F7 — AI hanya menerima konteks anonim (zona, pita, keketatan, TKA) tanpa PII, dilengkapi batas **25 pesan/jam per user**, **Smart Routing**, rantai fallback **3 provider** (Google AI Studio → Groq → OpenRouter), dan mode *fallback* template terverifikasi.
- **Section di Layout:** Banner konteks aktif (`jalur`, `prodi`, `zona`), 3 tombol pertanyaan cepat (*Quick Prompts*), jendela riwayat chat dengan label sumber data, dan input kirim pertanyaan. *(Pada halaman siswa selain `/konsul`, komponen yang sama tampil sebagai FAB + Drawer mengambang di pojok kanan bawah).*
- **Fungsi & API:** `kirimPertanyaan()` -> `POST /api/ai/konsul` -> `buildAiContext()` + `stripPii()` + `jawabKonsulAi()`.

---

### C. Halaman Orang Tua & Admin

#### Layout 17 — Halaman Orang Tua Read-Only & Cetak PDF (`/ortu/[token]`)
![Layout 17 — Halaman Orang Tua](./screenshots/17-ortu.png)
- **Rute & Berkas:** `/ortu/[token]` — [`src/app/ortu/[token]/page.js`](../src/app/ortu/[token]/page.js) ([`OrtuView`](../src/components/ortu/OrtuView.jsx))
- **Fungsi Utama:** Memungkinkan orang tua/wali membaca ringkasan strategi PTN anaknya **tanpa perlu membuat akun** melalui tautan bertoken rahasia, hanya menampilkan bagian yang diizinkan siswa, disertai panduan komunikasi yang menenangkan dan fitur cetak PDF.
- **Section di Layout:** Header mode baca-saja + tombol **Cetak / Simpan PDF** (`window.print()`), kartu zona peluang & daftar pilihan prodi, simulasi F3, saran Rencana B, skor check-in (bila diizinkan), serta panduan diskusi tenang orang tua–anak.
- **Fungsi & API:** `GET /api/share-parent/[token]`.

#### Layout 14 — Dashboard Admin Agregat (`/admin`)
![Layout 14 — Dashboard Admin](./screenshots/14-admin.png)
- **Rute & Berkas:** `/admin` — [`src/app/admin/page.js`](../src/app/admin/page.js) ([`AdminDashboard`](../src/components/admin/AdminDashboard.jsx))
- **Fungsi Utama:** Panel pengelolaan data publik (133 prodi, aturan ambang jalur, 71 langkah roadmap) dan pemantauan metrik agregat tanpa PII. *(Catatan screenshot: saat tangkapan layar diambil dengan sesi akun siswa `juri.demo@unipath.id`, sistem F7/RBAC memblokir akses dan menampilkan gerbang **"Akses Admin Diperlukan"** yang sesuai keamanan).*
- **Section di Layout:** Sidebar `#123B70` (4 menu: `Dashboard agregat`, `Data prodi`, `Aturan jalur`, `Langkah roadmap` + `Keluar`) dan area konten utama untuk statistik anonim atau editor aturan jalur.
- **Fungsi & API:** `GET /api/admin/aggregates`, `PUT /api/admin/public-data`.

---

## 4. Direktori Komponen Siap Panggil & Modul Backend

### A. Direktori Lengkap 42 Komponen UI (`src/components/`)

#### 1. Primitif UI (`src/components/ui/` — 6 berkas)

| Import Path | Ekspor & Props Utama | Class `globals.css` | Peran Singkat |
|---|---|---|---|
| `@/components/ui/button` | `Button({ variant, size, className, ...props })`, `buttonVariants` | `bg-primary`, `text-primary-foreground`, `border-border`, `ring-ring` | Tombol `@base-ui/react/button` + `cva` (`default`, `outline`, `secondary`, `ghost`, `destructive`, `link`) |
| `@/components/ui/card` | `Card({ size, className })`, `CardHeader`, `CardTitle`, `CardDescription`, `CardAction`, `CardContent`, `CardFooter` | `bg-card`, `text-card-foreground`, `font-heading`, `bg-muted/50` | Primitif kartu standar dengan slot terstruktur |
| `@/components/ui/chart` | `useChart()`, `ChartContainer({ id, config, className, children })`, `ChartTooltip`, `ChartTooltipContent({ hideLabel, indicator, labelFormatter, formatter })`, `ChartLegend`, `ChartLegendContent` | `var(--color-*)`, `border-border/50`, `bg-background` | Primitif **shadcn/ui Charts** berbasis Recharts v3.11 |
| `@/components/ui/slider` | `Slider({ id, min=0, max=100, step=1, value, onChange, ariaLabel, ariaValueText, disabled })` | — | Range slider aksesibel untuk simulasi What-If |
| `@/components/ui/tabs` | `Tabs({ defaultValue })`, `TabsList`, `TabsTrigger({ value })`, `TabsContent({ value })` | — | Pola shadcn/ui Tabs di atas `@base-ui/react/tabs`. Satu indikator `#0277CF` bergeser 300ms mengikuti tab aktif (shared element) |
| `@/components/ui/rolling-number` | `RollingNumber({ value, suffix='', className })` | — | Angka bergulir 450ms lewat `requestAnimationFrame` saat terlihat; menghormati `prefers-reduced-motion` |

#### 2. Komponen Publik & Autentikasi (`src/components/publik/` — 9 berkas)

| Import Path | Ekspor & Props Utama | Class `globals.css` | Peran Singkat |
|---|---|---|---|
| `@/components/publik/SiteHeader` | `SiteHeader()`, `Wordmark({ href='/', variant='light', className, imgClassName })` | `ux-drawer-in` | Header navigasi publik sticky + menu drawer mobile |
| `@/components/publik/SiteFooter` | `SiteFooter()` | — | Footer ringkas (`FooterPanel ringkas`) untuk siswa, admin, dan orang tua |
| `@/components/publik/PublikFooter` | `PublikFooter()` | — | Footer penuh (`FooterPanel`) dan tombol kembali ke atas di seluruh rute publik |
| `@/components/publik/ProdiExplorer` | `ProdiExplorer()` | — | Tabel/grid 133 prodi publik + filter PTN, jenjang, sort, & tab Sandbox |
| `@/components/publik/CekZonaCepat` | `CekZonaCepat({ prodiList=[] })` | `ux-fade-up` | Panel *Sandbox* coba hitung zona tanpa login (`POST /api/zone/preview`) |
| `@/components/publik/KrisnaAuthView` | `KrisnaAuthView({ initialMode='login', showSplash=false })` | `ux-fade-up`, `ux-hover-lift`, `ux-scale-in` | Tampilan login, daftar (+ autocomplete sekolah Bali), & lupa kata sandi |

#### 3. Ruang Kerja & Visualisasi Siswa (`src/components/siswa/` — 24 berkas)

| Import Path | Ekspor & Props Utama | Class `globals.css` | Peran Singkat |
|---|---|---|---|
| `@/components/siswa/SiswaDataProvider` | `SiswaDataProvider({ children })`, `useSiswaData()` | — | Context cache `user`, `profile`, `portfolio`, `checkins`, `ensureRoadmap()`. Gagal memuat roadmap: 1x coba ulang, lalu muncul tombol **Muat ulang data** |
| `@/components/siswa/SiswaNav` | `SiswaNav({ children })` | `ux-slide-over` | Shell sidebar sticky `#123B70` (9 menu + kartu avatar), topbar mobile, & drawer menu 1 kolom |
| `@/components/siswa/ZoneBadge` | `ZoneBadge({ zona, label='Perkiraan', showEstimateText=false, size='md', className })`, `getZoneAccentClass(zona)`, `getZoneSoftClass(zona)` | — | Pill status zona + helper kelas warna aksen strip kiri kartu |
| `@/components/siswa/RadarSubtesUtbk` | `RadarSubtesUtbk({ subtes7 })` | — | Grafik 7 subtes UTBK (`Batang` atau `Radar`) |
| `@/components/siswa/CheckinTrendChart` | `CheckinTrendChart({ checkins=[] })` | — | Grafik check-in `SEBELUM` dan `SESUDAH` (`Batang` atau `Garis`) |
| `@/components/siswa/GlassBoxBreakdown` | `GlassBoxBreakdown({ item, jalur, pitaInfo })` | — | Accordion rincian transparan kalkulasi zona per prodi |
| `@/components/siswa/WhatIfSlider` | `WhatIfSlider({ jalur, profile, daftarProdiHasil=[], pilihanAktif=[] })` | — | Simulator geser nilai rapor/UTBK lokal berbasis `Slider` |
| `@/components/siswa/BotKonsulDrawer` | `BotKonsulDrawer({ inline=false })` | `ux-drawer-in`, `ux-fade-up`, `ux-hover-lift` | FAB + drawer chat AI (atau mode full-page `inline={true}` di `/konsul`) |
| `@/components/siswa/DashboardSiswa` | `DashboardSiswa()` | `ux-fade-up`, `ux-hover-lift` | Inti hasil + 1 CTA, 3 metrik, dan 3 tab (Ringkasan & Alur, Hasil Zona, Grafik) |
| `@/components/siswa/KartuIntiHasil` | `KartuIntiHasil({ kalimat, judulAksi, detail, href, label, adaHasil })`, `ringkasHasil(hasilZona)` | — | Kartu **Inti Hasilmu & Aksi Sekarang** di `/dashboard` & `/hasil`: 1 kalimat + 1 CTA |
| `@/components/siswa/AlurLanjutBar` | `AlurLanjutBar({ langkah })` (1–5), `ALUR_LANGKAH` | — | Navigasi 1 arah Hasil Zona, Rencana B, Portofolio, Simulasi, Roadmap, lalu kembali ke Dashboard |
| `@/components/siswa/ProfilWireframe` | `ProfilWireframe()` | `ux-fade-up` | Form sekolah, rapor semester 1–5, mapel TKA, & 7 subtes UTBK |
| `@/components/siswa/PilihTargetProdi` | `PilihTargetProdi()` | `ux-fade-up`, `ux-stagger` | Pemilihan maks 6 target prodi lintas UNUD/Undiksha/PNB |
| `@/components/siswa/HasilZonaView` | `HasilZonaView()` | `ux-fade-up`, `ux-hover-lift`, `ux-scale-in` | Hasil zona 3 jalur + `GlassBoxBreakdown` + `WhatIfSlider` |
| `@/components/siswa/SkemaMandiriView` | `SkemaMandiriView()` | `ux-fade-up`, `ux-stagger` | Pemilih skema Mandiri UNUD/Undiksha/PNB & aturan wajib CBT Undiksha |
| `@/components/siswa/PortofolioView` | `PortofolioView()` | `ux-fade-up`, `ux-stagger` | Atur urutan prioritas pilihan 1–2 per jalur & validasi kuota |
| `@/components/siswa/RoadmapView` | `RoadmapView()` | `ux-fade-up` | Checklist 71 langkah terfilter + unduh daftar berkas `.txt` |
| `@/components/siswa/BandingkanProdiView` | `BandingkanProdiView()` | `ux-fade-up` | Tabel perbandingan 3 prodi sejajar (12 baris metrik) |
| `@/components/siswa/RencanaBView` | `RencanaBView()` | `ux-fade-up`, `ux-hover-lift`, `ux-stagger` | Kartu saran prodi cadangan `Aman`/`Realistis` + simpan ke SNBT |
| `@/components/siswa/SimulasiStrategiView` | `SimulasiStrategiView()` | `ux-fade-up` | Simulasi F3 efek *lockout* SNBP nasional terhadap SNBT/Mandiri |
| `@/components/siswa/PengaturanAkun` | `PengaturanAkun()` | `ux-fade-up`, `ux-scale-in` | Kelola profil, avatar Inkfolk/ImageKit, tautan orang tua, & hapus akun |
| `@/components/siswa/PersetujuanData` | `PersetujuanData()` | `ux-fade-up`, `ux-scale-in`, `ux-stagger` | Layar persetujuan privasi F7 sebelum pengisian profil nilai |
| `@/components/siswa/CheckinAwal` | `CheckinAwal()` | `ux-fade-up`, `ux-scale-in`, `ux-stagger` | Check-in refleksi 3 skala awal (`SEBELUM`) |
| `@/components/siswa/HalamanOrangTuaView` | `HalamanOrangTuaView()` | `ux-fade-up` | Pengelola tautan berbagi `/ortu/[token]` & kontrol 5 izin bagian |

#### 4. Orang Tua, Admin & Splash Screen (3 berkas)

| Import Path | Ekspor & Props Utama | Class `globals.css` | Peran Singkat |
|---|---|---|---|
| `@/components/ortu/OrtuView` | `OrtuView({ token })` | `no-print`, `ux-fade-up`, `ux-scale-in` | Ringkasan strategi read-only untuk orang tua + tombol cetak PDF |
| `@/components/admin/AdminDashboard` | `AdminDashboard()` | `ux-drawer-in`, `ux-fade-up` | Dashboard metrik agregat tanpa PII & editor data publik |
| `@/components/SplashScreen` | `SplashScreen({ onSelesai, durasiMs=1200, durasiKeluarMs=350, teksStatus })` (total ~1550 ms, klik untuk melewati), dipanggil `SplashAwal` sekali per sesi di beranda dan oleh rute `/splash` | `splash-screen.css` | Layar pembuka animasi gradien `#04409A -> #0266B0` |

#### Snippet Pemanggilan Cepat

```jsx
// 1. Data siswa terpusat (hanya di dalam subtree SiswaLayout)
import { useSiswaData } from '@/components/siswa/SiswaDataProvider';
const { user, profile, portfolio, checkins, ensureRoadmap, refresh } = useSiswaData();

// 2. Kartu beraksen garis kiri + ZoneBadge
import ZoneBadge, { getZoneAccentClass } from '@/components/siswa/ZoneBadge';
<article className="ux-hover-lift relative flex flex-col gap-3 overflow-hidden rounded-[10px] border border-[#D5DEE9] bg-white p-5 pl-6">
  <div aria-hidden className={cn('absolute inset-y-0 left-0 w-1', getZoneAccentClass(zona))} />
  <ZoneBadge zona={zona} label="Perkiraan" />
</article>

// 3. Primitif UI (Button, Card, Slider, Chart)
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Slider } from '@/components/ui/slider';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
```

### B. Mesin Logika, AI, Keamanan & API (`src/lib/` & `src/app/api/`)

| Lapisan | Berkas & Fungsi | Peran |
|---|---|---|
| **Mesin Zona Deterministik** (`src/lib/zona/`) | `index.js` (`hitungStrategiZona`), `pita.js` (`hitungPitaRapor`, `hitungPitaUtbk`), `keketatan.js` (`hitungKeketatan`), `matriks.js` (`cekGerbangSyarat`, `hitungZonaDariMatriks`), `catatan.js` (`cekMapelTka`, `susunCatatanPendamping`, `evaluasiMandiri`), `validator.js` (`validasiPilihanSnbp`, `validasiPilihanSnbt`, `susunSkenarioF3`, `cariRencanaB`), `defaults.js` | Seluruh zona & aturan lockout dihitung 100% deterministik di server. AI tidak pernah menentukan zona atau angka. |
| **Layanan AI & Privasi F7** (`src/lib/ai/`) | `config.js`, `providers.js`, `quota-guard.js`, `context-builder.js` (`SYSTEM_PROMPT`, `buildAiContext`), `pii-filter.js` (`stripPii`), `fallback.js` (`buildFallbackAnswer`, `sanitizeDiagnosisWords`), `index.js` (`jawabKonsulAi`) | Menyusun konteks anonim tanpa PII, Smart Routing + multi-provider failover (`Google AI Studio -> Groq -> OpenRouter`), kuota **25 pesan/jam/user**, fallback otomatis, dan blokir kata klinis. |
| **Avatar & Media CDN** (`src/lib/avatar.js`, `src/lib/imagekit.js`) | `pickRandomAvatar()`, `buildInkfolkAvatarUrl()`, `normalizeInkfolkAvatarUrl()`, `uploadAvatarToImageKit()`, `destroyImageKitAsset()`, `buildOptimizedAvatarUrl()` | Avatar dinamis Inkfolk (`style=folk`, `background=F7FAFD`, `gender=masculine/feminine`) dan unggah foto profil JPG/PNG/WebP maks 2 MB ke **ImageKit CDN** (`?tr=w-256,h-256,fo-face,q-auto,f-auto`) tanpa dependensi npm baru. |
| **Autentikasi & Sesi** | `src/lib/auth.js` (`hashPassword`, `verifyPassword`, `setSessionCookie`, `getSession`, `requireStudent`, `requireAdmin`), `src/lib/session-token.js` (`signSessionToken`, `verifySessionToken`), `src/proxy.js` | Cookie `HttpOnly` bertanda tangan (`unipath_session`), TTL 7 hari, middleware proteksi rute `/admin`, `/dashboard`, `/profil`, `/hasil`, `/portofolio`, `/simulasi`, `/pengaturan`, `/profil-akun`. |
| **Skema Database (MongoDB)** (`src/lib/models/`) | `User`, `Profile`, `Portfolio`, `Checkin`, `ShareLink`, `Prodi`, `MapelPendukungTka`, `AturanJalur`, `RoadmapLangkah`, `AiUsageAggregate` | Terhubung via `connectDB()` (`src/lib/db.js`). Data privat terikat `user_id`; admin hanya mengakses `AiUsageAggregate` + hasil `$group`. |
| **Cache & CDN** (`src/app/api/prodi/route.js`, `next.config.mjs`, `src/lib/db.js`) | `dariMemori()`, `headers()`, `connectDB()` | `/api/prodi`: cache memori server 1 jam (data terakhir tetap dilayani saat DB gagal, batas tunggu 8 detik) + `Cache-Control: public, s-maxage=3600, stale-while-revalidate=86400`. `/images/*`: `public, max-age=31536000, immutable`, jadi ganti nama berkas bila isinya berubah. `next/image` mengirim AVIF/WebP; `compress: true`. Koneksi Mongoose disimpan di `globalThis`, `serverSelectionTimeoutMS: 5000`, `maxPoolSize: 10`. |
| **Validasi Zod** (`src/lib/validasi/`) | `auth.js`, `profile.js`, `portfolio.js`, `preview.js`, `checkin.js`, `konsul.js`, `share.js`, `admin.js` | Validasi payload ketat di seluruh API route. |
| **Route Handlers** (`src/app/api/`) | `/api/auth/{daftar,masuk,keluar}`, `/api/account`, `/api/account/avatar`, `/api/profile`, `/api/prodi`, `/api/zone/{calculate,preview}`, `/api/checkin`, `/api/ai/konsul`, `/api/share-parent`, `/api/share-parent/[token]`, `/api/admin/{aggregates,public-data}` | REST JSON endpoint memakai helper `jsonOk()`, `jsonError()`, `jsonZodError()`, `handleRouteError()` (`src/lib/http.js`). |

---

### C. Acuan Juknis SNPMB & KIP Kuliah 2027

Diterapkan di `ProfilWireframe`, `RadarSubtesUtbk`, `src/lib/ai/context-builder.js`, dan `src/lib/ai/fallback.js`.

| Topik | Isi acuan |
|---|---|
| **SNBP 2027** | Kuota sekolah 29 Des 2026, pendaftaran 2–16 Feb 2027, pengumuman 30 Mar 2027. Wajib punya nilai lengkap TKA Kemendikdasmen |
| **UTBK-SNBT 2027** | Pendaftaran 29 Mar – 5 Apr, biaya Rp200.000, UTBK 20–29 Apr, masa sanggah 7–11 Mei, pengumuman 1 Jun 2027 |
| **Subtes `LBI`** | Berlabel **Literasi Ilmu Pengetahuan**, menggantikan Literasi Bahasa Indonesia |
| **Nilai TKA** | Isian dan validasi profil memakai skala 200–800 |
| **KIP Kuliah 2027** | Berbasis DTSEN, prioritas maksimum Desil 4. Portal: `https://kip-kuliah.kemdiktisaintek.go.id/`, pembaruan desil: `https://dtsen-form.bps.go.id/` |

---

## 5. Hasil Audit Arsitektur & Alur UX (5 Temuan Utama)

Bagian ini mendokumentasikan 5 temuan audit terhadap aplikasi serta status tindak lanjutnya:

### 1. Halaman Belum Statis / Sidebar Ikut Ter-Scroll
- **Status:** **Selesai diperbaiki** ([`src/components/siswa/SiswaNav.jsx`](../src/components/siswa/SiswaNav.jsx))
- **Fakta Kode:** `RootLayout` (`src/app/layout.js:31`) memakai `min-h-full flex flex-col`, sedangkan sidebar `<aside>` di `SiswaNav.jsx` sebelumnya tidak memakai `sticky`, sehingga ikut ter-scroll ke atas pada halaman panjang.
- **Perbaikan Diterapkan:** Menambahkan kelas `lg:sticky lg:top-0 lg:h-dvh lg:overflow-y-auto` pada `<aside aria-label="Sidebar siswa">` di `SiswaNav.jsx` agar panel navigasi kiri tetap diam saat konten utama digulir.

### 2. Alur User Onboarding vs Login Langsung ke Dashboard + Sumber Parameter AI
- **Status:** **Selesai diperbaiki** ([`src/app/api/auth/masuk/route.js`](../src/app/api/auth/masuk/route.js), [`src/components/publik/KrisnaAuthView.jsx`](../src/components/publik/KrisnaAuthView.jsx))
- **Fakta Kode & Sumber Parameter AI:**
  - Alur **Daftar** mengarahkan user baru ke `/persetujuan` -> `/check-in` -> `/profil` -> `/pilih-prodi` -> `/hasil`. Parameter diisi bertahap lewat `/profil` (`PUT /api/profile`) dan `/pilih-prodi` (`POST /api/zone/calculate`), lalu `buildAiContext()` (`src/lib/ai/context-builder.js`) membungkus hasil zona non-PII untuk AI.
  - Sebelumnya `POST /api/auth/masuk` dan `KrisnaAuthView.jsx` selalu mengarahkan login siswa ke `/dashboard` tanpa mengecek kelengkapan `Profile`/`Portfolio`.
- **Perbaikan Diterapkan:** `/api/auth/masuk` kini mengecek `Profile.exists` & `Portfolio.exists` lalu mengembalikan `onboarding_complete` dan `next_step` (`/persetujuan` bila belum ada profil, `/pilih-prodi` bila belum ada portofolio, `/dashboard` bila sudah lengkap); `KrisnaAuthView.jsx` juga menghormati query `?next=` internal yang aman atau memakai `data.next_step`.

### 3. Loading Lama Saat Pindah Halaman Siswa (Next.js App Router)
- **Status:** **Selesai diperbaiki** ([`src/components/siswa/SiswaDataProvider.jsx`](../src/components/siswa/SiswaDataProvider.jsx), [`src/app/(siswa)/layout.js`](../src/app/(siswa)/layout.js))
- **Fakta Kode:** Sebelumnya ke-12 komponen siswa masing-masing melakukan `fetch('/api/profile')` (dan `/api/checkin`) dari awal lewat `useEffect` di tiap perpindahan tab.
- **Perbaikan Diterapkan:** Menambahkan `SiswaDataProvider` (`useSiswaData()`) di `(siswa)/layout.js` untuk meng-cache `user`, `profile`, `portfolio`, `checkins`, serta `ensureProdi()` dan `ensureRoadmap()` secara terpusat di level layout siswa, dan memadatkan durasi transisi `.ux-fade-up`/`.ux-scale-in`/`.ux-drawer-in` di `src/app/globals.css` menjadi 120–160ms. Terverifikasi live tanpa skeleton & tanpa *re-fetch* API saat berpindah `/dashboard` -> `/hasil` -> `/portofolio` -> `/roadmap` -> `/simulasi` -> `/profil-akun`.

### 4. Footer Lengkap Hanya Muncul di Home (`/`)
- **Status:** **Selesai diperbaiki** ([`src/components/publik/PublikFooter.jsx`](../src/components/publik/PublikFooter.jsx), [`src/components/siswa/SiswaNav.jsx`](../src/components/siswa/SiswaNav.jsx))
- **Perbaikan Diterapkan:** Kedua wrapper footer memakai `FooterPanel` yang sama: versi penuh di rute publik, versi ringkas di ruang siswa, admin, dan orang tua.

### 5. Mengapa Image #2 Langsung Menampilkan `100% siap daftar` dan Data Sudah Terisi Semua
- **Status:** **Terjelaskan (Bukan Bug)** (`DashboardSiswa.jsx` & `scripts/seed-juri.js`)
- **Fakta Kode & Penjelasan:** Persentase dihitung dari 4 tonggak × 25% (`profilLengkap` + `targetCount > 0` + `portofolioSiap` + `checkins.length > 0`). Tampilan **`100% siap daftar`**, **`Ilmu Komputer · Undiksha`**, **`Profil & nilai: Lengkap`**, **`Target prodi: 5 prodi`**, **`Portofolio pilihan: Tersimpan`**, dan **`Check-in refleksi: 2x`** muncul karena sesi uji coba tersebut login memakai akun **Demo Juri** (`juri.demo@unipath.id`) yang sengaja sudah di-*seed* penuh lewat `scripts/seed-juri.js`. Akun baru dari `/daftar` tetap memulai progres dari **0%**.

### 6. Konsistensi Token CSS vs Hardcode Hex & Pola Garis Aksen Kartu
- **Status:** **Catatan Audit (Belum Diubah di Kode)** (`src/app/globals.css`, `RencanaBView.jsx`, `HasilZonaView.jsx`, `BandingkanProdiView.jsx`)
- **Fakta Kode:** Beberapa komponen masih memakai hex langsung (`#123B70`, `#D5DEE9`, `#0277CF`, `#E8F4FF`) alih-alih token `:root` (`text-foreground`, `border-border`, `bg-primary`, `bg-secondary`). Selain itu, kartu beraksen garis kiri di `RencanaBView.jsx`, `HasilZonaView.jsx`, dan `CekZonaCepat.jsx` memakai `<div className="absolute inset-y-0 left-0 w-1 ...">` di dalam `overflow-hidden rounded-[10px]` / `rounded-[16px]` (sehingga ujung garis ikut terpotong lengkung sudut), sedangkan `BandingkanProdiView.jsx` memakai `border-l-4 border-l-[#0277CF]`.
