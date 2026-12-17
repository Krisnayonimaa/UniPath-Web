import crypto from "node:crypto";
import { recordDailyAggregate } from "@/lib/aggregates";
import { requireStudent } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { jsonError, jsonOk, jsonZodError } from "@/lib/http";
import { ShareLink } from "@/lib/models";
import { checkRateLimit } from "@/lib/rate-limit";
import { shareParentCreateSchema } from "@/lib/validasi/share";

export async function POST(request) {
  try {
    const { session, errorResponse } = await requireStudent();
    if (errorResponse) return errorResponse;

    const rate = await checkRateLimit(`share-parent:${session.uid}`, { limit: 10, windowMs: 60 * 60 * 1000 });
    if (!rate.allowed) {
      return jsonError("Terlalu banyak permintaan. Tunggu sebentar lalu coba lagi.", 429);
    }

    const body = await request.json().catch(() => ({}));
    const parsed = shareParentCreateSchema.safeParse(body);
    if (!parsed.success) {
      return jsonZodError(parsed.error);
    }

    await connectDB();

    // Cabut tautan aktif sebelumnya agar hanya satu tautan aktif sekaligus
    await ShareLink.updateMany(
      { user_id: session.uid, is_revoked: false },
      { $set: { is_revoked: true } }
    );

    const token_acak = crypto.randomBytes(16).toString("hex"); // 32 char hex
    const kedaluwarsa_at = new Date(
      Date.now() + parsed.data.masa_aktif_hari * 24 * 60 * 60 * 1000
    );

    const created = await ShareLink.create({
      user_id: session.uid,
      token_acak,
      bagian_dibagikan: parsed.data.bagian_dibagikan,
      is_revoked: false,
      kedaluwarsa_at,
    });

    await recordDailyAggregate({ share_parent_created: 1 });

    return jsonOk(
      {
        token: created.token_acak,
        url: `/ortu/${created.token_acak}`,
        bagian_dibagikan: created.bagian_dibagikan,
        kedaluwarsa_at: created.kedaluwarsa_at,
      },
      201
    );
  } catch (err) {
    console.error("[API /share-parent POST]", err);
    return jsonError("Gagal membuat tautan orang tua.", 500);
  }
}

export async function DELETE() {
  try {
    const { session, errorResponse } = await requireStudent();
    if (errorResponse) return errorResponse;

    const rate = await checkRateLimit(`share-parent-delete:${session.uid}`, { limit: 30, windowMs: 60 * 60 * 1000 });
    if (!rate.allowed) {
      return jsonError("Terlalu banyak permintaan. Tunggu sebentar lalu coba lagi.", 429);
    }

    await connectDB();

    const result = await ShareLink.updateMany(
      { user_id: session.uid, is_revoked: false },
      { $set: { is_revoked: true } }
    );

    return jsonOk({
      message: "Tautan ringkasan orang tua telah dicabut.",
      jumlah_dicabut: result.modifiedCount || 0,
    });
  } catch (err) {
    console.error("[API /share-parent DELETE]", err);
    return jsonError("Gagal mencabut tautan orang tua.", 500);
  }
}
