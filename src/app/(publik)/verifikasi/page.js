import Image from 'next/image';
import Link from 'next/link';

export const metadata = {
  title: 'Verifikasi email · UniPath',
  description: 'Informasi verifikasi email dan aktivasi akun siswa UniPath.',
  alternates: { canonical: '/verifikasi' },
  robots: { index: false },
};

export default function VerifikasiPage() {
  return (
    <div className="ux-fade-up mx-auto flex w-full max-w-[512px] flex-1 flex-col items-center justify-center px-4 py-10 text-center md:py-16">
      <Image
        src="/images/ilustrasi-verifikasi.svg"
        alt="Siswa SMA membuka email di ponsel di samping Pathy"
        width={339}
        height={300}
        unoptimized
        className="h-[124px] w-auto object-contain md:h-[164px]"
      />
      <h1 className="mt-8 font-heading text-[32px] leading-none text-[#123B70] md:text-[36px]">
        Cek <span className="text-[#028DEE]">email kamu</span>
      </h1>
      <p className="mt-6 text-[15px] leading-[22px] text-[#6B6B6B]">
        Verifikasi email belum aktif di UniPath. Akunmu langsung aktif setelah
        daftar selesai, tanpa kode apa pun.
      </p>

      <Link
        href="/daftar"
        className="mt-8 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-[10px] bg-[#0277CF] px-5 py-3 font-sans text-[15px] font-semibold tracking-[-0.01em] text-white transition-colors hover:bg-[#0266B0]"
      >
        <span>Kembali ke daftar</span>
      </Link>
    </div>
  );
}
