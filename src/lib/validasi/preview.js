import { z } from "zod";
import "./zod-id.js"; // pesan bawaan Zod berbahasa Indonesia

const pilihanPreviewItemSchema = z.object({
  kode_prodi: z.string().trim().optional(),
  ptn: z.enum(["UNUD", "Undiksha", "PNB"], {
    error: "PTN harus salah satu dari UNUD, Undiksha, atau PNB.",
  }),
  nama_prodi: z.string().trim().min(1, "Nama prodi wajib diisi."),
  jenjang: z.enum(["S1", "D4", "D3"]).optional(),
});

const skorSubtesField = z
  .number({ error: "Skor subtes UTBK harus berupa angka." })
  .min(0, "Skor subtes minimal 0.")
  .max(1000, "Skor subtes maksimal 1000.")
  .nullable()
  .optional();

export const zonePreviewSchema = z
  .object({
    status_eligible: z
      .enum(["ELIGIBLE", "TIDAK_ELIGIBLE", "BELUM_TAHU"])
      .default("ELIGIBLE"),
    provinsi_kode: z.string().trim().min(1).default("501"),
    tahun_lulus: z.number().int().min(2020).max(2030).default(2027),
    riwayat_lulus_snbp: z.union([z.literal(2025), z.literal(2026), z.literal(2027)]).nullish(),
    rata_rapor: z
      .number({ error: "Rata-rata rapor harus berupa angka." })
      .min(0, "Nilai rapor minimal 0.")
      .max(100, "Nilai rapor maksimal 100.")
      .nullable()
      .optional(),
    rata_utbk: z
      .number({ error: "Estimasi skor UTBK harus berupa angka." })
      .min(200, "Skor UTBK minimal 200.")
      .max(1000, "Skor UTBK maksimal 1000.")
      .nullable()
      .optional(),
    subtes_7: z
      .object({
        pu: skorSubtesField,
        ppu: skorSubtesField,
        pbm: skorSubtesField,
        pk: skorSubtesField,
        lbi: skorSubtesField,
        lbe: skorSubtesField,
        pm: skorSubtesField,
      })
      .optional(),
    mapel_tka_pilihan: z
      .array(z.string().trim().min(1, "Nama mapel tidak boleh kosong."))
      .max(2, "Maksimal 2 mapel pilihan TKA.")
      .default([]),
    pilihan_prodi: z
      .array(pilihanPreviewItemSchema)
      .max(4, "Maksimal 4 target prodi untuk simulasi cepat.")
      .optional(),
    pilihan_snbp: z.array(pilihanPreviewItemSchema).max(2).optional(),
    pilihan_snbt: z.array(pilihanPreviewItemSchema).max(4).optional(),
    pilihan_mandiri: z.array(pilihanPreviewItemSchema).max(4).optional(),
    simulasi_lolos_snbp: z.boolean().default(false),
  })
  .refine(
    (val) =>
      (val.pilihan_prodi?.length || 0) > 0 ||
      (val.pilihan_snbp?.length || 0) > 0 ||
      (val.pilihan_snbt?.length || 0) > 0 ||
      (val.pilihan_mandiri?.length || 0) > 0,
    {
      message: "Pilih minimal 1 target prodi untuk dihitung zonanya.",
      path: ["pilihan_prodi"],
    }
  );

const SUBTES_KEYS = ["pu", "ppu", "pbm", "pk", "lbi", "lbe", "pm"];

/**
 * Mengubah rata_utbk menjadi objek subtes_7 seragam, atau mempertahankan subtes_7 spesifik bila terisi.
 */
export function buildPreviewSubtes7(rataUtbk, subtes7) {
  if (subtes7 && typeof subtes7 === "object") {
    const hasNumeric = SUBTES_KEYS.some(
      (k) => typeof subtes7[k] === "number" && !Number.isNaN(subtes7[k])
    );
    if (hasNumeric) {
      return subtes7;
    }
  }

  if (typeof rataUtbk === "number" && !Number.isNaN(rataUtbk)) {
    const hasil = {};
    for (const k of SUBTES_KEYS) {
      hasil[k] = rataUtbk;
    }
    return hasil;
  }

  return {};
}

/**
 * Menyusun profil simulasi sementara di memori tanpa data pribadi (F7).
 */
export function buildPreviewProfil(data) {
  const mapelPilihan = (data.mapel_tka_pilihan || []).map((nama_mapel) => ({
    nama_mapel,
    skor: 600,
  }));

  return {
    sekolah: {
      provinsi_kode: data.provinsi_kode || "501",
      status_eligible: data.status_eligible || "ELIGIBLE",
      tahun_lulus: data.tahun_lulus ?? 2027,
      riwayat_lulus_snbp: data.riwayat_lulus_snbp ?? null,
    },
    rapor_snbp: {
      rata_sem_1_5: data.rata_rapor ?? null,
    },
    tka_kemendikdasmen: {
      memiliki_nilai_tka: mapelPilihan.length > 0,
      is_estimasi: true,
      mapel_pilihan: mapelPilihan,
    },
    utbk_snbt: {
      is_estimasi_tryout: true,
      subtes_7: buildPreviewSubtes7(data.rata_utbk, data.subtes_7),
    },
  };
}
