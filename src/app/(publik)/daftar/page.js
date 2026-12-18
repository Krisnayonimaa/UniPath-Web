import KrisnaAuthView from '@/components/publik/KrisnaAuthView';

export const metadata = {
  title: 'Buat akun · UniPath',
  description: 'Buat akun UniPath untuk menyimpan pilihan prodi, perkiraan zona, dan rencana cadangan masuk PTN Bali.',
  alternates: { canonical: '/daftar' },
};

export default function DaftarPage() {
  return <KrisnaAuthView initialMode="register" />;
}
