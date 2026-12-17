import { z } from "zod";
import "./zod-id.js"; // pesan bawaan Zod berbahasa Indonesia

const nilaiRaporField = z
  .number({ error: "Nilai rapor harus berupa angka." })
  .min(0, "Nilai rapor tidak boleh kurang dari 0.")
  .max(100, "Nilai rapor maksimal 100.");

const skorTkaField = z
  .number({ error: "Nilai TKA harus berupa angka." })
  .min(200, "Nilai TKA memakai skala 200–800, jadi minimal 200.")
  .max(800, "Nilai TKA memakai skala 200–800, jadi maksimal 800.");

const skorUtbkField = z
  .number({ error: "Skor UTBK harus berupa angka." })
  .min(0, "Skor UTBK tidak boleh kurang dari 0.")
  .max(1000, "Skor UTBK maksimal 1000.");

export const profileSchema = z.object({
  consent_f7: z.boolean().optional(),
  roadmap_selesai: z
    .array(z.string().trim().min(1).max(64))
    .max(200, "Terlalu banyak langkah roadmap.")
    .optional(),
  sekolah: z
    .object({
      provinsi_kode: z.string().trim().min(1).default("501"),
      jenis: z
        .enum(["SMA", "SMK_3_TAHUN", "SMK_4_TAHUN", "MA"])
        .default("SMA"),
      akreditasi: z.enum(["A", "B", "C"]).default("A"),
      pakai_erapor: z.boolean().default(true),
      status_eligible: z
        .enum(["ELIGIBLE", "TIDAK_ELIGIBLE", "BELUM_TAHU"])
        .default("BELUM_TAHU"),
      tahun_lulus: z
        .number({ error: "Tahun lulus harus berupa angka." })
        .int("Tahun lulus harus bilangan bulat.")
        .min(2020, "Tahun lulus tidak valid.")
        .max(2030, "Tahun lulus tidak valid.")
        .default(2027),
      riwayat_lulus_snbp: z
        .union([z.literal(2025), z.literal(2026), z.literal(2027)])
        .nullable()
        .optional(),
    })
    .optional(),
  rapor_snbp: z
    .object({
      rata_sem_1_5: nilaiRaporField.nullable().optional(),
      nilai_mapel_pendukung: z
        .array(
          z.object({
            nama_mapel: z.string().trim().min(1, "Nama mapel wajib diisi."),
            nilai_rata: nilaiRaporField,
          })
        )
        .max(2, "Maksimal 2 mapel pendukung yang dimasukkan.")
        .default([]),
      prestasi: z
        .array(
          z.object({
            judul: z.string().trim().min(1, "Judul prestasi wajib diisi."),
            tingkat: z
              .enum(["KABUPATEN", "PROVINSI", "NASIONAL", "INTERNASIONAL"])
              .default("PROVINSI"),
          })
        )
        .max(3, "Maksimal 3 prestasi yang dapat dicantumkan.")
        .default([]),
      siap_portofolio_seni_olahraga: z.boolean().default(false),
    })
    .optional(),
  tka_kemendikdasmen: z
    .object({
      memiliki_nilai_tka: z.boolean().default(false),
      is_estimasi: z.boolean().default(true),
      mapel_wajib: z
        .object({
          bahasa_indonesia: skorTkaField.nullable().optional(),
          matematika: skorTkaField.nullable().optional(),
          bahasa_inggris: skorTkaField.nullable().optional(),
        })
        .optional(),
      mapel_pilihan: z
        .array(
          z.object({
            nama_mapel: z.string().trim().min(1, "Nama mapel wajib diisi."),
            skor: skorTkaField,
          })
        )
        .max(2, "Maksimal 2 mapel pilihan TKA.")
        .default([]),
    })
    .optional(),
  utbk_snbt: z
    .object({
      is_estimasi_tryout: z.boolean().default(true),
      subtes_7: z
        .object({
          pu: skorUtbkField.nullable().optional(),
          ppu: skorUtbkField.nullable().optional(),
          pbm: skorUtbkField.nullable().optional(),
          pk: skorUtbkField.nullable().optional(),
          lbi: skorUtbkField.nullable().optional(),
          lbe: skorUtbkField.nullable().optional(),
          pm: skorUtbkField.nullable().optional(),
        })
        .optional(),
    })
    .optional(),
  minat: z
    .object({
      rumpun_minat: z.array(z.string().trim()).max(5).default([]),
      ptn_diutamakan: z
        .array(z.enum(["UNUD", "Undiksha", "PNB"]))
        .max(3)
        .default([]),
    })
    .optional(),
});
