'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowRight, ChevronRight } from 'lucide-react';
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

const NAV_MOBILE = [
  { href: '/', label: 'Beranda' },
  ...NAV,
];

export default function SiteHeader() {
  const pathname = usePathname();
  const [menuTerbuka, setMenuTerbuka] = useState(false);
  const polos = RUTE_AUTH.includes(pathname);

  useEffect(() => {
    if (!menuTerbuka) return undefined;
    function handleKeyDown(e) {
      if (e.key === 'Escape') {
        setMenuTerbuka(false);
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [menuTerbuka]);

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-[#E6EEF6] bg-white/95 backdrop-blur">
        <style>{`
          @keyframes rbStaggerSlide {
            from {
              opacity: 0;
              transform: translateY(-6px);
            }
            to {
              opacity: 1;
              transform: translateY(0px);
            }
          }
          .rb-stagger-item {
            animation: rbStaggerSlide 240ms cubic-bezier(0.22, 1, 0.36, 1) both;
          }
          @media (prefers-reduced-motion: reduce) {
            .rb-stagger-item {
              animation: none !important;
            }
          }
        `}</style>

        <div className="mx-auto flex w-full max-w-[1120px] items-center justify-between gap-4 px-4 py-3.5 md:px-8 xl:px-0">
          <Wordmark />

          {/* Desktop PillNav (>= 1024px) */}
          <nav
            aria-label="Navigasi utama"
            className={cn(
              'hidden items-center gap-1 rounded-full border border-[#DCE6F2] bg-[#F3F8FE] p-1',
              !polos && 'lg:flex'
            )}
          >
            {NAV.map((item) => {
              const aktif = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={aktif ? 'page' : undefined}
                  className={cn(
                    'rounded-full px-4 py-1.5 text-[13.5px] leading-[20px] transition-all',
                    aktif
                      ? 'bg-white font-semibold text-[#123B70] shadow-xs'
                      : 'font-medium text-[#475569] hover:text-[#123B70]'
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Desktop Actions + Mobile/Tablet Hamburger */}
          <div className="flex items-center gap-2.5">
            <Link
              href="/masuk"
              className={cn(
                'hidden items-center justify-center rounded-[8px] border border-[#DCE6F2] bg-white px-4 py-2 font-sans text-[14px] font-semibold text-[#123B70] transition-all hover:bg-[#F7FAFD] active:scale-[0.98]',
                !polos && 'lg:inline-flex'
              )}
            >
              Masuk
            </Link>
            <Link
              href="/daftar"
              className={cn(
                'hidden items-center justify-center rounded-[8px] bg-[#0277CF] px-4 py-2 font-sans text-[14px] font-semibold text-white transition-all hover:bg-[#0266B0] active:scale-[0.98]',
                !polos && 'lg:inline-flex'
              )}
            >
              Daftar gratis
            </Link>

            <button
              type="button"
              aria-expanded={menuTerbuka}
              aria-controls="nav-mobile-drawer"
              aria-label={menuTerbuka ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
              onClick={() => setMenuTerbuka((v) => !v)}
              className={cn(
                'h-10 cursor-pointer items-center justify-center gap-2.5 rounded-[10px] border border-[#DCE6F2] bg-white px-3.5 font-sans text-[14px] font-semibold text-[#123B70] transition-all hover:bg-[#F7FAFD] active:scale-[0.97] lg:hidden',
                polos ? 'hidden' : 'inline-flex'
              )}
            >
              <span aria-hidden className="relative flex h-3.5 w-4 flex-col justify-between">
                <span
                  className={cn(
                    'block h-[2px] w-full origin-center rounded-full bg-[#123B70] transition-transform duration-200',
                    menuTerbuka && 'translate-y-[6px] rotate-45'
                  )}
                />
                <span
                  className={cn(
                    'block h-[2px] w-full rounded-full bg-[#123B70] transition-opacity duration-150',
                    menuTerbuka && 'opacity-0'
                  )}
                />
                <span
                  className={cn(
                    'block h-[2px] w-full origin-center rounded-full bg-[#123B70] transition-transform duration-200',
                    menuTerbuka && '-translate-y-[6px] -rotate-45'
                  )}
                />
              </span>
              <span>{menuTerbuka ? 'Tutup' : 'Menu'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile & Tablet StaggeredMenu Drawer (< 1024px) */}
      {!polos && menuTerbuka && (
        <div className="fixed inset-0 z-30 lg:hidden">
          <div
            aria-hidden
            onClick={() => setMenuTerbuka(false)}
            className="fixed inset-0 bg-[#123B70]/25 backdrop-blur-[2px]"
          />

          <div
            id="nav-mobile-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Menu navigasi UniPath"
            className="relative z-40 mt-[65px] mx-4 rounded-[16px] border border-[#DCE6F2] bg-white p-4 shadow-xl md:mx-8"
          >
            <p className="px-2 text-[11px] font-semibold tracking-wider text-[#64748B] uppercase">
              Jelajahi UniPath
            </p>
            <nav aria-label="Navigasi mobile" className="mt-2 flex flex-col gap-1">
              {NAV_MOBILE.map((item, idx) => {
                const aktif = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMenuTerbuka(false)}
                    aria-current={aktif ? 'page' : undefined}
                    style={{ animationDelay: `${idx * 35}ms` }}
                    className={cn(
                      'rb-stagger-item flex items-center justify-between rounded-[10px] px-3 py-2.5 text-[14.5px] transition-colors',
                      aktif
                        ? 'bg-[#E8F4FF] font-semibold text-[#0266B0]'
                        : 'font-medium text-[#123B70] hover:bg-[#F7FAFD]'
                    )}
                  >
                    <span>{item.label}</span>
                    <ChevronRight className="size-4 text-[#94A3B8]" aria-hidden />
                  </Link>
                );
              })}
            </nav>

            <div className="mt-3 grid grid-cols-2 gap-2.5 border-t border-[#E6EEF6] pt-3">
              <Link
                href="/masuk"
                onClick={() => setMenuTerbuka(false)}
                className="inline-flex items-center justify-center rounded-[10px] border border-[#DCE6F2] bg-white px-4 py-2.5 font-sans text-[14px] font-semibold text-[#123B70] transition-colors hover:bg-[#F7FAFD]"
              >
                Masuk
              </Link>
              <Link
                href="/daftar"
                onClick={() => setMenuTerbuka(false)}
                className="inline-flex items-center justify-center gap-1.5 rounded-[10px] bg-[#0277CF] px-4 py-2.5 font-sans text-[14px] font-semibold text-white transition-colors hover:bg-[#0266B0]"
              >
                <span>Daftar gratis</span>
                <ArrowRight className="size-3.5" aria-hidden />
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
