import { requireAdmin } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { handleRouteError, jsonOk } from "@/lib/http";
import {
  AiUsageAggregate,
  Checkin,
  Portfolio,
  ShareLink,
  User,
} from "@/lib/models";

function round2(val) {
  return typeof val === "number" ? Number(val.toFixed(2)) : null;
}

export async function GET() {
  try {
    const { errorResponse } = await requireAdmin();
    if (errorResponse) return errorResponse;

    await connectDB();

    const [
      totalSiswa,
      totalConsentF7,
      totalPortofolio,
      totalShareLinkAktif,
      checkinAgg,
      aiHarian,
    ] = await Promise.all([
      User.countDocuments({ role: "student" }),
      User.countDocuments({ role: "student", consent_f7_at: { $ne: null } }),
      Portfolio.countDocuments({}),
      ShareLink.countDocuments({
        is_revoked: false,
        kedaluwarsa_at: { $gte: new Date() },
      }),
      Checkin.aggregate([
        {
          $group: {
            _id: "$tahap",
            jumlah: { $sum: 1 },
            avg_kejelasan_arah: { $avg: "$kejelasan_arah" },
            avg_tekanan_lingkungan: { $avg: "$tekanan_lingkungan" },
            avg_kesiapan_memutuskan: { $avg: "$kesiapan_memutuskan" },
          },
        },
      ]),
      AiUsageAggregate.find({})
        .sort({ tanggal: -1 })
        .limit(30)
        .lean(),
    ]);

    const sebelum = checkinAgg.find((c) => c._id === "SEBELUM") || null;
    const sesudah = checkinAgg.find((c) => c._id === "SESUDAH") || null;

    const delta =
      sebelum && sesudah
        ? {
            kejelasan_arah: round2(
              sesudah.avg_kejelasan_arah - sebelum.avg_kejelasan_arah
            ),
            tekanan_lingkungan: round2(
              sesudah.avg_tekanan_lingkungan - sebelum.avg_tekanan_lingkungan
            ),
            kesiapan_memutuskan: round2(
              sesudah.avg_kesiapan_memutuskan - sebelum.avg_kesiapan_memutuskan
            ),
          }
        : null;

    const totalAi = aiHarian.reduce(
      (acc, row) => {
        acc.panggilan_ai += row.panggilan_ai || 0;
        acc.fallback_count += row.fallback_count || 0;
        acc.total_latensi_ms += row.total_latensi_ms || 0;
        acc.simulasi_snbp += row.simulasi_snbp || 0;
        acc.simulasi_snbt += row.simulasi_snbt || 0;
        acc.simulasi_mandiri += row.simulasi_mandiri || 0;
        acc.simulasi_f3 += row.simulasi_f3 || 0;
        acc.share_parent_created += row.share_parent_created || 0;
        return acc;
      },
      {
        panggilan_ai: 0,
        fallback_count: 0,
        total_latensi_ms: 0,
        simulasi_snbp: 0,
        simulasi_snbt: 0,
        simulasi_mandiri: 0,
        simulasi_f3: 0,
        share_parent_created: 0,
      }
    );

    return jsonOk({
      privasi: "Agregat anonim saja, tanpa data individu siswa.",
      pengguna: {
        total_siswa: totalSiswa,
        total_consent_f7: totalConsentF7,
        total_portofolio: totalPortofolio,
        tautan_orang_tua_aktif: totalShareLinkAktif,
      },
      checkin_agregat: {
        sebelum: sebelum
          ? {
              jumlah: sebelum.jumlah,
              avg_kejelasan_arah: round2(sebelum.avg_kejelasan_arah),
              avg_tekanan_lingkungan: round2(sebelum.avg_tekanan_lingkungan),
              avg_kesiapan_memutuskan: round2(sebelum.avg_kesiapan_memutuskan),
            }
          : null,
        sesudah: sesudah
          ? {
              jumlah: sesudah.jumlah,
              avg_kejelasan_arah: round2(sesudah.avg_kejelasan_arah),
              avg_tekanan_lingkungan: round2(sesudah.avg_tekanan_lingkungan),
              avg_kesiapan_memutuskan: round2(sesudah.avg_kesiapan_memutuskan),
            }
          : null,
        delta,
      },
      pemakaian_ai_dan_fitur: {
        ...totalAi,
        rata_latensi_ms:
          totalAi.panggilan_ai > 0
            ? Math.round(totalAi.total_latensi_ms / totalAi.panggilan_ai)
            : 0,
        harian: aiHarian,
      },
    });
  } catch (err) {
    return handleRouteError(
      "[API /admin/aggregates GET]",
      err,
      "Gagal memuat data agregat admin."
    );
  }
}
