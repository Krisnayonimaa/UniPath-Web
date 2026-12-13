import Link from 'next/link';
import { Compass } from 'lucide-react';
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
  return (
    <header className="sticky top-0 z-20 border-b border-border bg-background/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-6 px-4 md:px-8">
        <Wordmark />
        <nav aria-label="Navigasi utama" className="ml-auto hidden items-center gap-6 sm:flex">
          {NAV.map((item) => (
            <Link key={item.href} href={item.href} className="text-sm font-medium text-muted-foreground hover:text-foreground">
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2 sm:ml-0">
          <Link href="/prodi" className="rounded-md px-2.5 py-2 text-sm font-medium text-muted-foreground hover:text-foreground sm:hidden">
            133 prodi
          </Link>
          <Link href="/masuk" className={cn(buttonVariants({ variant: 'outline' }), 'h-10 px-4')}>
            Masuk
          </Link>
        </div>
      </div>
    </header>
  );
}
