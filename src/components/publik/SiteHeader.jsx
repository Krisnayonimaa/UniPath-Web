'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowRight, Menu, X } from 'lucide-react';
import { cn } from '@/lib/utils';

export function Wordmark({
  href = '/',
  variant = 'light',
  className,
  imgClassName,
}) {
  const src =
    variant === 'dark' ? '/images/logo-unipath.svg' : '/images/logo-unipath3.svg';
  return (
    <Link
      href={href}
      className={cn(
        'inline-flex shrink-0 items-center rounded-[8px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#028DEE]',
        className
      )}
    >
      <img
        src={src}
        alt="UniPath"
        className={cn('h-[34px] w-auto object-contain xl:h-[45px]', imgClassName)}
      />
    </Link>
  );
}

// Halaman auth di Figma hanya menampilkan logo di desktop
const RUTE_AUTH = ['/masuk', '/daftar', '/lupa-sandi', '/verifikasi', '/konfirmasi'];

const NAV = [
  { href: '/prodi', label: 'Data prodi' },
  { href: '/#cara-kerja', label: 'Cara kerja' },
  { href: '/#tentang', label: 'Tentang' },
];

export default function SiteHeader() {
  const [menuTerbuka, setMenuTerbuka] = useState(false);
  const polos = RUTE_AUTH.includes(usePathname());

  return (
    <header className="sticky top-0 z-20 border-b border-[#D5DEE9] bg-[#F7FAFD]/95 backdrop-blur">
      <div className="mx-auto flex w-full max-w-[1440px] items-center gap-4 px-4 py-3.5 md:px-10">
        <Wordmark />
        <div className="flex-1" />
        <nav
          aria-label="Navigasi utama"
          className={cn('hidden items-center gap-6', !polos && 'sm:flex')}
        >
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-[15px] leading-[22px] font-normal text-[#123B70] transition-colors hover:text-[#0277CF]"
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <Link
            href="/masuk"
            className={cn(
              'hidden items-center justify-center gap-2 rounded-[10px] border-[1.5px] border-[#028DEE] bg-white px-5 py-2.5 font-sans text-[15px] font-semibold tracking-[-0.01em] text-[#0277CF] transition-colors hover:bg-[#E8F4FF]',
              !polos && 'sm:inline-flex'
            )}
          >
            <span>Masuk</span>
            <ArrowRight className="size-4 stroke-[2.2]" aria-hidden />
          </Link>
          <button
            type="button"
            aria-expanded={menuTerbuka}
            aria-label={menuTerbuka ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
            onClick={() => setMenuTerbuka((v) => !v)}
            className={cn(
              'h-10 cursor-pointer items-center justify-center gap-2 rounded-[10px] border-[1.5px] border-[#028DEE] bg-white px-4 font-sans text-[15px] font-semibold tracking-[-0.01em] text-[#0277CF] transition-colors hover:bg-[#E8F4FF] sm:hidden',
              polos ? 'hidden' : 'inline-flex'
            )}
          >
            {menuTerbuka ? (
              <X className="size-4" aria-hidden />
            ) : (
              <Menu className="size-4" aria-hidden />
            )}
            <span>Menu</span>
          </button>
        </div>
      </div>

      {menuTerbuka && (
        <div className="ux-drawer-in border-t border-[#D5DEE9] bg-white px-4 py-4 shadow-md sm:hidden">
          <p className="text-xs font-semibold tracking-wide text-[#6B6B6B] uppercase">
            Jelajahi UniPath
          </p>
          <nav
            aria-label="Navigasi mobile"
            className="mt-3 flex flex-col gap-1"
          >
            <Link
              href="/"
              onClick={() => setMenuTerbuka(false)}
              className="rounded-[8px] px-3 py-2.5 text-sm font-medium text-[#123B70] transition-colors hover:bg-[#E8F4FF]"
            >
              Beranda
            </Link>
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMenuTerbuka(false)}
                className="rounded-[8px] px-3 py-2.5 text-sm font-medium text-[#123B70] transition-colors hover:bg-[#E8F4FF]"
              >
                {item.label}
              </Link>
            ))}
            <Link
              href="/masuk"
              onClick={() => setMenuTerbuka(false)}
              className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-[10px] bg-[#0277CF] px-5 py-2.5 font-sans text-[15px] font-semibold tracking-[-0.01em] text-white transition-colors hover:bg-[#0266B0]"
            >
              <span>Masuk atau daftar</span>
              <ArrowRight className="size-4" aria-hidden />
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
