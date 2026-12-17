import Link from 'next/link';
import { ArrowLeft, ArrowRight } from 'lucide-react';

export const ALUR_LANGKAH = [
  {
    href: '/hasil',
    nama: 'Hasil Zona',
    alasan: 'Sudah tahu zonamu? Siapkan prodi cadangan supaya pilihanmu lebih tenang.',
  },
  {
    href: '/rencana-b',
    nama: 'Rencana B',
    alasan: 'Cadangan sudah ada? Susun dan urutkan semua pilihanmu di portofolio.',
  },
  {
    href: '/portofolio',
    nama: 'Portofolio',
    alasan: 'Pilihan sudah tersusun? Coba skenario SNBP, SNBT, dan Mandiri.',
  },
  {
    href: '/simulasi',
    nama: 'Simulasi',
    alasan: 'Sudah paham skenarionya? Lihat jadwal dan berkas yang perlu disiapkan.',
  },
  {
    href: '/roadmap',
    nama: 'Roadmap',
    alasan: 'Habis tryout? Perbarui skormu dan isi refleksi, lalu cek lagi zonamu.',
  },
];

export default function AlurLanjutBar({ langkah }) {
  const sebelumnya = ALUR_LANGKAH[langkah - 2];
  const berikutnya = ALUR_LANGKAH[langkah];

  return (
    <nav
      aria-label="Alur 5 langkah"
      className="flex flex-col gap-4 rounded-[10px] border border-[#CBD5E1] bg-white p-5 shadow-[0_1px_3px_rgba(18,59,112,0.06)] md:flex-row md:items-center md:justify-between"
    >
      <div className="min-w-0">
        <p className="text-[13px] leading-[18px] font-semibold text-[#0266B0]">
          Langkah {langkah} dari {ALUR_LANGKAH.length}
        </p>
        <p className="mt-1 text-[15px] leading-[22px] text-[#123B70]">
          {ALUR_LANGKAH[langkah - 1].alasan}
        </p>
      </div>
      <div className="flex shrink-0 flex-col gap-2.5 sm:flex-row sm:flex-wrap">
        {sebelumnya && (
          <Link
            href={sebelumnya.href}
            className="inline-flex items-center justify-center gap-2 rounded-[10px] border-[1.5px] border-[#028DEE] bg-white px-4 py-2.5 font-sans text-[14px] font-semibold text-[#0277CF] transition-all duration-200 ease-out active:scale-[0.99] hover:bg-[#E8F4FF]"
          >
            <ArrowLeft className="size-4" aria-hidden />
            <span>Sebelumnya</span>
          </Link>
        )}
        <Link
          href={berikutnya?.href || '/dashboard'}
          className="inline-flex items-center justify-center gap-2 rounded-[10px] bg-[#0277CF] px-4 py-2.5 font-sans text-[14px] font-semibold text-white transition-all duration-200 ease-out active:scale-[0.99] hover:bg-[#0266B0]"
        >
          {berikutnya ? (
            <>
              <span>Lanjut: {berikutnya.nama}</span>
              <ArrowRight className="size-4" aria-hidden />
            </>
          ) : (
            <>
              <span>Selesai</span>
              <ArrowRight className="size-4 shrink-0" aria-hidden />
              <span>Kembali ke Dashboard &amp; Refleksi</span>
            </>
          )}
        </Link>
      </div>
    </nav>
  );
}
