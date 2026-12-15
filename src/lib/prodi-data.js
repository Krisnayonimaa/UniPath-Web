import { cacheLife, cacheTag } from "next/cache";
import { connectDB } from "./db.js";
import { Prodi, RoadmapLangkah } from "./models/index.js";

// Field yang tidak dibaca tampilan mana pun; perhitungan zona memakai getCachedZoneData (lengkap).
const FIELD_TIDAK_DIKIRIM =
  "-created_at -updated_at -__v -status_data -riwayat -skema_mandiri";

/** Daftar prodi + roadmap publik; sama untuk semua pengunjung, dibersihkan lewat revalidateTag("prodi"). */
export async function getCachedProdiList() {
  "use cache";
  cacheLife("hours");
  cacheTag("prodi");

  await connectDB();
  const [prodi, roadmap] = await Promise.all([
    Prodi.find({}).select(FIELD_TIDAK_DIKIRIM).sort({ ptn: 1, nama_prodi: 1 }).lean(),
    RoadmapLangkah.find({}).sort({ jalur: 1, ptn: 1, urutan: 1 }).lean(),
  ]);

  const polos = (item) => ({ ...item, _id: item._id.toString() });
  return { prodi: prodi.map(polos), roadmap: roadmap.map(polos) };
}
