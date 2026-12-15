import KrisnaAuthView from '@/components/publik/KrisnaAuthView';

export const metadata = { title: 'Buat akun · UniPath' };

export default function DaftarPage() {
  return <KrisnaAuthView initialMode="register" />;
}
