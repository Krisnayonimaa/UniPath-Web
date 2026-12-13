import DashboardSiswa from '@/components/siswa/DashboardSiswa';

export const metadata = {
  title: 'Dashboard Siswa · UniPath',
  description: 'Ringkasan strategi jalur masuk PTN, perbandingan prodi, check-in, dan tautan orang tua.',
};

export default function DashboardPage() {
  return <DashboardSiswa />;
}
