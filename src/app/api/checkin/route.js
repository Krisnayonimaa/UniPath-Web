import { requireStudent } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { handleRouteError, jsonError, jsonOk, jsonZodError } from "@/lib/http";
import { checkRateLimit } from "@/lib/rate-limit";
import { Checkin } from "@/lib/models";
import { checkinSchema } from "@/lib/validasi/checkin";

const PESAN_DUKUNGAN_TENANG =
  "Jika keputusan memilih jurusan terasa menekan, kamu bisa bercerita dengan guru BK, orang tua, atau orang yang kamu percaya. Kamu juga dapat membagikan ringkasan rencana lewat tautan orang tua.";

export async function GET() {
  try {
    const { session, errorResponse } = await requireStudent();
    if (errorResponse) return errorResponse;

    await connectDB();

    const list = await Checkin.find({ user_id: session.uid })
      .sort({ created_at: -1 })
      .limit(200)
      .lean();
    // Grafik tren butuh check-in SEBELUM pertama sebagai titik awal, walau sudah terpotong batas 200.
    if (list.length === 200 && !list.some((c) => c.tahap === "SEBELUM")) {
      const awal = await Checkin.findOne({ user_id: session.uid, tahap: "SEBELUM" })
        .sort({ created_at: 1 })
        .lean();
      if (awal) list.push(awal);
    }

    const terakhir = list[0] || null;
    return jsonOk({
      catatan: "Bukan alat diagnosis.",
      data: list,
      butuh_dukungan_tenang: Boolean(
        terakhir && terakhir.tekanan_lingkungan >= 4
      ),
      pesan_dukungan:
        terakhir && terakhir.tekanan_lingkungan >= 4
          ? PESAN_DUKUNGAN_TENANG
          : null,
    });
  } catch (err) {
    return handleRouteError(
      "[API /checkin GET]",
      err,
      "Gagal mengambil riwayat check-in."
    );
  }
}

export async function POST(request) {
  try {
    const { session, errorResponse } = await requireStudent();
    if (errorResponse) return errorResponse;

    const rate = await checkRateLimit(`checkin:${session.uid}`, { limit: 20, windowMs: 60 * 60 * 1000 });
    if (!rate.allowed) {
      return jsonError("Terlalu banyak permintaan. Tunggu sebentar lalu coba lagi.", 429);
    }

    const body = await request.json().catch(() => null);
    const parsed = checkinSchema.safeParse(body);
    if (!parsed.success) {
      return jsonZodError(parsed.error);
    }

    await connectDB();

    const created = await Checkin.create({
      user_id: session.uid,
      tahap: parsed.data.tahap,
      kejelasan_arah: parsed.data.kejelasan_arah,
      tekanan_lingkungan: parsed.data.tekanan_lingkungan,
      kesiapan_memutuskan: parsed.data.kesiapan_memutuskan,
    });

    const butuhDukungan = created.tekanan_lingkungan >= 4;

    return jsonOk(
      {
        catatan: "Bukan alat diagnosis.",
        checkin: created,
        butuh_dukungan_tenang: butuhDukungan,
        pesan_dukungan: butuhDukungan ? PESAN_DUKUNGAN_TENANG : null,
      },
      201
    );
  } catch (err) {
    return handleRouteError(
      "[API /checkin POST]",
      err,
      "Gagal menyimpan check-in. Silakan coba lagi."
    );
  }
}
