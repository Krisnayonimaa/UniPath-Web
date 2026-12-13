import Link from 'next/link';
import SiteFooter from '@/components/publik/SiteFooter';
import { Wordmark } from '@/components/publik/SiteHeader';

const SISWA_NAV = [
  { href: '/dashboard', label: 'Dashboard' },
  { href: '/profil', label: 'Profil & Zona' },
  { href: '/roadmap', label: 'Roadmap' },
  { href: '/prodi', label: '133 Prodi' },
  { href: '/pengaturan', label: 'Pengaturan' },
];

export default function SiswaLayout({ children }) {
  return (
    <>
      <header className="sticky top-0 z-20 border-b border-border bg-background/95 backdrop-blur">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3 md:px-8">
          <Wordmark />
          <nav aria-label="Navigasi siswa" className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
            {SISWA_NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="font-medium text-muted-foreground transition-colors hover:text-primary"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      </header>
      <main id="konten" className="flex flex-1 flex-col">
        {children}
      </main>
      <SiteFooter />
    </>
  );
}
