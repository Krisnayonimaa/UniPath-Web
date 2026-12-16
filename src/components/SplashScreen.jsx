'use client';

/*
 * Splash screen UniPath. Mengikuti frame Figma "00a Splash screen" (Mobile 390, Tablet 834,
 * Desktop 1440): gradasi biru, tiga lingkaran dekor, logo, maskot Pathy, judul, bilah
 * progres, dan teks status. Di belakang konten, GlyphSonar menyapu medan glif.
 */
import { useEffect, useState } from 'react';
import Image from 'next/image';
import { Fredoka } from 'next/font/google';
import GlyphSonar from '@/components/ui/GlyphSonar';

// Judul di Figma memakai Fredoka One; Fredoka 700 adalah penerusnya (lisensi OFL)
const fredoka = Fredoka({ subsets: ['latin'], weight: '700', display: 'swap' });

// Posisi dan ukuran lingkaran dekor sama di ketiga frame Figma bila diukur dalam vw/vh
const DEKOR = [
  { left: '-15vw', top: '-10vh', ukuran: '55vw' },
  { left: '70vw', top: '65vh', ukuran: '50vw' },
  { left: '75vw', top: '-5vh', ukuran: '20vw' },
];

export default function SplashScreen({
  onSelesai,
  durasiMs = 2400,
  durasiKeluarMs = 400,
  teksStatus = 'Memuat data resmi SNPMB 2027…',
}) {
  const [progres, setProgres] = useState(0);
  const [sedangKeluar, setSedangKeluar] = useState(false);

  useEffect(() => {
    const waktuMulai = performance.now();
    let frameId;
    let timeoutId;

    const perbaruiProgres = (waktuSekarang) => {
      const selisih = waktuSekarang - waktuMulai;
      setProgres(Math.min(100, Math.round((selisih / durasiMs) * 100)));

      if (selisih < durasiMs) {
        frameId = requestAnimationFrame(perbaruiProgres);
      } else {
        setSedangKeluar(true);
        timeoutId = setTimeout(() => {
          if (typeof onSelesai === 'function') onSelesai();
        }, durasiKeluarMs);
      }
    };

    frameId = requestAnimationFrame(perbaruiProgres);
    return () => {
      cancelAnimationFrame(frameId);
      clearTimeout(timeoutId);
    };
  }, [durasiMs, durasiKeluarMs, onSelesai]);

  return (
    <div
      className={`relative flex min-h-dvh w-full flex-col items-center justify-center gap-5 overflow-hidden bg-[linear-gradient(122deg,#04409A_0%,#0266B0_71.429%)] px-4 select-none transition-opacity ease-out md:bg-[linear-gradient(133deg,#04409A_0%,#0266B0_71.429%)] lg:bg-[linear-gradient(155deg,#04409A_0%,#0266B0_71.429%)] ${
        sedangKeluar ? 'opacity-0' : 'opacity-100'
      }`}
      style={{ transitionDuration: `${durasiKeluarMs}ms` }}
    >
      {DEKOR.map((d) => (
        <div
          key={d.left}
          aria-hidden="true"
          className="pointer-events-none absolute rounded-full bg-white/[0.07]"
          style={{ left: d.left, top: d.top, width: d.ukuran, height: d.ukuran }}
        />
      ))}

      <GlyphSonar />

      <Image
        src="/images/splash/logo-unipath-putih.png"
        alt="UniPath"
        width={260}
        height={78}
        priority
        unoptimized
        className="relative z-10 h-[60px] w-[200px] object-contain md:h-[78px] md:w-[260px]"
      />

      <Image
        src="/images/maskot-burung.svg"
        alt=""
        width={219}
        height={240}
        priority
        unoptimized
        className="relative z-10 h-[190px] w-auto transition-transform duration-200 ease-out hover:-translate-y-1.5 hover:-rotate-3 motion-reduce:transition-none md:h-[240px]"
      />

      <h1
        className={`${fredoka.className} relative z-10 w-full max-w-[358px] text-center text-[24px] leading-normal text-balance text-white md:max-w-[560px] md:text-[32px]`}
      >
        Pilih jalur PTN dengan kepala dingin
      </h1>

      <div
        role="progressbar"
        aria-label="Memuat"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={progres}
        className="relative z-10 h-[6px] w-[160px] overflow-hidden rounded-[3px] bg-white/25"
      >
        <div className="h-full rounded-[3px] bg-white transition-[width] duration-75 ease-out" style={{ width: `${progres}%` }} />
      </div>

      <p className="relative z-10 font-[family-name:var(--font-inter)] text-[13px] leading-[18px] text-white">{teksStatus}</p>
    </div>
  );
}
