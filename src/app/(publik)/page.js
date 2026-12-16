import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowRight,
  ArrowUpRight,
} from 'lucide-react';
import { CountUp, FadeContent, SpotlightCard } from '@/components/ui/reactbits';
import { BlurText, LogoLoop, Reveal } from '@/components/ui/reveal';
import ScrollFAQAccordion from '@/components/ui/scroll-faqaccordion';
import { GradientASCII } from '@/components/ui/GradientASCII';
import { getPublikStats } from '@/lib/publik-stats';
import {
  HERO_REVIEWERS,
  METRIK,
  LANGKAH,
  TINGKAT_PELUANG,
  SUMBER_DATA_LOOP,
  FAQ_ITEMS,
  GALERI_KEGIATAN,
} from './konten-beranda';


export default async function LandingPage() {
  const { totalSiswa } = await getPublikStats();
  const punyaStatSiswa = typeof totalSiswa === 'number' && totalSiswa >= 10;
  return (
    <div className="bg-white transition-colors dark:bg-[#0B192E]">
      {/* 1. Hero dengan GradientASCII Palet UniPath */}
      <section className="relative overflow-hidden border-b border-[#E6EEF6] bg-[#F7FAFD] transition-colors dark:border-[#1E3A63] dark:bg-[#0B192E]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 select-none dark:hidden"
        >
          <GradientASCII
            colors={['#0277CF', '#028DEE', '#0277CF', '#123B70']}
            shape="horizon"
            characters=" =+xX0S8#@"
            cellSize={18}
            density={0.82}
            glyphOpacity={0.8}
            gradientOpacity={0.9}
            glow={0.28}
            flicker={0.18}
            softness={0.55}
            scale={1.05}
            flow={0.45}
            speed={0.75}
            grain={0.04}
            lightMode={true}
            mouseInteraction={true}
            clickEffect="wave"
            intro={false}
          />
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 hidden select-none dark:block"
        >
          <GradientASCII
            colors={['#123B70', '#0277CF', '#028DEE', '#56B8FF']}
            shape="horizon"
            characters=" =+xX0S8#@"
            cellSize={18}
            density={0.82}
            glyphOpacity={0.85}
            gradientOpacity={0.92}
            glow={0.45}
            flicker={0.18}
            softness={0.55}
            scale={1.05}
            flow={0.45}
            speed={0.75}
            grain={0.04}
            lightMode={false}
            mouseInteraction={true}
            clickEffect="wave"
            intro={false}
          />
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[1] dark:hidden md:hidden"
          style={{
            background:
              'radial-gradient(ellipse 92% 38% at 50% 42%, rgba(247,250,253,0.92) 0%, rgba(247,250,253,0.70) 48%, rgba(247,250,253,0) 86%)',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[1] hidden md:block dark:hidden"
          style={{
            background:
              'radial-gradient(ellipse 50% 56% at 24% 62%, rgba(247,250,253,0.92) 0%, rgba(247,250,253,0.72) 48%, rgba(247,250,253,0) 84%)',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[1] hidden dark:block md:hidden"
          style={{
            background:
              'radial-gradient(ellipse 96% 36% at 50% 27%, rgba(11,25,46,0.90) 0%, rgba(11,25,46,0.72) 52%, rgba(11,25,46,0) 88%)',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[1] hidden md:dark:block"
          style={{
            background:
              'radial-gradient(ellipse 54% 56% at 24% 56%, rgba(11,25,46,0.86) 0%, rgba(11,25,46,0.56) 50%, rgba(11,25,46,0) 86%)',
          }}
        />
        <div className="relative z-10 mx-auto grid w-full max-w-[1120px] items-center gap-10 px-4 pt-[96px] pb-14 md:grid-cols-12 md:px-8 md:pt-[116px] md:pb-16 xl:px-0">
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
                className="text-[#028DEE] dark:text-[#7CC8FF]"
              />
            </h1>

            <Reveal delay={120} y={10}>
              <p className="max-w-[460px] text-[15px] leading-[23px] text-[#4A5A6B] dark:text-[#C9D8EA]">
                Cek perkiraan peluang di UNUD, Undiksha, dan PNB. Temukan syarat dan langkah pendaftaran SNBP, SNBT, serta Mandiri.
              </p>
            </Reveal>

            <Reveal delay={200} y={10}>
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  href="/daftar"
                  className="inline-flex items-center justify-center gap-2 rounded-[8px] bg-[#0277CF] px-5 py-3 font-sans text-[14px] font-semibold text-white transition-all hover:bg-[#0266B0] active:scale-[0.98]"
                >
                  <span>Mulai cek strategi</span>
                  <ArrowRight className="size-4 stroke-[2.2]" aria-hidden />
                </Link>
                <Link
                  href="/prodi"
                  className="inline-flex items-center justify-center rounded-[8px] border border-[#D5DEE9] bg-white px-5 py-3 font-sans text-[14px] font-semibold text-[#123B70] transition-all hover:bg-[#F7FAFD] active:scale-[0.98] dark:border-[#1E3A63] dark:bg-[#0F2647] dark:text-[#F7FAFD] dark:hover:bg-[#123B70]"
                >
                  Jelajahi prodi
                </Link>
              </div>
            </Reveal>

            <Reveal delay={280} y={8}>
              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <div className="flex items-center -space-x-2.5">
                  {HERO_REVIEWERS.map((r) => (
                    <div key={r.src} className="group relative">
                      <Image
                        src={r.src}
                        alt={r.tag}
                        width={44}
                        height={44}
                        sizes="40px"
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
            </Reveal>
          </div>

          {/* Hero Kanan: 3 Kapsul Foto Asli Siswa Indonesia + Maskot Pathy + Kartu 3 PTN */}
          <div className="relative mx-auto w-full max-w-[470px] md:col-span-6">
            <div className="flex items-end justify-center gap-3 pt-2 sm:gap-4 md:justify-end">
              {/* Kapsul Kiri */}
              <Reveal delay={120} y={14}>
                <div className="h-[215px] w-[98px] shrink-0 overflow-hidden rounded-full border border-[#D5DEE9] bg-[#E8F4FF] shadow-xs transition-transform duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] hover:-translate-y-2 hover:scale-[1.02] motion-reduce:transition-none dark:border-[#1E3A63] dark:bg-[#0F2647] sm:h-[275px] sm:w-[130px]">
                  <Image
                    src="/images/hero/indo-student-1.jpg"
                    alt="Siswa SMA Indonesia sedang mempertimbangkan pilihan PTN"
                    width={540}
                    height={900}
                    sizes="(max-width: 640px) 110px, 144px"
                    loading="lazy"
                    className="size-full object-cover object-center"
                  />
                </div>
              </Reveal>

              {/* Kapsul Tengah (Paling Tinggi) */}
              <Reveal delay={200} y={18}>
                <div className="h-[260px] w-[110px] shrink-0 overflow-hidden rounded-full border border-[#D5DEE9] bg-[#EDF0F3] shadow-sm transition-transform duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] hover:-translate-y-2 hover:scale-[1.02] motion-reduce:transition-none dark:border-[#1E3A63] dark:bg-[#0F2647] sm:h-[330px] sm:w-[144px]">
                  <Image
                    src="/images/hero/indo-student-2.jpg"
                    alt="Pelajar sedang memikirkan strategi jurusan dan jalur masuk kuliah"
                    width={540}
                    height={900}
                    sizes="(max-width: 640px) 110px, 144px"
                    loading="eager"
                    fetchPriority="high"
                    className="size-full object-cover object-center"
                  />
                </div>
              </Reveal>

              {/* Kapsul Kanan */}
              <Reveal delay={280} y={14}>
                <div className="h-[205px] w-[98px] shrink-0 overflow-hidden rounded-full border border-[#D5DEE9] bg-[#E8F4FF] shadow-xs transition-transform duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] hover:-translate-y-2 hover:scale-[1.02] motion-reduce:transition-none dark:border-[#1E3A63] dark:bg-[#0F2647] sm:h-[260px] sm:w-[130px]">
                  <Image
                    src="/images/hero/indo-student-3.jpg"
                    alt="Siswa Indonesia fokus belajar di kelas persiapan PTN Bali"
                    width={540}
                    height={900}
                    sizes="(max-width: 640px) 110px, 144px"
                    loading="lazy"
                    className="size-full object-cover object-center"
                  />
                </div>
              </Reveal>
            </div>

            {/* Kartu Bersih 3 PTN Negeri di Bali + Maskot Pathy */}
            <Reveal delay={340} y={12}>
              <div className="relative mt-5 flex items-center justify-between gap-4 rounded-[16px] border border-[#D5DEE9] bg-white/95 p-4 shadow-[0_12px_28px_rgba(18,59,112,0.10)] backdrop-blur-xs dark:border-[#1E3A63] dark:bg-[#0F2647]/95">
                <div className="flex items-center gap-3.5">
                  <div className="relative grid size-12 shrink-0 place-items-center rounded-[12px] bg-[#E8F4FF] dark:bg-[#123B70]">
                    <Image
                      src="/images/maskot-burung.svg"
                      alt="Maskot Pathy UniPath"
                      width={38}
                      height={38}
                      unoptimized
                      className="size-9 object-contain"
                    />
                  </div>
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-[14px] leading-tight font-semibold text-[#123B70] dark:text-[#F7FAFD]">
                        3 PTN Negeri di Bali
                      </p>
                      <span className="rounded-full bg-[#FFF0CF] px-2 py-0.5 text-[10.5px] font-semibold text-[#85520F] dark:bg-[#3B2B0D] dark:text-[#FBBF24]">
                        Pathy siap bantu
                      </span>
                    </div>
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
            </Reveal>
          </div>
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

      {/* 4. Cara membaca 4 label peluangmu */}
      <section
        id="peluang"
        className="scroll-mt-20 border-y border-[#E6EEF6] bg-[#F7FAFD] transition-colors dark:border-[#1E3A63] dark:bg-[#0B192E]"
      >
        <div className="mx-auto w-full max-w-[1120px] space-y-8 px-4 py-14 md:px-8 xl:px-0">
          <FadeContent y={12}>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="max-w-[480px] space-y-1.5">
                <p className="text-[11.5px] font-bold tracking-wider text-[#0266B0] uppercase dark:text-[#028DEE]">
                  Panduan Hasil Zona
                </p>
                <h2 className="font-heading text-[30px] leading-tight text-[#123B70] dark:text-[#F7FAFD] md:text-[36px]">
                  Cara membaca 4 label peluangmu
                </h2>
              </div>
              <p className="max-w-[380px] text-[13.5px] leading-[20px] text-[#4A5A6B] dark:text-[#C9D8EA]">
                Setelah kamu mengisi nilai, UniPath memberi label perkiraan sesuai data yang tersedia. Keputusan kelulusan tetap ditetapkan oleh panitia seleksi.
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
                    className="h-full rounded-[14px] border border-[#D5DEE9] bg-white transition-transform duration-200 hover:-translate-y-0.5 dark:border-[#1E3A63] dark:bg-[#0F2647]"
                  >
                    <article className="flex h-full flex-col justify-between gap-4 p-5">
                      <div className="space-y-3">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11.5px] font-semibold ${item.pillCls}`}
                        >
                          <Icon className="size-3.5 shrink-0" aria-hidden />
                          {item.judul}
                        </span>
                        <p className="text-[13.5px] leading-[20px] font-medium text-[#123B70] dark:text-[#F7FAFD]">
                          {item.isi}
                        </p>
                      </div>

                      <div className="border-t border-[#EDF0F3] pt-3 dark:border-[#1E3A63]">
                        <p className="text-[11px] font-bold tracking-wide text-[#0266B0] uppercase dark:text-[#028DEE]">
                          Saran langkah
                        </p>
                        <p className="mt-1 text-[12.5px] leading-[18px] text-[#4A5A6B] dark:text-[#9BB5D6]">
                          {item.saran}
                        </p>
                      </div>
                    </article>
                  </SpotlightCard>
                </FadeContent>
              );
            })}
          </div>

        </div>
      </section>

      {/* Cakupan UniPath */}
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
                <CountUp to={m.to} suffix={m.suffix} duration={1100} delay={idx * 120} />
              </p>
              <p className="mt-2 text-[13.5px] font-medium text-[#6B6B6B] dark:text-[#9BB5D6]">
                {m.label}
              </p>
            </FadeContent>
          ))}
        </div>
      </section>

      <section aria-labelledby="sumber-data" className="border-b border-[#E6EEF6] dark:border-[#1E3A63]">
        <div className="mx-auto w-full max-w-[1120px] px-4 py-10 text-center md:px-8 xl:px-0">
          <h2 id="sumber-data" className="font-heading text-[26px] text-[#123B70] dark:text-[#F7FAFD]">
            Sumber data dan tahun
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-sm text-[#4A5A6B] dark:text-[#C9D8EA]">
            Perkiraan keketatan memakai data peminat SNPMB 2025 dan daya tampung 2026.
            Untuk jadwal dan ketentuan terbaru, cek portal resmi tiap jalur dan kampus.
          </p>
          <LogoLoop items={SUMBER_DATA_LOOP} className="mt-4" />
        </div>
      </section>

      {/* 5. FAQ — ScrollFAQAccordion (Chat-Bubble + 4 Kartu Filter + Single-Open) */}
      <section
        id="faq"
        className="mx-auto w-full max-w-[1120px] scroll-mt-20 px-4 py-14 md:px-8 xl:px-0"
      >
        <FadeContent y={14}>
          <ScrollFAQAccordion items={FAQ_ITEMS} />
        </FadeContent>
      </section>

      {/* 6. CTA & Galeri Siswa — Terbuka tanpa kotak pembungkus */}
      <section
        id="tentang"
        className="mx-auto w-full max-w-[1120px] scroll-mt-20 px-4 pt-4 pb-16 md:px-8 xl:px-0"
      >
        <FadeContent y={14}>
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
              <div className="max-w-[500px] space-y-2.5">
                <p className="text-[12px] font-bold tracking-wider text-[#0266B0] uppercase dark:text-[#028DEE]">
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
                    className="h-12 w-full min-w-0 shrink-0 rounded-[8px] border border-[#D5DEE9] bg-white px-4 text-[16px] text-[#123B70] transition-colors placeholder:text-[#6B6B6B] focus:border-[#028DEE] focus:outline-none sm:h-11 sm:flex-1 sm:text-[14px] dark:border-[#1E3A63] dark:bg-[#0F2647] dark:text-[#F7FAFD] dark:placeholder:text-[#9BB5D6]"
                  />
                  <button
                    type="submit"
                    className="inline-flex h-12 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-[8px] bg-[#0277CF] px-5 font-sans text-[15px] font-semibold text-white transition-all hover:bg-[#0266B0] active:scale-[0.98] sm:h-11 sm:text-[14px]"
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
                  {' · '}
                  <Link href="/privasi" className="font-semibold text-[#0277CF] hover:underline dark:text-[#028DEE]">
                    Kebijakan privasi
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
                    <p className="text-[12px] font-semibold text-[#0266B0] dark:text-[#028DEE]">
                      Data terbuka &amp; terstruktur
                    </p>
                    <p className="mt-1 text-[13.5px] leading-[19px] font-semibold text-[#123B70] dark:text-[#F7FAFD]">
                      Rapor, TKA, tryout UTBK, dan roadmap berkas rapi di satu tempat.
                    </p>
                  </div>
                </FadeContent>
              </div>
            </div>
        </FadeContent>
      </section>
    </div>
  );
}
