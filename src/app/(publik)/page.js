import Link from 'next/link';
import {
  ArrowRight,
  Check,
  ChevronDown,
  GraduationCap,
  Route,
  ShieldCheck,
  Target,
  X,
} from 'lucide-react';

const LANGKAH = [
  ['Isi nilai', 'Rapor, TKA, dan estimasi UTBK. Tiap isian berlabel jalur.'],
  ['Pilih prodi', 'Sampai 6 prodi di UNUD, Undiksha, PNB.'],
  ['Lihat zona dan langkah', 'Perkiraan kasar per jalur, aturan, dan roadmap.'],
];

const HERO_ZONA = [
  { zona: 'Aman', barClass: 'w-[72%] bg-[#7FC49A]', pill: 'bg-[#E4F3EA] text-[#1D7347]', marker: 'size-2 rounded-full bg-[#1D7347]' },
  { zona: 'Realistis', barClass: 'w-[49%] bg-[#8FA8F0]', pill: 'bg-[#EAF0FD] text-[#2456D3]', marker: 'size-[7px] rotate-45 bg-[#2456D3]' },
  { zona: 'Menantang', barClass: 'w-[27%] bg-[#F0B48C]', pill: 'bg-[#FCEDE2] text-[#A84B14]', marker: 'h-[9px] w-[9px] bg-[#A84B14] [clip-path:polygon(50%_0,100%_100%,0_100%)]' },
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
    <div className="mx-auto flex w-full max-w-[1120px] flex-col gap-6 px-4 pt-10 pb-12 md:px-8 xl:px-0">
      {/* Hero */}
      <section className="ux-fade-up grid items-center gap-10 md:grid-cols-2">
        <div className="flex flex-col gap-3">
          <h1 className="font-heading text-[30px] leading-tight text-[#123B70]">
            Pilih jalur PTN dengan kepala{' '}
            <span className="text-[#028DEE]">dingin</span>
          </h1>
          <p className="text-[15px] leading-[22px] text-[#6B6B6B]">
            Lihat perkiraan peluangmu di SNBP, SNBT, dan Mandiri untuk UNUD, Undiksha, dan PNB. Semua angka disertai sumber dan tahunnya.
          </p>
          <div className="flex flex-col gap-3 pt-3 sm:flex-row sm:flex-wrap sm:items-center">
            <Link
              href="/daftar"
              className="inline-flex w-full items-center justify-center gap-2 rounded-[10px] bg-[#0277CF] px-5 py-3 sm:w-auto font-sans text-[15px] font-semibold tracking-[-0.01em] text-white transition-colors hover:bg-[#0266B0]"
            >
              <span>Mulai cek peluang</span>
              <ArrowRight className="size-4 stroke-[2.2]" aria-hidden />
            </Link>
            <Link
              href="/prodi"
              className="inline-flex w-full items-center justify-center gap-2 rounded-[10px] border-[1.5px] border-[#028DEE] bg-white px-5 py-3 sm:w-auto font-sans text-[15px] font-semibold tracking-[-0.01em] text-[#0277CF] transition-colors hover:bg-[#E8F4FF]"
            >
              <span>Lihat data prodi dulu</span>
              <ArrowRight className="size-4 stroke-[2.2]" aria-hidden />
            </Link>
          </div>
        </div>

        <figure
          aria-label="Contoh tampilan zona peluang"
          className="ux-hover-lift relative flex h-[200px] w-full items-center justify-center overflow-hidden rounded-[10px] p-4 sm:h-[320px]"
          style={{
            backgroundImage: 'linear-gradient(156deg, #04409A 0%, #1498EA 71.4%)',
          }}
        >
          {/* Decorative shapes */}
          <div
            aria-hidden
            className="pointer-events-none absolute -bottom-12 -left-10 size-40 rounded-full bg-white/10"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute -top-12 -right-8 size-[150px] rounded-full bg-white/10"
          />

          {/* Floating icon badges */}
          <div
            aria-hidden
            className="absolute z-20 top-3 left-3 grid size-11 place-items-center rounded-full bg-white text-[#0277CF] shadow-sm sm:top-5 sm:left-5 sm:size-12"
          >
            <GraduationCap className="size-[20px] sm:size-[22px]" />
          </div>
          <div
            aria-hidden
            className="absolute z-20 top-3 right-3 grid size-11 place-items-center rounded-full bg-[#E97734] text-white shadow-sm sm:top-14 sm:right-5 sm:size-12"
          >
            <ShieldCheck className="size-[20px] sm:size-[22px]" />
          </div>
          <div
            aria-hidden
            className="absolute z-20 right-4 bottom-3 grid size-11 place-items-center rounded-full bg-white text-[#0277CF] shadow-sm sm:right-8 sm:bottom-5 sm:size-12"
          >
            <Route className="size-[20px] sm:size-[22px]" />
          </div>

          {/* Center preview card */}
          <div className="relative z-10 flex w-full max-w-[300px] flex-col gap-2 rounded-[12px] bg-white p-4 shadow-md">
            <div className="flex items-center gap-2">
              <Target className="size-4 shrink-0 text-[#0277CF]" aria-hidden />
              <p className="text-[14px] leading-[21px] font-bold text-[#123B70]">
                Zona peluangmu
              </p>
            </div>
            <ul className="space-y-2">
              {HERO_ZONA.map((item) => (
                <li key={item.zona} className="flex items-center gap-2">
                  <span
                    className={`flex h-6 w-24 shrink-0 items-center gap-1.5 rounded-full px-2 text-[12px] leading-[18px] font-medium ${item.pill}`}
                  >
                    <span aria-hidden className={`shrink-0 ${item.marker}`} />
                    {item.zona}
                  </span>
                  <div className="h-[6px] flex-1 overflow-hidden rounded-[3px] bg-[#E8F4FF]">
                    <div className={`h-full rounded-[3px] ${item.barClass}`} />
                  </div>
                </li>
              ))}
            </ul>
            <figcaption className="text-[12px] leading-[18px] font-medium text-[#6B6B6B]">
              Contoh tampilan
            </figcaption>
          </div>
        </figure>
      </section>

      {/* Cara kerjanya */}
      <section id="cara-kerja" className="scroll-mt-20 space-y-4">
        <h2 className="font-heading text-[32px] leading-tight text-[#123B70] md:text-[36px]">
          Cara <span className="text-[#028DEE]">kerjanya</span>
        </h2>

        <ol className="ux-stagger grid gap-4 md:grid-cols-3">
          {LANGKAH.map(([judul, isi], i) => (
            <li
              key={judul}
              className="ux-hover-lift flex flex-col gap-2 rounded-[10px] border border-[#D5DEE9] bg-white p-5"
            >
              <span className="grid size-10 place-items-center rounded-full bg-[#0277CF] font-heading text-[20px] text-white">
                {i + 1}
              </span>
              <h3 className="text-[17px] leading-[24px] font-bold text-[#123B70]">
                {judul}
              </h3>
              <p className="text-[13px] leading-[18px] text-[#6B6B6B]">{isi}</p>
            </li>
          ))}
        </ol>

        <div className="rounded-[10px] border border-[#D5DEE9] bg-[#E8F4FF] p-5 text-[#123B70]">
          <h3 className="text-[17px] leading-[24px] font-bold">
            Apa ini, dan bukan apa
          </h3>
          <ul className="mt-2 space-y-1 text-[15px] leading-[22px]">
            <li className="flex items-start gap-2">
              <Check className="mt-1 size-4 shrink-0 text-[#123B70]" aria-hidden />
              <span>Perkiraan kasar dari data seleksi tahun lalu</span>
            </li>
            <li className="flex items-start gap-2">
              <Check className="mt-1 size-4 shrink-0 text-[#123B70]" aria-hidden />
              <span>Aturan tiap jalur dalam bahasa sederhana</span>
            </li>
            <li className="flex items-start gap-2">
              <X className="mt-1 size-4 shrink-0 text-[#123B70]" aria-hidden />
              <span>Bukan prediksi pasti lolos atau tidak</span>
            </li>
            <li className="flex items-start gap-2">
              <X className="mt-1 size-4 shrink-0 text-[#123B70]" aria-hidden />
              <span>Bukan pengganti guru BK</span>
            </li>
          </ul>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="scroll-mt-20 space-y-3">
        <p className="text-[16px] leading-[24px] font-bold text-[#0266B0]">FAQ</p>
        <h2 className="font-heading text-[32px] leading-tight text-[#123B70] md:text-[36px]">
          Pertanyaan yang sering <span className="text-[#028DEE]">diajukan</span>
        </h2>
        <p className="text-[14px] leading-[21px] text-[#6B6B6B]">
          Temukan jawaban tentang cara kerja UniPath, data yang digunakan, dan arti hasil estimasinya sebelum mulai menyusun strategi.
        </p>

        <div className="space-y-3 pt-1">
          {FAQ.map(([q, a], i) => (
            <details
              key={q}
              open={i === 0}
              className="group rounded-[10px] border border-[#8E8E8E] bg-white px-4 py-3.5 open:border-[1.5px] open:border-[#028DEE]"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-[16px] leading-[24px] font-bold text-[#6B6B6B] group-open:text-[#0266B0] [&::-webkit-details-marker]:hidden">
                <span>{q}</span>
                <ChevronDown
                  className="size-[18px] shrink-0 transition-transform group-open:rotate-180 group-open:text-[#0266B0]"
                  aria-hidden
                />
              </summary>
              <p className="mt-2 text-[14px] leading-[21px] text-[#0266B0]">{a}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
