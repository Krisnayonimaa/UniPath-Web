import { recordDailyAggregate } from "@/lib/aggregates";
import { buildAiContext, jawabKonsulAi } from "@/lib/ai";
import { requireStudent } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { jsonError, jsonOk, jsonZodError } from "@/lib/http";
import { Portfolio, Profile } from "@/lib/models";
import { konsulSchema } from "@/lib/validasi/konsul";

export async function POST(request) {
  try {
    const { session, errorResponse } = await requireStudent();
    if (errorResponse) return errorResponse;

    const body = await request.json().catch(() => null);
    const parsed = konsulSchema.safeParse(body);
    if (!parsed.success) {
      return jsonZodError(parsed.error);
    }

    await connectDB();

    const [portfolio, profil] = await Promise.all([
      Portfolio.findOne({ user_id: session.uid }).lean(),
      Profile.findOne({ user_id: session.uid }).lean(),
    ]);

    const konteksAnonim = buildAiContext({ portfolio, profil });
    const sessionKey = parsed.data.session_chat_id || session.sid || session.uid;

    const hasilAi = await jawabKonsulAi({
      pertanyaan: parsed.data.pertanyaan,
      konteks: konteksAnonim,
      riwayat: parsed.data.riwayat,
      lampiran: parsed.data.lampiran || null,
      sessionId: sessionKey,
      userId: session.uid,
    });

    // Catat metrik agregat saja; isi chat tidak disimpan
    await recordDailyAggregate({
      panggilan_ai: 1,
      fallback_count: hasilAi.is_fallback ? 1 : 0,
      total_latensi_ms: hasilAi.latensi_ms || 0,
    });

    return jsonOk({
      jawaban: hasilAi.jawaban,
      mode: hasilAi.mode,
      badge: hasilAi.badge,
      is_fallback: hasilAi.is_fallback,
      alasan_fallback: hasilAi.alasan_fallback || null,
      model_digunakan: hasilAi.model_digunakan || null,
      sisa_pesan: hasilAi.sisa_pesan,
      batas_per_jam: hasilAi.batas_per_jam,
      sumber: hasilAi.sumber,
      label: "Perkiraan",
    });
  } catch (err) {
    console.error("[API /ai/konsul POST]", err);
    return jsonError("Gagal memproses konsultasi. Silakan coba lagi.", 500);
  }
}
