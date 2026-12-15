'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ArrowUp, ArrowUpRight, ShieldCheck } from 'lucide-react';
import { FadeContent } from '@/components/ui/reactbits';

const TAUTAN_JELAJAHI = [
  { href: '/', label: 'Beranda' },
  { href: '/prodi', label: 'Data prodi & Cek zona' },
  { href: '/#cara-kerja', label: 'Cara kerja' },
  { href: '/#peluang', label: 'Tingkat peluang' },
  { href: '/#faq', label: 'FAQ' },
];

const SUMBER_RESMI = [
  { href: 'https://snpmb.id', label: 'Portal SNPMB Nasional' },
  { href: 'https://pmb.unud.ac.id', label: 'PMB Universitas Udayana' },
  { href: 'https://penerimaan.undiksha.ac.id', label: 'PMB Undiksha' },
  { href: 'https://sion.pnb.ac.id', label: 'PMB Politeknik Negeri Bali' },
];

const AKUN_DAN_INFO = [
  { href: '/masuk', label: 'Masuk akun' },
  { href: '/daftar', label: 'Daftar gratis' },
  { href: '/privasi', label: 'Kebijakan privasi' },
];

export default function PublikFooter() {
  function scrollToTop() {
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
  }

  return (
    <footer className="border-t border-[#E6EEF6] bg-[#F7FAFD] transition-colors dark:border-[#1E3A63] dark:bg-[#0D213F]">
      <FadeContent y={10} duration={420}>
        <div className="mx-auto w-full max-w-[1120px] px-4 py-12 md:px-8 xl:px-0">
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-12">
            {/* Kolom 1: Brand & Privasi */}
            <div className="space-y-3.5 lg:col-span-4">
              <Link href="/" className="inline-flex items-center">
                <Image
                  src="/images/logo-unipath3.svg"
                  alt="UniPath"
                  width={132}
                  height={38}
                  unoptimized
                  className="h-9 w-auto object-contain dark:hidden"
                />
                <Image
                  src="/images/logo-unipath.svg"
                  alt="UniPath"
                  width={132}
                  height={38}
                  unoptimized
                  className="hidden h-9 w-auto object-contain dark:block"
                />
              </Link>
              <p className="max-w-[300px] text-[13.5px] leading-[21px] text-[#475569] dark:text-[#C9D8EA]">
                Pemandu jalur SNBP, SNBT, dan Mandiri untuk siswa kelas XII di Bali berdasarkan data resmi SNPMB 2026.
              </p>
              <div className="inline-flex items-center gap-1.5 rounded-full border border-[#DCE6F2] bg-white px-3 py-1 text-[12px] font-semibold text-[#123B70] dark:border-[#1E3A63] dark:bg-[#0F2647] dark:text-[#F7FAFD]">
                <ShieldCheck className="size-3.5 text-[#1D7347] dark:text-[#4ADE80]" aria-hidden />
                <span>Privasi F7 · Data milikmu</span>
              </div>
            </div>

            {/* Kolom 2: Jelajahi */}
            <div className="space-y-3 lg:col-span-2">
              <h2 className="text-[12px] font-bold tracking-wider text-[#123B70] uppercase dark:text-[#F7FAFD]">
                Jelajahi
              </h2>
              <ul className="space-y-2 text-[13.5px] text-[#475569] dark:text-[#9BB5D6]">
                {TAUTAN_JELAJAHI.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="transition-colors hover:text-[#0277CF] dark:hover:text-[#028DEE]"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Kolom 3: Sumber Resmi */}
            <div className="space-y-3 lg:col-span-3">
              <h2 className="text-[12px] font-bold tracking-wider text-[#123B70] uppercase dark:text-[#F7FAFD]">
                Sumber Resmi
              </h2>
              <ul className="space-y-2 text-[13.5px] text-[#475569] dark:text-[#9BB5D6]">
                {SUMBER_RESMI.map((item) => (
                  <li key={item.href}>
                    <a
                      href={item.href}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 transition-colors hover:text-[#0277CF] dark:hover:text-[#028DEE]"
                    >
                      <span>{item.label}</span>
                      <ArrowUpRight className="size-3.5 text-[#94A3B8]" aria-hidden />
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Kolom 4: Akun & Informasi + Tombol Up */}
            <div className="space-y-3 lg:col-span-3">
              <div className="flex items-start justify-between gap-2">
                <h2 className="text-[12px] font-bold tracking-wider text-[#123B70] uppercase dark:text-[#F7FAFD]">
                  Akun &amp; Informasi
                </h2>
                <button
                  type="button"
                  data-testid="footer-back-to-top"
                  onClick={scrollToTop}
                  aria-label="Kembali ke atas halaman"
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#D5DEE9] bg-white px-3.5 py-1.5 text-[12px] font-semibold text-[#123B70] shadow-xs transition-all hover:-translate-y-0.5 hover:border-[#0277CF] hover:text-[#0277CF] active:scale-[0.97] motion-reduce:transition-none dark:border-[#1E3A63] dark:bg-[#0F2647] dark:text-[#F7FAFD] dark:hover:border-[#028DEE] dark:hover:text-[#028DEE]"
                >
                  <ArrowUp className="size-3.5" aria-hidden />
                  <span>Up</span>
                </button>
              </div>
              <ul className="space-y-2 text-[13.5px] text-[#475569] dark:text-[#9BB5D6]">
                {AKUN_DAN_INFO.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="transition-colors hover:text-[#0277CF] dark:hover:text-[#028DEE]"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
              <p className="pt-1 text-[12px] leading-[18px] text-[#64748B] dark:text-[#9BB5D6]">
                Tim UniPath · TECHCOMFEST 2027 · Bali
              </p>
            </div>
          </div>

          <div className="mt-10 flex flex-col justify-between gap-2 border-t border-[#E6EEF6] pt-5 text-[12.5px] leading-[18px] text-[#64748B] sm:flex-row sm:items-center dark:border-[#1E3A63] dark:text-[#9BB5D6]">
            <p>© 2026 UniPath · Data: SNPMB 2025 · referensi seleksi 2026</p>
            <p>Perkiraan berbasis data publik, bukan situs resmi SNPMB.</p>
          </div>
        </div>
      </FadeContent>
    </footer>
  );
}
