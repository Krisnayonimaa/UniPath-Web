import Link from 'next/link';

export default function SiteFooter() {
  return (
    <footer className="mt-auto bg-sidebar text-sidebar-foreground">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-6 text-sm md:flex-row md:items-center md:justify-between md:px-8">
        <p>© 2026 UniPath · Data: SNPMB 2026 · referensi seleksi 2026</p>
        <nav aria-label="Tautan kaki" className="flex flex-wrap gap-x-5 gap-y-2">
          <Link href="/#faq" className="underline-offset-4 hover:text-white hover:underline">FAQ</Link>
          <a href="https://snpmb.id" target="_blank" rel="noreferrer" className="underline-offset-4 hover:text-white hover:underline">Sumber data</a>
        </nav>
      </div>
    </footer>
  );
}
