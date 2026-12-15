import { connectDB } from "@/lib/db";
import { handleRouteError, jsonError, jsonOk, jsonZodError } from "@/lib/http";
import { AturanJalur, MapelPendukungTka, Prodi } from "@/lib/models";
import { checkRateLimit } from "@/lib/rate-limit";
import { buildPreviewProfil, zonePreviewSchema } from "@/lib/validasi/preview";
import { DEFAULT_ATURAN_JALUR, hitungStrategiZona } from "@/lib/zona";

export async function POST(request) {
  try {
    const ipHeader =
      request.headers.get("x-real-ip") ||
      request.headers.get("x-vercel-forwarded-for")?.split(",").pop()?.trim() ||
      "anon";

    const rl = checkRateLimit(`zone-preview:${ipHeader}`, {
      limit: 60,
      windowMs: 60_000,
    });
    if (!rl.allowed) {
      return jsonError(
        "Terlalu banyak permintaan simulasi. Tunggu sebentar lalu coba lagi.",
        429
      );
    }

    const body = await request.json().catch(() => null);
    const parsed = zonePreviewSchema.safeParse(body);
    if (!parsed.success) {
      return jsonZodError(parsed.error);
    }

    await connectDB();

    const [daftarProdi, petaMapelTka, aturanDb] = await Promise.all([
      Prodi.find({}).lean(),
      MapelPendukungTka.find({}).lean(),
      AturanJalur.findOne({ kode: "default_2026" }).lean(),
    ]);

    const umum = parsed.data.pilihan_prodi || [];
    const pilihan = {
      pilihan_snbp: parsed.data.pilihan_snbp ?? umum.slice(0, 2),
      pilihan_snbt: parsed.data.pilihan_snbt ?? umum,
      pilihan_mandiri: parsed.data.pilihan_mandiri ?? [],
    };

    const hasilKalkulasi = hitungStrategiZona({
      profil: buildPreviewProfil(parsed.data),
      pilihan,
      daftarProdi,
      petaMapelTka,
      aturan: aturanDb || DEFAULT_ATURAN_JALUR,
      simulasi_lolos_snbp: parsed.data.simulasi_lolos_snbp,
    });

    return jsonOk({
      mode: "preview",
      catatan_privasi: "Simulasi cepat tanpa penyimpanan data pribadi.",
      ...hasilKalkulasi,
    });
  } catch (err) {
    return handleRouteError(
      "[API /zone/preview POST]",
      err,
      "Gagal menghitung perkiraan zona. Silakan coba lagi."
    );
  }
}
