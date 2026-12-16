import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowRight,
  ArrowUpRight,
} from 'lucide-react';
import { CountUp, FadeContent, SpotlightCard } from '@/components/ui/reactbits';
import { BlurText, LogoLoop, Reveal } from '@/components/ui/reveal';
import ScrollFAQAccordion from '@/components/ui/scroll-faqaccordion';
import HeroKerumunanLazy from '@/components/publik/HeroKerumunanLazy';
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
      {/* 1. Hero: judul + kerumunan siswa beranimasi (ilustrasi, bukan data siswa) */}
      <section
        data-hero
        className="relative overflow-hidden border-b border-[#E6EEF6] bg-[#F7FAFD] transition-colors dark:border-[#1E3A63] dark:bg-[#0B192E]"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 select-none bg-[radial-gradient(ellipse_60%_50%_at_12%_78%,rgba(2,141,238,0.14),transparent_70%),radial-gradient(ellipse_55%_50%_at_88%_72%,rgba(86,184,255,0.18),transparent_70%),radial-gradient(ellipse_40%_35%_at_50%_95%,rgba(210,162,78,0.12),transparent_70%)] dark:bg-[radial-gradient(ellipse_60%_50%_at_12%_78%,rgba(2,119,207,0.28),transparent_70%),radial-gradient(ellipse_55%_50%_at_88%_72%,rgba(86,184,255,0.18),transparent_70%),radial-gradient(ellipse_40%_35%_at_50%_95%,rgba(210,162,78,0.10),transparent_70%)]"
        />
        <div className="relative z-10 mx-auto flex w-full max-w-[860px] flex-col items-center gap-4 px-4 pt-[96px] text-center md:px-8 md:pt-[116px]">
          <h1 className="font-heading text-[38px] leading-[1.1] text-[#123B70] dark:text-[#F7FAFD] md:text-[56px]">
            <BlurText text="Pilih" stepMs={55} />{' '}
            <span className="hero-ph hero-ph-1">
              <BlurText text="jalur PTN" delay={55} stepMs={55} />
            </span>
            <br />
            <BlurText text="dengan" delay={140} stepMs={55} />{' '}
            <span className="hero-ph hero-ph-2">
              <BlurText
                text="kepala dingin."
                delay={210}
                stepMs={55}
                className="text-[#028DEE] dark:text-[#7CC8FF]"
              />
            </span>
          </h1>

          <Reveal delay={120} y={10}>
            <p className="mx-auto max-w-[520px] text-[15px] leading-[23px] text-[#4A5A6B] md:text-[16px] md:leading-[25px] dark:text-[#C9D8EA]">
              Cek perkiraan peluang di UNUD, Undiksha, dan PNB. Temukan syarat dan langkah pendaftaran SNBP, SNBT, serta Mandiri.
            </p>
          </Reveal>

          <Reveal delay={200} y={10}>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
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
            <div className="flex flex-wrap items-center justify-center gap-3.5 pt-2">
              <div className="flex items-center -space-x-2.5">
                {HERO_REVIEWERS.map((r) => (
                  <Image
                    key={r.src}
                    src={r.src}
                    alt={r.tag}
                    width={44}
                    height={44}
                    sizes="40px"
                    className="size-10 rounded-full border-2 border-[#F7FAFD] bg-[#E8F4FF] object-cover dark:border-[#0B192E]"
                  />
                ))}
              </div>
              <div className="text-left text-[12.5px] leading-[1.35]">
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

        <div className="relative z-10 mt-8">
          <HeroKerumunanLazy />
          <p className="pb-5 text-center text-[12px] text-[#6B6B6B] dark:text-[#9BB5D6]">
            Ilustrasi contoh alur, bukan data siswa sungguhan. Zona selalu berupa perkiraan.
          </p>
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
