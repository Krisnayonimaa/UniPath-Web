import { revalidateTag } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { jsonError, jsonOk, jsonZodError } from "@/lib/http";
import {
  AturanJalur,
  MapelPendukungTka,
  Prodi,
  RoadmapLangkah,
} from "@/lib/models";
import { adminPublicDataSchema } from "@/lib/validasi/admin";

const MODEL_BY_TIPE = {
  prodi: Prodi,
  aturan_jalur: AturanJalur,
  mapel_pendukung_tka: MapelPendukungTka,
  roadmap_langkah: RoadmapLangkah,
};

export async function POST(request) {
  try {
    const { errorResponse } = await requireAdmin();
    if (errorResponse) return errorResponse;

    const body = await request.json().catch(() => null);
    const parsed = adminPublicDataSchema.safeParse(body);
    if (!parsed.success) {
      return jsonZodError(parsed.error);
    }

    await connectDB();

    const Model = MODEL_BY_TIPE[parsed.data.tipe];
    const created = await Model.create(parsed.data.data);

    revalidateTag("prodi", "max");

    return jsonOk({ message: "Data publik berhasil ditambahkan.", data: created }, 201);
  } catch (err) {
    console.error("[API /admin/public-data POST]", err);
    return jsonError("Gagal menambah data publik.", 500);
  }
}

export async function PUT(request) {
  try {
    const { errorResponse } = await requireAdmin();
    if (errorResponse) return errorResponse;

    const body = await request.json().catch(() => null);
    const parsed = adminPublicDataSchema.safeParse(body);
    if (!parsed.success) {
      return jsonZodError(parsed.error);
    }

    await connectDB();

    const { tipe, id, data } = parsed.data;
    const Model = MODEL_BY_TIPE[tipe];

    let updated = null;
    if (id) {
      updated = await Model.findByIdAndUpdate(
        id,
        { $set: data },
        { returnDocument: "after", runValidators: true }
      );
    } else if (tipe === "aturan_jalur") {
      updated = await AturanJalur.findOneAndUpdate(
        { kode: data.kode || "default_2026" },
        { $set: data },
        { upsert: true, returnDocument: "after", runValidators: true }
      );
    } else if (tipe === "prodi" && data.kode_prodi) {
      updated = await Prodi.findOneAndUpdate(
        { kode_prodi: data.kode_prodi },
        { $set: data },
        { upsert: true, returnDocument: "after", runValidators: true }
      );
    } else {
      return jsonError(
        "Sertakan id dokumen atau kode unik untuk memperbarui data.",
        400
      );
    }

    if (!updated) {
      return jsonError("Data yang ingin diperbarui tidak ditemukan.", 404);
    }

    revalidateTag("prodi", "max");

    return jsonOk({ message: "Data publik berhasil diperbarui.", data: updated });
  } catch (err) {
    console.error("[API /admin/public-data PUT]", err);
    return jsonError("Gagal memperbarui data publik.", 500);
  }
}
