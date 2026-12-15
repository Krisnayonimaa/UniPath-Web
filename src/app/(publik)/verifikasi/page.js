import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import AuthForm from '@/components/publik/AuthForm';
import KodeOtp from '@/components/publik/KodeOtp';

export const metadata = { title: 'Verifikasi email · UniPath' };

export default function VerifikasiPage() {
  return (
    <div className="ux-fade-up mx-auto flex w-full max-w-[512px] flex-1 flex-col items-center justify-center px-4 py-10 text-center md:py-16">
      <Image
        src="/images/ilustrasi-verifikasi.svg"
        alt="Ilustrasi seseorang rebahan sambil membuka email di ponsel"
        width={229}
        height={123}
        unoptimized
        className="h-[66px] w-auto object-contain md:h-[123px]"
      />
      <h1 className="mt-8 font-heading text-[32px] leading-none text-[#123B70] md:text-[36px]">
        Cek <span className="text-[#028DEE]">email kamu</span>
      </h1>
      <p className="mt-6 text-[15px] leading-[22px] text-[#6B6B6B]">
        Kami mengirim kode 6 digit ke emailmu. Kode berlaku 10 menit.
      </p>

      <AuthForm next="/konfirmasi" className="mt-8 flex w-full flex-col gap-6">
        <KodeOtp />
        <button
          type="submit"
          className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-[10px] bg-[#0277CF] px-5 py-3 font-sans text-[15px] font-semibold tracking-[-0.01em] text-white transition-colors hover:bg-[#0266B0]"
        >
          <span>Verifikasi</span>
          <ArrowRight className="size-4 stroke-[2.2]" aria-hidden />
        </button>
      </AuthForm>

      <p className="mt-5 text-[15px] leading-[22px] text-[#6B6B6B]">
        Belum menerima kode?{' '}
        <button
          type="button"
          disabled
          title="Aktif setelah backend email siap"
          className="text-[#0277CF] underline underline-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
        >
          Kirim ulang
        </button>
      </p>
      <Link
        href="/daftar"
        className="mt-4 inline-flex items-center gap-1.5 text-[13px] font-medium text-[#0266B0] underline underline-offset-2 hover:opacity-80"
      >
        <ArrowLeft className="size-3.5 stroke-[2.2]" aria-hidden />
        <span>Ganti email</span>
      </Link>
    </div>
  );
}
