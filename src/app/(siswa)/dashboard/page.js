import DashboardSiswa from '@/components/siswa/DashboardSiswa';

export const metadata = {
  title: 'Dashboard Siswa · UniPath',
  description: 'Ringkasan strategi jalur masuk PTN, perbandingan prodi, check-in, dan tautan orang tua.',
};

export default function DashboardPage() {
  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-8 md:px-8 md:py-10">
      <h1 className="font-heading text-2xl font-bold tracking-tight md:text-3xl">
        Dashboard <span className="text-primary">strategi PTN</span>
      </h1>
      <div className="mt-6">
        <DashboardSiswa />
      </div>
    </div>
  );
}
