import { handleRouteError, jsonOk } from "@/lib/http";
import { getCachedProdiList, getCachedRoadmap } from "@/lib/prodi-data";

// Data publik tanpa sesi: aman disimpan di CDN. Galat tidak ikut di-cache.
function cacheCdn(res) {
  res.headers.set(
    "Cache-Control",
    "public, s-maxage=3600, stale-while-revalidate=86400"
  );
  return res;
}

const TTL_MS = 60 * 60 * 1000;
const BATAS_TUNGGU_MS = 8000;
const memori = new Map();

/**
 * Cache memori server 1 jam. Saat DB gagal, data terakhir tetap dilayani.
 * shortcut: perubahan dari admin baru terlihat di API ini setelah TTL habis (sama dengan s-maxage CDN);
 * kosongkan `memori` dari rute admin bila perlu langsung terlihat.
 */
async function dariMemori(kunci, muat) {
  const tersimpan = memori.get(kunci);
  if (tersimpan && Date.now() - tersimpan.waktu < TTL_MS) return tersimpan.data;

  let timer;
  try {
    const data = await Promise.race([
      muat(),
      new Promise((_, tolak) => {
        timer = setTimeout(() => tolak(new Error("Database tidak menjawab tepat waktu.")), BATAS_TUNGGU_MS);
      }),
    ]);
    // Daftar kosong berarti seed belum jalan; jangan dikunci selama 1 jam.
    if (data.length > 0) memori.set(kunci, { data, waktu: Date.now() });
    return data;
  } catch (err) {
    if (!tersimpan) throw err;
    console.error(`[API /prodi GET] Memakai data terakhir untuk ${kunci}:`, err?.message);
    return tersimpan.data;
  } finally {
    clearTimeout(timer);
  }
}

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const ptn = searchParams.get("ptn")?.trim();
    const jenjang = searchParams.get("jenjang")?.trim();
    const rumpun = searchParams.get("rumpun")?.trim();
    const q = searchParams.get("q")?.trim().toLowerCase();
    const includeRoadmap = searchParams.get("roadmap") === "1";

    // RoadmapView hanya membaca roadmap; jangan ikut kirim 133 prodi.
    if (includeRoadmap) {
      return cacheCdn(jsonOk({ roadmap: await dariMemori("roadmap", getCachedRoadmap) }));
    }
    let list = await dariMemori("prodi", getCachedProdiList);

    if (ptn) {
      list = list.filter((p) => p.ptn.toLowerCase() === ptn.toLowerCase());
    }
    if (jenjang) {
      list = list.filter(
        (p) => p.jenjang.toLowerCase() === jenjang.toLowerCase()
      );
    }
    if (rumpun) {
      list = list.filter((p) =>
        p.rumpun?.toLowerCase().includes(rumpun.toLowerCase())
      );
    }
    if (q) {
      list = list.filter(
        (p) =>
          p.nama_prodi?.toLowerCase().includes(q) ||
          p.ptn?.toLowerCase().includes(q) ||
          p.rumpun?.toLowerCase().includes(q)
      );
    }

    return cacheCdn(
      jsonOk({
        total: list.length,
        sumber: "SNPMB (peminat 2025, daya tampung 2026)",
        tahun: 2026,
        data: list,
      })
    );
  } catch (err) {
    return handleRouteError(
      "[API /prodi GET]",
      err,
      "Gagal memuat daftar prodi. Silakan coba lagi."
    );
  }
}
