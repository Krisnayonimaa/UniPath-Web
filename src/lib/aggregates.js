import { AiUsageAggregate } from "./models/index.js";

function todayKey() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Makassar",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

/**
 * Mencatat metrik agregat harian anonim tanpa data pribadi siswa.
 */
export async function recordDailyAggregate(incFields = {}) {
  try {
    await AiUsageAggregate.updateOne(
      { tanggal: todayKey() },
      { $inc: incFields },
      { upsert: true }
    );
  } catch (err) {
    console.error("[UniPath] Gagal mencatat agregat harian:", err?.message);
  }
}
