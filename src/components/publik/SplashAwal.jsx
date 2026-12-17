'use client';

/*
 * Menampilkan SplashScreen sekali per sesi tab di atas beranda. Overlay ikut dirender di
 * server supaya tidak ada kedipan beranda sebelum splash. Muat ulang (Ctrl+R) di tab yang sama
 * tidak memutarnya lagi: skrip di layout.js menandai <html> sebelum layar digambar, jadi tidak
 * ada kedipan biru. Tab baru memutarnya lagi. Tanpa JavaScript, <noscript> menyembunyikannya.
 */
import { useEffect, useState, useSyncExternalStore } from 'react';
import SplashScreen from '@/components/SplashScreen';

const KUNCI = 'unipath-splash-dilihat';

const diamBerlangganan = () => () => {};
const sudahDilihat = () => {
  try {
    return sessionStorage.getItem(KUNCI) === '1';
  } catch {
    return false;
  }
};

export default function SplashAwal() {
  const sudah = useSyncExternalStore(diamBerlangganan, sudahDilihat, () => false);
  const [selesai, setSelesai] = useState(false);
  const tampil = !sudah && !selesai;

  useEffect(() => {
    document.body.style.overflow = tampil ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [tampil]);

  if (!tampil) return null;

  return (
    <div id="splash-awal" className="fixed inset-0 z-[100]">
      <noscript>
        <style>{'#splash-awal{display:none}'}</style>
      </noscript>
      <SplashScreen
        onSelesai={() => {
          try {
            sessionStorage.setItem(KUNCI, '1');
          } catch {}
          setSelesai(true);
        }}
      />
    </div>
  );
}
