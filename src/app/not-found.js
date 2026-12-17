import Image from 'next/image';
import Link from 'next/link';
import { Wordmark } from '@/components/publik/SiteHeader';

export const metadata = {
  title: 'Halaman tidak ditemukan · UniPath',
};

export default function NotFound() {
  return (
    <div className="flex min-h-full flex-1 flex-col bg-white">
      <header className="border-b border-[#E6EEF6]">
        <div className="mx-auto flex w-full max-w-[1440px] items-center px-4 py-3.5 md:px-10">
          <Wordmark />
        </div>
      </header>
      <main
        id="konten"
        className="ux-fade-up mx-auto flex w-full max-w-[512px] flex-1 flex-col items-center justify-center px-4 py-10 text-center md:py-16"
      >
        <Image
          src="/images/pathy/pathy-bawa-peta.svg"
          alt="Pathy membawa peta"
          width={300}
          height={310}
          unoptimized
          className="h-[124px] w-auto object-contain md:h-[164px]"
        />
        <p className="mt-6 text-[13px] font-semibold tracking-[0.08em] text-[#0277CF]">404</p>
        <h1 className="mt-2 font-heading text-[32px] leading-tight text-[#123B70] md:text-[36px]">
          Halaman ini <span className="text-[#028DEE]">belum ketemu</span>
        </h1>
        <p className="mt-4 text-[15px] leading-[22px] text-[#6B6B6B]">
          Alamatnya mungkin salah ketik atau halamannya sudah dipindah. Tenang, rencanamu tetap
          aman. Pilih salah satu jalan di bawah.
        </p>
        <div className="mt-8 flex w-full flex-col gap-3 sm:flex-row">
          <Link
            href="/"
            className="inline-flex flex-1 items-center justify-center rounded-[10px] bg-[#0277CF] px-5 py-3 text-[15px] font-semibold text-white transition-colors hover:bg-[#0266B0]"
          >
            Ke beranda
          </Link>
          <Link
            href="/dashboard"
            className="inline-flex flex-1 items-center justify-center rounded-[10px] border border-[#D5DEE9] px-5 py-3 text-[15px] font-semibold text-[#123B70] transition-colors hover:bg-[#F7FAFD]"
          >
            Ke dashboard
          </Link>
        </div>
      </main>
    </div>
  );
}
