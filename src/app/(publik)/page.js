import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowRight,
  ArrowUpRight,
  Compass,
  Gauge,
  HeartHandshake,
  Layers,
  Lightbulb,
  MessageCircle,
  Route as RouteIcon,
  Smile,
  Split,
} from 'lucide-react';
import { CountUp, FadeContent, SpotlightCard } from '@/components/ui/reactbits';
import { BlurText, LogoLoop, Reveal } from '@/components/ui/reveal';
import { RollingNumber } from '@/components/ui/rolling-number';
import FaqPemandu from '@/components/publik/FaqPemandu';
import HeroKerumunanLazy from '@/components/publik/HeroKerumunanLazy';
import ZoneBadge, { getZoneAccentClass, getZoneSoftClass } from '@/components/siswa/ZoneBadge';
import PanahCta from '@/components/publik/PanahCta';
import SplashAwal from '@/components/publik/SplashAwal';
import BlurHighlight from '@/components/ui/BlurHighlight';
import { getPublikStats } from '@/lib/publik-stats';
import {
  HERO_SISWA,
  LANGKAH,
  SUMBER_DATA_LOOP,
  FAQ_ITEMS,
  GALERI_KEGIATAN,
} from './konten-beranda';

const ALUR_WELLBEING = [
  {
    label: 'Masalah',
    Icon: Layers,
    judul: 'Info menumpuk, pikiran ikut penuh',
    isi: 'Ada 133 prodi di 3 PTN Bali, dan tiap jalur punya aturan sendiri. Memilih di tengah tekanan sekitar gampang bikin cemas.',
    fakta: '1 dari 3 remaja Indonesia punya masalah kesehatan mental dalam 12 bulan terakhir.',
    sumber: 'Sumber: survei I-NAMHS, 2022',
    href: 'https://ugm.ac.id/id/berita/23086-hasil-survei-i-namhs-satu-dari-tiga-remaja-indonesia-memiliki-masalah-kesehatan-mental/',
  },
  {
    label: 'Solusi',
    Icon: Compass,
    judul: 'Satu tempat, hitungan terbuka',
    isi: 'UniPath menghitung perkiraan zona dengan aturan tetap dari data resmi. Kamu bisa lihat asal angkanya dan menyiapkan Rencana B.',
  },
  {
    label: 'Dampak',
    Icon: Smile,
    judul: 'Lebih tenang saat memutuskan',
    isi: 'Kamu tahu posisimu, langkah berikutnya, dan cadangannya. Refleksi singkat membantumu melihat perubahan dari waktu ke waktu.',
  },
];

// Label dan warnanya dari ZoneBadge, sama dengan halaman Hasil Zona.
const PANDUAN_ZONA = [
  {
    zona: 'Aman',
    isi: 'Nilaimu kuat untuk persaingan prodi ini.',
    saran: 'Jadikan pilihan utama dan siapkan berkas lebih awal.',
  },
  {
    zona: 'Realistis',
    isi: 'Nilaimu sebanding dengan persaingannya.',
    saran: 'Jadikan Rencana A sambil menaikkan skor tryout.',
  },
  {
    zona: 'Menantang',
    isi: 'Persaingannya lebih berat dari nilaimu sekarang.',
    saran: 'Tetap boleh dipilih. Siapkan cadangan di Rencana B.',
  },
  {
    zona: 'Data terbatas',
    isi: 'Nilaimu atau data peminatnya belum lengkap.',
    saran: 'Lengkapi nilaimu, atau cek situs kampusnya.',
  },
];

const FITUR = [
  {
    judul: 'Perkiraan zona',
    isi: 'Lihat posisimu di tiap prodi untuk SNBP dan SNBT, lengkap dengan cara hitungnya.',
    Icon: Gauge,
  },
  {
    judul: 'Rencana B',
    isi: 'Dapatkan saran prodi cadangan yang masih serumpun.',
    Icon: Split,
  },
  {
    judul: 'Roadmap jalur',
    isi: 'Ikuti jadwal dan berkas tiap jalur, lalu tandai yang sudah selesai.',
    Icon: RouteIcon,
  },
  {
    judul: 'Bot Konsul',
    isi: 'Tanyakan hasil zonamu ke AI. Nama dan emailmu tidak ikut dikirim.',
    Icon: MessageCircle,
  },
];

const METRIK = [
  { to: 3, label: 'PTN di Bali' },
  { to: 133, label: 'Prodi Terdata' },
  { to: 72, label: 'Langkah Roadmap' },
  { to: 3, label: 'Jalur Seleksi' },
];

// Warna dan tautan kartu tetap dari konten-beranda, teksnya diringkas di sini.
const TEKS_LANGKAH = [
  { judul: 'Isi nilai', isi: 'Masukkan rapor, TKA, atau skor tryout yang sudah kamu punya.' },
  { judul: 'Cek zona dan Rencana B', isi: 'Pilih sampai 6 prodi, lihat zonanya, lalu siapkan cadangan.' },
  { judul: 'Ikuti roadmap dan refleksi', isi: 'Tandai langkah yang selesai dan catat perasaanmu di sepanjang jalan.' },
];

// Contoh tampilan fitur Refleksi, bukan data siswa.
const CONTOH_REFLEKSI = [
  { label: 'Kejelasan arah', dari: 2, ke: 4 },
  { label: 'Tekanan pilihan', dari: 4, ke: 2 },
  { label: 'Kesiapan', dari: 2, ke: 4 },
];

export default async function LandingPage() {
  const { totalSiswa } = await getPublikStats();
  const punyaStatSiswa = typeof totalSiswa === 'number' && totalSiswa >= 10;
  return (
    <div className="bg-white transition-colors dark:bg-[#0B192E]">
      <SplashAwal />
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
              UniPath adalah web gratis untuk siswa kelas XII di Bali. Cek perkiraan peluangmu di UNUD, Undiksha, dan PNB, lalu ikuti langkah SNBP, SNBT, dan Mandiri.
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
                {HERO_SISWA.map((src) => (
                  <Image
                    key={src}
                    src={src}
                    alt=""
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
                    'Untuk siswa SMA/SMK di Bali'
                  )}
                </p>
                <p className="text-[#6B6B6B] dark:text-[#9BB5D6]">
                  SNBP, SNBT, dan Mandiri · 100% gratis
                </p>
              </div>
            </div>
          </Reveal>
        </div>

        <div className="relative z-10 mt-4">
          <HeroKerumunanLazy />
        </div>
      </section>
      <BlurHighlight
        className="px-4 py-3.5 text-center text-[13px] leading-[19px] text-[#4A5A6B] dark:text-[#C9D8EA]"
        segments={[
          { t: 'Zona di UniPath adalah ' },
          { t: 'perkiraan', hl: true },
          { t: ', bukan penentu kelulusan.' },
        ]}
      />

      {/* 2. Masalah, solusi, dampak (Sub-tema 3, SDG 3) dan pratinjau Refleksi */}
      <section
        id="wellbeing"
        aria-labelledby="judul-wellbeing"
        className="scroll-mt-20 border-y border-[#E6EEF6] bg-[#F7FAFD] transition-colors dark:border-[#1E3A63] dark:bg-[#0B192E]"
      >
        <div className="mx-auto w-full max-w-[1120px] px-4 py-14 md:px-8 xl:px-0">
          <p className="text-[13px] leading-[19px] font-semibold text-[#0266B0] dark:text-[#7CC8FF]">
            Sub-tema 3: Smart Lifestyle &amp; Digital Wellbeing · SDG 3 (Good Health and Well-being)
          </p>
          <h2
            id="judul-wellbeing"
            className="mt-2 max-w-[640px] font-heading text-[30px] leading-tight text-balance text-[#123B70] md:text-[36px] dark:text-[#F7FAFD]"
          >
            Memilih kampus tidak harus bikin kepala panas
          </h2>

          <ol className="mt-8 grid gap-4 md:grid-cols-3">
            {ALUR_WELLBEING.map(({ label, Icon, judul, isi, fakta, sumber, href }) => (
              <li
                key={label}
                className="rounded-[10px] border border-[#D5DEE9] bg-white p-5 dark:border-[#1E3A63] dark:bg-[#0F2647]"
              >
                <p className="flex items-center gap-2 text-[13px] font-semibold text-[#0266B0] dark:text-[#7CC8FF]">
                  <Icon className="size-4 shrink-0" aria-hidden />
                  {label}
                </p>
                <h3 className="mt-3 text-[17px] leading-[24px] font-bold text-[#123B70] dark:text-[#F7FAFD]">
                  {judul}
                </h3>
                <p className="mt-2 text-[14px] leading-[21px] text-[#4A5A6B] dark:text-[#C9D8EA]">{isi}</p>
                {fakta && (
                  <p className="mt-3 border-t border-[#D5DEE9] pt-3 text-[13px] leading-[19px] text-[#123B70] dark:border-[#1E3A63] dark:text-[#F7FAFD]">
                    {fakta}{' '}
                    <a
                      href={href}
                      target="_blank"
                      rel="noreferrer"
                      className="font-medium text-[#0266B0] underline underline-offset-2 dark:text-[#7CC8FF]"
                    >
                      {sumber}
                    </a>
                  </p>
                )}
              </li>
            ))}
          </ol>

          <div className="mt-4 grid gap-4 md:grid-cols-[3fr_2fr]">
            <article className="rounded-[10px] border border-[#D5DEE9] bg-white p-5 dark:border-[#1E3A63] dark:bg-[#0F2647]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-[17px] leading-[24px] font-bold text-[#123B70] dark:text-[#F7FAFD]">
                  Refleksi: cek perasaanmu, bukan cuma nilaimu
                </h3>
                <span className="rounded-full bg-[#E8F4FF] px-2.5 py-0.5 text-[12px] font-medium text-[#0266B0] dark:bg-[#123B70] dark:text-[#C9D8EA]">
                  Contoh tampilan
                </span>
              </div>
              <p className="mt-1 text-[14px] leading-[21px] text-[#4A5A6B] dark:text-[#C9D8EA]">
                Geser tiga skala 1–5, sebelum dan sesudah melihat peta zonamu.
              </p>
              <dl className="mt-4 space-y-3">
                {CONTOH_REFLEKSI.map(({ label, dari, ke }) => (
                  <div
                    key={label}
                    className="grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-1.5 sm:grid-cols-[130px_1fr_auto]"
                  >
                    <dt className="text-[14px] font-medium text-[#123B70] dark:text-[#F7FAFD]">{label}</dt>
                    <dd className="text-[13px] text-[#4A5A6B] tabular-nums sm:order-last dark:text-[#C9D8EA]">
                      {ke < dari ? 'Turun' : 'Naik'} dari {dari} ke{' '}
                      <strong className="text-[#0266B0] dark:text-[#7CC8FF]">{ke}</strong>
                    </dd>
                    <dd aria-hidden className="col-span-2 grid grid-cols-5 gap-1 sm:col-span-1">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <span
                          key={n}
                          className={`h-2 rounded-full ${
                            n <= ke
                              ? 'bg-[#0277CF]'
                              : n <= dari
                                ? 'bg-[#9CCBF2] dark:bg-[#35608F]'
                                : 'bg-[#E8F1FA] dark:bg-[#1E3A63]'
                          }`}
                        />
                      ))}
                    </dd>
                  </div>
                ))}
              </dl>
            </article>

            <article className="flex flex-col rounded-[10px] border border-[#9CCBF2] bg-[#E8F4FF] p-5 dark:border-[#1E3A63] dark:bg-[#123B70]">
              <HeartHandshake className="size-6 text-[#0277CF] dark:text-[#7CC8FF]" aria-hidden />
              <h3 className="mt-3 text-[17px] leading-[24px] font-bold text-[#123B70] dark:text-[#F7FAFD]">
                Terasa berat memilih? Bicarakan dengan Guru BK
              </h3>
              <p className="mt-2 text-[14px] leading-[21px] text-[#123B70] dark:text-[#C9D8EA]">
                Kalau tekanannya terasa berat, UniPath mengajakmu bercerita ke Guru BK atau orang tua. Kamu tidak perlu
                memutuskan sendirian.
              </p>
              <p className="mt-auto pt-4 text-[13px] leading-[19px] text-[#4A5A6B] dark:text-[#C9D8EA]">
                Refleksi bukan alat diagnosis.
              </p>
            </article>
          </div>
        </div>
      </section>

      {/* 3. Fitur inti */}
      <section
        aria-labelledby="judul-fitur"
        className="mx-auto w-full max-w-[1120px] px-4 pt-14 md:px-8 xl:px-0"
      >
        <h2
          id="judul-fitur"
          className="font-heading text-[30px] leading-tight text-[#123B70] md:text-[36px] dark:text-[#F7FAFD]"
        >
          Yang kamu dapat di UniPath
        </h2>
        <ul className="mt-8 grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-4">
          {FITUR.map(({ judul, isi, Icon }) => (
            <li key={judul}>
              <Icon className="size-6 text-[#0277CF] dark:text-[#7CC8FF]" aria-hidden />
              <h3 className="mt-3 text-[17px] leading-[24px] font-bold text-[#123B70] dark:text-[#F7FAFD]">
                {judul}
              </h3>
              <p className="mt-1 text-[14px] leading-[21px] text-[#4A5A6B] dark:text-[#C9D8EA]">{isi}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* 4. Tiga langkah dari nilai ke rencana. */}
      <section
        id="cara-kerja"
        className="mx-auto w-full max-w-[1120px] scroll-mt-20 px-4 py-14 md:px-8 xl:px-0"
      >
        <FadeContent y={12}>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 className="font-heading text-[30px] leading-tight text-[#123B70] dark:text-[#F7FAFD] md:text-[36px]">
              Tiga langkah dari nilai ke rencana
            </h2>
            <p className="max-w-[300px] text-[13px] leading-[19px] text-[#64748B] dark:text-[#9BB5D6]">
              Belum punya semua nilai? Mulai dari rapor saja.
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
                          aria-label={`Buka ${TEKS_LANGKAH[idx].judul}`}
                          className={`rounded-full p-1 transition-transform hover:scale-110 ${item.metaCls}`}
                        >
                          <ArrowUpRight className="size-4" aria-hidden />
                        </Link>
                      </div>
                      <p className="mt-4 font-heading text-[44px] leading-none tabular-nums">
                        {item.no}
                      </p>
                      <h3 className="mt-4 text-[18px] leading-[24px] font-bold">
                        {TEKS_LANGKAH[idx].judul}
                      </h3>
                      <p className={`mt-2 text-[13.5px] leading-[20px] ${item.isiCls}`}>
                        {TEKS_LANGKAH[idx].isi}
                      </p>
                    </div>
                  </div>
                </SpotlightCard>
              </FadeContent>
            </li>
          ))}
        </ol>
      </section>

      {/* 5. Cara membaca 4 label zonamu */}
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
                  Cara membaca 4 label zonamu
                </h2>
              </div>
              <p className="max-w-[380px] text-[13.5px] leading-[20px] text-[#4A5A6B] dark:text-[#C9D8EA]">
                Label ini perkiraan dari nilaimu dan data peminat. Yang menentukan lulus tetap panitia seleksi.
              </p>
            </div>
          </FadeContent>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {PANDUAN_ZONA.map((item, idx) => {
              return (
                <FadeContent key={item.zona} delay={idx * 75} y={14} className="h-full">
                  <SpotlightCard
                    spotlightColor="rgba(2, 119, 207, 0.10)"
                    className="h-full rounded-[10px] border border-[#CBD5E1] bg-white shadow-[0_1px_3px_rgba(18,59,112,0.06)] transition-transform duration-200 ease-out hover:-translate-y-0.5 dark:border-[#1E3A63] dark:bg-[#0F2647]"
                  >
                    <article className="relative flex h-full flex-col justify-between gap-4 overflow-hidden rounded-[9px] p-5 pt-6">
                      <div
                        aria-hidden
                        className={`absolute inset-x-0 top-0 h-1 ${getZoneAccentClass(item.zona)}`}
                      />
                      <div className="space-y-3">
                        <h3>
                          <ZoneBadge zona={item.zona} size="lg" />
                        </h3>
                        <p className="text-[15px] leading-[22px] text-[#123B70] dark:text-[#F7FAFD]">
                          {item.isi}
                        </p>
                      </div>

                      <div className={`rounded-[8px] p-3.5 ${getZoneSoftClass(item.zona)}`}>
                        <p className="flex items-center gap-1.5 text-[13px] font-semibold">
                          <Lightbulb className="size-4 shrink-0" aria-hidden />
                          Saran langkah
                        </p>
                        <p className="mt-1 text-[15px] leading-[21px] font-semibold text-[#123B70] dark:text-[#123B70]">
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
                <RollingNumber value={m.to} />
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
            Keketatan dihitung dari data SNPMB: peminat 2025 dan daya tampung 2026.
            Untuk jadwal terbaru, cek portal resmi jalur dan kampusnya.
          </p>
          <LogoLoop items={SUMBER_DATA_LOOP} className="mt-4" />
        </div>
      </section>

      {/* 6. FAQ */}
      <section
        id="faq"
        className="mx-auto w-full max-w-[1120px] scroll-mt-20 px-4 py-14 md:px-8 xl:px-0"
      >
        <FadeContent y={14}>
          <FaqPemandu items={FAQ_ITEMS} />
        </FadeContent>
      </section>

      {/* 7. CTA: panah dari kursor menunjuk tombol daftar */}
      <section id="tentang" className="scroll-mt-20">
        <PanahCta className="px-4 py-16 md:px-8 md:py-28">
          <FadeContent y={14} className="mx-auto flex max-w-[760px] flex-col items-center text-center">
            <p className="text-[15px] font-semibold text-[#0266B0] dark:text-[#7CC8FF]">Gratis untuk siswa Bali</p>
            <h2 className="mt-3 font-heading text-[36px] leading-[1.1] text-balance text-[#123B70] md:text-[56px] dark:text-[#F7FAFD]">
              Susun Rencana A dan B dari sekarang
            </h2>
            <p className="mt-4 max-w-[520px] text-[16px] leading-[25px] text-pretty text-[#4A5A6B] md:text-[18px] md:leading-[28px] dark:text-[#C9D8EA]">
              Cek peluangmu di UNUD, Undiksha, dan PNB, lalu simpan rencananya di satu tempat.
            </p>
            <Link
              href="/daftar"
              data-panah-target
              className="mt-9 inline-flex min-h-13 items-center justify-center gap-2.5 rounded-[10px] bg-[#0277CF] px-7 text-[16px] font-semibold text-white transition-colors hover:bg-[#0266B0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#028DEE]"
            >
              Buat akun gratis
              <ArrowRight className="size-4" aria-hidden />
            </Link>
            <p className="mt-5 text-[14px] leading-[22px] text-[#4A5A6B] dark:text-[#C9D8EA]">
              <Link
                href="/prodi"
                className="font-semibold text-[#0266B0] underline-offset-4 hover:underline dark:text-[#7CC8FF]"
              >
                Coba tanpa akun
              </Link>{' '}
              atau{' '}
              <Link
                href="/masuk"
                className="font-semibold text-[#0266B0] underline-offset-4 hover:underline dark:text-[#7CC8FF]"
              >
                masuk ke akunmu
              </Link>
            </p>
          </FadeContent>
        </PanahCta>
      </section>

      {/* 8. Galeri: satu foto besar dan empat foto kecil, mengikuti 21st.dev/@clevision/components/shadcn-studio-gallery-component-01 */}
      <section
        aria-labelledby="galeri"
        className="mx-auto w-full max-w-[1120px] px-4 pt-4 pb-16 md:px-8 xl:px-0"
      >
        <div className="text-center">
          <h2 id="galeri" className="font-heading text-[28px] leading-[1.2] text-balance text-[#123B70] md:text-[34px] dark:text-[#F7FAFD]">
            <span className="underline decoration-[#D2A24E] decoration-2 underline-offset-8">Dari diskusi</span> sampai
            kampus tujuan
          </h2>
          <p className="mx-auto mt-4 max-w-[480px] text-[15px] leading-[23px] text-pretty text-[#4A5A6B] dark:text-[#C9D8EA]">
            Belajar, diskusi, lalu daftar dengan rencana yang jelas. Foto hanya ilustrasi.
          </p>
        </div>
        <FadeContent y={14} className="mt-10">
          <ul className="grid grid-cols-2 gap-3.5 lg:h-[460px] lg:grid-cols-4 lg:grid-rows-2">
            {GALERI_KEGIATAN.map((foto, i) => (
              <li
                key={foto.src}
                className={`group relative aspect-[4/3] overflow-hidden rounded-[10px] bg-[#E8F4FF] lg:aspect-auto dark:bg-[#0F2647] ${
                  i === 0 ? 'col-span-2 lg:row-span-2' : ''
                }`}
              >
                <Image
                  src={foto.src}
                  alt={foto.alt}
                  fill
                  unoptimized
                  className="object-cover object-[50%_30%] transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none"
                />
                <span className="absolute bottom-2.5 left-2.5 rounded-full bg-white px-3 py-1 text-[12px] font-semibold text-[#123B70] dark:bg-[#0B192E] dark:text-[#F7FAFD]">
                  {foto.label}
                </span>
              </li>
            ))}
          </ul>
        </FadeContent>
      </section>
    </div>
  );
}
