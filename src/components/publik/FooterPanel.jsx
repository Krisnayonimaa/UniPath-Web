/*
 * Isi footer bersama: logo dan tautan di tengah, pita arsir selebar layar, lalu keterangan data.
 * Susunan mengikuti referensi 21st.dev/@solaceui/components/footer-section-1, ditulis ulang
 * dengan palet UniPath. Deretan ikon media sosial diganti tautan sumber resmi.
 */
import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { cn } from '@/lib/utils';

const TAUTAN = [
  { href: '/', label: 'Beranda' },
  { href: '/prodi', label: 'Data prodi' },
  { href: '/#cara-kerja', label: 'Cara kerja' },
  { href: '/#peluang', label: 'Tingkat peluang' },
  { href: '/#faq', label: 'FAQ' },
  { href: '/daftar', label: 'Daftar gratis' },
  { href: '/privasi', label: 'Kebijakan privasi' },
];

const TAUTAN_RINGKAS = [
  { href: '/prodi', label: 'Sumber data' },
  { href: '/#faq', label: 'FAQ' },
  { href: '/privasi', label: 'Kebijakan privasi' },
];

const SUMBER_RESMI = [
  { href: 'https://snpmb.id', label: 'SNPMB' },
  { href: 'https://pmb.unud.ac.id', label: 'PMB UNUD' },
  { href: 'https://penerimaan.undiksha.ac.id', label: 'PMB Undiksha' },
  { href: 'https://sion.pnb.ac.id', label: 'PMB PNB' },
];

const FOKUS = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#028DEE]';

export default function FooterPanel({ ringkas = false }) {
  const tinggiLogo = cn('w-auto object-contain', ringkas ? 'h-9' : 'h-12');
  return (
    <div className={ringkas ? 'pt-8 pb-6' : 'pt-14 pb-10'}>
      <div className={cn('mx-auto flex max-w-[1120px] flex-col items-center px-4 md:px-8', ringkas ? 'gap-4' : 'gap-7')}>
        <Link href="/" aria-label="UniPath, ke beranda" className={cn('rounded-sm', FOKUS)}>
          <Image src="/images/logo-unipath3.svg" alt="" width={134} height={45} unoptimized className={cn(tinggiLogo, 'dark:hidden')} />
          <Image src="/images/logo-unipath.svg" alt="" width={134} height={45} unoptimized className={cn(tinggiLogo, 'hidden dark:block')} />
        </Link>

        <nav aria-label="Tautan kaki">
          <ul className={cn('flex flex-wrap justify-center gap-y-1', ringkas ? 'gap-x-2 text-[13.5px]' : 'gap-x-3 text-[15.5px]')}>
            {(ringkas ? TAUTAN_RINGKAS : TAUTAN).map((t) => (
              <li key={t.href}>
                <Link
                  href={t.href}
                  className={cn(
                    'inline-flex min-h-10 items-center rounded-[8px] px-3 font-semibold text-[#123B70] transition-colors hover:bg-[#E8F4FF] hover:text-[#0266B0] dark:text-[#F7FAFD] dark:hover:bg-[#123B70] dark:hover:text-white',
                    FOKUS
                  )}
                >
                  {t.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {!ringkas && (
          <nav aria-label="Sumber resmi">
            <ul className="flex flex-wrap justify-center gap-x-6 gap-y-1 text-[14px]">
              {SUMBER_RESMI.map((t) => (
                <li key={t.href}>
                  <a
                    href={t.href}
                    target="_blank"
                    rel="noreferrer"
                    className={cn(
                      'inline-flex min-h-9 items-center gap-1 rounded-sm text-[#4A5A6B] underline-offset-4 transition-colors hover:text-[#0266B0] hover:underline dark:text-[#C9D8EA] dark:hover:text-[#7CC8FF]',
                      FOKUS
                    )}
                  >
                    {t.label}
                    <ArrowUpRight className="size-3.5" aria-hidden />
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </div>

      <div
        aria-hidden="true"
        className={cn(
          'footer-arsir border-y border-[#D5DEE9] text-[#C3D3E4] dark:border-[#1E3A63] dark:text-[#24466F]',
          ringkas ? 'mt-5 h-6' : 'mt-12 h-12'
        )}
      />

      <div
        className={cn(
          'mx-auto max-w-[1120px] space-y-1 px-4 text-center text-[13px] leading-[20px] text-[#4A5A6B] md:px-8 dark:text-[#C9D8EA]',
          ringkas ? 'mt-4' : 'mt-8'
        )}
      >
        {!ringkas && <p>Independen dari SNPMB. Semua zona berupa perkiraan.</p>}
        <p>Aturan SNPMB 2027 · daya tampung 2026, peminat 2025</p>
        <p>© 2026 Tim UniPath · TECHCOMFEST 2027 · Bali</p>
      </div>
    </div>
  );
}
