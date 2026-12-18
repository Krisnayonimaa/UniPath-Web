import { z } from "zod";
import { TIPE_LAMPIRAN_KONSUL, tipeLampiranKonsul } from "../lampiran-konsul.js";
import "./zod-id.js"; // pesan bawaan Zod berbahasa Indonesia

export const lampiranSchema = z.strictObject({
  nama: z.string().trim().min(1).max(160),
  tipe: z.enum(TIPE_LAMPIRAN_KONSUL, {
    error: "Lampiran harus berupa catatan teks (.txt, .csv, .md, atau .json).",
  }),
  ukuran: z.number().int().min(1).max(5 * 1024 * 1024),
  teks_ekstrak: z.string().max(4000).trim().min(1, "Isi teks lampiran wajib diisi."),
}).refine(({ nama, tipe }) => tipeLampiranKonsul(nama) === tipe, {
  path: ["tipe"],
  message: "Tipe lampiran harus sesuai dengan ekstensi berkas.",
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
