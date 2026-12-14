import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  CheckCircle2,
  ChevronDown,
  X,
} from 'lucide-react';
import { buildInkfolkAvatarUrl } from '@/lib/avatar';

const HERO_AVATARS = [
  buildInkfolkAvatarUrl('arya-bali', 'L'),
  buildInkfolkAvatarUrl('ayu-denpasar', 'P'),
  buildInkfolkAvatarUrl('bagus-unud', 'L'),
];

const METRIK = [
  { angka: '3', ket: 'Kampus negeri: UNUD, Undiksha, dan PNB' },
  { angka: '6', ket: 'Prodi target yang bisa kamu bandingkan sekaligus' },
  { angka: '3 thn', ket: 'Data keketatan yang dipakai untuk menghitung peluang' },
];

const LANGKAH = [
  {
    no: '01',
    label: 'LANGKAH 01',
    judul: 'Isi nilai',
    isi: 'Rapor, TKA, dan estimasi UTBK. Tiap isian berlabel jalur yang memakainya.',
    cardCls: 'bg-[#0277CF] text-white',
    tabCls: 'bg-[#0277CF]',
    metaCls: 'text-white/80',
    isiCls: 'text-white/90',
  },
  {
    no: '02',
    label: 'LANGKAH 02',
    judul: 'Pilih prodi',
    isi: 'Sampai 6 prodi di UNUD, Undiksha, dan PNB. Ubah kapan saja.',
    cardCls: 'bg-[#EBF4FC] text-[#123B70]',
    tabCls: 'bg-[#EBF4FC]',
    metaCls: 'text-[#64748B]',
    isiCls: 'text-[#475569]',
  },
  {
    no: '03',
    label: 'LANGKAH 03',
    judul: 'Lihat peluang dan langkah',
    isi: 'Perkiraan per jalur, aturan yang berlaku, dan roadmap berkas.',
    cardCls: 'bg-[#EFF3F7] text-[#123B70]',
    tabCls: 'bg-[#EFF3F7]',
    metaCls: 'text-[#64748B]',
    isiCls: 'text-[#475569]',
  },
];

const TINGKAT_PELUANG = [
  {
    judul: 'Peluang besar',
    isi: 'Nilaimu lebih tinggi dari rata-rata siswa yang diterima tahun lalu.',
    pillCls: 'bg-[#E4F3EA] text-[#1D7347]',
    dotCls: 'bg-[#1D7347]',
    barCls: 'w-[82%] bg-[#1D7347]',
  },
  {
    judul: 'Peluang sedang',
    isi: 'Nilaimu setara dengan rata-rata siswa yang diterima tahun lalu.',
    pillCls: 'bg-[#E8F4FF] text-[#0266B0]',
    dotCls: 'bg-[#0277CF]',
    barCls: 'w-[56%] bg-[#0277CF]',
  },
  {
    judul: 'Peluang kecil',
    isi: 'Nilaimu di bawah rata-rata siswa yang diterima. Siapkan pilihan cadangan.',
    pillCls: 'bg-[#FFF4D6] text-[#9A5B13]',
    dotCls: 'bg-[#9A5B13]',
    barCls: 'w-[32%] bg-[#9A5B13]',
  },
  {
    judul: 'Belum bisa dihitung',
    isi: 'Data peminat prodi ini tahun lalu belum terbit.',
    pillCls: 'bg-[#F1F5F9] text-[#64748B]',
    dotCls: 'bg-[#64748B]',
    barCls: null,
  },
];

const FAQ = [
  [
    'Apakah hasilnya peluang pasti diterima?',
    'Tidak. Tingkat peluang adalah perkiraan dari data seleksi tahun lalu. Keputusan akhir tetap di panitia SNPMB dan PTN.',
  ],
  [
    'Kampus dan prodi apa yang tersedia?',
    'Program studi di Universitas Udayana (UNUD), Universitas Pendidikan Ganesha (Undiksha), dan Politeknik Negeri Bali (PNB).',
  ],
  [
    'Data apa yang perlu saya isi?',
    'Nilai rapor, nilai TKA bila sudah ada, dan perkiraan skor UTBK. Semua data pribadimu hanya bisa dilihat olehmu.',
  ],
  [
    'Bagaimana kalau belum punya nilai TKA?',
    'Kamu tetap bisa mengisi perkiraanmu. Hasil perhitungan otomatis diberi keterangan memakai estimasi dan bisa diperbarui kapan saja.',
  ],
];

const KEUNTUNGAN = [
  'Perkiraan peluang untuk 6 prodi sekaligus',
  'Aturan tiap jalur dalam bahasa sederhana',
  'Roadmap berkas dan tanggal per jalur',
  'Rencana A dan B yang bisa diubah kapan saja',
];

export default function LandingPage() {
  return (
    <div className="bg-white">
      {/* 1. Hero dengan Grid Halus */}
      <section
        className="border-b border-[#E6EEF6] bg-[#F7FAFD]"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(2,119,207,0.045) 1px, transparent 1px), linear-gradient(to bottom, rgba(2,119,207,0.045) 1px, transparent 1px)',
          backgroundSize: '44px 44px',
        }}
      >
        <div className="mx-auto grid w-full max-w-[1120px] items-center gap-10 px-4 pt-12 pb-14 md:grid-cols-12 md:px-8 md:py-16 xl:px-0">
          {/* Hero Kiri */}
          <div className="ux-fade-up flex flex-col gap-4 md:col-span-6">
            <h1 className="font-heading text-[38px] leading-[1.1] text-[#123B70] md:text-[50px]">
              Pilih jalur PTN
              <br />
              dengan <span className="text-[#028DEE]">kepala dingin.</span>
            </h1>

            <p className="max-w-[460px] text-[15px] leading-[23px] text-[#64748B]">
              Lihat perkiraan peluangmu di UNUD, Undiksha, dan PNB untuk jalur SNBP, SNBT, dan Mandiri, lengkap dengan aturan dan roadmap berkasnya.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                href="/daftar"
                className="inline-flex items-center justify-center gap-2 rounded-[8px] bg-[#0277CF] px-5 py-3 font-sans text-[14px] font-semibold text-white transition-colors hover:bg-[#0266B0]"
              >
                <span>Mulai cek peluang</span>
                <ArrowRight className="size-4 stroke-[2.2]" aria-hidden />
              </Link>
              <Link
                href="/prodi"
                className="inline-flex items-center justify-center rounded-[8px] border border-[#DCE6F2] bg-white px-5 py-3 font-sans text-[14px] font-semibold text-[#123B70] transition-colors hover:bg-[#F7FAFD]"
              >
                Lihat data prodi
              </Link>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <div className="flex -space-x-2">
                {HERO_AVATARS.map((src, idx) => (
                  <Image
                    key={src}
                    src={src}
                    alt={`Siswa UniPath ${idx + 1}`}
                    width={28}
                    height={28}
                    unoptimized
                    className="size-7 rounded-full border-2 border-white bg-[#E8F4FF] object-cover"
                  />
                ))}
              </div>
              <p className="text-[12.5px] font-medium text-[#64748B]">
                Dibuat untuk siswa kelas XII di Bali
              </p>
            </div>
          </div>

          {/* Hero Kanan: 3 Kapsul Bertingkat + Badge 3 PTN + Kartu Contoh Hasil */}
          <div className="relative mx-auto w-full max-w-[440px] md:col-span-6">
            <div className="relative flex items-center justify-center gap-3 pt-4 pb-12 sm:gap-4">
              {/* Kapsul Kiri */}
              <div className="mt-8 flex h-[220px] w-[104px] items-center justify-center overflow-hidden rounded-full bg-gradient-to-b from-[#CBE5FA] to-[#E8F4FF] p-3 shadow-xs sm:h-[250px] sm:w-[120px]">
                <Image
                  src="/images/ilustrasi-daftar.svg"
                  alt="Ilustrasi siswa mengisi profil nilai"
                  width={100}
                  height={160}
                  unoptimized
                  className="h-auto w-full object-contain"
                />
              </div>

              {/* Kapsul Tengah (Paling Tinggi) */}
              <div className="flex h-[270px] w-[124px] items-center justify-center overflow-hidden rounded-full bg-gradient-to-b from-[#123B70] to-[#0277CF] p-3 shadow-sm sm:h-[310px] sm:w-[144px]">
                <Image
                  src="/images/maskot-burung.svg"
                  alt="Maskot Pathy pemandu jalur masuk PTN"
                  width={110}
                  height={130}
                  unoptimized
                  className="h-auto w-24 object-contain sm:w-28"
                />
              </div>

              {/* Kapsul Kanan */}
              <div className="mt-6 flex h-[210px] w-[104px] items-center justify-center overflow-hidden rounded-full bg-gradient-to-b from-[#0E7490] to-[#028DEE] p-3 shadow-xs sm:h-[235px] sm:w-[118px]">
                <Image
                  src="/images/maskot-rayakan.svg"
                  alt="Ilustrasi kesiapan memilih program studi"
                  width={96}
                  height={110}
                  unoptimized
                  className="h-auto w-20 object-contain sm:w-24"
                />
              </div>

              {/* Floating Pill Kiri Atas: 3 PTN negeri di Bali */}
              <div className="absolute top-0 left-2 z-10 flex items-center gap-2.5 rounded-[12px] border border-[#E6EEF6] bg-white px-3 py-2 shadow-sm sm:left-4">
                <span className="grid size-8 place-items-center rounded-[8px] bg-[#E8F4FF] text-[15px] font-bold text-[#0277CF]">
                  3
                </span>
                <div className="text-[11px] leading-[14px] text-[#475569]">
                  <p className="font-semibold text-[#123B70]">PTN negeri</p>
                  <p>di Bali</p>
                </div>
              </div>

              {/* Floating Card Bawah: CONTOH HASIL */}
              <div className="absolute right-4 bottom-0 z-10 w-[265px] rounded-[14px] border border-[#E6EEF6] bg-white p-4 shadow-lg sm:right-6 sm:w-[290px]">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-[10px] font-semibold tracking-wider text-[#94A3B8] uppercase">
                      CONTOH HASIL
                    </p>
                    <p className="mt-1 text-[11px] font-medium text-[#64748B]">
                      SNBT · Undiksha
                    </p>
                  </div>
                  <Link
                    href="/prodi"
                    aria-label="Lihat data prodi"
                    className="grid size-6 place-items-center rounded-full bg-[#E8F4FF] text-[#0277CF] transition-colors hover:bg-[#0277CF] hover:text-white"
                  >
                    <ArrowUpRight className="size-3.5" aria-hidden />
                  </Link>
                </div>

                <p className="mt-1 text-[15px] leading-[20px] font-bold text-[#123B70]">
                  Pendidikan Teknik Informatika
                </p>

                <div className="mt-3 flex items-center justify-between gap-2 text-[11px]">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E4F3EA] px-2.5 py-0.5 font-semibold text-[#1D7347]">
                    <span className="size-1.5 rounded-full bg-[#1D7347]" aria-hidden />
                    Peluang besar
                  </span>
                  <span className="text-[#64748B] tabular-nums">48 kursi · 412 peminat</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Strip 3 Metrik Utama */}
      <section className="border-b border-[#EDF2F7] bg-white">
        <div className="mx-auto grid w-full max-w-[1120px] gap-8 px-4 py-10 md:grid-cols-3 md:px-8 xl:px-0">
          {METRIK.map((m) => (
            <div key={m.angka} className="flex items-center gap-4">
              <p className="shrink-0 font-heading text-[40px] leading-none text-[#123B70] tabular-nums">
                {m.angka}
              </p>
              <p className="max-w-[200px] text-[13px] leading-[19px] text-[#64748B]">
                {m.ket}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Tiga langkah, lima menit. */}
      <section
        id="cara-kerja"
        className="mx-auto w-full max-w-[1120px] scroll-mt-20 px-4 py-14 md:px-8 xl:px-0"
      >
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="font-heading text-[30px] leading-tight text-[#123B70] md:text-[36px]">
            Tiga langkah, lima menit.
          </h2>
          <p className="max-w-[300px] text-[13px] leading-[19px] text-[#64748B]">
            Isi yang kamu tahu dulu. Sisanya bisa menyusul dari dashboard.
          </p>
        </div>

        <ol className="mt-10 grid gap-5 md:grid-cols-3">
          {LANGKAH.map((item) => (
            <li key={item.no} className="relative pt-3">
              <div
                aria-hidden
                className={`absolute top-0 left-0 h-3.5 w-28 rounded-t-[10px] ${item.tabCls}`}
              />
              <div
                className={`flex h-full flex-col justify-between rounded-[14px] rounded-tl-none p-6 ${item.cardCls}`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className={`text-[11px] font-semibold tracking-wider uppercase ${item.metaCls}`}>
                      {item.label}
                    </span>
                    <ArrowUpRight className={`size-4 ${item.metaCls}`} aria-hidden />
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
            </li>
          ))}
        </ol>
      </section>

      {/* 4. Empat tingkat peluang, bukan jaminan lulus. */}
      <section
        id="peluang"
        className="scroll-mt-20 border-y border-[#E6EEF6] bg-[#F4F8FC]"
      >
        <div className="mx-auto w-full max-w-[1120px] space-y-8 px-4 py-14 md:px-8 xl:px-0">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 className="max-w-[440px] font-heading text-[30px] leading-tight text-[#123B70] md:text-[36px]">
              Empat tingkat peluang, bukan jaminan lulus.
            </h2>
            <p className="max-w-[340px] text-[13px] leading-[19px] text-[#64748B]">
              Kami membandingkan nilaimu dengan nilai siswa yang diterima selama 3 tahun terakhir. Cek ulang hasilnya di situs resmi SNPMB dan PTN.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {TINGKAT_PELUANG.map((item) => (
              <article
                key={item.judul}
                className="flex flex-col justify-between gap-5 rounded-[12px] border border-[#E6EEF6] bg-white p-5"
              >
                <div className="space-y-3">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11.5px] font-semibold ${item.pillCls}`}
                  >
                    <span className={`size-1.5 rounded-full ${item.dotCls}`} aria-hidden />
                    {item.judul}
                  </span>
                  <p className="text-[13px] leading-[19px] text-[#475569]">{item.isi}</p>
                </div>

                {item.barCls ? (
                  <div className="h-[3px] w-full overflow-hidden rounded-full bg-[#EDF2F7]">
                    <div className={`h-full rounded-full ${item.barCls}`} />
                  </div>
                ) : (
                  <p className="text-[11px] font-medium text-[#94A3B8]">Belum tersedia</p>
                )}
              </article>
            ))}
          </div>

          {/* Bar Ringkas: UniPath membantu / UniPath bukan */}
          <div className="flex flex-col justify-between gap-3 rounded-[10px] border border-[#E6EEF6] bg-white px-5 py-3.5 text-[12.5px] md:flex-row md:items-center">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[#475569]">
              <span className="font-medium text-[#64748B]">UniPath membantu:</span>
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#123B70]">
                <Check className="size-3.5 text-[#1D7347]" aria-hidden />
                Memahami aturan jalur
              </span>
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#123B70]">
                <Check className="size-3.5 text-[#1D7347]" aria-hidden />
                Menyiapkan berkas
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-[#EDF2F7] pt-3 text-[#475569] md:border-t-0 md:border-l md:pt-0 md:pl-6">
              <span className="font-medium text-[#64748B]">UniPath bukan:</span>
              <span className="inline-flex items-center gap-1.5 font-medium text-[#64748B]">
                <X className="size-3.5 text-[#94A3B8]" aria-hidden />
                Situs resmi SNPMB
              </span>
              <span className="inline-flex items-center gap-1.5 font-medium text-[#64748B]">
                <X className="size-3.5 text-[#94A3B8]" aria-hidden />
                Pengganti Guru BK
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 5. FAQ — Yang sering ditanyakan */}
      <section
        id="faq"
        className="mx-auto grid w-full max-w-[1120px] scroll-mt-20 gap-8 px-4 py-14 md:px-8 lg:grid-cols-12 xl:px-0"
      >
        <div className="space-y-3 lg:col-span-4">
          <p className="text-[11.5px] font-bold tracking-wider text-[#0277CF] uppercase">
            FAQ
          </p>
          <h2 className="font-heading text-[30px] leading-tight text-[#123B70] md:text-[34px]">
            Yang sering ditanyakan
          </h2>
          <p className="text-[13.5px] leading-[20px] text-[#64748B]">
            Pertanyaanmu belum ada di sini? Tanyakan ke Bot Konsul setelah masuk.
          </p>
          <div className="pt-2">
            <Link
              href="/masuk?next=/konsul"
              className="inline-flex items-center justify-center rounded-[8px] border border-[#DCE6F2] bg-white px-4 py-2 font-sans text-[13.5px] font-semibold text-[#123B70] transition-colors hover:bg-[#F7FAFD]"
            >
              Tanya Bot Konsul
            </Link>
          </div>
        </div>

        <div className="divide-y divide-[#EDF2F7] rounded-[14px] border border-[#E6EEF6] bg-white lg:col-span-8">
          {FAQ.map(([q, a], i) => (
            <details key={q} open={i === 0} className="group px-5 py-4">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-[15px] leading-[22px] font-bold text-[#123B70] [&::-webkit-details-marker]:hidden">
                <span>{q}</span>
                <ChevronDown
                  className="size-4 shrink-0 text-[#64748B] transition-transform group-open:rotate-180 group-open:text-[#0277CF]"
                  aria-hidden
                />
              </summary>
              <p className="mt-2.5 text-[13.5px] leading-[21px] text-[#64748B]">{a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* 6. CTA Bawah — Siap menyusun Rencana A dan B? */}
      <section
        id="tentang"
        className="mx-auto w-full max-w-[1120px] scroll-mt-20 px-4 pb-16 md:px-8 xl:px-0"
      >
        <div className="grid items-center gap-8 rounded-[20px] border border-[#DCE6F2] bg-[#F3F8FE] p-6 md:p-10 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-6">
            <p className="text-[12px] font-semibold text-[#0277CF]">Gratis untuk siswa</p>
            <h2 className="font-heading text-[30px] leading-tight text-[#123B70] md:text-[34px]">
              Siap menyusun Rencana A dan B?
            </h2>
            <p className="max-w-[430px] text-[13.5px] leading-[20px] text-[#64748B]">
              Masukkan email untuk membuat akun. Datamu tidak dibagikan ke pihak lain.
            </p>

            <form action="/daftar" method="get" className="flex flex-col gap-2.5 pt-1 sm:flex-row">
              <label htmlFor="cta-email" className="sr-only">
                Alamat email
              </label>
              <input
                id="cta-email"
                name="email"
                type="email"
                placeholder="nama@email.com"
                className="h-11 flex-1 rounded-[8px] border border-[#DCE6F2] bg-white px-3.5 text-[14px] text-[#123B70] placeholder:text-[#94A3B8] focus:border-[#0277CF] focus:outline-none"
              />
              <button
                type="submit"
                className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-[8px] bg-[#0277CF] px-5 font-sans text-[14px] font-semibold text-white transition-colors hover:bg-[#0266B0]"
              >
                <span>Buat akun gratis</span>
                <ArrowRight className="size-4 stroke-[2.2]" aria-hidden />
              </button>
            </form>

            <p className="text-[12px] text-[#64748B]">
              Sudah punya akun?{' '}
              <Link href="/masuk" className="font-semibold text-[#0277CF] hover:underline">
                Masuk
              </Link>
            </p>
          </div>

          <div className="rounded-[16px] border border-[#E6EEF6] bg-white p-6 lg:col-span-6">
            <h3 className="text-[14px] font-bold text-[#123B70]">Yang kamu dapat</h3>
            <ul className="mt-3 divide-y divide-[#EDF2F7] text-[13.5px] text-[#475569]">
              {KEUNTUNGAN.map((teks) => (
                <li key={teks} className="flex items-center gap-2.5 py-3 first:pt-1 last:pb-1">
                  <CheckCircle2 className="size-4 shrink-0 text-[#0277CF]" aria-hidden />
                  <span>{teks}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}
