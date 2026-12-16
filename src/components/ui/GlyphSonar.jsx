'use client';

/*
 * Medan glif yang disapu ping sonar: tiap ping merambat dari satu titik dan menyalakan
 * gugusan glif yang hanyut pelan (shoal). Gagasan mengikuti "Glyph Sonar" (React Bits Pro),
 * ditulis ulang dengan canvas 2D tanpa pustaka tambahan. Bila pengguna memilih gerak
 * dikurangi, medan digambar satu kali tanpa animasi.
 */
import { useEffect, useRef } from 'react';
import { cn } from '@/lib/utils';

const GLIF = ['+', '·', '×', '○', '°'];
const SEL = 26; // jarak antar glif (px)
const JUMLAH_SHOAL = 4;
const JEDA_PING_MS = 1300;
const SAPU_MS = 2100;
const LEBAR_RING = 70;

const halus = (x) => {
  const t = Math.min(1, Math.max(0, x));
  return t * t * (3 - 2 * t);
};
// Acak deterministik 0..1 dari bilangan bulat, agar susunan glif stabil antar render
const acak = (n) => ((Math.imul(n + 1, 2654435761) ^ (n << 13)) >>> 0) / 4294967296;

export default function GlyphSonar({ className, originX = 0.5, originY = 0.46 }) {
  const ref = useRef(null);

  useEffect(() => {
    const kanvas = ref.current;
    const ctx = kanvas?.getContext('2d');
    if (!ctx) return undefined;
    const diam = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    let lebar = 0;
    let tinggi = 0;
    let dpr = 1;
    let kolom = 0;
    let baris = 0;
    let rangka = 0;
    let shoal = [];

    function ukur() {
      const r = kanvas.getBoundingClientRect();
      dpr = Math.min(2, window.devicePixelRatio || 1);
      lebar = r.width;
      tinggi = r.height;
      kanvas.width = Math.round(lebar * dpr);
      kanvas.height = Math.round(tinggi * dpr);
      kolom = Math.ceil(lebar / SEL) + 1;
      baris = Math.ceil(tinggi / SEL) + 1;
      const radius = Math.max(110, Math.min(lebar, tinggi) * 0.22);
      shoal = Array.from({ length: JUMLAH_SHOAL }, (_, i) => ({
        x: acak(i * 11) * lebar,
        y: acak(i * 11 + 1) * tinggi,
        vx: (acak(i * 11 + 2) - 0.5) * 48,
        vy: (acak(i * 11 + 3) - 0.5) * 32,
        r: radius * (0.8 + acak(i * 11 + 4) * 0.5),
      }));
    }

    function gambar(t) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, lebar, tinggi);
      ctx.font = '500 15px ui-monospace, SFMono-Regular, Menlo, monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      const gugus = shoal.map((s) => ({
        x: (((s.x + (s.vx * t) / 1000) % lebar) + lebar) % lebar,
        y: (((s.y + (s.vy * t) / 1000) % tinggi) + tinggi) % tinggi,
        r: s.r,
      }));
      const ox = lebar * originX;
      const oy = tinggi * originY;
      const rMaks = Math.hypot(Math.max(ox, lebar - ox), Math.max(oy, tinggi - oy)) + LEBAR_RING;
      const ping = [];
      for (let k = Math.floor(t / JEDA_PING_MS); k >= 0 && t - k * JEDA_PING_MS <= SAPU_MS; k--) {
        const maju = (t - k * JEDA_PING_MS) / SAPU_MS;
        ping.push({ r: maju * rMaks, redup: 1 - maju * 0.6 });
      }

      for (let b = 0; b < baris; b++) {
        for (let c = 0; c < kolom; c++) {
          const i = b * kolom + c;
          const x = c * SEL + (acak(i) - 0.5) * 6;
          const y = b * SEL + (acak(i + 5000) - 0.5) * 6;
          let ada = 0;
          for (const g of gugus) ada = Math.max(ada, halus(1 - Math.hypot(x - g.x, y - g.y) / g.r));
          const jarak = Math.hypot(x - ox, y - oy);
          let nyala = 0;
          for (const p of ping) nyala = Math.max(nyala, Math.exp(-(((jarak - p.r) / LEBAR_RING) ** 2)) * p.redup);
          ctx.globalAlpha = Math.min(0.95, 0.09 + 0.22 * ada + nyala * (0.14 + 0.7 * ada));
          ctx.fillStyle = nyala * ada > 0.3 ? '#7CC8FF' : '#FFFFFF';
          ctx.fillText(GLIF[Math.floor(acak(i + 9000) * GLIF.length)], x, y);
        }
      }
      ctx.globalAlpha = 1;
    }

    ukur();
    const pengamat = new ResizeObserver(() => {
      ukur();
      if (diam) gambar(1200);
    });
    pengamat.observe(kanvas);

    if (diam) {
      gambar(1200);
    } else {
      const mulai = performance.now();
      const putar = (sekarang) => {
        gambar(sekarang - mulai);
        rangka = requestAnimationFrame(putar);
      };
      rangka = requestAnimationFrame(putar);
    }

    return () => {
      cancelAnimationFrame(rangka);
      pengamat.disconnect();
    };
  }, [originX, originY]);

  return <canvas ref={ref} aria-hidden="true" className={cn('pointer-events-none absolute inset-0 size-full', className)} />;
}
