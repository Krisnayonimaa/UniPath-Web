import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowRight,
  Bot,
  Check,
  ChevronDown,
  GitCompareArrows,
  GraduationCap,
  Layers,
  Lock,
  Route as RouteIcon,
  ShieldCheck,
  Sparkles,
  Target,
  Users,
  X,
} from 'lucide-react';

const KAMPUS_BALI = [
  ['UNUD', 'Universitas Udayana'],
  ['Undiksha', 'Universitas Pendidikan Ganesha'],
  ['PNB', 'Politeknik Negeri Bali'],
];

const METRIK_FAKTA = [
  {
    angka: '3 PTN Bali',
    judul: 'UNUD, Undiksha, dan PNB',
    desc: 'Data prodi, daya tampung, dan peminat resmi seleksi 2025/2026 dalam satu daftar.',
  },
  {
    angka: '71 Langkah',
    judul: 'Roadmap & checklist berkas',
    desc: 'Urutan pendaftaran SNBP, UTBK-SNBT, dan Mandiri supaya tidak ada jadwal terlewat.',
  },
  {
    angka: '0 Data ke AI',
    judul: 'Privasi F7 tersaring otomatis',
    desc: 'Nama, email, NISN, sekolah, dan rapor mentah tidak pernah dikirim ke layanan AI.',
  },
];

const LANGKAH = [
  [
    'Isi nilai',
    'Masukkan nilai rapor, TKA, dan perkiraan UTBK. Tiap kolom diberi label jalur supaya tidak tertukar.',
  ],
  [
    'Pilih prodi',
    'Bandingkan dan pilih sampai 6 prodi incaran di UNUD, Undiksha, maupun PNB.',
  ],
  [
    'Lihat zona & langkah',
    'Baca perkiraan peluang, cek alasan matriks 3×3, lalu ikuti roadmap per jalurnya.',
  ],
];

const HERO_ZONA = [
  {
    zona: 'Aman',
    barClass: 'w-[74%] bg-[#7FC49A]',
    pill: 'bg-[#E4F3EA] text-[#1D7347]',
    marker: 'size-2 rounded-full bg-[#1D7347]',
  },
  {
    zona: 'Realistis',
    barClass: 'w-[50%] bg-[#8FA8F0]',
    pill: 'bg-[#EAF0FD] text-[#2456D3]',
    marker: 'size-[7px] rotate-45 bg-[#2456D3]',
  },
  {
    zona: 'Menantang',
    barClass: 'w-[28%] bg-[#F0B48C]',
    pill: 'bg-[#FCEDE2] text-[#A84B14]',
    marker: 'h-[9px] w-[9px] bg-[#A84B14] [clip-path:polygon(50%_0,100%_100%,0_100%)]',
  },
];

const FAQ = [
  [
    'Apa itu UniPath?',
    'UniPath membantu siswa kelas XII di Bali memilih jalur masuk (SNBP, SNBT, Mandiri) dan prodi di UNUD, Undiksha, dan PNB, berdasarkan data resmi SNPMB 2026.',
  ],
  [
    'Apakah hasilnya menunjukkan peluang pasti untuk diterima?',
    'Tidak. Zona adalah perkiraan dari data seleksi tahun lalu, bukan jaminan lolos. Pakai sebagai bahan diskusi dengan guru BK dan orang tua.',
  ],
  [
    'Kampus dan program studi apa yang tersedia?',
    'Prodi di Universitas Udayana, Universitas Pendidikan Ganesha, dan Politeknik Negeri Bali. Daftar lengkapnya bisa dilihat tanpa akun.',
  ],
  [
    'Data apa yang perlu saya isi?',
    'Nilai rapor, nilai TKA bila sudah ada, dan prodi yang kamu minati. Data pribadimu hanya bisa dilihat olehmu.',
  ],
  [
    'Bagaimana jika saya belum punya nilai TKA atau UTBK resmi?',
    'Isi perkiraanmu. Hasilnya diberi label "memakai estimasi" dan bisa diperbarui kapan saja.',
  ],
];

export default function LandingPage() {
  return (
    <div className="relative overflow-x-clip">
      <style>{`
        @keyframes upFloat {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-7px); }
        }
        @keyframes upFloatSlow {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-5px) rotate(1.2deg); }
        }
        @keyframes upSway {
          0%, 100% { transform: translateX(0px) translateY(0px); }
          50% { transform: translateX(4px) translateY(-4px); }
        }
        .up-float { animation: upFloat 5s ease-in-out infinite; }
        .up-float-slow { animation: upFloatSlow 6.5s ease-in-out infinite; }
        .up-sway { animation: upSway 7s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) {
          .up-float, .up-float-slow, .up-sway { animation: none; }
        }
      `}</style>

      {/* Hero Editorial Bento dengan Grid Halus */}
      <section
        className="border-b border-[#DCE6F2]/80 bg-white"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(2,119,207,0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(2,119,207,0.04) 1px, transparent 1px)',
          backgroundSize: '36px 36px',
        }}
      >
        <div className="mx-auto grid w-full max-w-[1120px] items-center gap-10 px-4 pt-10 pb-12 md:grid-cols-12 md:px-8 md:py-14 xl:px-0">
          {/* Kolom Kiri */}
          <div className="ux-fade-up flex flex-col gap-4 md:col-span-6">
            <span className="inline-flex w-fit items-center gap-2 rounded-full border border-[#9CCBF2] bg-[#E8F4FF] px-3.5 py-1 text-[12.5px] font-semibold text-[#0266B0]">
              <GraduationCap className="size-3.5" aria-hidden />
              <span>Referensi SNPMB 2026 · Khusus Siswa Kelas XII Bali</span>
            </span>

            <h1 className="font-heading text-[34px] leading-[1.15] text-[#123B70] md:text-[42px]">
              Pilih jalur PTN dengan kepala{' '}
              <span className="relative inline-block text-[#028DEE]">
                dingin
                <span
                  aria-hidden
                  className="absolute inset-x-0 bottom-1 -z-10 h-2.5 rounded-full bg-[#FFF4D6]"
                />
              </span>
            </h1>

            <p className="max-w-[500px] text-[15.5px] leading-[24px] text-[#475569]">
              Lihat perkiraan peluangmu di SNBP, SNBT, dan Mandiri untuk UNUD, Undiksha, dan PNB. Semua angka disertai sumber resmi dan tahunnya.
            </p>

            <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:flex-wrap sm:items-center">
              <Link
                href="/daftar"
                className="inline-flex w-full items-center justify-center gap-2 rounded-[12px] bg-[#0277CF] px-5 py-3 font-sans text-[15px] font-semibold tracking-[-0.01em] text-white shadow-xs transition-colors hover:bg-[#0266B0] sm:w-auto"
              >
                <span>Mulai cek peluang</span>
                <ArrowRight className="size-4 stroke-[2.2]" aria-hidden />
              </Link>
              <Link
                href="/prodi"
                className="inline-flex w-full items-center justify-center gap-2 rounded-[12px] border-[1.5px] border-[#028DEE] bg-white px-5 py-3 font-sans text-[15px] font-semibold tracking-[-0.01em] text-[#0277CF] transition-colors hover:bg-[#E8F4FF] sm:w-auto"
              >
                <span>Cek zona tanpa daftar</span>
                <ArrowRight className="size-4 stroke-[2.2]" aria-hidden />
              </Link>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-2">
              {KAMPUS_BALI.map(([singkat, lengkap]) => (
                <span
                  key={singkat}
                  title={lengkap}
                  className="rounded-full border border-[#DCE6F2] bg-[#F7FAFD] px-3 py-1 text-[12px] font-semibold text-[#123B70]"
                >
                  {singkat} · <span className="font-normal text-[#475569]">{lengkap}</span>
                </span>
              ))}
            </div>
          </div>

          {/* Kolom Kanan: Mascot Hero Stage + Floating Callouts */}
          <div className="relative md:col-span-6">
            <figure
              aria-label="Contoh tampilan zona peluang UniPath"
              className="relative flex min-h-[340px] w-full flex-col justify-between overflow-hidden rounded-[24px] p-5 shadow-md sm:min-h-[390px] sm:p-6"
              style={{
                backgroundImage:
                  'linear-gradient(155deg, #0D356A 0%, #0277CF 58%, #1498EA 100%)',
              }}
            >
              {/* Grid tipis & bola cahaya */}
              <div
                aria-hidden
                className="pointer-events-none absolute inset-0 opacity-20"
                style={{
                  backgroundImage:
                    'linear-gradient(to right, rgba(255,255,255,0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.22) 1px, transparent 1px)',
                  backgroundSize: '28px 28px',
                }}
              />
              <div
                aria-hidden
                className="pointer-events-none absolute -top-12 -right-12 size-44 rounded-full bg-white/15 blur-xs"
              />
              <div
                aria-hidden
                className="pointer-events-none absolute -bottom-14 -left-10 size-44 rounded-full bg-[#FFF4D6]/15"
              />

              {/* Baris atas: Floating callout kiri + Pathy kanan */}
              <div className="relative z-10 flex items-start justify-between gap-3">
                <div className="rounded-[12px] border border-white/25 bg-white/95 px-3.5 py-2.5 shadow-sm backdrop-blur">
                  <div className="flex items-center gap-1.5 text-[11.5px] font-bold text-[#0266B0]">
                    <Lock className="size-3.5" aria-hidden />
                    <span>Aturan Lockout SNBP</span>
                  </div>
                  <p className="mt-0.5 max-w-[190px] text-[11.5px] leading-[16px] text-[#475569]">
                    Lulus SNBP otomatis menutup SNBT &amp; Mandiri tahun ini.
                  </p>
                </div>

                <div className="up-float flex flex-col items-center rounded-[16px] border border-white/25 bg-white/15 px-3 py-2 backdrop-blur-xs">
                  <Image
                    src="/images/maskot-burung.svg"
                    alt="Maskot Pathy UniPath"
                    width={72}
                    height={80}
                    unoptimized
                    className="h-16 w-auto sm:h-20"
                  />
                  <span className="mt-1 rounded-full bg-[#FFF4D6] px-2.5 py-0.5 text-[10.5px] font-bold text-[#123B70]">
                    Pathy · Pemandu Jalur
                  </span>
                </div>
              </div>

              {/* Baris tengah/bawah: Kartu Preview Zona + Pin Privasi */}
              <div className="relative z-10 mt-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                <div className="w-full max-w-[300px] rounded-[16px] bg-white p-4 shadow-md">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Target className="size-4 shrink-0 text-[#0277CF]" aria-hidden />
                      <p className="text-[14px] font-bold text-[#123B70]">Zona peluangmu</p>
                    </div>
                    <span className="rounded-full bg-[#E8F4FF] px-2 py-0.5 text-[10.5px] font-semibold text-[#0266B0]">
                      Contoh tampilan
                    </span>
                  </div>
                  <ul className="mt-3 space-y-2">
                    {HERO_ZONA.map((item) => (
                      <li key={item.zona} className="flex items-center gap-2">
                        <span
                          className={`flex h-6 w-24 shrink-0 items-center gap-1.5 rounded-full px-2 text-[12px] font-medium ${item.pill}`}
                        >
                          <span aria-hidden className={`shrink-0 ${item.marker}`} />
                          {item.zona}
                        </span>
                        <div className="h-[6px] flex-1 overflow-hidden rounded-full bg-[#E8F4FF]">
                          <div className={`h-full rounded-full ${item.barClass}`} />
                        </div>
                      </li>
                    ))}
                  </ul>
                  <figcaption className="mt-2.5 text-[11px] font-medium text-[#6B6B6B]">
                    Perkiraan · Referensi seleksi SNPMB 2026
                  </figcaption>
                </div>

                <div className="up-sway flex items-center gap-2 self-start rounded-[12px] border border-white/25 bg-[#123B70]/90 px-3.5 py-2.5 text-white shadow-sm sm:self-end">
                  <ShieldCheck className="size-4 shrink-0 text-[#F5B731]" aria-hidden />
                  <div className="text-[11.5px] leading-[16px]">
                    <p className="font-bold">Privasi F7 Terjaga</p>
                    <p className="text-[#C9D9EE]">Data rapor &amp; identitas privat</p>
                  </div>
                </div>
              </div>
            </figure>
          </div>
        </div>
      </section>

      <div className="mx-auto flex w-full max-w-[1120px] flex-col gap-12 px-4 pt-10 pb-14 md:px-8 xl:px-0">
        {/* Strip Fakta Jujur (3 Kolom Bento) */}
        <section aria-label="Ringkasan cakupan data UniPath" className="grid gap-4 md:grid-cols-3">
          {METRIK_FAKTA.map((m) => (
            <div
              key={m.angka}
              className="rounded-[16px] border border-[#DCE6F2] bg-white p-5 transition-colors hover:border-[#9CCBF2]"
            >
              <p className="font-heading text-[26px] leading-tight text-[#0277CF]">
                {m.angka}
              </p>
              <p className="mt-1 text-[15px] font-bold text-[#123B70]">{m.judul}</p>
              <p className="mt-1 text-[13px] leading-[19px] text-[#475569]">{m.desc}</p>
            </div>
          ))}
        </section>

        {/* Bento Showcase 6 Fitur + Ilustrasi Gerak Open Doodles */}
        <section id="fitur" className="space-y-5">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-[13px] font-bold tracking-wide text-[#0266B0] uppercase">
                Fitur Utama UniPath
              </p>
              <h2 className="mt-1 font-heading text-[30px] leading-tight text-[#123B70] md:text-[34px]">
                Semua alat susun strategi, <span className="text-[#028DEE]">satu tempat</span>
              </h2>
            </div>
            <Link
              href="/prodi"
              className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#0277CF] hover:underline"
            >
              <span>Eksplor data prodi Bali</span>
              <ArrowRight className="size-4" aria-hidden />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            {/* Fitur 1 (7 kol): Glass-Box 3x3 + Open Doodles reading.svg */}
            <article className="flex flex-col justify-between gap-4 overflow-hidden rounded-[20px] border border-[#DCE6F2] bg-[#F3F8FE] p-6 lg:col-span-7 sm:flex-row sm:items-center">
              <div className="flex-1 space-y-2.5">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-[12px] font-semibold text-[#0266B0]">
                  <Layers className="size-3.5" aria-hidden />
                  <span>Transparan · Bukan kotak hitam</span>
                </span>
                <h3 className="text-[20px] font-bold text-[#123B70]">
                  Peta Zona Glass-Box 3×3 &amp; What-If
                </h3>
                <p className="text-[14px] leading-[21px] text-[#475569]">
                  Setiap zona dihitung lewat matriks posisi nilai vs tingkat persaingan prodi. Geser slider latihan untuk cek dampak kenaikan rapor atau skor UTBK secara langsung.
                </p>
                <div className="flex flex-wrap gap-1.5 pt-1 text-[11.5px] font-semibold">
                  <span className="rounded-full bg-[#E4F3EA] px-2.5 py-0.5 text-[#1D7347]">Aman</span>
                  <span className="rounded-full bg-[#EAF0FD] px-2.5 py-0.5 text-[#2456D3]">Realistis</span>
                  <span className="rounded-full bg-[#FCEDE2] px-2.5 py-0.5 text-[#A84B14]">Menantang</span>
                </div>
              </div>
              <div className="up-float-slow mx-auto w-[170px] shrink-0 sm:w-[195px]">
                <Image
                  src="/images/doodles/reading.svg"
                  alt="Ilustrasi siswa membaca peta peluang"
                  width={220}
                  height={165}
                  unoptimized
                  className="h-auto w-full object-contain"
                />
              </div>
            </article>

            {/* Fitur 2 (5 kol): Simulasi 3 Babak + Open Doodles float.svg */}
            <article className="flex flex-col justify-between gap-3 overflow-hidden rounded-[20px] border border-[#F5B731]/60 bg-[#FFF7DF] p-6 lg:col-span-5">
              <div className="space-y-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-[12px] font-semibold text-[#123B70]">
                  <Sparkles className="size-3.5 text-[#0277CF]" aria-hidden />
                  <span>Simulasi interaktif 3 babak</span>
                </span>
                <h3 className="text-[20px] font-bold text-[#123B70]">
                  Simulasi Strategi SNBP → SNBT → Mandiri
                </h3>
                <p className="text-[13.5px] leading-[20px] text-[#475569]">
                  Uji skenario kelulusan tiap babak dan lihat jalur mana yang terbuka atau otomatis terkunci sesuai aturan SNPMB 2026.
                </p>
              </div>
              <div className="up-float ml-auto w-[155px]">
                <Image
                  src="/images/doodles/float.svg"
                  alt="Ilustrasi siswa memilih strategi jalur PTN"
                  width={180}
                  height={135}
                  unoptimized
                  className="h-auto w-full object-contain"
                />
              </div>
            </article>

            {/* Fitur 3 (4 kol): Roadmap */}
            <article className="flex flex-col justify-between gap-3 rounded-[20px] border border-[#DCE6F2] bg-white p-5 lg:col-span-4">
              <div className="space-y-2">
                <span className="grid size-10 place-items-center rounded-[12px] bg-[#E8F4FF] text-[#0277CF]">
                  <RouteIcon className="size-5" aria-hidden />
                </span>
                <h3 className="text-[17px] font-bold text-[#123B70]">
                  Roadmap 71 Langkah &amp; Berkas
                </h3>
                <p className="text-[13.5px] leading-[20px] text-[#475569]">
                  Checklist jadwal resmi &amp; daftar berkas tiap jalur. Centang progresmu dan unduh daftar berkas kapan saja.
                </p>
              </div>
              <span className="w-fit rounded-full bg-[#F1F5F9] px-2.5 py-0.5 text-[11.5px] font-semibold text-[#475569]">
                Termasuk catatan jujur PNB Mandiri
              </span>
            </article>

            {/* Fitur 4 (4 kol): Bandingkan & Rencana B */}
            <article className="flex flex-col justify-between gap-3 rounded-[20px] border border-[#DCE6F2] bg-white p-5 lg:col-span-4">
              <div className="space-y-2">
                <span className="grid size-10 place-items-center rounded-[12px] bg-[#E8F4FF] text-[#0277CF]">
                  <GitCompareArrows className="size-5" aria-hidden />
                </span>
                <h3 className="text-[17px] font-bold text-[#123B70]">
                  Bandingkan Prodi &amp; Rencana B
                </h3>
                <p className="text-[13.5px] leading-[20px] text-[#475569]">
                  Jajarkan 2–3 prodi dari daya tampung hingga UKT, lalu pilih prodi cadangan di zona Aman/Realistis.
                </p>
              </div>
              <span className="w-fit rounded-full bg-[#E4F3EA] px-2.5 py-0.5 text-[11.5px] font-semibold text-[#1D7347]">
                Anti panik saat pilih jurusan
              </span>
            </article>

            {/* Fitur 5 (4 kol): Halaman Orang Tua */}
            <article className="flex flex-col justify-between gap-3 rounded-[20px] border border-[#DCE6F2] bg-white p-5 lg:col-span-4">
              <div className="space-y-2">
                <span className="grid size-10 place-items-center rounded-[12px] bg-[#E8F4FF] text-[#0277CF]">
                  <Users className="size-5" aria-hidden />
                </span>
                <h3 className="text-[17px] font-bold text-[#123B70]">
                  Halaman Khusus Orang Tua
                </h3>
                <p className="text-[13.5px] leading-[20px] text-[#475569]">
                  Bagikan ringkasan target prodi lewat tautan hanya-baca beserta 3 panduan diskusi tenang. Bisa dicabut kapan saja.
                </p>
              </div>
              <span className="w-fit rounded-full bg-[#E8F4FF] px-2.5 py-0.5 text-[11.5px] font-semibold text-[#0266B0]">
                Rapor &amp; skor mentah tetap privat
              </span>
            </article>

            {/* Fitur 6 (12 kol): Bot Konsul AI + Open Doodles meditating.svg */}
            <article className="flex flex-col justify-between gap-5 overflow-hidden rounded-[20px] border border-[#DCE6F2] bg-white p-6 lg:col-span-12 md:flex-row md:items-center">
              <div className="up-sway mx-auto w-[150px] shrink-0 md:mx-0 md:w-[175px]">
                <Image
                  src="/images/doodles/meditating.svg"
                  alt="Ilustrasi siswa berdiskusi tenang bersama Bot Konsul AI"
                  width={200}
                  height={150}
                  unoptimized
                  className="h-auto w-full object-contain"
                />
              </div>
              <div className="flex-1 space-y-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E8F4FF] px-3 py-1 text-[12px] font-semibold text-[#0266B0]">
                  <Bot className="size-3.5" aria-hidden />
                  <span>Asisten Konsultasi · Bahasa Sehari-hari</span>
                </span>
                <h3 className="text-[20px] font-bold text-[#123B70]">
                  Bot Konsul AI yang paham posisi zonamu
                </h3>
                <p className="max-w-[680px] text-[14px] leading-[21px] text-[#475569]">
                  Bingung soal nilai kecil atau beda SNBP, SNBT, dan Mandiri? Tanyakan langsung dengan bahasa santai. Zona tetap dihitung oleh mesin deterministik di server, dan AI hanya membantu menjelaskan dengan ramah tanpa menerima data pribadimu.
                </p>
              </div>
              <div className="shrink-0">
                <Link
                  href="/daftar"
                  className="inline-flex items-center gap-2 rounded-[12px] border-[1.5px] border-[#028DEE] bg-white px-4 py-2.5 font-sans text-[14px] font-semibold text-[#0277CF] transition-colors hover:bg-[#E8F4FF]"
                >
                  <span>Coba sekarang</span>
                  <ArrowRight className="size-4" aria-hidden />
                </Link>
              </div>
            </article>
          </div>
        </section>

        {/* Pita Kontras Navy — Cara Kerjanya + Apa Ini dan Bukan Apa */}
        <section
          id="cara-kerja"
          className="scroll-mt-20 space-y-6 rounded-[24px] bg-[#123B70] p-6 text-white md:p-10"
        >
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-[12.5px] font-bold tracking-wide text-[#9CCBF2] uppercase">
                Cara kerjanya
              </p>
              <h2 className="mt-1 font-heading text-[28px] leading-tight text-white md:text-[34px]">
                Tiga langkah sebelum memutuskan pilihan
              </h2>
            </div>
            <p className="max-w-[380px] text-[13.5px] leading-[20px] text-[#C9D9EE]">
              Pelan-pelan saja. Semua perkiraan bisa kamu ubah lagi kapan pun nilai tryout atau pilihan prodimu bertambah.
            </p>
          </div>

          <ol className="grid gap-4 md:grid-cols-3">
            {LANGKAH.map(([judul, isi], i) => (
              <li
                key={judul}
                className="flex flex-col gap-2.5 rounded-[16px] border border-white/15 bg-white/10 p-5 backdrop-blur-xs"
              >
                <span className="grid size-9 place-items-center rounded-full bg-[#028DEE] font-heading text-[18px] text-white">
                  {i + 1}
                </span>
                <h3 className="text-[17px] font-bold text-white">{judul}</h3>
                <p className="text-[13.5px] leading-[20px] text-[#DCE6F2]">{isi}</p>
              </li>
            ))}
          </ol>

          <div className="rounded-[16px] border border-white/15 bg-white/10 p-5">
            <h3 className="text-[16px] font-bold text-[#FFF4D6]">
              Apa ini, dan bukan apa
            </h3>
            <div className="mt-3 grid gap-2.5 text-[14px] leading-[21px] sm:grid-cols-2">
              <div className="flex items-start gap-2.5">
                <Check className="mt-0.5 size-4 shrink-0 text-[#7FC49A]" aria-hidden />
                <span>Perkiraan kasar dari data seleksi tahun lalu</span>
              </div>
              <div className="flex items-start gap-2.5">
                <X className="mt-0.5 size-4 shrink-0 text-[#F0B48C]" aria-hidden />
                <span>Bukan prediksi pasti lolos atau tidak</span>
              </div>
              <div className="flex items-start gap-2.5">
                <Check className="mt-0.5 size-4 shrink-0 text-[#7FC49A]" aria-hidden />
                <span>Aturan tiap jalur dalam bahasa sederhana</span>
              </div>
              <div className="flex items-start gap-2.5">
                <X className="mt-0.5 size-4 shrink-0 text-[#F0B48C]" aria-hidden />
                <span>Bukan pengganti diskusi dengan guru BK</span>
              </div>
            </div>
          </div>
        </section>

        {/* FAQ 2 Kolom */}
        <section id="faq" className="scroll-mt-20 grid gap-8 lg:grid-cols-12">
          <div className="flex flex-col justify-between gap-5 lg:col-span-5">
            <div className="space-y-3">
              <p className="text-[13px] font-bold tracking-wide text-[#0266B0] uppercase">
                FAQ
              </p>
              <h2 className="font-heading text-[30px] leading-tight text-[#123B70] md:text-[34px]">
                Pertanyaan yang sering <span className="text-[#028DEE]">diajukan</span>
              </h2>
              <p className="text-[14.5px] leading-[22px] text-[#475569]">
                Temukan jawaban tentang cara kerja UniPath, sumber data yang dipakai, dan arti hasil estimasinya sebelum mulai menyusun strategi.
              </p>
            </div>

            <div className="flex items-center gap-4 rounded-[16px] border border-[#DCE6F2] bg-[#F3F8FE] p-4">
              <Image
                src="/images/maskot-rayakan.svg"
                alt="Maskot Pathy merayakan kesiapan siswa"
                width={64}
                height={70}
                unoptimized
                className="up-float-slow h-16 w-auto shrink-0"
              />
              <div className="space-y-1.5">
                <p className="text-[13.5px] font-bold text-[#123B70]">
                  Ingin cek prodi dulu tanpa akun?
                </p>
                <Link
                  href="/prodi"
                  className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#0277CF] hover:underline"
                >
                  <span>Buka jelajah prodi &amp; cek zona cepat</span>
                  <ArrowRight className="size-3.5" aria-hidden />
                </Link>
              </div>
            </div>
          </div>

          <div className="space-y-3 lg:col-span-7">
            {FAQ.map(([q, a], i) => (
              <details
                key={q}
                open={i === 0}
                className="group rounded-[14px] border border-[#DCE6F2] bg-white px-5 py-4 transition-colors open:border-[#028DEE] open:bg-[#F3F8FE]/40"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-[15.5px] leading-[23px] font-bold text-[#123B70] group-open:text-[#0266B0] [&::-webkit-details-marker]:hidden">
                  <span>{q}</span>
                  <ChevronDown
                    className="size-[18px] shrink-0 text-[#64748B] transition-transform group-open:rotate-180 group-open:text-[#0266B0]"
                    aria-hidden
                  />
                </summary>
                <p className="mt-2.5 text-[14px] leading-[22px] text-[#475569]">{a}</p>
              </details>
            ))}
          </div>
        </section>

        {/* CTA Penutup Ringkas */}
        <section className="flex flex-col items-start justify-between gap-5 rounded-[24px] border border-[#9CCBF2] bg-[#E8F4FF] p-6 md:flex-row md:items-center md:p-8">
          <div className="space-y-1.5">
            <h2 className="font-heading text-[24px] leading-tight text-[#123B70] md:text-[28px]">
              Siap memetakan jalur PTN-mu hari ini?
            </h2>
            <p className="text-[14.5px] leading-[21px] text-[#475569]">
              Gratis untuk siswa kelas XII. Semua perkiraan disajikan dengan data sumber dan tahun yang jelas.
            </p>
          </div>
          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
            <Link
              href="/daftar"
              className="inline-flex items-center justify-center gap-2 rounded-[12px] bg-[#0277CF] px-5 py-3 font-sans text-[14.5px] font-semibold text-white transition-colors hover:bg-[#0266B0]"
            >
              <span>Mulai cek peluang</span>
              <ArrowRight className="size-4" aria-hidden />
            </Link>
            <Link
              href="/prodi"
              className="inline-flex items-center justify-center gap-2 rounded-[12px] border-[1.5px] border-[#028DEE] bg-white px-5 py-3 font-sans text-[14.5px] font-semibold text-[#0277CF] transition-colors hover:bg-[#F7FAFD]"
            >
              <span>Lihat data prodi</span>
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
