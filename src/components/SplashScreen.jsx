'use client';

import { useEffect, useState } from 'react';

export default function SplashScreen({
  onSelesai,
  durasiMs = 2400,
  durasiKeluarMs = 400,
  teksStatus = 'Memuat data resmi SNPMB 2026...',
  teksFooter = 'v1.0 · TECHCOMFEST 2027',
}) {
  const [progres, setProgres] = useState(0);
  const [sedangKeluar, setSedangKeluar] = useState(false);

  useEffect(() => {
    const waktuMulai = performance.now();
    let frameId;
    let timeoutId;

    const perbaruiProgres = (waktuSekarang) => {
      const selisih = waktuSekarang - waktuMulai;
      const persentase = Math.min(100, Math.round((selisih / durasiMs) * 100));
      setProgres(persentase);

      if (selisih < durasiMs) {
        frameId = requestAnimationFrame(perbaruiProgres);
      } else {
        setSedangKeluar(true);
        timeoutId = setTimeout(() => {
          if (typeof onSelesai === 'function') {
            onSelesai();
          }
        }, durasiKeluarMs);
      }
    };

    frameId = requestAnimationFrame(perbaruiProgres);

    return () => {
      if (frameId) {
        cancelAnimationFrame(frameId);
      }
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
    };
  }, [durasiMs, durasiKeluarMs, onSelesai]);

  return (
    <div
      className={`relative flex min-h-dvh w-full flex-col items-center justify-center overflow-hidden px-6 select-none transition-opacity ease-out ${
        sedangKeluar ? 'opacity-0' : 'opacity-100'
      }`}
      style={{
        backgroundImage: 'linear-gradient(180deg, #04409A 0%, #0266B0 100%)',
        transitionDuration: `${durasiKeluarMs}ms`,
      }}
    >
      
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -left-24 h-72 w-72 rounded-full bg-white/[0.07] md:h-80 md:w-80"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-9 -right-9 h-28 w-28 rounded-full bg-white/[0.07] md:h-32 md:w-32"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -bottom-20 h-64 w-64 rounded-full bg-white/[0.07] md:h-80 md:w-80"
      />

      <div className="relative z-10 flex w-full max-w-[390px] flex-col items-center text-center">
        <img
          src="/images/logo-unipath.svg"
          alt="Unipath Logo"
          width={131}
          height={44}
          fetchPriority="high"
          decoding="async"
          className="h-11 w-auto object-contain md:h-12"
        />

        <h1 className="mt-7 max-w-[275px] font-heading text-[24px] leading-[1.1] font-bold tracking-[-0.02em] text-white md:max-w-[290px]">
          Pilih jalur PTN dengan kepala dingin
        </h1>

        <div
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progres}
          className="mt-8 h-[6px] w-[160px] overflow-hidden rounded-[3px] bg-white/25"
        >
          <div
            className="h-full rounded-[3px] bg-white transition-[width] duration-75 ease-out"
            style={{ width: `${progres}%` }}
          />
        </div>

        <p className="mt-5 w-full max-w-[390px] font-[family-name:var(--font-inter)] text-[13px] leading-[18px] font-normal tracking-normal text-white">
          {teksStatus}
        </p>
      </div>

      <footer className="pointer-events-none absolute inset-x-0 bottom-5 z-10 text-center">
        <p className="font-[family-name:var(--font-inter)] text-[10px] leading-none font-normal tracking-wider text-white uppercase">
          {teksFooter}
        </p>
      </footer>
    </div>
  );
}