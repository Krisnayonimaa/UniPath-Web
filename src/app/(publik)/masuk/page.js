import KrisnaAuthView from '@/components/publik/KrisnaAuthView';

export const metadata = { title: 'Masuk · UniPath' };

export default function MasukPage() {
  return <KrisnaAuthView initialMode="login" />;
}
