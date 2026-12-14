'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X } from 'lucide-react';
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
        className={cn('h-[34px] w-auto object-contain xl:h-[42px]', imgClassName)}
      />
    </Link>
  );
}

// Halaman auth di Figma hanya menampilkan logo di desktop
const RUTE_AUTH = ['/masuk', '/daftar', '/lupa-sandi', '/verifikasi', '/konfirmasi'];

const NAV = [
  { href: '/prodi', label: 'Data prodi' },
  { href: '/#cara-kerja', label: 'Cara kerja' },
  { href: '/#peluang', label: 'Peluang' },
  { href: '/#faq', label: 'FAQ' },
];

export default function SiteHeader() {
  const [menuTerbuka, setMenuTerbuka] = useState(false);
  const polos = RUTE_AUTH.includes(usePathname());

  return (
    <header className="sticky top-0 z-20 border-b border-[#E6EEF6] bg-white/95 backdrop-blur">
      <div className="mx-auto flex w-full max-w-[1120px] items-center justify-between gap-4 px-4 py-3.5 md:px-8 xl:px-0">
        <Wordmark />

        <nav
          aria-label="Navigasi utama"
          className={cn('hidden items-center gap-7', !polos && 'md:flex')}
        >
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="relative text-[14px] leading-[20px] font-medium text-[#475569] transition-colors hover:text-[#123B70] after:absolute after:inset-x-0 after:-bottom-1 after:h-[2px] after:origin-center after:scale-x-0 after:rounded-full after:bg-[#0277CF] after:transition-transform after:duration-200 hover:after:scale-x-100"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2.5">
          <Link
            href="/masuk"
            className={cn(
              'hidden items-center justify-center rounded-[8px] border border-[#DCE6F2] bg-white px-4 py-2 font-sans text-[14px] font-semibold text-[#123B70] transition-all hover:bg-[#F7FAFD] active:scale-[0.98]',
              !polos && 'sm:inline-flex'
            )}
          >
            Masuk
          </Link>
          <Link
            href="/daftar"
            className={cn(
              'hidden items-center justify-center rounded-[8px] bg-[#0277CF] px-4 py-2 font-sans text-[14px] font-semibold text-white transition-all hover:bg-[#0266B0] active:scale-[0.98]',
              !polos && 'sm:inline-flex'
            )}
          >
            Daftar gratis
          </Link>

          <button
            type="button"
            aria-expanded={menuTerbuka}
            aria-label={menuTerbuka ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
            onClick={() => setMenuTerbuka((v) => !v)}
            className={cn(
              'h-10 cursor-pointer items-center justify-center gap-2 rounded-[8px] border border-[#DCE6F2] bg-white px-3.5 font-sans text-[14px] font-semibold text-[#123B70] transition-colors hover:bg-[#F7FAFD] md:hidden',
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
        <div className="ux-drawer-in border-t border-[#E6EEF6] bg-white px-4 py-4 shadow-md md:hidden">
          <nav aria-label="Navigasi mobile" className="flex flex-col gap-1">
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMenuTerbuka(false)}
                className="rounded-[8px] px-3 py-2.5 text-sm font-medium text-[#123B70] transition-colors hover:bg-[#F7FAFD]"
              >
                {item.label}
              </Link>
            ))}
            <div className="mt-3 grid grid-cols-2 gap-2 border-t border-[#E6EEF6] pt-3">
              <Link
                href="/masuk"
                onClick={() => setMenuTerbuka(false)}
                className="inline-flex items-center justify-center rounded-[8px] border border-[#DCE6F2] bg-white px-4 py-2.5 font-sans text-[14px] font-semibold text-[#123B70] transition-colors hover:bg-[#F7FAFD]"
              >
                Masuk
              </Link>
              <Link
                href="/daftar"
                onClick={() => setMenuTerbuka(false)}
                className="inline-flex items-center justify-center rounded-[8px] bg-[#0277CF] px-4 py-2.5 font-sans text-[14px] font-semibold text-white transition-colors hover:bg-[#0266B0]"
              >
                Daftar gratis
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
