'use client';

/*
 * Splash screen UniPath. Mengikuti frame Figma "00a Splash screen" (Mobile 390, Tablet 834,
 * Desktop 1440): gradasi biru, tiga lingkaran dekor, logo, maskot Pathy, judul, bilah
 * progres, dan teks status. Geraknya ada di splash-screen.css; komponen ini memegang durasi
 * setiap fase dan mengatur kapan splash keluar. Klik untuk melewati.
 */
import { Fragment, useEffect, useEffectEvent, useRef, useState, useSyncExternalStore } from 'react';
import Image from 'next/image';
import { Fredoka } from 'next/font/google';
import './splash-screen.css';

// Judul di Figma memakai Fredoka One; Fredoka 700 adalah penerusnya (lisensi OFL)
const fredoka = Fredoka({ subsets: ['latin'], weight: '700', display: 'swap' });

// Posisi dan ukuran lingkaran dekor sama di ketiga frame Figma bila diukur dalam vw/vh
const DEKOR = [
  { left: '-15vw', top: '-10vh', ukuran: '55vw' },
  { left: '70vw', top: '65vh', ukuran: '50vw' },
  { left: '75vw', top: '-5vh', ukuran: '20vw' },
];

const JUDUL = 'Pilih jalur PTN dengan kepala dingin'.split(' ');
const POSE_MELAMBAI = ['/images/pathy/pathy-halo-melambai-1.svg', '/images/pathy/pathy-halo-melambai-2.svg'];

// Satu-satunya sumber durasi splash. CSS membacanya lewat --masuk, --progres, dan --keluar.
// Ritme: masuk 0–750 ms, progres 750–2550 ms, tahan di 100% sampai 2950 ms, pudar sampai 3500 ms.
const MASUK_MS = 750;
const PROGRES_MS = 1800;
const TAHAN_MS = 400;
const KELUAR_MS = 550;
const TAMPIL_MS = MASUK_MS + PROGRES_MS + TAHAN_MS;
// prefers-reduced-motion: tanpa animasi masuk, tampil diam lalu pudar singkat (total 1100 ms)
const REDUKSI_TAMPIL_MS = 850;
const REDUKSI_KELUAR_MS = 250;

const KUERI_REDUKSI = '(prefers-reduced-motion: reduce)';
const pantauReduksi = (ubah) => {
  const mq = window.matchMedia(KUERI_REDUKSI);
  mq.addEventListener('change', ubah);
  return () => mq.removeEventListener('change', ubah);
};
const bacaReduksi = () => window.matchMedia(KUERI_REDUKSI).matches;

export default function SplashScreen({ onSelesai, teksStatus = 'Memuat data peminat 2025 dan daya tampung 2026…' }) {
  const kurangiGerak = useSyncExternalStore(pantauReduksi, bacaReduksi, () => false);
  const tampilMs = kurangiGerak ? REDUKSI_TAMPIL_MS : TAMPIL_MS;
  const keluarMs = kurangiGerak ? REDUKSI_KELUAR_MS : KELUAR_MS;
  const [sedangKeluar, setSedangKeluar] = useState(false);
  const isiRef = useRef(null);
  const selesai = useEffectEvent(() => onSelesai?.());

  // Satu timer aktif per fase; cleanup membersihkannya saat fase berganti atau komponen dilepas.
  useEffect(() => {
    // Animasi CSS mulai sejak HTML tampil, sebelum hydration; kurangi waktu yang sudah lewat
    // supaya jeda tahan di 100% tetap 400 ms.
    const lewat = sedangKeluar ? 0 : (isiRef.current?.getAnimations?.()[0]?.currentTime ?? 0);
    const timer = setTimeout(
      () => (sedangKeluar ? selesai() : setSedangKeluar(true)),
      sedangKeluar ? keluarMs : Math.max(0, tampilMs - lewat)
    );
    return () => clearTimeout(timer);
  }, [sedangKeluar, tampilMs, keluarMs]);

  return (
    <div
      data-keluar={sedangKeluar}
      onClick={() => setSedangKeluar(true)}
      className="splash relative flex cursor-pointer min-h-dvh w-full flex-col items-center justify-center gap-5 overflow-hidden bg-[linear-gradient(122deg,#04409A_0%,#0266B0_71.429%)] px-4 select-none md:bg-[linear-gradient(133deg,#04409A_0%,#0266B0_71.429%)] lg:bg-[linear-gradient(155deg,#04409A_0%,#0266B0_71.429%)]"
      style={{ '--masuk': `${MASUK_MS}ms`, '--progres': `${PROGRES_MS}ms`, '--keluar': `${keluarMs}ms` }}
    >
      {DEKOR.map((d) => (
        <div
          key={d.left}
          aria-hidden="true"
          className="splash-dekor pointer-events-none absolute rounded-full bg-white/[0.07]"
          style={{ left: d.left, top: d.top, width: d.ukuran, height: d.ukuran }}
        />
      ))}

      <Image
        src="/images/splash/logo-unipath-putih.png"
        alt="UniPath"
        width={260}
        height={78}
        priority
        className="splash-logo relative z-10 h-[60px] w-[200px] object-contain md:h-[78px] md:w-[260px]"
      />

      <div className="splash-pathy relative z-10 h-[210px] md:h-[260px]">
        {POSE_MELAMBAI.map((src) => (
          <Image key={src} src={src} alt="" width={300} height={310} priority unoptimized className="h-full w-auto" />
        ))}
      </div>

      <h1
        className={`${fredoka.className} relative z-10 w-full max-w-[358px] text-center text-[24px] leading-normal text-balance text-white md:max-w-[560px] md:text-[32px]`}
      >
        {JUDUL.map((kata, i) => (
          <Fragment key={kata}>
            <span className="splash-kata" style={{ '--i': i }}>
              {kata}
            </span>{' '}
          </Fragment>
        ))}
      </h1>

      <div className="splash-bilah relative z-10 flex flex-col items-center gap-5">
        <div role="progressbar" aria-label="Memuat" className="h-[6px] w-[160px] overflow-hidden rounded-[3px] bg-white/25">
          <div ref={isiRef} className="splash-isi h-full rounded-[3px] bg-white" />
        </div>
        <p className="font-[family-name:var(--font-plus-jakarta)] text-[13px] leading-[18px] text-white">{teksStatus}</p>
      </div>
    </div>
  );
}
