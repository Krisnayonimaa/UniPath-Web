import { cacheLife, cacheTag } from "next/cache";
import { connection } from "next/server";
import { connectDB } from "./db.js";
import { Prodi, RoadmapLangkah } from "./models/index.js";

// Field yang tidak dibaca tampilan mana pun; perhitungan zona memakai getCachedZoneData (lengkap).
const FIELD_TIDAK_DIKIRIM =
  "-created_at -updated_at -__v -status_data -riwayat -skema_mandiri";

const polos = (item) => ({ ...item, _id: item._id.toString() });

export async function getCachedProdiList() {
  "use cache";
  cacheLife("hours");
  cacheTag("prodi");

  await connectDB();
  const prodi = await Prodi.find({}).select(FIELD_TIDAK_DIKIRIM).sort({ ptn: 1, nama_prodi: 1 }).lean();
  return prodi.map(polos);
}

export async function getCachedRoadmap() {
  "use cache";
  cacheLife("hours");
  cacheTag("prodi");

  await connectDB();
  const roadmap = await RoadmapLangkah.find({}).sort({ jalur: 1, ptn: 1, urutan: 1 }).lean();
  return roadmap.map(polos);
}

/**
 * Untuk halaman server. Bila MONGODB_URI ada saat build (Vercel), daftar prodi ikut di-prerender
 * dan diperbarui lewat cacheLife/tag "prodi", jadi akses pertama tidak menunggu cold start + Atlas.
 * Tanpa MONGODB_URI (`docker build`) atau saat DB gagal ketika prerender, ditunda ke waktu request.
 * null jika DB gagal saat request.
 */
export async function ambilProdiSaatRequest(asal) {
  if (!process.env.MONGODB_URI) await connection();
  try {
    return await getCachedProdiList();
  } catch (err) {
    // Saat prerender, connection() menunda bagian ini ke waktu request: jangan bekukan halaman kosong.
    await connection();
    console.error(`[${asal}] Gagal memuat data prodi:`, err?.message);
    return null;
  }
}
