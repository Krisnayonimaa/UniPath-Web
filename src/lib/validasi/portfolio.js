import { z } from "zod";
import "./zod-id.js"; // pesan bawaan Zod berbahasa Indonesia
import { pesanBlokirSnbt, validasiPilihanSnbt } from "../zona/validator.js";
import { profileSchema } from "./profile.js";

// Batas mengikuti SNPMB 2027 (SNBP 2, SNBT 4); Mandiri mengikuti batas 6 prodi incaran di UI.
export const MAKS_PILIHAN = { snbp: 2, snbt: 4, mandiri: 6 };
const MAKS_NAMA_PRODI = 160; // nama prodi terpanjang di data 133 prodi: 54 karakter

const pilihanItemSchema = z.object({
  // Kode dari seed: `${ptn}-${jenjang}-${slug nama}`, terpanjang 66 karakter di data 133 prodi.
  kode_prodi: z.string().trim().max(MAKS_NAMA_PRODI + 20, "Kode prodi terlalu panjang.").optional(),
  ptn: z.enum(["UNUD", "Undiksha", "PNB"], {
    error: "PTN harus salah satu dari UNUD, Undiksha, atau PNB.",
  }),
  nama_prodi: z
    .string()
    .trim()
    .min(1, "Nama prodi wajib diisi.")
    .max(MAKS_NAMA_PRODI, `Nama prodi maksimal ${MAKS_NAMA_PRODI} karakter.`),
  jenjang: z.enum(["S1", "D4", "D3"]).optional(),
  provinsi_kode: z.string().trim().max(10).optional(),
});

export const zoneCalculateSchema = z.object({
  pilihan_snbp: z
    .array(pilihanItemSchema)
    .max(MAKS_PILIHAN.snbp, `Pilihan SNBP maksimal ${MAKS_PILIHAN.snbp} prodi.`)
    .default([]),
  pilihan_snbt: z
    .array(pilihanItemSchema)
    .max(MAKS_PILIHAN.snbt, `Pilihan SNBT maksimal ${MAKS_PILIHAN.snbt} prodi.`)
    .superRefine((pilihan, ctx) => {
      // Jenjang opsional: bila ada yang kosong, route memeriksa ulang memakai jenjang dari database.
      if (pilihan.some((p) => !p.jenjang)) return;
      const pesan = pesanBlokirSnbt(validasiPilihanSnbt(pilihan));
      if (pesan) ctx.addIssue({ code: "custom", message: pesan });
    })
    .default([]),
  pilihan_mandiri: z
    .array(pilihanItemSchema)
    .max(MAKS_PILIHAN.mandiri, `Pilihan Mandiri maksimal ${MAKS_PILIHAN.mandiri} prodi.`)
    .default([]),
  simulasi_lolos_snbp: z.boolean().optional().default(false),
  profil_override: profileSchema.optional(),
});
