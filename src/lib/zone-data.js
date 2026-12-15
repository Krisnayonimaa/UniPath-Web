import { cacheLife, cacheTag } from "next/cache";
import { connectDB } from "./db.js";
import { AturanJalur, MapelPendukungTka, Prodi } from "./models/index.js";

/** Data publik yang sama untuk semua perhitungan zona; hasil zona pengguna tidak di-cache. */
export async function getCachedZoneData() {
  "use cache";
  cacheLife("hours");
  cacheTag("prodi");

  await connectDB();
  const [daftarProdi, petaMapelTka, aturanDb] = await Promise.all([
    Prodi.find({}).lean(),
    MapelPendukungTka.find({}).lean(),
    AturanJalur.findOne({ kode: "default_2026" }).lean(),
  ]);

  const polos = (item) => ({ ...item, _id: item._id.toString() });
  return {
    daftarProdi: daftarProdi.map(polos),
    petaMapelTka: petaMapelTka.map(polos),
    aturanDb: aturanDb ? polos(aturanDb) : null,
  };
}
