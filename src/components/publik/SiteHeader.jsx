'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowRight, Moon, Sun, X } from 'lucide-react';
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
        width={110}
        height={34}
        fetchPriority="high"
        decoding="async"
        className={cn('h-[34px] w-auto object-contain xl:h-[42px]', imgClassName)}
      />
    </Link>
  );
}

// Halaman auth di Figma hanya menampilkan logo di desktop
const RUTE_AUTH = ['/masuk', '/daftar', '/lupa-sandi', '/verifikasi', '/konfirmasi'];

const NAV = [
  { href: '/', label: 'Beranda' },
  { href: '/prodi', label: 'Data prodi' },
  { href: '/#cara-kerja', label: 'Cara kerja' },
  { href: '/#peluang', label: 'Peluang' },
  { href: '/#faq', label: 'FAQ' },
];

export default function SiteHeader() {
  const rute = usePathname();
  // Prerender ulang di Vercel memberi '/index' untuk beranda; samakan agar hidrasi cocok.
  const pathname = rute === '/index' ? '/' : rute;
  const [menuTerbuka, setMenuTerbuka] = useState(false);
  const [menutup, setMenutup] = useState(false);
  const [isDark, setIsDark] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hash, setHash] = useState('');
  const itemRefs = useRef({});
  const [pillStyle, setPillStyle] = useState({ left: 0, width: 0, opacity: 0 });
  const closeTimerRef = useRef(null);
  const polos = RUTE_AUTH.includes(pathname);
  const isHome = pathname === '/';
  const activeHref = isHome && NAV.some((item) => item.href === `/${hash}`) ? `/${hash}` : pathname;

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 40);
    };
    const id = window.requestAnimationFrame(() => {
      onScroll();
    });
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.cancelAnimationFrame(id);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  useEffect(() => {
    const id = window.requestAnimationFrame(() => {
      try {
        const saved = window.localStorage.getItem('unipath-theme');
        const nextDark =
          saved === 'dark' ||
          (!saved && document.documentElement.classList.contains('dark'));
        document.documentElement.classList.toggle('dark', nextDark);
        setIsDark(nextDark);
      } catch {
        setIsDark(document.documentElement.classList.contains('dark'));
      }
    });
    return () => window.cancelAnimationFrame(id);
  }, []);

  useEffect(() => {
    if (!isHome) return undefined;
    const seksi = NAV.filter((item) => item.href.startsWith('/#'))
      .map((item) => document.getElementById(item.href.slice(2)))
      .filter(Boolean);
    const terlewati = new Set();
    // Batas atas dibuat sangat jauh: seksi dihitung "terlewati" selama tepi atasnya
    // sudah di atas 40% layar, jadi lompatan scroll jauh tetap terdeteksi.
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          if (isIntersecting) terlewati.add(target.id);
          else terlewati.delete(target.id);
        }
        const aktif = seksi.filter((el) => terlewati.has(el.id)).at(-1);
        setHash(aktif ? `#${aktif.id}` : '');
      },
      { rootMargin: '100000px 0px -60% 0px' }
    );
    seksi.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [isHome]);

  const toggleTheme = useCallback(() => {
    setIsDark((prev) => {
      const next = !prev;
      document.documentElement.classList.toggle('dark', next);
      try {
        window.localStorage.setItem('unipath-theme', next ? 'dark' : 'light');
      } catch {
        // Abaikan bila storage diblokir
      }
      return next;
    });
  }, []);

  const syncPillToHref = useCallback((href) => {
    const el = href ? itemRefs.current[href] : null;
    if (!el) {
      setPillStyle((prev) => (prev.opacity === 0 ? prev : { ...prev, opacity: 0 }));
      return;
    }
    setPillStyle({
      left: el.offsetLeft,
      width: el.offsetWidth,
      opacity: 1,
    });
  }, []);

  useEffect(() => {
    const id = window.requestAnimationFrame(() => {
      const activeNav = NAV.find((item) => item.href === activeHref);
      syncPillToHref(activeNav?.href ?? null);
    });
    return () => window.cancelAnimationFrame(id);
  }, [activeHref, syncPillToHref]);

  const tutupMenu = useCallback(() => {
    if (!menuTerbuka || menutup) return;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setMenuTerbuka(false);
      return;
    }
    setMenutup(true);
    if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    closeTimerRef.current = window.setTimeout(() => {
      setMenutup(false);
      setMenuTerbuka(false);
      closeTimerRef.current = null;
    }, 260);
  }, [menuTerbuka, menutup]);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!menuTerbuka) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    function handleKeyDown(e) {
      if (e.key === 'Escape') {
        tutupMenu();
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [menuTerbuka, tutupMenu]);

  return (
    <>
      <header
        data-scrolled={scrolled ? 'true' : 'false'}
        className={cn(
          'top-0 z-40 border-b border-[#D5DEE9] bg-[#F7FAFD] transition-colors dark:border-[#1E3A63] dark:bg-[#0B192E]',
          isHome ? 'fixed inset-x-0' : 'sticky',
          scrolled && 'shadow-[0_8px_24px_rgba(18,59,112,0.08)] dark:shadow-[0_10px_28px_rgba(0,0,0,0.35)]'
        )}
      >
        <style>{`
          @keyframes rbBackdropIn {
            from {
              opacity: 0;
            }
            to {
              opacity: 1;
            }
          }
          @keyframes rbBackdropOut {
            from {
              opacity: 1;
            }
            to {
              opacity: 0;
            }
          }
          @keyframes rbDrawerSlideIn {
            from {
              transform: translateX(100%);
            }
            to {
              transform: translateX(0%);
            }
          }
          @keyframes rbDrawerSlideOut {
            from {
              transform: translateX(0%);
            }
            to {
              transform: translateX(100%);
            }
          }
          @keyframes rbStaggerLink {
            from {
              opacity: 0;
              transform: translateX(14px);
            }
            to {
              opacity: 1;
              transform: translateX(0px);
            }
          }
          .rb-backdrop {
            animation: rbBackdropIn 360ms ease-out both;
          }
          .rb-backdrop-out {
            animation: rbBackdropOut 240ms ease-in both;
          }
          .rb-drawer-panel {
            animation: rbDrawerSlideIn 520ms cubic-bezier(0.22, 1, 0.36, 1) both;
          }
          .rb-drawer-panel-out {
            animation: rbDrawerSlideOut 260ms cubic-bezier(0.4, 0, 1, 1) both;
          }
          .rb-stagger-link {
            animation: rbStaggerLink 420ms cubic-bezier(0.22, 1, 0.36, 1) both;
          }
          @media (prefers-reduced-motion: reduce) {
            .rb-backdrop,
            .rb-backdrop-out,
            .rb-drawer-panel,
            .rb-drawer-panel-out,
            .rb-stagger-link {
              animation: none !important;
            }
          }
        `}</style>

        <div className="mx-auto flex h-[68px] w-full max-w-[1120px] items-center justify-between gap-4 px-4 md:px-8 xl:px-0">
          <Wordmark className="dark:hidden" />
          <Wordmark variant="dark" className="hidden dark:inline-flex" />

          {/* Desktop Clean Minimalist Nav ala Image #1 (>= 1024px) */}
          <nav
              aria-label="Navigasi utama"
            onMouseLeave={() => {
              const activeNav = NAV.find((item) => item.href === activeHref);
              syncPillToHref(activeNav?.href ?? null);
            }}
            className={cn(
              'relative hidden items-center gap-1',
              !polos && 'lg:flex'
            )}
          >
            <span
              aria-hidden
              style={{
                transform: `translate3d(${pillStyle.left}px, 0, 0)`,
                width: `${pillStyle.width}px`,
                opacity: pillStyle.opacity,
              }}
              className={cn(
                'pointer-events-none absolute top-0 bottom-0 left-0 rounded-full transition-[transform,width,opacity] duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] motion-reduce:transition-none',
                'bg-[#E8F4FF]/80 dark:bg-[#123B70]/70'
              )}
            />
            {NAV.map((item) => {
              const Tautan = item.href.includes('#') ? 'a' : Link;
              const aktif = activeHref === item.href;
              return (
                <Tautan
                  key={item.href}
                  ref={(el) => {
                    itemRefs.current[item.href] = el;
                  }}
                  href={item.href}
                  aria-current={aktif ? (item.href.includes('#') ? 'location' : 'page') : undefined}
                  onMouseEnter={() => syncPillToHref(item.href)}
                  onFocus={() => syncPillToHref(item.href)}
                  onBlur={() => {
                    const activeNav = NAV.find((n) => n.href === activeHref);
                    syncPillToHref(activeNav?.href ?? null);
                  }}
                  className={cn(
                    'relative z-10 inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-[14px] leading-[20px] transition-colors',
                    aktif
                      ? 'font-semibold text-[#123B70] dark:text-white'
                      : 'font-semibold text-[#123B70]/85 hover:text-[#123B70] dark:text-[#E8F4FF]/90 dark:hover:text-white'
                  )}
                >
                  {aktif && (
                    <span
                      aria-hidden
                      className="size-1.5 rounded-full bg-[#D2A24E]"
                    />
                  )}
                  <span>{item.label}</span>
                </Tautan>
              );
            })}
          </nav>

          {/* Desktop Actions (Masuk polos + Daftar gratis pil solid) + Theme Toggle + Mobile Hamburger */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              data-testid="theme-toggle"
              aria-label={isDark ? 'Aktifkan mode terang' : 'Aktifkan mode gelap'}
              onClick={toggleTheme}
              className={cn(
                'inline-flex size-9 cursor-pointer items-center justify-center rounded-full backdrop-blur-xs transition-colors active:scale-[0.95]',
                'bg-white/70 text-[#123B70] hover:bg-[#E8F4FF] dark:bg-[#0D213F]/65 dark:text-[#D2A24E] dark:hover:bg-[#123B70]/80'
              )}
            >
              {isDark ? (
                <Sun className="size-4" aria-hidden />
              ) : (
                <Moon className="size-4" aria-hidden />
              )}
            </button>

            <Link
              href="/masuk"
              className={cn(
                'hidden items-center justify-center px-2 py-2 font-sans text-[14px] font-semibold transition-colors',
                'text-[#123B70] hover:text-[#0277CF] dark:text-[#F7FAFD] dark:hover:text-[#028DEE]',
                !polos && 'lg:inline-flex'
              )}
            >
              Masuk
            </Link>
            <Link
              href="/daftar"
              className={cn(
                'hidden items-center justify-center rounded-full px-5 py-2.5 font-sans text-[14px] font-semibold transition-all active:scale-[0.98]',
                'bg-[#0277CF] text-white hover:bg-[#0266B0]',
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
              onClick={() => {
                if (menuTerbuka) {
                  tutupMenu();
                } else {
                  setMenutup(false);
                  setMenuTerbuka(true);
                }
              }}
              className={cn(
                'h-9 cursor-pointer items-center justify-center gap-2 rounded-full border px-3.5 font-sans text-[13.5px] font-semibold transition-all active:scale-[0.97] lg:hidden',
                'border-[#D5DEE9] bg-white text-[#123B70] hover:bg-[#F7FAFD] dark:border-[#1E3A63] dark:bg-[#0F2647] dark:text-[#F7FAFD]',
                polos ? 'hidden' : 'inline-flex'
              )}
            >
              <span aria-hidden className="relative flex h-3.5 w-4 flex-col justify-between">
                <span
                  className={cn(
                    'block h-[2px] w-full origin-center rounded-full bg-current transition-transform duration-200',
                    menuTerbuka && 'translate-y-[6px] rotate-45'
                  )}
                />
                <span
                  className={cn(
                    'block h-[2px] w-full rounded-full bg-current transition-opacity duration-150',
                    menuTerbuka && 'opacity-0'
                  )}
                />
                <span
                  className={cn(
                    'block h-[2px] w-full origin-center rounded-full bg-current transition-transform duration-200',
                    menuTerbuka && '-translate-y-[6px] -rotate-45'
                  )}
                />
              </span>
              <span>{menuTerbuka ? 'Tutup' : 'Menu'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile & Tablet ReactBits StaggeredMenu Side-Drawer (< 1024px) */}
      {!polos && menuTerbuka && (
        <div className="fixed inset-0 z-50 flex justify-end lg:hidden">
          {/* Backdrop */}
          <div
            aria-hidden
            onClick={tutupMenu}
            className={cn(
              'fixed inset-0 bg-[#123B70]/30 backdrop-blur-[2px]',
              menutup ? 'rb-backdrop-out' : 'rb-backdrop'
            )}
          />

          {/* 2 Lapisan Aksen Bertingkat */}
          <div
            aria-hidden
            style={{ animationDelay: menutup ? '60ms' : '0ms' }}
            className={cn(
              'pointer-events-none fixed inset-y-0 right-0 z-10 w-full max-w-[360px] bg-[#028DEE]',
              menutup ? 'rb-drawer-panel-out' : 'rb-drawer-panel'
            )}
          />
          <div
            aria-hidden
            style={{ animationDelay: menutup ? '30ms' : '90ms' }}
            className={cn(
              'pointer-events-none fixed inset-y-0 right-0 z-20 w-full max-w-[360px] bg-[#E8F4FF]',
              menutup ? 'rb-drawer-panel-out' : 'rb-drawer-panel'
            )}
          />

          {/* Panel Utama */}
          <div
            id="nav-mobile-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Menu navigasi UniPath"
            style={{ animationDelay: menutup ? '0ms' : '180ms' }}
            className={cn(
              'relative z-30 ml-auto flex h-dvh w-full max-w-[360px] flex-col justify-between bg-white p-6 shadow-2xl dark:bg-[#0D213F]',
              menutup ? 'rb-drawer-panel-out' : 'rb-drawer-panel'
            )}
          >
            <div>
              <div className="flex items-center justify-between border-b border-[#E6EEF6] pb-4 dark:border-[#1E3A63]">
                <Wordmark variant={isDark ? 'dark' : 'light'} imgClassName="h-8" />
                <button
                  type="button"
                  aria-label="Tutup menu"
                  onClick={tutupMenu}
                  className="inline-flex size-9 cursor-pointer items-center justify-center rounded-[10px] border border-[#DCE6F2] bg-white text-[#123B70] transition-colors hover:bg-[#F7FAFD] dark:border-[#1E3A63] dark:bg-[#0F2647] dark:text-[#F7FAFD]"
                >
                  <X className="size-4" aria-hidden />
                </button>
              </div>

              <nav aria-label="Navigasi mobile" className="mt-5 flex flex-col gap-1.5">
                {NAV.map((item, idx) => {
                  const Tautan = item.href.includes('#') ? 'a' : Link;
                  const aktif = activeHref === item.href;
                  return (
                    <Tautan
                      key={item.href}
                      href={item.href}
                      onClick={() => setMenuTerbuka(false)}
                      aria-current={aktif ? (item.href.includes('#') ? 'location' : 'page') : undefined}
                      style={{ animationDelay: `${240 + idx * 70}ms` }}
                      className={cn(
                        'rb-stagger-link group flex items-baseline gap-3.5 rounded-[12px] px-3.5 py-3 transition-colors',
                        aktif
                          ? 'bg-[#E8F4FF] text-[#0266B0] dark:bg-[#123B70] dark:text-white'
                          : 'text-[#123B70] hover:bg-[#F7FAFD] dark:text-[#C9D8EA] dark:hover:bg-[#123B70]/50'
                      )}
                    >
                      <span className="text-[20px] leading-tight font-semibold tracking-[-0.01em] transition-transform duration-150 group-hover:translate-x-0.5">
                        {item.label}
                      </span>
                    </Tautan>
                  );
                })}
              </nav>
            </div>

            <div className="space-y-3 border-t border-[#E6EEF6] pt-4 dark:border-[#1E3A63]">
              <div className="grid grid-cols-2 gap-2.5">
                <Link
                  href="/masuk"
                  onClick={tutupMenu}
                  className="inline-flex items-center justify-center rounded-[10px] border border-[#DCE6F2] bg-white px-4 py-2.5 font-sans text-[14px] font-semibold text-[#123B70] transition-colors hover:bg-[#F7FAFD] dark:border-[#1E3A63] dark:bg-[#0F2647] dark:text-[#F7FAFD]"
                >
                  Masuk
                </Link>
                <Link
                  href="/daftar"
                  onClick={tutupMenu}
                  className="inline-flex items-center justify-center gap-1.5 rounded-[10px] bg-[#0277CF] px-4 py-2.5 font-sans text-[14px] font-semibold text-white transition-colors hover:bg-[#0266B0]"
                >
                  <span>Daftar gratis</span>
                  <ArrowRight className="size-3.5" aria-hidden />
                </Link>
              </div>
              <p className="text-center text-[11.5px] text-[#64748B]">
                SNPMB 2027 · UNUD, Undiksha, PNB
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
