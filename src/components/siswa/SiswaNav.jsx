'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X } from 'lucide-react';
import { Wordmark } from '@/components/publik/SiteHeader';
import { cn } from '@/lib/utils';

const SISWA_NAV = [
  { href: '/dashboard', label: 'Dashboard' },
  { href: '/profil', label: 'Profil' },
  { href: '/pilih-prodi', label: 'Pilih prodi' },
  { href: '/hasil', label: 'Hasil zona' },
  { href: '/portofolio', label: 'Portofolio' },
  { href: '/roadmap', label: 'Roadmap' },
  { href: '/bandingkan', label: 'Bandingkan' },
  { href: '/rencana-b', label: 'Rencana B' },
  { href: '/simulasi', label: 'Simulasi' },
  { href: '/konsul', label: 'Bot AI' },
  { href: '/pengaturan', label: 'Pengaturan' },
];

export default function SiswaNav() {
  const pathname = usePathname();
  const [menuTerbuka, setMenuTerbuka] = useState(false);

  return (
    <header className="sticky top-0 z-20 border-b border-border bg-background/95 backdrop-blur">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3 md:px-8">
        <Wordmark />

        <nav aria-label="Navigasi siswa" className="hidden flex-wrap items-center gap-x-4 gap-y-1 text-sm md:flex">
          {SISWA_NAV.map((item) => {
            const aktif = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={aktif ? 'page' : undefined}
                className={cn(
                  'rounded-md px-2 py-1 font-medium transition-colors',
                  aktif
                    ? 'bg-gold/25 text-foreground'
                    : 'text-muted-foreground hover:text-primary'
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <button
          type="button"
          aria-expanded={menuTerbuka}
          aria-label={menuTerbuka ? 'Tutup menu siswa' : 'Buka menu siswa'}
          onClick={() => setMenuTerbuka((v) => !v)}
          className="inline-flex size-10 cursor-pointer items-center justify-center rounded-lg border border-border bg-card text-foreground transition-colors hover:bg-secondary md:hidden"
        >
          {menuTerbuka ? <X className="size-5" aria-hidden /> : <Menu className="size-5" aria-hidden />}
        </button>
      </div>

      {menuTerbuka && (
        <div className="ux-drawer-in border-t border-border bg-card px-4 py-4 shadow-md md:hidden">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Menu siswa
          </p>
          <nav aria-label="Navigasi siswa mobile" className="mt-2 grid grid-cols-2 gap-1.5">
            {SISWA_NAV.map((item) => {
              const aktif = pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMenuTerbuka(false)}
                  aria-current={aktif ? 'page' : undefined}
                  className={cn(
                    'rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                    aktif
                      ? 'bg-gold/25 text-foreground'
                      : 'text-foreground hover:bg-secondary'
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>
      )}
    </header>
  );
}
