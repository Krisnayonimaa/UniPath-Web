import { AiUsageAggregate } from "./models/index.js";

function todayKey() {
  return new Date().toISOString().slice(0, 10);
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
