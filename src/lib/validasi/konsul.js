import { z } from "zod";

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
});
