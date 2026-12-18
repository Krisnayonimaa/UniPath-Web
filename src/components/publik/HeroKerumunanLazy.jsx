'use client';

import dynamic from 'next/dynamic';
import { useEffect, useRef, useState } from 'react';

const HeroKerumunan = dynamic(() => import('@/components/ui/hero-kerumunan'), { ssr: false });

export default function HeroKerumunanLazy() {
  const ref = useRef(null);
  const [mulai, setMulai] = useState(false);

  useEffect(() => {
    let idle;
    let timer;
    let pantauSplash;
    const antrekan = () => {
      const splash = document.getElementById('splash-awal');
      if (splash?.getClientRects().length) {
        pantauSplash = new MutationObserver(() => {
          if (!splash.isConnected) {
            pantauSplash.disconnect();
            antrekan();
          }
        });
        pantauSplash.observe(splash.parentNode, { childList: true });
        return;
      }
      if (window.requestIdleCallback) {
        idle = window.requestIdleCallback(() => setMulai(true), { timeout: 800 });
      } else {
        timer = window.setTimeout(() => setMulai(true), 100);
      }
    };
    const pantauHero = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      pantauHero.disconnect();
      antrekan();
    }, { rootMargin: '0px 0px 120px' });
    pantauHero.observe(ref.current);
    return () => {
      pantauHero.disconnect();
      pantauSplash?.disconnect();
      if (idle !== undefined) window.cancelIdleCallback(idle);
      window.clearTimeout(timer);
    };
  }, []);

  return (
    <div ref={ref} className="h-[400px] w-full sm:h-[500px]">
      {mulai && <HeroKerumunan />}
    </div>
  );
}
