import Link from 'next/link';
import { FadeContent } from '@/components/ui/reactbits';

const TAUTAN_FOOTER = [
  { href: 'https://snpmb.id', label: 'snpmb.id', external: true },
  { href: 'https://pmb.unud.ac.id', label: 'pmb.unud.ac.id', external: true },
  { href: 'https://penerimaan.undiksha.ac.id', label: 'undiksha.ac.id', external: true },
  { href: 'https://sion.pnb.ac.id', label: 'pnb.ac.id', external: true },
  { href: '/privasi', label: 'Kebijakan privasi', external: false },
];

export default function PublikFooter() {
  return (
    <footer className="border-t border-[#E6EEF6] bg-white">
      <FadeContent y={8} duration={400}>
        <div className="mx-auto flex w-full max-w-[1120px] flex-col items-start justify-between gap-3 px-4 py-5 text-[12.5px] leading-[18px] text-[#64748B] sm:flex-row sm:items-center md:px-8 xl:px-0">
          <p>© 2026 UniPath · Data: SNPMB 2025 · referensi seleksi 2026</p>
          <nav aria-label="Tautan sumber resmi dan privasi" className="flex flex-wrap items-center gap-x-5 gap-y-2">
            {TAUTAN_FOOTER.map((item) =>
              item.external ? (
                <a
                  key={item.href}
                  href={item.href}
                  target="_blank"
                  rel="noreferrer"
                  className="transition-colors hover:text-[#123B70]"
                >
                  {item.label}
                </a>
              ) : (
                <Link
                  key={item.href}
                  href={item.href}
                  className="transition-colors hover:text-[#123B70]"
                >
                  {item.label}
                </Link>
              )
            )}
          </nav>
        </div>
      </FadeContent>
    </footer>
  );
}
