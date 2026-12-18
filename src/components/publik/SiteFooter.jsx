import Link from 'next/link';
import { Code2, ExternalLink, Mail, MapPin, UsersRound } from 'lucide-react';

export default function SiteFooter({ variant = 'compact' }) {
  if (variant === 'landing') {
    return (
      <footer id="tentang" className="mt-auto bg-[#123B70] text-[#C9D9EE]">
        <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-8 px-6 pt-14 pb-8 md:px-10">
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-2 lg:grid-cols-4">
            <div className="col-span-2 flex flex-col gap-3 sm:col-span-1">
              <Link href="/" className="inline-flex w-fit">
                <img
                  src="/images/logo-unipath.svg"
                  alt="UniPath"
                  width={134}
                  height={45}
                  loading="lazy"
                  decoding="async"
                  className="h-[45px] w-auto object-contain"
                />
              </Link>
              <p className="text-[14px] leading-[21px] text-[#C9D9EE]">
                Membantu siswa kelas XII di Bali memilih jalur masuk dan prodi dengan data resmi SNPMB 2026.
              </p>
            </div>

            <div className="flex flex-col gap-2">
              <h2 className="font-heading text-[16px] font-semibold text-white">
                Jelajahi
              </h2>
              <Link href="/prodi" className="text-[14px] leading-[22px] text-[#C9D9EE] transition-colors hover:text-white">
                Data prodi
              </Link>
              <Link href="/#cara-kerja" className="text-[14px] leading-[22px] text-[#C9D9EE] transition-colors hover:text-white">
                Cara kerja
              </Link>
              <Link href="/#faq" className="text-[14px] leading-[22px] text-[#C9D9EE] transition-colors hover:text-white">
                FAQ
              </Link>
              <Link href="/masuk" className="text-[14px] leading-[22px] text-[#C9D9EE] transition-colors hover:text-white">
                Masuk atau daftar
              </Link>
            </div>

            <div className="flex min-w-0 flex-col gap-2 [&_a]:max-w-full [&_span]:min-w-0 [&_span]:break-words">
              <h2 className="font-heading text-[16px] font-semibold text-white">
                Sumber resmi
              </h2>
              <a
                href="https://snpmb.id"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 text-[14px] leading-[22px] text-[#C9D9EE] transition-colors hover:text-white"
              >
                <ExternalLink className="size-4 shrink-0" aria-hidden />
                <span>snpmb.id</span>
              </a>
              <a
                href="https://pmb.unud.ac.id"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 text-[14px] leading-[22px] text-[#C9D9EE] transition-colors hover:text-white"
              >
                <ExternalLink className="size-4 shrink-0" aria-hidden />
                <span>pmb.unud.ac.id</span>
              </a>
              <a
                href="https://penerimaan.undiksha.ac.id"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 text-[14px] leading-[22px] text-[#C9D9EE] transition-colors hover:text-white"
              >
                <ExternalLink className="size-4 shrink-0" aria-hidden />
                <span>penerimaan.undiksha.ac.id</span>
              </a>
              <a
                href="https://sion.pnb.ac.id"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 text-[14px] leading-[22px] text-[#C9D9EE] transition-colors hover:text-white"
              >
                <ExternalLink className="size-4 shrink-0" aria-hidden />
                <span>sion.pnb.ac.id</span>
              </a>
            </div>

            <div className="col-span-2 flex flex-col gap-2 sm:col-span-1">
              <h2 className="font-heading text-[16px] font-semibold text-white">
                Tentang kami
              </h2>
              <div className="flex items-start gap-2 text-[14px] leading-[21px] text-[#C9D9EE]">
                <UsersRound className="mt-0.5 size-4 shrink-0" aria-hidden />
                <span>Tim pengembang UniPath · TECHCOMFEST 2027</span>
              </div>
              <a
                href="mailto:unipath.bali@gmail.com"
                className="inline-flex items-center gap-2 text-[14px] leading-[21px] text-[#C9D9EE] transition-colors hover:text-white"
              >
                <Mail className="size-4 shrink-0" aria-hidden />
                <span>unipath.bali@gmail.com</span>
              </a>
              <a
                href="https://github.com/Krisnayonimaa/project-lomba-web"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 text-[14px] leading-[21px] text-[#C9D9EE] transition-colors hover:text-white"
              >
                <Code2 className="size-4 shrink-0" aria-hidden />
                <span>github.com/Krisnayonimaa/project-lomba-web</span>
              </a>
              <div className="flex items-center gap-2 text-[14px] leading-[21px] text-[#C9D9EE]">
                <MapPin className="size-4 shrink-0" aria-hidden />
                <span>Bali, Indonesia</span>
              </div>
            </div>
          </div>

          <div className="h-px w-full bg-[#C9D9EE]/30" />

          <div className="flex flex-col gap-2 text-[12px] leading-[18px] font-medium text-[#C9D9EE] sm:flex-row sm:items-center sm:justify-between">
            <p>© 2026 UniPath · Data: SNPMB 2026 · referensi seleksi 2026</p>
            <Link
              href="/persetujuan"
              className="underline underline-offset-2 transition-colors hover:text-white"
            >
              Kebijakan privasi
            </Link>
          </div>
        </div>
      </footer>
    );
  }

  if (variant === 'dashboard') {
    return (
      <footer className="mt-auto border-t border-[#D5DEE9] bg-[#F7FAFD] text-[#6B6B6B]">
        <div className="mx-auto flex w-full max-w-[1120px] flex-wrap items-center justify-between gap-x-4 gap-y-1.5 px-4 py-3 text-[12px] leading-[18px] md:px-8 xl:px-0">
          <p>© 2026 UniPath · Data: SNPMB 2026 · referensi seleksi 2026</p>
          <nav
            aria-label="Tautan kaki"
            className="flex flex-wrap items-center gap-x-4 gap-y-1 font-medium text-[#123B70]"
          >
            <Link href="/persetujuan" className="inline-flex min-h-6 items-center underline-offset-2 hover:text-[#0277CF] hover:underline">
              Kebijakan privasi
            </Link>
            <Link href="/prodi" className="inline-flex min-h-6 items-center underline-offset-2 hover:text-[#0277CF] hover:underline">
              Sumber data
            </Link>
            <Link href="/#faq" className="inline-flex min-h-6 items-center underline-offset-2 hover:text-[#0277CF] hover:underline">
              FAQ
            </Link>
          </nav>
        </div>
      </footer>
    );
  }

  return (
    <footer className="mt-auto bg-[#123B70] text-[#C9D9EE]">
      <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-3 px-4 py-6 text-[12px] leading-[18px] md:flex-row md:items-center md:justify-between md:px-10">
        <p>© 2026 UniPath · Data: SNPMB 2026 · referensi seleksi 2026</p>
        <nav
          aria-label="Tautan kaki"
          className="flex flex-wrap items-center gap-x-4 gap-y-2 font-medium text-white"
        >
          <Link href="/persetujuan" className="inline-flex min-h-6 items-center underline underline-offset-2 hover:text-[#C9D9EE]">
            Kebijakan privasi
          </Link>
          <Link href="/#faq" className="inline-flex min-h-6 items-center underline underline-offset-2 hover:text-[#C9D9EE]">
            FAQ
          </Link>
          <Link href="/#tentang" className="inline-flex min-h-6 items-center underline underline-offset-2 hover:text-[#C9D9EE]">
            Tentang kami
          </Link>
          <Link href="/prodi" className="inline-flex min-h-6 items-center underline underline-offset-2 hover:text-[#C9D9EE]">
            Sumber data
          </Link>
        </nav>
      </div>
    </footer>
  );
}
