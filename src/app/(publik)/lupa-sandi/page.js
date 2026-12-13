import KrisnaAuthView from '@/components/publik/KrisnaAuthView';

export const metadata = { title: 'Lupa kata sandi · UniPath' };

export default function LupaSandiPage() {
  return <KrisnaAuthView initialMode="forgot-password" />;
}
