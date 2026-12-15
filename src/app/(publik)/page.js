import Image from 'next/image';
import Link from 'next/link';
import {
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  HelpCircle,
  Scale,
  ShieldCheck,
} from 'lucide-react';
import {
  BlurText,
  CountUp,
  FadeContent,
  FaqAccordion,
  LogoLoop,
  SpotlightCard,
} from '@/components/ui/reactbits';
import { GradientASCII } from '@/components/ui/GradientASCII';
import { getPublikStats } from '@/lib/publik-stats';

const HERO_REVIEWERS = [
  { src: '/images/hero/reviewer-1.webp', nama: 'Putu', tag: 'Putu · SNBP UNUD' },
  { src: '/images/hero/reviewer-2.webp', nama: 'Kadek', tag: 'Kadek · SNBT Undiksha' },
  { src: '/images/hero/reviewer-3.webp', nama: 'Komang', tag: 'Komang · Mandiri PNB' },
  { src: '/images/hero/reviewer-4.webp', nama: 'Made', tag: 'Made · Kelas XII Bali' },
];

const METRIK = [
  { to: 3, suffix: '', label: 'PTN Negeri Bali' },
  { to: 6, suffix: '', label: 'Prodi Target' },
  { to: 3, suffix: ' thn', label: 'Data Keketatan' },
  { to: 3, suffix: '', label: 'Jalur Seleksi' },
];

const LANGKAH = [
  {
    no: '01',
    label: 'LANGKAH 01',
    judul: 'Isi nilai',
    isi: 'Rapor, TKA, dan estimasi UTBK. Tiap isian berlabel jalur yang memakainya.',
    href: '/daftar',
    cardCls: 'bg-[#0277CF] text-white',
    tabCls: 'bg-[#0277CF]',
    metaCls: 'text-white/85',
    isiCls: 'text-white/90',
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

const TINGKAT_PELUANG = [
  {
    judul: 'Peluang besar',
    isi: 'Nilaimu lebih tinggi dari rata-rata siswa yang diterima tahun lalu.',
    pillCls: 'bg-[#E4F3EA] text-[#1D7347]',
    barCls: 'w-[82%] bg-[#1D7347]',
    Icon: ShieldCheck,
    spotlight: 'rgba(29, 115, 71, 0.10)',
  },
  {
    judul: 'Peluang sedang',
    isi: 'Nilaimu setara dengan rata-rata siswa yang diterima tahun lalu.',
    pillCls: 'bg-[#E8F4FF] text-[#0266B0]',
    barCls: 'w-[56%] bg-[#0277CF]',
    Icon: Scale,
    spotlight: 'rgba(2, 119, 207, 0.10)',
  },
  {
    judul: 'Peluang kecil',
    isi: 'Nilaimu di bawah rata-rata siswa yang diterima. Siapkan pilihan cadangan.',
    pillCls: 'bg-[#FFF4D6] text-[#9A5B13]',
    barCls: 'w-[32%] bg-[#9A5B13]',
    Icon: AlertTriangle,
    spotlight: 'rgba(154, 91, 19, 0.10)',
  },
  {
    judul: 'Belum bisa dihitung',
    isi: 'Data peminat prodi ini tahun lalu belum terbit.',
    pillCls: 'bg-[#F1F5F9] text-[#64748B]',
    barCls: null,
    Icon: HelpCircle,
    spotlight: 'rgba(100, 116, 139, 0.08)',
  },
];

const SUMBER_DATA_LOOP = [
  {
    logo: '/images/sumber/snpmb.svg',
    nama: 'Portal SNPMB Nasional',
    host: 'snpmb.id',
    href: 'https://snpmb.id',
  },
  {
    logo: '/images/sumber/unud.svg',
    nama: 'Universitas Udayana',
    host: 'pmb.unud.ac.id',
    href: 'https://pmb.unud.ac.id',
  },
  {
    logo: '/images/sumber/undiksha.svg',
    nama: 'Universitas Pendidikan Ganesha',
    host: 'penerimaan.undiksha.ac.id',
    href: 'https://penerimaan.undiksha.ac.id',
  },
  {
    logo: '/images/sumber/pnb.svg',
    nama: 'Politeknik Negeri Bali',
    host: 'sion.pnb.ac.id',
    href: 'https://sion.pnb.ac.id',
  },
  {
    logo: '/images/sumber/pddikti.svg',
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

const FAQ = [
  [
    'Kalau hasilnya peluang besar, berarti pasti diterima?',
    'Belum tentu. Angka di UniPath adalah perkiraan dari keketatan dan daya tampung tahun sebelumnya, sedangkan keputusan lulus tetap di tangan panitia SNPMB dan PTN.',
  ],
  [
    'Kampus dan prodi apa saja yang ada di UniPath?',
    'Semua program studi S1, D4, dan D3 di Universitas Udayana (UNUD), Universitas Pendidikan Ganesha (Undiksha), dan Politeknik Negeri Bali (PNB).',
  ],
  [
    'Data apa saja yang perlu diisi di awal?',
    'Cukup rata-rata nilai rapor semester 1 sampai 5, nilai TKA kalau sudah ikut, dan perkiraan skor UTBK. Kamu bebas melengkapi sisanya belakangan dari dashboard.',
  ],
  [
    'Belum punya nilai TKA atau skor tryout UTBK, masih bisa dipakai?',
    'Masih bisa. Kamu tinggal masukkan angka perkiraanmu dulu, dan sistem memberi tanda bahwa hitungan masih memakai estimasi agar kamu tahu bagian mana yang perlu diperbarui.',
  ],
  [
    'Aman tidak kalau memasukkan nilai rapor di sini?',
    'Aman. Biodata, nilai rapor, dan catatan check-in hanya bisa dibuka oleh pemilik akun, dan identitas seperti nama, email, atau asal sekolah tidak pernah dikirim ke layanan AI.',
  ],
  [
    'Pilihan prodi bisa diubah lagi setelah melihat hasilnya?',
    'Bisa kapan saja. Kamu dapat membandingkan sampai 6 target prodi sekaligus dan menggeser simulasi nilai untuk menyiapkan Rencana A maupun Rencana B.',
  ],
  [
    'Apa bedanya halaman cek peluang dengan Bot Konsul?',
    'Peluang dihitung memakai rumus tetap dari data resmi supaya angkanya konsisten. Bot Konsul membantumu memahami arti angka itu dan menyiapkan berkas dengan bahasa yang mudah diikuti.',
  ],
  [
    'Apakah orang tua bisa ikut melihat rencana prodi saya?',
    'Bisa lewat tautan khusus halaman orang tua yang bisa kamu bagikan atau matikan sendiri dari akunmu, tanpa perlu memberi kata sandi akun.',
  ],
];

const GALERI_KEGIATAN = [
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

export default async function LandingPage() {
  const { totalSiswa } = await getPublikStats();
  const punyaStatSiswa = typeof totalSiswa === 'number' && totalSiswa >= 10;
  return (
    <div className="bg-white transition-colors dark:bg-[#0B192E]">
      {/* 1. Hero dengan GradientASCII Palet UniPath */}
      <section className="relative overflow-hidden border-b border-[#E6EEF6] bg-[#F7FAFD] transition-colors dark:border-[#1E3A63] dark:bg-[#0B192E]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 select-none"
        >
          <GradientASCII
            colors={['#E8F4FF', '#028DEE', '#0277CF', '#123B70']}
            shape="horizon"
            characters=" =+xX0S8#@"
            cellSize={18}
            density={0.78}
            glyphOpacity={0.38}
            gradientOpacity={0.32}
            glow={0.18}
            flicker={0.18}
            softness={0.6}
            scale={1.05}
            flow={0.45}
            speed={0.75}
            grain={0.04}
            lightMode={true}
            mouseInteraction={true}
            clickEffect="wave"
            intro={true}
          />
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[1] dark:hidden md:hidden"
          style={{
            background:
              'radial-gradient(ellipse 96% 46% at 50% 24%, rgba(247,250,253,0.92) 0%, rgba(247,250,253,0.72) 55%, rgba(247,250,253,0.12) 100%)',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[1] hidden md:block dark:hidden"
          style={{
            background:
              'radial-gradient(ellipse 68% 62% at 26% 50%, rgba(247,250,253,0.82) 0%, rgba(247,250,253,0.46) 52%, rgba(247,250,253,0.06) 100%)',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[1] hidden dark:block"
          style={{
            background:
              'radial-gradient(ellipse 75% 65% at 32% 45%, rgba(11,25,46,0.86) 0%, rgba(11,25,46,0.68) 55%, rgba(11,25,46,0.28) 100%)',
          }}
        />
        <div className="relative z-10 mx-auto grid w-full max-w-[1120px] items-center gap-10 px-4 pt-12 pb-14 md:grid-cols-12 md:px-8 md:py-16 xl:px-0">
          {/* Hero Kiri */}
          <div className="flex flex-col gap-4 md:col-span-6">
            <h1 className="font-heading text-[38px] leading-[1.1] text-[#123B70] dark:text-[#F7FAFD] md:text-[50px]">
              <BlurText text="Pilih jalur PTN" stepMs={55} />
              <br />
              <BlurText text="dengan" delay={140} stepMs={55} />{' '}
              <BlurText
                text="kepala dingin."
                delay={210}
                stepMs={55}
                className="text-[#028DEE]"
              />
            </h1>

            <FadeContent delay={120} y={10}>
              <p className="max-w-[460px] text-[15px] leading-[23px] text-[#4A5A6B] dark:text-[#C9D8EA]">
                Lihat perkiraan peluangmu di UNUD, Undiksha, dan PNB untuk jalur SNBP, SNBT, dan Mandiri, lengkap dengan aturan dan roadmap berkasnya.
              </p>
            </FadeContent>

            <FadeContent delay={200} y={10}>
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  href="/daftar"
                  className="inline-flex items-center justify-center gap-2 rounded-[8px] bg-[#0277CF] px-5 py-3 font-sans text-[14px] font-semibold text-white transition-all hover:bg-[#0266B0] active:scale-[0.98]"
                >
                  <span>Mulai cek peluang</span>
                  <ArrowRight className="size-4 stroke-[2.2]" aria-hidden />
                </Link>
                <Link
                  href="/prodi"
                  className="inline-flex items-center justify-center rounded-[8px] border border-[#D5DEE9] bg-white px-5 py-3 font-sans text-[14px] font-semibold text-[#123B70] transition-all hover:bg-[#F7FAFD] active:scale-[0.98] dark:border-[#1E3A63] dark:bg-[#0F2647] dark:text-[#F7FAFD] dark:hover:bg-[#123B70]"
                >
                  Lihat data prodi
                </Link>
              </div>
            </FadeContent>

            <FadeContent delay={280} y={8}>
              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <div className="flex items-center -space-x-2.5">
                  {HERO_REVIEWERS.map((r) => (
                    <div key={r.src} className="group relative">
                      <Image
                        src={r.src}
                        alt={r.tag}
                        width={44}
                        height={44}
                        unoptimized
                        className="size-10 rounded-full border-2 border-[#F7FAFD] bg-[#E8F4FF] object-cover transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:z-10 group-hover:-translate-y-1 group-hover:scale-110 motion-reduce:transition-none dark:border-[#0B192E]"
                      />
                      <span
                        role="tooltip"
                        className="pointer-events-none absolute -top-9 left-1/2 z-20 -translate-x-1/2 translate-y-1 whitespace-nowrap rounded-md bg-[#123B70] px-2.5 py-1 text-[11px] font-medium text-white opacity-0 shadow-sm transition-all duration-200 group-hover:translate-y-0 group-hover:opacity-100 motion-reduce:transition-none"
                      >
                        {r.tag}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="text-[12.5px] leading-[1.35]">
                  <p className="font-semibold text-[#123B70] dark:text-[#F7FAFD]">
                    {punyaStatSiswa ? (
                      <>
                        <CountUp to={totalSiswa} suffix="+" duration={800} /> siswa Bali sudah cek peluang
                      </>
                    ) : (
                      'Dipakai siswa SMA/SMK Bali cek peluang'
                    )}
                  </p>
                  <p className="text-[#6B6B6B] dark:text-[#9BB5D6]">
                    SNBP, SNBT, dan Mandiri · 100% gratis
                  </p>
                </div>
              </div>
            </FadeContent>
          </div>

          {/* Hero Kanan: 3 Kapsul Foto Asli WebP (Bebas Overlap) + Kartu 3 PTN Negeri di Bali */}
          <div className="relative mx-auto w-full max-w-[470px] md:col-span-6">
            <div className="flex items-end justify-center gap-3 pt-2 sm:gap-4 md:justify-end">
              {/* Kapsul Kiri */}
              <FadeContent delay={120} y={14}>
                <div className="h-[215px] w-[98px] shrink-0 overflow-hidden rounded-full border border-[#D5DEE9] bg-[#E8F4FF] shadow-xs transition-transform duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] hover:-translate-y-2 hover:scale-[1.02] motion-reduce:transition-none dark:border-[#1E3A63] dark:bg-[#0F2647] sm:h-[275px] sm:w-[130px]">
                  <Image
                    src="/images/hero/student-1.webp"
                    alt="Siswa persiapan jalur SNBP dan SNBT"
                    width={520}
                    height={900}
                    unoptimized
                    className="size-full object-cover object-top"
                  />
                </div>
              </FadeContent>

              {/* Kapsul Tengah (Paling Tinggi) */}
              <FadeContent delay={200} y={18}>
                <div className="h-[260px] w-[110px] shrink-0 overflow-hidden rounded-full border border-[#D5DEE9] bg-[#EDF0F3] shadow-sm transition-transform duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] hover:-translate-y-2 hover:scale-[1.02] motion-reduce:transition-none dark:border-[#1E3A63] dark:bg-[#0F2647] sm:h-[330px] sm:w-[144px]">
                  <Image
                    src="/images/hero/student-2.webp"
                    alt="Calon mahasiswa PTN negeri di Bali"
                    width={520}
                    height={900}
                    unoptimized
                    className="size-full object-cover object-top"
                  />
                </div>
              </FadeContent>

              {/* Kapsul Kanan */}
              <FadeContent delay={280} y={14}>
                <div className="h-[205px] w-[98px] shrink-0 overflow-hidden rounded-full border border-[#D5DEE9] bg-[#E8F4FF] shadow-xs transition-transform duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] hover:-translate-y-2 hover:scale-[1.02] motion-reduce:transition-none dark:border-[#1E3A63] dark:bg-[#0F2647] sm:h-[260px] sm:w-[130px]">
                  <Image
                    src="/images/hero/student-3.webp"
                    alt="Siswa kelas XII siap menyusun rencana prodi"
                    width={520}
                    height={900}
                    unoptimized
                    className="size-full object-cover object-top"
                  />
                </div>
              </FadeContent>
            </div>

            {/* Kartu Bersih 3 PTN Negeri di Bali (Di bawah kapsul, tidak menutup wajah) */}
            <FadeContent delay={340} y={12}>
              <div className="mt-5 flex items-center justify-between gap-4 rounded-[16px] border border-[#D5DEE9] bg-white/95 p-4 shadow-[0_12px_28px_rgba(18,59,112,0.10)] backdrop-blur-xs dark:border-[#1E3A63] dark:bg-[#0F2647]/95">
                <div className="flex items-center gap-3.5">
                  <span className="grid size-11 shrink-0 place-items-center rounded-[12px] bg-[#E8F4FF] font-heading text-[24px] leading-none font-bold text-[#0277CF] dark:bg-[#123B70] dark:text-[#028DEE]">
                    <CountUp to={3} duration={700} />
                  </span>
                  <div className="space-y-1">
                    <p className="text-[14px] leading-tight font-semibold text-[#123B70] dark:text-[#F7FAFD]">
                      3 PTN Negeri di Bali
                    </p>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {['UNUD', 'Undiksha', 'PNB'].map((kampus) => (
                        <span
                          key={kampus}
                          className="rounded-full bg-[#EDF0F3] px-2.5 py-0.5 text-[11px] font-semibold text-[#4A5A6B] dark:bg-[#123B70] dark:text-[#C9D8EA]"
                        >
                          {kampus}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
                <Link
                  href="/prodi"
                  aria-label="Lihat data 3 PTN di Bali"
                  className="grid size-9 shrink-0 place-items-center rounded-full bg-[#E8F4FF] text-[#0277CF] transition-colors hover:bg-[#0277CF] hover:text-white dark:bg-[#123B70] dark:text-[#028DEE]"
                >
                  <ArrowUpRight className="size-4" aria-hidden />
                </Link>
              </div>
            </FadeContent>
          </div>
        </div>
      </section>

      {/* 2. Strip 4 Metrik Utama Ringkas */}
      <section className="border-b border-[#EDF2F7] bg-white transition-colors dark:border-[#1E3A63] dark:bg-[#0D213F]">
        <div className="mx-auto grid w-full max-w-[1120px] grid-cols-2 gap-8 px-4 py-10 md:grid-cols-4 md:gap-0 md:divide-x md:divide-[#EDF2F7] md:px-8 xl:px-0 dark:md:divide-[#1E3A63]">
          {METRIK.map((m, idx) => (
            <FadeContent
              key={m.label}
              delay={idx * 70}
              y={10}
              className="flex flex-col items-center text-center md:px-6"
            >
              <p className="font-heading text-[40px] leading-none font-bold tracking-tight text-[#123B70] tabular-nums dark:text-[#F7FAFD] md:text-[46px]">
                <CountUp to={m.to} suffix={m.suffix} duration={850} />
              </p>
              <p className="mt-2 text-[13.5px] font-medium text-[#6B6B6B] dark:text-[#9BB5D6]">
                {m.label}
              </p>
            </FadeContent>
          ))}
        </div>
      </section>

      {/* 3. Tiga langkah, lima menit. */}
      <section
        id="cara-kerja"
        className="mx-auto w-full max-w-[1120px] scroll-mt-20 px-4 py-14 md:px-8 xl:px-0"
      >
        <FadeContent y={12}>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 className="font-heading text-[30px] leading-tight text-[#123B70] dark:text-[#F7FAFD] md:text-[36px]">
              Tiga langkah, lima menit.
            </h2>
            <p className="max-w-[300px] text-[13px] leading-[19px] text-[#64748B] dark:text-[#9BB5D6]">
              Isi yang kamu tahu dulu. Sisanya bisa menyusul dari dashboard.
            </p>
          </div>
        </FadeContent>

        <ol className="mt-10 grid gap-5 md:grid-cols-3">
          {LANGKAH.map((item, idx) => (
            <li key={item.no}>
              <FadeContent delay={idx * 90} y={16} className="relative h-full pt-3">
                <div
                  aria-hidden
                  className={`absolute top-0 left-0 h-3.5 w-28 rounded-t-[10px] ${item.tabCls}`}
                />
                <SpotlightCard
                  spotlightColor={item.spotlight}
                  className={`h-full rounded-[14px] rounded-tl-none transition-transform duration-200 hover:-translate-y-0.5 ${item.cardCls}`}
                >
                  <div className="flex h-full flex-col justify-between p-6">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className={`text-[11px] font-semibold tracking-wider uppercase ${item.metaCls}`}>
                          {item.label}
                        </span>
                        <Link
                          href={item.href}
                          aria-label={`Buka ${item.judul}`}
                          className={`rounded-full p-1 transition-transform hover:scale-110 ${item.metaCls}`}
                        >
                          <ArrowUpRight className="size-4" aria-hidden />
                        </Link>
                      </div>
                      <p className="mt-4 font-heading text-[44px] leading-none tabular-nums">
                        {item.no}
                      </p>
                      <h3 className="mt-4 text-[18px] leading-[24px] font-bold">
                        {item.judul}
                      </h3>
                      <p className={`mt-2 text-[13.5px] leading-[20px] ${item.isiCls}`}>
                        {item.isi}
                      </p>
                    </div>
                  </div>
                </SpotlightCard>
              </FadeContent>
            </li>
          ))}
        </ol>
      </section>

      {/* 4. Empat tingkat peluang, bukan jaminan lulus. */}
      <section
        id="peluang"
        className="scroll-mt-20 border-y border-[#E6EEF6] bg-[#F7FAFD] transition-colors dark:border-[#1E3A63] dark:bg-[#0B192E]"
      >
        <div className="mx-auto w-full max-w-[1120px] space-y-8 px-4 py-14 md:px-8 xl:px-0">
          <FadeContent y={12}>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <h2 className="max-w-[440px] font-heading text-[30px] leading-tight text-[#123B70] dark:text-[#F7FAFD] md:text-[36px]">
                Empat tingkat peluang, bukan jaminan lulus.
              </h2>
              <p className="max-w-[340px] text-[13px] leading-[19px] text-[#64748B] dark:text-[#9BB5D6]">
                Kami membandingkan nilaimu dengan nilai siswa yang diterima selama 3 tahun terakhir. Cek ulang hasilnya di situs resmi SNPMB dan PTN.
              </p>
            </div>
          </FadeContent>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {TINGKAT_PELUANG.map((item, idx) => {
              const { Icon } = item;
              return (
                <FadeContent key={item.judul} delay={idx * 75} y={14} className="h-full">
                  <SpotlightCard
                    spotlightColor={item.spotlight}
                    className="h-full rounded-[12px] border border-[#E6EEF6] bg-white transition-transform duration-200 hover:-translate-y-0.5 dark:border-[#1E3A63] dark:bg-[#0F2647]"
                  >
                    <article className="flex h-full flex-col justify-between gap-5 p-5">
                      <div className="space-y-3">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11.5px] font-semibold ${item.pillCls}`}
                        >
                          <Icon className="size-3.5 shrink-0" aria-hidden />
                          {item.judul}
                        </span>
                        <p className="text-[13px] leading-[19px] text-[#475569] dark:text-[#C9D8EA]">{item.isi}</p>
                      </div>

                      {item.barCls ? (
                        <div className="h-[3px] w-full overflow-hidden rounded-full bg-[#EDF2F7] dark:bg-[#1E3A63]">
                          <div className={`h-full rounded-full ${item.barCls}`} />
                        </div>
                      ) : (
                        <p className="text-[11px] font-medium text-[#94A3B8]">Belum tersedia</p>
                      )}
                    </article>
                  </SpotlightCard>
                </FadeContent>
              );
            })}
          </div>

          {/* Sumber Data Resmi (LogoLoop SVG tanpa bento kotak) */}
          <FadeContent delay={120} y={12}>
            <div className="pt-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="text-[12px] font-bold tracking-wider text-[#0277CF] uppercase dark:text-[#028DEE]">
                  Sumber Data Resmi
                </h3>
                <p className="text-[12.5px] text-[#4A5A6B] dark:text-[#9BB5D6]">
                  Data publik resmi berikut diolah sebagai perkiraan, bukan situs pendaftaran SNPMB atau pengganti Guru BK.
                </p>
              </div>
              <LogoLoop items={SUMBER_DATA_LOOP} className="mt-4" />
            </div>
          </FadeContent>
        </div>
      </section>

      {/* 5. FAQ — Yang sering ditanyakan (Single-Open Accordion) */}
      <section
        id="faq"
        className="mx-auto w-full max-w-[1120px] scroll-mt-20 px-4 py-14 md:px-8 xl:px-0"
      >
        <FadeContent y={14}>
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="space-y-3 lg:col-span-4">
              <p className="text-[11.5px] font-bold tracking-wider text-[#0277CF] uppercase dark:text-[#028DEE]">
                FAQ
              </p>
              <h2 className="font-heading text-[30px] leading-tight text-[#123B70] dark:text-[#F7FAFD] md:text-[34px]">
                Yang sering ditanyakan
              </h2>
              <p className="text-[13.5px] leading-[20px] text-[#6B6B6B] dark:text-[#9BB5D6]">
                Masih ada yang bikin ragu? Kamu bisa langsung ngobrol dengan Bot Konsul setelah masuk.
              </p>
              <div className="pt-2">
                <Link
                  href="/masuk?next=/konsul"
                  className="inline-flex items-center justify-center rounded-[8px] border border-[#D5DEE9] bg-white px-4 py-2 font-sans text-[13.5px] font-semibold text-[#123B70] transition-all hover:bg-[#F7FAFD] active:scale-[0.98] dark:border-[#1E3A63] dark:bg-[#0F2647] dark:text-[#F7FAFD] dark:hover:bg-[#123B70]"
                >
                  Tanya Bot Konsul
                </Link>
              </div>
            </div>

            <FaqAccordion items={FAQ} className="lg:col-span-8" />
          </div>
        </FadeContent>
      </section>

      {/* 6. CTA & Galeri Siswa — Siap menyusun Rencana A dan B? */}
      <section
        id="tentang"
        className="mx-auto w-full max-w-[1120px] scroll-mt-20 px-4 pb-16 md:px-8 xl:px-0"
      >
        <FadeContent y={14}>
          <div className="rounded-[20px] border border-[#D5DEE9] bg-[#F7FAFD] p-6 transition-colors dark:border-[#1E3A63] dark:bg-[#0D213F] md:p-10">
            <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
              <div className="max-w-[500px] space-y-2.5">
                <p className="text-[12px] font-bold tracking-wider text-[#0277CF] uppercase dark:text-[#028DEE]">
                  Gratis untuk siswa Bali
                </p>
                <h2 className="font-heading text-[28px] leading-tight text-[#123B70] dark:text-[#F7FAFD] md:text-[34px]">
                  Susun <span className="text-[#0277CF] dark:text-[#028DEE]">Rencana A dan B</span> dari sekarang
                </h2>
                <p className="text-[13.5px] leading-[20px] text-[#4A5A6B] dark:text-[#C9D8EA]">
                  Masukkan email untuk mulai memetakan peluang UNUD, Undiksha, dan PNB. Datamu tetap milikmu.
                </p>
              </div>

              <div className="w-full max-w-[440px]">
                <form action="/daftar" method="get" className="flex flex-col gap-2.5 sm:flex-row">
                  <label htmlFor="cta-email" className="sr-only">
                    Alamat email
                  </label>
                  <input
                    id="cta-email"
                    name="email"
                    type="email"
                    placeholder="nama@email.com"
                    className="h-11 flex-1 rounded-[8px] border border-[#D5DEE9] bg-white px-3.5 text-[14px] text-[#123B70] transition-colors placeholder:text-[#6B6B6B] focus:border-[#028DEE] focus:outline-none dark:border-[#1E3A63] dark:bg-[#0F2647] dark:text-[#F7FAFD] dark:placeholder:text-[#9BB5D6]"
                  />
                  <button
                    type="submit"
                    className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-[8px] bg-[#0277CF] px-5 font-sans text-[14px] font-semibold text-white transition-all hover:bg-[#0266B0] active:scale-[0.98]"
                  >
                    <span>Buat akun gratis</span>
                    <ArrowRight className="size-4 stroke-[2.2]" aria-hidden />
                  </button>
                </form>
                <p className="mt-2 text-[12px] text-[#6B6B6B] dark:text-[#9BB5D6]">
                  Sudah punya akun?{' '}
                  <Link href="/masuk" className="font-semibold text-[#0277CF] hover:underline dark:text-[#028DEE]">
                    Masuk di sini
                  </Link>
                </p>
              </div>
            </div>

            {/* Bento Gallery 5 Foto Manusia Asli (.webp) */}
            <div className="mt-8 grid gap-3.5 lg:grid-cols-12">
              <div className="grid gap-3.5 sm:grid-cols-2 lg:col-span-7">
                <FadeContent delay={60} y={10} className="sm:col-span-2">
                  <div className="group relative h-[210px] overflow-hidden rounded-[14px] border border-[#D5DEE9] bg-white dark:border-[#1E3A63] dark:bg-[#0F2647] sm:h-[230px]">
                    <Image
                      src={GALERI_KEGIATAN[0].src}
                      alt={GALERI_KEGIATAN[0].alt}
                      width={720}
                      height={440}
                      unoptimized
                      className="size-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:scale-[1.03] motion-reduce:transition-none"
                    />
                    <span className="absolute bottom-3 left-3 rounded-full bg-white/95 px-3 py-1 text-[11.5px] font-semibold text-[#123B70] shadow-xs backdrop-blur-xs">
                      {GALERI_KEGIATAN[0].label}
                    </span>
                  </div>
                </FadeContent>

                {GALERI_KEGIATAN.slice(1, 3).map((foto, idx) => (
                  <FadeContent key={foto.src} delay={120 + idx * 60} y={10}>
                    <div className="group relative h-[180px] overflow-hidden rounded-[14px] border border-[#D5DEE9] bg-white dark:border-[#1E3A63] dark:bg-[#0F2647]">
                      <Image
                        src={foto.src}
                        alt={foto.alt}
                        width={440}
                        height={360}
                        unoptimized
                        className="size-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:scale-[1.03] motion-reduce:transition-none"
                      />
                      <span className="absolute bottom-2.5 left-2.5 rounded-full bg-white/95 px-2.5 py-0.5 text-[11px] font-semibold text-[#123B70] shadow-xs backdrop-blur-xs">
                        {foto.label}
                      </span>
                    </div>
                  </FadeContent>
                ))}
              </div>

              <div className="grid gap-3.5 sm:grid-cols-2 lg:col-span-5">
                <FadeContent delay={180} y={10}>
                  <div className="group relative h-[260px] overflow-hidden rounded-[14px] border-2 border-[#028DEE] bg-white dark:bg-[#0F2647] sm:h-full sm:min-h-[424px]">
                    <Image
                      src={GALERI_KEGIATAN[3].src}
                      alt={GALERI_KEGIATAN[3].alt}
                      width={460}
                      height={780}
                      unoptimized
                      className="size-full object-cover object-top transition-transform duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:scale-[1.03] motion-reduce:transition-none"
                    />
                    <span className="absolute bottom-3 left-3 rounded-full bg-[#123B70]/90 px-3 py-1 text-[11.5px] font-semibold text-white backdrop-blur-xs">
                      {GALERI_KEGIATAN[3].label}
                    </span>
                  </div>
                </FadeContent>

                <FadeContent delay={240} y={10} className="flex flex-col gap-3.5">
                  <div className="group relative h-[220px] flex-1 overflow-hidden rounded-[14px] border border-[#D5DEE9] bg-white dark:border-[#1E3A63] dark:bg-[#0F2647]">
                    <Image
                      src={GALERI_KEGIATAN[4].src}
                      alt={GALERI_KEGIATAN[4].alt}
                      width={440}
                      height={360}
                      unoptimized
                      className="size-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:scale-[1.03] motion-reduce:transition-none"
                    />
                    <span className="absolute bottom-2.5 left-2.5 rounded-full bg-white/95 px-2.5 py-0.5 text-[11px] font-semibold text-[#123B70] shadow-xs backdrop-blur-xs">
                      {GALERI_KEGIATAN[4].label}
                    </span>
                  </div>

                  <div className="flex flex-col justify-between rounded-[14px] border border-[#D5DEE9] bg-[#E8F4FF] p-4 dark:border-[#1E3A63] dark:bg-[#123B70]">
                    <p className="text-[12px] font-semibold text-[#0277CF] dark:text-[#028DEE]">
                      Data terbuka &amp; terstruktur
                    </p>
                    <p className="mt-1 text-[13.5px] leading-[19px] font-semibold text-[#123B70] dark:text-[#F7FAFD]">
                      Rapor, TKA, tryout UTBK, dan roadmap berkas rapi di satu tempat.
                    </p>
                  </div>
                </FadeContent>
              </div>
            </div>
          </div>
        </FadeContent>
      </section>
    </div>
  );
}
