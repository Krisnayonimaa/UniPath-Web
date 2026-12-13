import PengaturanAkun from '@/components/siswa/PengaturanAkun';

export const metadata = {
  title: 'Pengaturan Akun & Privasi · UniPath',
  description: 'Kelola tautan ringkasan orang tua dan penghapusan akun permanen.',
};

export default function PengaturanPage() {
  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-8 md:px-8 md:py-10">
      <h1 className="font-heading text-2xl font-bold tracking-tight md:text-3xl">
        Pengaturan <span className="text-primary">akun &amp; privasi</span>
      </h1>
      <div className="mt-6">
        <PengaturanAkun />
      </div>
    </div>
  );
}
