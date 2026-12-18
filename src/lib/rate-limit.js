import { isIP } from "node:net";
import { connectDB } from "./db.js";
import { RateLimit } from "./models/RateLimit.js";

// shortcut: Map in-memory hanya dipakai tanpa MONGODB_URI (unit test, dev offline); produksi selalu MongoDB.
const buckets = globalThis._unipathRateLimits || new Map();
globalThis._unipathRateLimits = buckets;

function checkMemory(key, limit, windowMs, now) {
  let entry = buckets.get(key);
  if (!entry || entry.resetAt <= now) {
    entry = { count: 0, resetAt: now + windowMs };
    buckets.set(key, entry);
  }
  entry.count += 1;
  return entry;
}

// autoIndex mati di produksi: unique key + TTL dibuat sekali per proses (idempoten bila sudah ada).
let indexesReady = null;

async function checkMongo(key, windowMs, now) {
  await connectDB();
  indexesReady ??= RateLimit.createIndexes().catch((err) => {
    indexesReady = null;
    console.error("[UniPath] Gagal membuat index rate_limits:", err?.message);
  });
  await indexesReady;
  const nowDate = new Date(now);
  const masihAktif = { $gt: ["$resetAt", nowDate] };
  // Satu update atomik: lanjutkan jendela aktif atau mulai jendela baru, tanpa race baca-lalu-tulis.
  const doc = await RateLimit.findOneAndUpdate(
    { key },
    [
      {
        $set: {
          count: { $cond: [masihAktif, { $add: ["$count", 1] }, 1] },
          resetAt: { $cond: [masihAktif, "$resetAt", new Date(now + windowMs)] },
        },
      },
    ],
    { upsert: true, returnDocument: "after", updatePipeline: true }
  ).lean();
  return { count: doc.count, resetAt: new Date(doc.resetAt).getTime() };
}

/**
 * Pemeriksa rate limit berbasis jendela tetap; dibagi antar-instance lewat MongoDB.
 */
export async function checkRateLimit(key, { limit = 10, windowMs = 60_000 } = {}) {
  const now = Date.now();
  const entry = process.env.MONGODB_URI
    ? await checkMongo(key, windowMs, now)
    : checkMemory(key, limit, windowMs, now);

  return {
    allowed: entry.count <= limit,
    count: entry.count,
    remaining: Math.max(0, limit - entry.count),
    resetAt: entry.resetAt,
  };
}

/**
 * Cek apakah kunci sudah mencapai batas tanpa menambah hitungan (untuk batas yang hanya menghitung kegagalan).
 */
export async function isRateLimited(key, limit) {
  const now = Date.now();
  if (!process.env.MONGODB_URI) {
    const entry = buckets.get(key);
    return Boolean(entry && entry.resetAt > now && entry.count >= limit);
  }
  await connectDB();
  const doc = await RateLimit.findOne({ key, resetAt: { $gt: new Date(now) } })
    .select("count")
    .lean();
  return Boolean(doc && doc.count >= limit);
}

export function resetRateLimit(key) {
  buckets.delete(key);
}

/**
 * Proxy tepercaya menimpa X-Real-IP. Port upstream harus privat.
 * X-Forwarded-For tidak dipakai karena rantainya dapat memuat nilai kiriman klien.
 */
export function getClientIp(request, fallback = "anon") {
  const ip = request.headers.get("x-real-ip")?.trim();
  return ip && isIP(ip) ? ip : fallback;
}
