import KrisnaAuthView from '@/components/publik/KrisnaAuthView';

export const metadata = {
  title: 'Lupa kata sandi · UniPath',
  description: 'Informasi pemulihan akses akun siswa UniPath.',
  alternates: { canonical: '/lupa-sandi' },
  robots: { index: false },
};

export default function LupaSandiPage() {
  return <KrisnaAuthView initialMode="forgot-password" />;
}
