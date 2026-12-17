import { connectDB } from "@/lib/db";
import { handleRouteError, jsonError, jsonOk } from "@/lib/http";
import { Checkin, Portfolio, ShareLink, User } from "@/lib/models";
import { getCachedZoneData } from "@/lib/zone-data";

const PESAN_TIDAK_AKTIF =
  "Tautan ringkasan ini sudah tidak aktif atas permintaan pemilik akun.";

export async function GET(_request, { params }) {
  try {
    const { token } = await params;
    if (!token || token.length < 32) {
      return jsonError(PESAN_TIDAK_AKTIF, 404);
    }

    await connectDB();

    const link = await ShareLink.findOne({ token_acak: token }).lean();
    if (
      !link ||
      link.is_revoked ||
      new Date(link.kedaluwarsa_at).getTime() < Date.now()
    ) {
      return jsonError(PESAN_TIDAK_AKTIF, 404);
    }

    const bagian = new Set(link.bagian_dibagikan || []);
    const [owner, portfolio, checkins, prodiList] = await Promise.all([
      User.findById(link.user_id).select("username").lean(),
      Portfolio.findOne({ user_id: link.user_id }).lean(),
      bagian.has("checkin")
        ? Checkin.find({ user_id: link.user_id })
            .sort({ created_at: -1 })
            .limit(4)
            .lean()
        : Promise.resolve([]),
      bagian.has("zona") || bagian.has("portofolio")
        ? getCachedZoneData().then((d) => d.daftarProdi)
        : Promise.resolve([]),
    ]);

    const prodiByKode = new Map();
    const prodiByNama = new Map();
    for (const p of prodiList) {
      if (p.kode_prodi) prodiByKode.set(p.kode_prodi, p);
      if (p.ptn && p.nama_prodi) {
        prodiByNama.set(`${p.ptn}::${p.nama_prodi.toLowerCase()}`, p);
      }
    }

    const enrichProdi = (list) =>
      Array.isArray(list)
        ? list.map((item) => {
            const match =
              (item.kode_prodi && prodiByKode.get(item.kode_prodi)) ||
              (item.ptn &&
                item.nama_prodi &&
                prodiByNama.get(
                  `${item.ptn}::${String(item.nama_prodi).toLowerCase()}`
                ));
            return {
              ...item,
              ukt_rentang: item.ukt_rentang ?? match?.ukt_rentang ?? null,
              akreditasi: item.akreditasi ?? match?.akreditasi ?? null,
            };
          })
        : [];

    const ringkasan = {
      hanya_baca: true,
      nama_panggilan: owner?.username || "Siswa",
      bagian_dibagikan: link.bagian_dibagikan,
      kedaluwarsa_at: link.kedaluwarsa_at,
      sumber: "SNPMB · peminat 2025, daya tampung 2026",
      catatan: "Ringkasan bersifat perkiraan, bukan penentu kelulusan.",
    };

    if (bagian.has("zona") && portfolio?.hasil_zona) {
      const hasilZona = portfolio.hasil_zona.hasil || {};
      ringkasan.zona = {
        pita: portfolio.hasil_zona.pita,
        hasil: {
          ...hasilZona,
          snbp: enrichProdi(hasilZona.snbp),
          snbt: enrichProdi(hasilZona.snbt),
          mandiri: enrichProdi(hasilZona.mandiri),
        },
      };
    }

    if (bagian.has("portofolio") && portfolio) {
      ringkasan.portofolio = {
        pilihan_snbp: enrichProdi(portfolio.pilihan_snbp),
        pilihan_snbt: enrichProdi(portfolio.pilihan_snbt),
        pilihan_mandiri: enrichProdi(portfolio.pilihan_mandiri),
        validasi: portfolio.hasil_validasi,
      };
    }

    if (bagian.has("skenario_f3") && portfolio?.skenario_f3) {
      ringkasan.skenario_f3 = portfolio.skenario_f3;
    }

    if (bagian.has("rencana_b") && portfolio?.hasil_zona?.rencana_b) {
      ringkasan.rencana_b = portfolio.hasil_zona.rencana_b;
    }

    if (bagian.has("checkin")) {
      ringkasan.checkin = checkins.map((c) => ({
        tahap: c.tahap,
        kejelasan_arah: c.kejelasan_arah,
        tekanan_lingkungan: c.tekanan_lingkungan,
        kesiapan_memutuskan: c.kesiapan_memutuskan,
        created_at: c.created_at,
      }));
    }

    return jsonOk(ringkasan);
  } catch (err) {
    return handleRouteError(
      "[API /share-parent/[token] GET]",
      err,
      "Gagal membuka ringkasan orang tua."
    );
  }
}
