import { z } from "zod";
import "./zod-id.js"; // pesan bawaan Zod berbahasa Indonesia

const prodiPayload = z.object({
  kode_prodi: z.string().trim().optional(),
  ptn: z.enum(["UNUD", "Undiksha", "PNB"]),
  nama_prodi: z.string().trim().min(1),
  jenjang: z.enum(["S1", "D4", "D3"]),
  rumpun: z.string().trim().default("Umum"),
  provinsi_kode: z.string().trim().default("501"),
  daya_tampung_snbp_2026: z.number().int().min(0).nullable().optional(),
  peminat_snbp_2025: z.number().int().min(0).nullable().optional(),
  daya_tampung_snbt_2026: z.number().int().min(0).nullable().optional(),
  peminat_snbt_2025: z.number().int().min(0).nullable().optional(),
  butuh_portofolio: z.boolean().optional(),
  wajib_smbjm_cbt: z.boolean().optional(),
  skema_mandiri: z
    .array(
      z.object({
        nama: z.string().trim().min(1),
        dasar_seleksi: z.string().trim().optional(),
        wajib_tes: z.boolean().optional(),
        tautan_resmi: z.string().trim().optional(),
      })
    )
    .optional(),
  tautan_resmi: z.string().trim().optional(),
  sumber: z.string().trim().optional(),
  tahun_data: z.number().int().optional(),
});

const aturanPayload = z.object({
  kode: z.string().trim().default("default_2027"),
  tahun_referensi: z.number().int().optional(),
  pita_rapor: z
    .object({
      kuat_min: z.number(),
      sedang_min: z.number(),
    })
    .optional(),
  pita_utbk: z
    .object({
      kuat_min: z.number(),
      sedang_min: z.number(),
    })
    .optional(),
  keketatan: z
    .object({
      ketat_max: z.number(),
      longgar_min: z.number(),
    })
    .optional(),
  matriks_zona: z.record(z.string(), z.record(z.string(), z.string())).optional(),
  batas_pilihan: z
    .object({
      snbp_maks: z.number().int().optional(),
      snbp_wajib_seprovinsi_jika_dua: z.boolean().optional(),
      snbt_maks: z.number().int().optional(),
    })
    .optional(),
  syarat_tahun_lulus_snbt: z.array(z.number().int()).optional(),
  prodi_wajib_cbt_undiksha: z.array(z.string()).optional(),
  sumber: z.string().trim().optional(),
});

const mapelPayload = z.object({
  kode_prodi: z.string().trim().optional(),
  nama_prodi: z.string().trim().min(1),
  rumpun: z.string().trim().optional(),
  mapel_pendukung: z.array(z.string().trim().min(1)).max(2),
  sumber: z.string().trim().optional(),
});

const roadmapPayload = z.object({
  jalur: z.string().trim().min(1),
  ptn: z.string().trim().default("UMUM"),
  urutan: z.number().int().min(1),
  judul: z.string().trim().min(1),
  deskripsi: z.string().trim().optional(),
  berkas: z.array(z.string().trim()).optional(),
  tautan_resmi: z.string().trim().optional(),
  sumber: z.string().trim().optional(),
});

export const adminPublicDataSchema = z.discriminatedUnion("tipe", [
  z.object({
    tipe: z.literal("prodi"),
    id: z.string().trim().optional(),
    data: prodiPayload,
  }),
  z.object({
    tipe: z.literal("aturan_jalur"),
    id: z.string().trim().optional(),
    data: aturanPayload,
  }),
  z.object({
    tipe: z.literal("mapel_pendukung_tka"),
    id: z.string().trim().optional(),
    data: mapelPayload,
  }),
  z.object({
    tipe: z.literal("roadmap_langkah"),
    id: z.string().trim().optional(),
    data: roadmapPayload,
  }),
]);
