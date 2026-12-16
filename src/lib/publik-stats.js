import { cacheLife } from 'next/cache';
import { connectDB } from './db.js';
import { User } from './models/index.js';

const QUERY_TIMEOUT_MS = 1500;

/**
 * Mengambil hitungan agregat non-PII jumlah siswa terdaftar dengan cache Next.js,
 * batas tunggu keras 1.5 detik, dan fallback null jika database tidak terjangkau.
 */
export async function getPublikStats() {
  'use cache';
  cacheLife('minutes');

  if (!process.env.MONGODB_URI) {
    return { totalSiswa: null };
  }

  let timer;
  try {
    const queryPromise = connectDB().then(() =>
      User.countDocuments({ role: 'student' }).maxTimeMS(1200)
    );
    const timeoutPromise = new Promise((_, reject) => {
      timer = setTimeout(() => reject(new Error('publik_stats_timeout')), QUERY_TIMEOUT_MS);
    });

    const count = await Promise.race([queryPromise, timeoutPromise]);
    return { totalSiswa: Number.isFinite(Number(count)) ? Number(count) : null };
  } catch {
    return { totalSiswa: null };
  } finally {
    if (timer) clearTimeout(timer);
  }
}
