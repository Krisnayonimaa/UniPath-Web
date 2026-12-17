import { recordDailyAggregate } from "@/lib/aggregates";
import { buildAiContext, jawabKonsulAi } from "@/lib/ai";
import { requireStudent } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { jsonError, jsonOk, jsonZodError } from "@/lib/http";
import { Portfolio, Profile } from "@/lib/models";
import { samarkanIdentitas } from "@/lib/ai/pii-filter";
import { konsulSchema } from "@/lib/validasi/konsul";

export async function POST(request) {
  try {
    const { session, user, errorResponse } = await requireStudent();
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

    // Filter regex di lib/ai tidak mengenal nama; samarkan nama milik user ini sendiri (nama sekolah tidak disimpan di akun).
    const identitas = [user?.username];
    const samarkan = (teks) => samarkanIdentitas(teks, identitas);
    const lampiran = parsed.data.lampiran
      ? {
          ...parsed.data.lampiran,
          nama: samarkan(parsed.data.lampiran.nama),
          teks_ekstrak: samarkan(parsed.data.lampiran.teks_ekstrak),
        }
      : null;

    const hasilAi = await jawabKonsulAi({
      pertanyaan: samarkan(parsed.data.pertanyaan),
      konteks: konteksAnonim,
      riwayat: (parsed.data.riwayat || []).map((item) => ({ ...item, content: samarkan(item.content) })),
      lampiran,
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
