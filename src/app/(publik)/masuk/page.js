import KrisnaAuthView from '@/components/publik/KrisnaAuthView';

export const metadata = {
  title: 'Masuk · UniPath',
  description: 'Masuk ke akun UniPath untuk membuka profil, pilihan prodi, dan rencana persiapan masuk kampus.',
  alternates: { canonical: '/masuk' },
};

export default function MasukPage() {
  return <KrisnaAuthView initialMode="login" />;
}
