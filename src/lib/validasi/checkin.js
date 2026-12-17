import { z } from "zod";
import "./zod-id.js"; // pesan bawaan Zod berbahasa Indonesia

const skorCheckin = z
  .number({ error: "Skor harus berupa angka 1 sampai 5." })
  .int("Skor harus bilangan bulat 1 sampai 5.")
  .min(1, "Skor minimal 1.")
  .max(5, "Skor maksimal 5.");

export const checkinSchema = z.object({
  tahap: z.enum(["SEBELUM", "SESUDAH"], {
    error: "Tahap check-in harus SEBELUM atau SESUDAH.",
  }),
  kejelasan_arah: skorCheckin,
  tekanan_lingkungan: skorCheckin,
  kesiapan_memutuskan: skorCheckin,
});
