/*
 * Isi footer bersama: logo dan keterangan di kiri, kolom tautan di kanan, lalu catatan data.
 * Susunan mengikuti referensi 21st.dev/@shaban/components/footer-section, ditulis ulang dengan
 * palet UniPath. Deretan ikon media sosial diganti kolom sumber resmi (tautan keluar).
 */
import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import MunculBlur from '@/components/ui/MunculBlur';
import { cn } from '@/lib/utils';

const KOLOM = [
  {
    label: 'Jelajahi',
    tautan: [
      { href: '/', label: 'Beranda' },
      { href: '/prodi', label: 'Data prodi' },
      { href: '/#cara-kerja', label: 'Cara kerja' },
      { href: '/#peluang', label: 'Tingkat peluang' },
      { href: '/#faq', label: 'FAQ' },
    ],
  },
  {
    label: 'Mulai',
    tautan: [
      { href: '/daftar', label: 'Daftar gratis' },
      { href: '/masuk', label: 'Masuk' },
      { href: '/masuk?next=/konsul', label: 'Bot Konsul' },
      { href: '/privasi', label: 'Kebijakan privasi' },
    ],
  },
  {
    label: 'Sumber resmi',
    keluar: true,
    tautan: [
      { href: 'https://snpmb.id', label: 'SNPMB' },
      { href: 'https://pmb.unud.ac.id', label: 'PMB UNUD' },
      { href: 'https://penerimaan.undiksha.ac.id', label: 'PMB Undiksha' },
      { href: 'https://sion.pnb.ac.id', label: 'PMB PNB' },
    ],
  },
];

const TAUTAN_RINGKAS = [
  { href: '/prodi', label: 'Sumber data' },
  { href: '/#faq', label: 'FAQ' },
  { href: '/privasi', label: 'Kebijakan privasi' },
];

const FOKUS = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#028DEE]';
const TAUTAN = cn(
  'inline-flex min-h-9 items-center gap-1 rounded-sm text-[14px] text-[#4A5A6B] transition-colors duration-300 hover:text-[#0266B0] dark:text-[#C9D8EA] dark:hover:text-[#7CC8FF]',
  FOKUS
);

function Logo({ tinggi }) {
  const kelas = cn('w-auto object-contain', tinggi);
  return (
    <Link href="/" aria-label="UniPath, ke beranda" className={cn('inline-block rounded-sm', FOKUS)}>
      <Image src="/images/logo-unipath3.svg" alt="" width={134} height={45} unoptimized className={cn(kelas, 'dark:hidden')} />
      <Image src="/images/logo-unipath.svg" alt="" width={134} height={45} unoptimized className={cn(kelas, 'hidden dark:block')} />
    </Link>
  );
}

const CATATAN = 'Sumber data: aturan SNPMB 2027, daya tampung 2026, peminat 2025.';
const HAK = '© 2026 Tim UniPath, dibuat untuk TECHCOMFEST 2027.';

export default function FooterPanel({ ringkas = false }) {
  if (ringkas) {
    return (
      <div className="mx-auto w-full max-w-[1120px] border-t border-[#D5DEE9] px-4 py-8 md:px-8 dark:border-[#1E3A63]">
        <div className="flex flex-col items-center gap-5 md:flex-row md:justify-between">
          <div className="flex flex-col items-center gap-2 md:items-start">
            <Logo tinggi="h-8" />
            <p className="text-[13px] leading-[20px] text-[#4A5A6B] dark:text-[#C9D8EA]">{HAK}</p>
          </div>
          <nav aria-label="Tautan kaki">
            <ul className="flex flex-wrap justify-center gap-x-5">
              {TAUTAN_RINGKAS.map((t) => (
                <li key={t.href}>
                  <Link href={t.href} className={TAUTAN}>
                    {t.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        <p className="mt-4 text-center text-[13px] leading-[20px] text-[#4A5A6B] md:text-left dark:text-[#C9D8EA]">{CATATAN}</p>
      </div>
    );
  }

  return (
    <div className="relative mx-auto w-full max-w-[1120px] rounded-t-[32px] border-t border-[#D5DEE9] bg-[radial-gradient(35%_128px_at_50%_0%,rgba(2,119,207,0.10),transparent)] px-6 py-12 lg:py-16 dark:border-[#1E3A63] dark:bg-[radial-gradient(35%_128px_at_50%_0%,rgba(124,200,255,0.10),transparent)]">
      <div
        aria-hidden="true"
        className="absolute top-0 left-1/2 h-px w-1/3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#0277CF]/40 blur-[2px] dark:bg-[#7CC8FF]/40"
      />

      <div className="grid gap-10 xl:grid-cols-3 xl:gap-8">
        <MunculBlur className="space-y-4">
          <Logo tinggi="h-11" />
          <p className="max-w-[320px] text-[14px] leading-[22px] text-[#4A5A6B] dark:text-[#C9D8EA]">
            Panduan memilih jalur masuk PTN (SNBP, SNBT, Mandiri) untuk siswa kelas XII di Bali.
          </p>
          <p className="text-[13px] leading-[20px] text-[#4A5A6B] dark:text-[#C9D8EA]">{HAK}</p>
        </MunculBlur>

        <div className="grid grid-cols-2 gap-8 md:grid-cols-3 xl:col-span-2">
          {KOLOM.map((k, i) => (
            <MunculBlur key={k.label} delay={100 + i * 100}>
              <h3 className="text-[13px] font-semibold text-[#123B70] dark:text-[#F7FAFD]">{k.label}</h3>
              <ul className="mt-3 space-y-0.5">
                {k.tautan.map((t) => (
                  <li key={t.href}>
                    {k.keluar ? (
                      <a href={t.href} target="_blank" rel="noreferrer" className={TAUTAN}>
                        {t.label}
                        <ArrowUpRight className="size-3.5" aria-hidden />
                      </a>
                    ) : (
                      <Link href={t.href} className={TAUTAN}>
                        {t.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </MunculBlur>
          ))}
        </div>
      </div>

      <div className="mt-12 space-y-1 border-t border-[#D5DEE9] pt-6 text-[13px] leading-[20px] text-[#4A5A6B] dark:border-[#1E3A63] dark:text-[#C9D8EA]">
        <p>UniPath bukan bagian dari SNPMB. Semua zona hanya perkiraan.</p>
        <p>{CATATAN}</p>
      </div>
    </div>
  );
}
