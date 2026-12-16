'use client';

import { useRouter } from 'next/navigation';
import SplashScreen from '@/components/SplashScreen';

export default function HalamanSplash() {
  const router = useRouter();
  return <SplashScreen onSelesai={() => router.replace('/')} />;
}
