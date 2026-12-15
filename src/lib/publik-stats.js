import { connectDB } from './db.js';
import { User } from './models/index.js';

const CACHE_TTL_MS = 5 * 60 * 1000;
const QUERY_TIMEOUT_MS = 1500;

function getCacheStore() {
  if (!globalThis._unipathPublikStats) {
    globalThis._unipathPublikStats = { value: null, expiresAt: 0 };
  }
  return globalThis._unipathPublikStats;
}

/**
 * Mengambil hitungan agregat non-PII jumlah siswa terdaftar dengan cache 5 menit,
 * batas tunggu keras 1.5 detik, dan fallback null jika database tidak terjangkau.
 */
export async function getPublikStats() {
  const store = getCacheStore();
  const now = Date.now();
  if (store.value && now < store.expiresAt) {
    return store.value;
  }

  if (!process.env.MONGODB_URI) {
    return { totalSiswa: null };
  }

  let timer;
  try {
    const queryPromise = connectDB().then(() =>
      User.countDocuments({ role: 'siswa' }).maxTimeMS(1200)
    );
    const timeoutPromise = new Promise((_, reject) => {
      timer = setTimeout(() => reject(new Error('publik_stats_timeout')), QUERY_TIMEOUT_MS);
    });

    const count = await Promise.race([queryPromise, timeoutPromise]);
    const result = { totalSiswa: Number.isFinite(Number(count)) ? Number(count) : null };
    store.value = result;
    store.expiresAt = now + CACHE_TTL_MS;
    return result;
  } catch {
    return { totalSiswa: null };
  } finally {
    if (timer) clearTimeout(timer);
  }
}
