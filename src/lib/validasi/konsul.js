import { z } from "zod";

export const lampiranSchema = z.object({
  nama: z.string().trim().min(1).max(160),
  tipe: z.string().trim().min(1).max(120),
  ukuran: z.number().int().min(1).max(5 * 1024 * 1024),
  is_image: z.boolean().default(false),
  data_url: z
    .string()
    .max(2_200_000)
    .refine((v) => v.startsWith("data:image/"), "Format gambar tidak valid.")
    .optional(),
  teks_ekstrak: z.string().max(4000).optional(),
});

export const konsulSchema = z.object({
  pertanyaan: z
    .string({ error: "Pertanyaan wajib diisi." })
    .trim()
    .min(2, "Pertanyaan minimal 2 karakter.")
    .max(500, "Pertanyaan maksimal 500 karakter."),
  session_chat_id: z.string().trim().max(80).optional(),
  riwayat: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().trim().min(1).max(600),
      })
    )
    .max(6)
    .optional()
    .default([]),
  lampiran: lampiranSchema.optional().nullable(),
});
