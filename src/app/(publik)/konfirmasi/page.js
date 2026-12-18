import Image from 'next/image';
import Link from 'next/link';

export const metadata = {
  title: 'Akun siap · UniPath',
  description: 'Langkah awal setelah akun UniPath siap, dari melengkapi nilai hingga memilih target program studi.',
  alternates: { canonical: '/konfirmasi' },
  robots: { index: false },
};

const LANJUT = ['Isi nilai rapor dan TKA', 'Pilih target prodi', 'Lihat zona peluang dan rencana jalur'];

export default function KonfirmasiPage() {
  return (
    <div className="ux-fade-up mx-auto flex w-full max-w-[512px] flex-1 flex-col items-center justify-center px-4 py-10 text-center md:py-16">
      <Image
        src="/images/pathy/pathy-rayakan.svg"
        alt="Maskot Pathy merayakan akun yang sudah siap"
        width={300}
        height={310}
        unoptimized
        className="h-[220px] w-auto object-contain"
      />
      <h1 className="mt-8 font-heading text-[32px] leading-none text-[#123B70] md:text-[36px]">
        Akun <span className="text-[#028DEE]">siap!</span>
      </h1>
      <p className="mt-6 text-[15px] leading-[22px] text-[#6B6B6B]">
        Selamat datang di UniPath. Akunmu sudah aktif. Lengkapi profil supaya zona peluangmu bisa dihitung.
      </p>

      <div className="mt-6 w-full rounded-[10px] bg-[#E8F4FF] p-4 text-left text-[13px] leading-[18px] text-[#123B70]">
        <p>Langkah berikutnya:</p>
        <ol className="mt-2 space-y-2">
          {LANJUT.map((l, i) => (
            <li key={l}>
              {i + 1}. {l}
            </li>
          ))}
        </ol>
      </div>

      <div className="mt-6 flex w-full flex-col gap-3">
        <Link
          href="/persetujuan"
          className="flex w-full items-center justify-center rounded-[10px] bg-[#0277CF] px-5 py-3 font-sans text-[15px] font-semibold tracking-[-0.01em] text-white transition-colors hover:bg-[#0266B0]"
        >
          Mulai persetujuan &amp; profil
        </Link>
        <Link
          href="/prodi"
          className="flex w-full items-center justify-center rounded-[10px] border-[1.5px] border-[#028DEE] bg-white px-5 py-3 font-sans text-[15px] font-semibold tracking-[-0.01em] text-[#0277CF] transition-colors hover:bg-[#E8F4FF]"
        >
          Lihat 133 prodi dulu
        </Link>
      </div>
      <p className="mt-5 text-[14px] leading-[21px] text-[#6B6B6B]">
        Data bisa diubah kapan saja di Pengaturan akun.
      </p>
    </div>
  );
}
