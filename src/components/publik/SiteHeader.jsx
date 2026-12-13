'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Compass, Menu, X } from 'lucide-react';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export function Wordmark() {
  return (
    <Link href="/" className="flex items-center gap-2 rounded-md font-heading text-lg font-bold text-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring">
      <span className="grid size-8 place-items-center rounded-lg bg-foreground text-gold">
        <Compass className="size-5" strokeWidth={2} aria-hidden />
      </span>
      UniPath
    </Link>
  );
}

const NAV = [
  { href: '/prodi', label: 'Data 133 prodi' },
  { href: '/#cara-kerja', label: 'Cara kerja' },
  { href: '/#faq', label: 'FAQ' },
];

export default function SiteHeader() {
  const [menuTerbuka, setMenuTerbuka] = useState(false);

  return (
    <header className="sticky top-0 z-20 border-b border-border bg-background/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-6 px-4 md:px-8">
        <Wordmark />
        <nav aria-label="Navigasi utama" className="ml-auto hidden items-center gap-6 sm:flex">
          {NAV.map((item) => (
            <Link key={item.href} href={item.href} className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2 sm:ml-0">
          <Link href="/masuk" className={cn(buttonVariants({ variant: 'outline' }), 'hidden h-10 px-4 sm:inline-flex')}>
            Masuk
          </Link>
          <button
            type="button"
            aria-expanded={menuTerbuka}
            aria-label={menuTerbuka ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
            onClick={() => setMenuTerbuka((v) => !v)}
            className="inline-flex size-10 cursor-pointer items-center justify-center rounded-lg border border-border bg-card text-foreground transition-colors hover:bg-secondary sm:hidden"
          >
            {menuTerbuka ? <X className="size-5" aria-hidden /> : <Menu className="size-5" aria-hidden />}
          </button>
        </div>
      </div>

      {menuTerbuka && (
        <div className="ux-drawer-in border-t border-border bg-card px-4 py-4 shadow-md sm:hidden">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Jelajahi UniPath
          </p>
          <nav aria-label="Navigasi mobile" className="mt-3 flex flex-col gap-1">
            <Link
              href="/"
              onClick={() => setMenuTerbuka(false)}
              className="rounded-lg px-3 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-secondary"
            >
              Beranda
            </Link>
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMenuTerbuka(false)}
                className="rounded-lg px-3 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-secondary"
              >
                {item.label}
              </Link>
            ))}
            <Link
              href="/masuk"
              onClick={() => setMenuTerbuka(false)}
              className={cn(buttonVariants(), 'mt-2 h-10 w-full hover:bg-primary-hover')}
            >
              Masuk atau daftar
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
