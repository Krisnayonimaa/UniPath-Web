import { z } from "zod";
import { pesanBlokirSnbt, validasiPilihanSnbt } from "../zona/validator.js";
import { profileSchema } from "./profile.js";

const pilihanItemSchema = z.object({
  kode_prodi: z.string().trim().optional(),
  ptn: z.enum(["UNUD", "Undiksha", "PNB"], {
    error: "PTN harus salah satu dari UNUD, Undiksha, atau PNB.",
  }),
  nama_prodi: z.string().trim().min(1, "Nama prodi wajib diisi."),
  jenjang: z.enum(["S1", "D4", "D3"]).optional(),
  provinsi_kode: z.string().trim().optional(),
});

export const zoneCalculateSchema = z.object({
  pilihan_snbp: z.array(pilihanItemSchema).default([]),
  pilihan_snbt: z
    .array(pilihanItemSchema)
    .superRefine((pilihan, ctx) => {
      // Jenjang opsional: bila ada yang kosong, route memeriksa ulang memakai jenjang dari database.
      if (pilihan.some((p) => !p.jenjang)) return;
      const pesan = pesanBlokirSnbt(validasiPilihanSnbt(pilihan));
      if (pesan) ctx.addIssue({ code: "custom", message: pesan });
    })
    .default([]),
  pilihan_mandiri: z.array(pilihanItemSchema).default([]),
  simulasi_lolos_snbp: z.boolean().optional().default(false),
  profil_override: profileSchema.optional(),
});
