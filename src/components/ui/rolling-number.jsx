'use client';

import { useEffect, useRef } from 'react';

const DURASI_MS = 450;

/** Angka bergulir ke `value` saat terlihat. HTML server sudah berisi angka akhir. */
export function RollingNumber({ value, suffix = '', className }) {
  const ref = useRef(null);
  const tampilRef = useRef(0);

  useEffect(() => {
    const el = ref.current;
    const dari = tampilRef.current;
    const tulis = (n) => {
      tampilRef.current = n;
      el.textContent = `${n}${suffix}`;
    };
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      tulis(value);
      return undefined;
    }
    let raf = 0;
    let mulai;
    const langkah = (kini) => {
      mulai ??= kini;
      const p = Math.min(1, (kini - mulai) / DURASI_MS);
      tulis(Math.round(dari + (value - dari) * (1 - (1 - p) ** 3)));
      if (p < 1) raf = requestAnimationFrame(langkah);
    };
    const pengamat = new IntersectionObserver(([entri]) => {
      if (!entri.isIntersecting) return;
      pengamat.disconnect();
      raf = requestAnimationFrame(langkah);
    });
    pengamat.observe(el);
    return () => {
      pengamat.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [value, suffix]);

  return <span ref={ref} className={className}>{`${value}${suffix}`}</span>;
}
