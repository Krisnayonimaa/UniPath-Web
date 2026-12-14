import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight, ShieldCheck } from 'lucide-react';
import { FadeContent } from '@/components/ui/reactbits';

const TAUTAN_JELAJAHI = [
  { href: '/', label: 'Beranda' },
  { href: '/prodi', label: 'Data prodi & Cek zona' },
  { href: '/#cara-kerja', label: 'Cara kerja' },
  { href: '/#peluang', label: 'Tingkat peluang' },
  { href: '/#faq', label: 'FAQ' },
];

const SUMBER_RESMI = [
  { href: 'https://snpmb.id', label: 'Portal SNPMB Nasional', host: 'snpmb.id' },
  { href: 'https://pmb.unud.ac.id', label: 'PMB Universitas Udayana', host: 'pmb.unud.ac.id' },
  { href: 'https://penerimaan.undiksha.ac.id', label: 'PMB Undiksha', host: 'undiksha.ac.id' },
  { href: 'https://sion.pnb.ac.id', label: 'PMB Politeknik Negeri Bali', host: 'pnb.ac.id' },
];

const AKUN_DAN_INFO = [
  { href: '/masuk', label: 'Masuk akun' },
  { href: '/daftar', label: 'Daftar gratis' },
  { href: '/privasi', label: 'Kebijakan privasi' },
];

export default function PublikFooter() {
  return (
    <footer className="border-t border-[#E6EEF6] bg-[#F7FAFD]">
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
                  className="h-9 w-auto object-contain"
                />
              </Link>
              <p className="max-w-[300px] text-[13.5px] leading-[21px] text-[#475569]">
                Pemandu jalur SNBP, SNBT, dan Mandiri untuk siswa kelas XII di Bali berdasarkan data resmi SNPMB 2026.
              </p>
              <div className="inline-flex items-center gap-1.5 rounded-full border border-[#DCE6F2] bg-white px-3 py-1 text-[12px] font-semibold text-[#123B70]">
                <ShieldCheck className="size-3.5 text-[#1D7347]" aria-hidden />
                <span>Privasi F7 · Data milikmu</span>
              </div>
            </div>

            {/* Kolom 2: Jelajahi */}
            <div className="space-y-3 lg:col-span-2">
              <h2 className="text-[12px] font-bold tracking-wider text-[#123B70] uppercase">
                Jelajahi
              </h2>
              <ul className="space-y-2 text-[13.5px] text-[#475569]">
                {TAUTAN_JELAJAHI.map((item) => (
                  <li key={item.href}>
                    <Link href={item.href} className="transition-colors hover:text-[#0277CF]">
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Kolom 3: Sumber Resmi */}
            <div className="space-y-3 lg:col-span-3">
              <h2 className="text-[12px] font-bold tracking-wider text-[#123B70] uppercase">
                Sumber Resmi
              </h2>
              <ul className="space-y-2 text-[13.5px] text-[#475569]">
                {SUMBER_RESMI.map((item) => (
                  <li key={item.href}>
                    <a
                      href={item.href}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 transition-colors hover:text-[#0277CF]"
                    >
                      <span>{item.label}</span>
                      <ArrowUpRight className="size-3.5 text-[#94A3B8]" aria-hidden />
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Kolom 4: Akun & Informasi */}
            <div className="space-y-3 lg:col-span-3">
              <h2 className="text-[12px] font-bold tracking-wider text-[#123B70] uppercase">
                Akun &amp; Informasi
              </h2>
              <ul className="space-y-2 text-[13.5px] text-[#475569]">
                {AKUN_DAN_INFO.map((item) => (
                  <li key={item.href}>
                    <Link href={item.href} className="transition-colors hover:text-[#0277CF]">
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
              <p className="pt-1 text-[12px] leading-[18px] text-[#64748B]">
                Tim UniPath · TECHCOMFEST 2027 · Bali
              </p>
            </div>
          </div>

          <div className="mt-10 flex flex-col justify-between gap-2 border-t border-[#E6EEF6] pt-5 text-[12.5px] leading-[18px] text-[#64748B] sm:flex-row sm:items-center">
            <p>© 2026 UniPath · Data: SNPMB 2025 · referensi seleksi 2026</p>
            <p>Perkiraan berbasis data publik, bukan situs resmi SNPMB.</p>
          </div>
        </div>
      </FadeContent>
    </footer>
  );
}
