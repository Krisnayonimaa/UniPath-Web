import { AlertTriangle, HelpCircle, Scale, ShieldCheck } from 'lucide-react';

export const HERO_REVIEWERS = [
  { src: '/images/hero/indo-reviewer-1.jpg', nama: 'Putu', tag: 'Putu · SNBP UNUD' },
  { src: '/images/hero/indo-reviewer-2.jpg', nama: 'Kadek', tag: 'Kadek · SNBT Undiksha' },
  { src: '/images/hero/indo-reviewer-3.jpg', nama: 'Komang', tag: 'Komang · Mandiri PNB' },
  { src: '/images/hero/indo-reviewer-4.jpg', nama: 'Made', tag: 'Made · Kelas XII Bali' },
];

export const METRIK = [
  { to: 3, suffix: '', label: 'PTN Negeri Bali' },
  { to: 6, suffix: '', label: 'Prodi Target' },
  { to: 3, suffix: ' thn', label: 'Data Keketatan' },
  { to: 3, suffix: '', label: 'Jalur Seleksi' },
];

export const LANGKAH = [
  {
    no: '01',
    label: 'LANGKAH 01',
    judul: 'Isi nilai',
    isi: 'Rapor, TKA, dan estimasi UTBK. Tiap isian berlabel jalur yang memakainya.',
    href: '/daftar',
    cardCls: 'bg-[#0277CF] text-white',
    tabCls: 'bg-[#0277CF]',
    metaCls: 'text-white',
    isiCls: 'text-white',
    spotlight: 'rgba(255, 255, 255, 0.16)',
  },
  {
    no: '02',
    label: 'LANGKAH 02',
    judul: 'Pilih prodi',
    isi: 'Sampai 6 prodi di UNUD, Undiksha, dan PNB. Ubah kapan saja.',
    href: '/prodi',
    cardCls: 'bg-[#EBF4FC] text-[#123B70] dark:bg-[#0F2647] dark:text-[#F7FAFD]',
    tabCls: 'bg-[#EBF4FC] dark:bg-[#0F2647]',
    metaCls: 'text-[#475569] dark:text-[#9BB5D6]',
    isiCls: 'text-[#475569] dark:text-[#C9D8EA]',
    spotlight: 'rgba(2, 119, 207, 0.10)',
  },
  {
    no: '03',
    label: 'LANGKAH 03',
    judul: 'Lihat peluang dan langkah',
    isi: 'Perkiraan per jalur, aturan yang berlaku, dan roadmap berkas.',
    href: '/daftar',
    cardCls: 'bg-[#EFF3F7] text-[#123B70] dark:bg-[#123B70] dark:text-[#F7FAFD]',
    tabCls: 'bg-[#EFF3F7] dark:bg-[#123B70]',
    metaCls: 'text-[#475569] dark:text-[#9BB5D6]',
    isiCls: 'text-[#475569] dark:text-[#C9D8EA]',
    spotlight: 'rgba(2, 119, 207, 0.08)',
  },
];

export const TINGKAT_PELUANG = [
  {
    judul: 'Peluang besar',
    isi: 'Nilaimu sudah di atas rata-rata siswa yang diterima tahun lalu.',
    saran: 'Cocok dijadikan pilihan utama, lalu siapkan berkas lebih awal.',
    pillCls: 'bg-[#E4F3EA] text-[#1D7347]',
    Icon: ShieldCheck,
    spotlight: 'rgba(29, 115, 71, 0.10)',
  },
  {
    judul: 'Peluang sedang',
    isi: 'Nilaimu berada di kisaran rata-rata siswa yang lolos tahun lalu.',
    saran: 'Pertimbangkan sebagai Rencana A sambil menaikkan skor tryout.',
    pillCls: 'bg-[#E8F4FF] text-[#0266B0]',
    Icon: Scale,
    spotlight: 'rgba(2, 119, 207, 0.10)',
  },
  {
    judul: 'Peluang kecil',
    isi: 'Nilaimu masih di bawah rata-rata pendaftar yang diterima.',
    saran: 'Tetap boleh dipilih, tetapi siapkan prodi cadangan di Rencana B.',
    pillCls: 'bg-[#FFF4D6] text-[#9A5B13]',
    Icon: AlertTriangle,
    spotlight: 'rgba(154, 91, 19, 0.10)',
  },
  {
    judul: 'Belum bisa dihitung',
    isi: 'Data peminat atau daya tampung prodi ini tahun lalu belum terbit.',
    saran: 'Cek langsung aturan jalurnya di situs kampus atau tanya Bot Konsul.',
    pillCls: 'bg-[#F1F5F9] text-[#475569]',
    Icon: HelpCircle,
    spotlight: 'rgba(100, 116, 139, 0.08)',
  },
];

export const SUMBER_DATA_LOOP = [
  {
    logo: '/images/sumber/snpmb.png',
    nama: 'Portal SNPMB Nasional',
    host: 'snpmb.id',
    href: 'https://snpmb.id',
  },
  {
    logo: '/images/sumber/unud.png',
    nama: 'Universitas Udayana',
    host: 'pmb.unud.ac.id',
    href: 'https://pmb.unud.ac.id',
  },
  {
    logo: '/images/sumber/undiksha.png',
    nama: 'Universitas Pendidikan Ganesha',
    host: 'penerimaan.undiksha.ac.id',
    href: 'https://penerimaan.undiksha.ac.id',
  },
  {
    logo: '/images/sumber/pnb.png',
    nama: 'Politeknik Negeri Bali',
    host: 'sion.pnb.ac.id',
    href: 'https://sion.pnb.ac.id',
  },
  {
    logo: '/images/sumber/pddikti.png',
    nama: 'Pangkalan Data Pendidikan Tinggi',
    host: 'pddikti.kemdiktisaintek.go.id',
    href: 'https://pddikti.kemdiktisaintek.go.id',
  },
  {
    logo: '/images/sumber/kemendikbud.svg',
    nama: 'Kemendikbudristek',
    host: 'kemdikbud.go.id',
    href: 'https://www.kemdikbud.go.id',
  },
];

export const FAQ_ITEMS = [
  {
    kategori: 'umum',
    q: 'UniPath itu apa dan siapa saja yang bisa memakainya?',
    a: 'UniPath adalah web pemandu gratis untuk siswa SMA/SMK kelas XII di Bali agar bisa memilih jalur SNBP, SNBT, dan Mandiri dengan data yang jelas.',
  },
  {
    kategori: 'umum',
    q: 'Kampus dan program studi apa saja yang tersedia?',
    a: 'Seluruh prodi S1, D4, dan D3 di Universitas Udayana (UNUD), Universitas Pendidikan Ganesha (Undiksha), dan Politeknik Negeri Bali (PNB).',
  },
  {
    kategori: 'umum',
    q: 'Apakah UniPath resmi dari panitia SNPMB atau berbayar?',
    a: 'Tidak berbayar alias 100% gratis, dan UniPath bersifat independen sebagai alat bantu persiapan, bukan situs pendaftaran resmi SNPMB.',
  },
  {
    kategori: 'jalur',
    q: 'Kalau hasilnya peluang besar, berarti pasti diterima?',
    a: 'Belum tentu. Angka di UniPath adalah perkiraan dari keketatan dan daya tampung tahun lalu. Keputusan akhir tetap berada di panitia SNPMB dan PTN.',
  },
  {
    kategori: 'jalur',
    q: 'Belum punya nilai TKA atau skor tryout UTBK, masih bisa dipakai?',
    a: 'Masih bisa. Kamu dapat mengisi angka perkiraan dulu, dan sistem akan memberi tanda bahwa hitungan masih memakai estimasi agar mudah diperbarui nanti.',
  },
  {
    kategori: 'jalur',
    q: 'Bagaimana kalau mau menyiapkan Rencana A dan Rencana B?',
    a: 'Kamu bisa menaruh sampai 6 target prodi sekaligus di jalur SNBP, SNBT, maupun Mandiri agar selalu punya pilihan aman dan pilihan cadangan.',
  },
  {
    kategori: 'fitur',
    q: 'Bisa simulasi naik-turun nilai sebelum menentukan pilihan?',
    a: 'Bisa. Di halaman hasil tersedia simulasi What-If untuk melihat perubahan peluang saat nilai rapor atau subtes UTBK naik, tanpa merusak data aslimu.',
  },
  {
    kategori: 'fitur',
    q: 'Apa fungsi Bot Konsul AI dan apakah ngikutin data nilaiku?',
    a: 'Bot Konsul membantumu membaca arti angka peluang, mengecek syarat mapel, dan menyiapkan berkas memakai bahasa sehari-hari yang gampang diikuti.',
  },
  {
    kategori: 'fitur',
    q: 'Roadmap berkas dan check-in mingguan dipakai untuk apa?',
    a: 'Roadmap merangkum jadwal dan syarat dokumen tiap jalur agar tidak ada yang terlewat, sementara check-in membantu menjaga fokus belajarmu tanpa stres.',
  },
  {
    kategori: 'akun',
    q: 'Apakah nilai rapor dan data pribadiku aman?',
    a: 'Aman. Biodata, nilai rapor, dan check-in hanya bisa dibuka pemilik akun. Nama, email, NISN, sekolah, maupun IP tidak pernah dikirim ke layanan AI.',
  },
  {
    kategori: 'akun',
    q: 'Apakah orang tua bisa ikut melihat rencana prodi saya?',
    a: 'Bisa lewat tautan khusus halaman orang tua yang dapat kamu buat atau cabut sendiri kapan saja dari menu akun, tanpa membagikan kata sandi.',
  },
  {
    kategori: 'akun',
    q: 'Bisa mencoba hitung peluang dulu tanpa membuat akun?',
    aksi: { href: '/prodi', label: 'Coba tanpa akun' },
    a: 'Bisa langsung lewat menu Data prodi dengan tab Coba Cepat, lalu daftar akun gratis kalau ingin menyimpan 6 prodi dan membuka roadmap lengkap.',
  },
];

export const GALERI_KEGIATAN = [
  {
    src: '/images/gallery/activity-1.webp',
    alt: 'Siswa berdiskusi bersama membandingkan pilihan prodi dan jalur masuk',
    label: 'Diskusi pilih prodi',
  },
  {
    src: '/images/gallery/activity-2.webp',
    alt: 'Pelajar mengecek syarat jalur SNBP dan SNBT di laptop',
    label: 'Cek syarat jalur',
  },
  {
    src: '/images/gallery/activity-3.webp',
    alt: 'Catatan jadwal pendaftaran dan strategi Rencana A dan B',
    label: 'Susun Rencana A & B',
  },
  {
    src: '/images/gallery/activity-4.webp',
    alt: 'Mahasiswa di lingkungan kampus negeri setelah lolos seleksi',
    label: 'Menuju kampus tujuan',
  },
  {
    src: '/images/gallery/activity-5.webp',
    alt: 'Siswa kelas XII berlatih persiapan UTBK secara bertahap',
    label: 'Latihan UTBK bertahap',
  },
];
