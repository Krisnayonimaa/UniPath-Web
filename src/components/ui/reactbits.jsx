'use client';

import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';

// Re-export agar konsumen lama tidak berubah; versi server component ada di reveal.jsx.
export { BlurText, LogoLoop } from './reveal';

export function FadeContent({
  children,
  className,
  delay = 0,
  duration = 500,
  y = 14,
  eager = false,
}) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);
  // Batasi penundaan agar konten di atas lipatan cepat selesai digambar (LCP/Speed Index).
  const tunda = Math.min(delay, 150);
  const durasi = Math.min(duration, 350);

  useEffect(() => {
    const el = ref.current;
    if (!el || eager) return undefined;

    if (
      typeof window !== 'undefined' &&
      (window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches ||
        typeof IntersectionObserver === 'undefined')
    ) {
      const id = requestAnimationFrame(() => setVisible(true));
      return () => cancelAnimationFrame(id);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: 0.08 }
    );
    observer.observe(el);

    const safety = setTimeout(() => setVisible(true), 1400 + tunda);

    return () => {
      observer.disconnect();
      clearTimeout(safety);
    };
  }, [tunda, eager]);

  // Mode `eager` untuk konten di atas lipatan: reveal memakai animasi CSS murni sejak
  // HTML diterima, bukan menunggu IntersectionObserver setelah hidrasi React. Pola lama
  // membuat hero opacity 0 sampai JS selesai, yang menunda LCP sampai ±2 detik.
  if (eager) {
    return (
      <div
        ref={ref}
        className={cn('motion-reduce:animate-none', className)}
        style={{
          animation: `rbFadeUp ${durasi}ms cubic-bezier(0.22, 1, 0.36, 1) both`,
          animationDelay: `${tunda}ms`,
        }}
      >
        <style>{`
          @keyframes rbFadeUp {
            from { opacity: 0; transform: translate3d(0, ${y}px, 0); }
            to { opacity: 1; transform: translate3d(0, 0, 0); }
          }
        `}</style>
        {children}
      </div>
    );
  }

  return (
    <div
      ref={ref}
      className={cn('motion-reduce:transform-none motion-reduce:opacity-100', className)}
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? 'translate3d(0, 0, 0)' : `translate3d(0, ${y}px, 0)`,
        transitionProperty: 'opacity, transform',
        transitionDuration: `${durasi}ms`,
        transitionDelay: `${tunda}ms`,
        transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
      }}
    >
      {children}
    </div>
  );
}

export function CountUp({
  to,
  from = 0,
  suffix = '',
  duration = 1100,
  delay = 0,
  className,
}) {
  const ref = useRef(null);
  const hasPlayedRef = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;

    // Tulis angka langsung ke DOM, bukan setState per frame. Pola lama memicu re-render
    // React pada setiap frame animasi, yang menambah beban main thread.
    const tulis = (nilai) => {
      el.textContent = `${nilai}${suffix}`;
    };

    if (
      typeof window !== 'undefined' &&
      (window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches ||
        typeof IntersectionObserver === 'undefined')
    ) {
      const id = requestAnimationFrame(() => tulis(to));
      return () => cancelAnimationFrame(id);
    }

    let rafId = 0;
    let delayTimer = 0;

    const startAnim = () => {
      if (hasPlayedRef.current) return;
      hasPlayedRef.current = true;
      delayTimer = window.setTimeout(() => {
        const startTime = performance.now();
        const tick = (now) => {
          const progress = Math.min(1, (now - startTime) / duration);
          const eased = 1 - Math.pow(1 - progress, 2);
          tulis(progress >= 1 ? to : Math.floor(from + (to - from) * eased));
          if (progress < 1) {
            rafId = requestAnimationFrame(tick);
          }
        };
        rafId = requestAnimationFrame(tick);
      }, delay);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            startAnim();
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: 0.15 }
    );
    observer.observe(el);

    const safety = window.setTimeout(() => {
      if (!hasPlayedRef.current) startAnim();
    }, 1200 + delay);

    return () => {
      observer.disconnect();
      if (delayTimer) clearTimeout(delayTimer);
      if (rafId) cancelAnimationFrame(rafId);
      clearTimeout(safety);
    };
  }, [to, from, suffix, duration, delay]);

  return (
    <span ref={ref} className={className}>
      {from}
      {suffix}
    </span>
  );
}

export function SpotlightCard({
  children,
  className,
  spotlightColor = 'rgba(2, 141, 238, 0.12)',
}) {
  const ref = useRef(null);
  const spotRef = useRef(null);
  const rafRef = useRef(0);

  // Sorotan digambar lewat style langsung + throttle rAF, bukan setState pada setiap
  // mousemove. Menghilangkan re-render beruntun saat pointer bergerak di atas kartu.
  useEffect(() => () => cancelAnimationFrame(rafRef.current), []);

  function handleMove(e) {
    const rect = ref.current?.getBoundingClientRect();
    const spot = spotRef.current;
    if (!rect || !spot) return;
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    if (rafRef.current) return;
    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = 0;
      spot.style.background = `radial-gradient(320px circle at ${x}px ${y}px, ${spotlightColor}, transparent 75%)`;
      spot.style.opacity = '1';
    });
  }

  return (
    <div
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={() => {
        if (spotRef.current) spotRef.current.style.opacity = '0';
      }}
      className={cn('relative overflow-hidden', className)}
    >
      <div
        ref={spotRef}
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300"
        style={{
          background: `radial-gradient(320px circle at 50% 50%, ${spotlightColor}, transparent 75%)`,
        }}
      />
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
}
