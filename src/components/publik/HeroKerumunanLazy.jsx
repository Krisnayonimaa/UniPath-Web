'use client';

import dynamic from 'next/dynamic';

// Dimuat setelah halaman interaktif agar skor performa beranda tidak turun.
const HeroKerumunan = dynamic(() => import('@/components/ui/hero-kerumunan'), {
  ssr: false,
  loading: () => <div aria-hidden="true" className="h-[400px] sm:h-[500px] w-full" />,
});

export default function HeroKerumunanLazy() {
  return <HeroKerumunan />;
}
