'use client';

/*
 * Splash screen UniPath. Mengikuti frame Figma "00a Splash screen" (Mobile 390, Tablet 834,
 * Desktop 1440): gradasi biru, tiga lingkaran dekor, logo, maskot Pathy, judul, bilah
 * progres, dan teks status. Geraknya ada di splash-screen.css dan globals.css (pegas logo dan
 * animasi keluar); komponen ini hanya mengatur kapan splash keluar. Klik untuk melewati.
 */
import { Fragment, useEffect, useEffectEvent, useState } from 'react';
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

// Parameter kecepatan splash. 1 = bawaan (total 1550 ms), 0.5 = dua kali lebih lambat.
export const KECEPATAN_BAWAAN = 1;
const DASAR_TAMPIL_MS = 1200; // lama tampil pada kecepatan 1
const DASAR_KELUAR_MS = 350; // lama penutupan pada kecepatan 1
// Gerak di splash-screen.css dirancang untuk tampil 2400 ms; --tempo memadatkannya ke lama tampil.
const RANCANGAN_CSS_MS = 2400;

export default function SplashScreen({
  onSelesai,
  kecepatan = KECEPATAN_BAWAAN,
  durasiMs,
  durasiKeluarMs,
  teksStatus = 'Memuat data peminat 2025 dan daya tampung 2026…',
}) {
  const pengali = 1 / Math.max(0.25, Math.min(2, kecepatan));
  // durasiMs dan durasiKeluarMs, bila diberikan, menimpa hitungan dari kecepatan
  durasiMs ??= Math.round(DASAR_TAMPIL_MS * pengali);
  durasiKeluarMs ??= Math.round(DASAR_KELUAR_MS * pengali);
  const tempo = durasiMs / RANCANGAN_CSS_MS;
  const [sedangKeluar, setSedangKeluar] = useState(false);
  const selesai = useEffectEvent(() => onSelesai?.());

  useEffect(() => {
    const timer = setTimeout(
      () => (sedangKeluar ? selesai() : setSedangKeluar(true)),
      sedangKeluar ? durasiKeluarMs : durasiMs
    );
    return () => clearTimeout(timer);
  }, [sedangKeluar, durasiMs, durasiKeluarMs]);

  return (
    <div
      data-keluar={sedangKeluar}
      onClick={() => setSedangKeluar(true)}
      className="splash relative flex cursor-pointer min-h-dvh w-full flex-col items-center justify-center gap-5 overflow-hidden bg-[linear-gradient(122deg,#04409A_0%,#0266B0_71.429%)] px-4 select-none md:bg-[linear-gradient(133deg,#04409A_0%,#0266B0_71.429%)] lg:bg-[linear-gradient(155deg,#04409A_0%,#0266B0_71.429%)]"
      style={{ '--tempo': tempo, '--durasi': `${durasiMs}ms`, '--keluar': `${durasiKeluarMs}ms` }}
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
          <div className="splash-isi h-full rounded-[3px] bg-white" />
        </div>
        <p className="font-[family-name:var(--font-inter)] text-[13px] leading-[18px] text-white">{teksStatus}</p>
      </div>
    </div>
  );
}
