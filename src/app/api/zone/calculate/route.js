import { recordDailyAggregate } from "@/lib/aggregates";
import { requireStudent } from "@/lib/auth";
import { jsonError, jsonOk, jsonZodError } from "@/lib/http";
import { checkRateLimit } from "@/lib/rate-limit";
import { Portfolio, Profile } from "@/lib/models";
import { getCachedZoneData } from "@/lib/zone-data";
import { zoneCalculateSchema } from "@/lib/validasi/portfolio";
import { DEFAULT_ATURAN_JALUR, hitungStrategiZona } from "@/lib/zona";
import { pesanBlokirSnbt } from "@/lib/zona/validator";

export async function POST(request) {
  try {
    const { session, errorResponse } = await requireStudent();
    if (errorResponse) return errorResponse;

    const rate = await checkRateLimit(`zone-calc:${session.uid}`, { limit: 30, windowMs: 60 * 1000 });
    if (!rate.allowed) {
      return jsonError("Terlalu banyak permintaan. Tunggu sebentar lalu coba lagi.", 429);
    }

    const body = await request.json().catch(() => null);
    const parsed = zoneCalculateSchema.safeParse(body);
    if (!parsed.success) {
      return jsonZodError(parsed.error);
    }

    const [savedProfile, { daftarProdi, petaMapelTka, aturanDb }] =
      await Promise.all([
        Profile.findOne({ user_id: session.uid }).lean(),
        getCachedZoneData(),
      ]);

    const profilEfektif = parsed.data.profil_override
      ? { ...(savedProfile || {}), ...parsed.data.profil_override }
      : savedProfile || {};

    const aturan = aturanDb || DEFAULT_ATURAN_JALUR;
    const pilihan = {
      pilihan_snbp: parsed.data.pilihan_snbp,
      pilihan_snbt: parsed.data.pilihan_snbt,
      pilihan_mandiri: parsed.data.pilihan_mandiri,
    };

    const hasilKalkulasi = hitungStrategiZona({
      profil: profilEfektif,
      pilihan,
      daftarProdi,
      petaMapelTka,
      aturan,
      simulasi_lolos_snbp: parsed.data.simulasi_lolos_snbp,
    });

    const pesanSnbt = pesanBlokirSnbt(hasilKalkulasi.validasi?.snbt);
    if (pesanSnbt && !parsed.data.simulasi_lolos_snbp) {
      return jsonError(pesanSnbt, 400);
    }

    const inc = { simulasi_f3: parsed.data.simulasi_lolos_snbp ? 1 : 0 };
    if (pilihan.pilihan_snbp.length > 0) inc.simulasi_snbp = 1;
    if (pilihan.pilihan_snbt.length > 0) inc.simulasi_snbt = 1;
    if (pilihan.pilihan_mandiri.length > 0) inc.simulasi_mandiri = 1;
    // Dua tulisan independen: jalankan bersamaan agar tidak menunggu dua round-trip ke Atlas.
    await Promise.all([
      // Hasil simulasi "lolos SNBP" (F3) hanya dikembalikan, tidak disimpan sebagai hasil zona asli.
      !parsed.data.simulasi_lolos_snbp &&
        Portfolio.findOneAndUpdate(
          { user_id: session.uid },
          {
            $set: {
              user_id: session.uid,
              pilihan_snbp: pilihan.pilihan_snbp,
              pilihan_snbt: pilihan.pilihan_snbt,
              pilihan_mandiri: pilihan.pilihan_mandiri,
              hasil_zona: hasilKalkulasi,
              hasil_validasi: hasilKalkulasi.validasi,
              skenario_f3: hasilKalkulasi.skenario_f3,
            },
          },
          { upsert: true, returnDocument: "after" }
        ),
      recordDailyAggregate(inc),
    ]);

    return jsonOk(hasilKalkulasi);
  } catch (err) {
    console.error("[API /zone/calculate POST]", err);
    return jsonError(
      "Gagal menghitung zona kesiapan. Silakan coba lagi.",
      500
    );
  }
}
