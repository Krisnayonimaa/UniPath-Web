import Link from 'next/link';
import { ArrowLeft, ShieldCheck } from 'lucide-react';

export const metadata = {
  title: 'Kebijakan Privasi — UniPath',
  description: 'Ringkasan aturan privasi F7 UniPath untuk data siswa kelas XII di Bali.',
};

const POIN_PRIVASI = [
  {
    judul: 'Data milik pemilik akun',
    isi: 'Biodata, nilai rapor, skor tryout, dan catatan check-in hanya dapat diakses oleh akun siswa yang bersangkutan.',
  },
  {
    judul: 'Tanpa identitas pribadi ke layanan AI',
    isi: 'Nama lengkap, email, NISN, nama sekolah, alamat, dan alamat IP tidak pernah dikirim saat memakai Bot Konsul AI.',
  },
  {
    judul: 'Statistik agregat untuk pemantauan',
    isi: 'Dasbor admin hanya menerima angka agregat tanpa menampilkan nilai atau identitas siswa perorangan.',
  },
  {
    judul: 'Kendali penuh oleh pengguna',
    isi: 'Kamu dapat mengubah target prodi, mengelola tautan halaman orang tua, atau menghapus akun dan seluruh data kapan saja lewat halaman Pengaturan.',
  },
];

export default function PrivasiPage() {
  return (
    <div className="bg-[#F7FAFD] transition-colors dark:bg-[#0B192E]">
      <div className="mx-auto w-full max-w-[820px] px-4 py-12 md:px-8 md:py-16">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-[#0277CF] hover:text-[#0266B0] dark:text-[#028DEE]"
        >
          <ArrowLeft className="size-4" aria-hidden />
          <span>Kembali ke beranda</span>
        </Link>

        <div className="mt-6 rounded-[18px] border border-[#D5DEE9] bg-white p-6 transition-colors md:p-8 dark:border-[#1E3A63] dark:bg-[#0F2647]">
          <div className="inline-flex items-center gap-2 rounded-full bg-[#E2F3E9] px-3 py-1 text-[12px] font-semibold text-[#216947] dark:bg-[#143D29] dark:text-[#4ADE80]">
            <ShieldCheck className="size-4" aria-hidden />
            <span>Standar Privasi F7 UniPath</span>
          </div>

          <h1 className="mt-4 font-heading text-[30px] leading-tight text-[#123B70] md:text-[36px] dark:text-[#F7FAFD]">
            Kebijakan Privasi
          </h1>
          <p className="mt-2 text-[14px] leading-[22px] text-[#4A5A6B] dark:text-[#C9D8EA]">
            UniPath menjaga data akademik dan refleksi siswa agar tetap aman, terbatas pada pemilik akun, dan tidak dibagikan ke pihak ketiga.
          </p>

          <div className="mt-6 divide-y divide-[#EDF0F3] border-t border-[#EDF0F3] dark:divide-[#1E3A63] dark:border-[#1E3A63]">
            {POIN_PRIVASI.map((item) => (
              <div key={item.judul} className="py-4 last:pb-0">
                <h2 className="text-[15px] font-semibold text-[#123B70] dark:text-[#F7FAFD]">
                  {item.judul}
                </h2>
                <p className="mt-1 text-[13.5px] leading-[21px] text-[#4A5A6B] dark:text-[#C9D8EA]">
                  {item.isi}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
