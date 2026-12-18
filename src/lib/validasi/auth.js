import { z } from "zod";
import "./zod-id.js"; // pesan bawaan Zod berbahasa Indonesia

export const daftarSchema = z.object({
  email: z
    .string({ error: "Email wajib diisi." })
    .trim()
    .email("Format email belum tepat."),
  username: z
    .string({ error: "Nama panggilan wajib diisi." })
    .trim()
    .min(2, "Nama panggilan minimal 2 karakter.")
    .max(50, "Nama panggilan maksimal 50 karakter."),
  password: z
    .string({ error: "Kata sandi wajib diisi." })
    .min(8, "Kata sandi minimal 8 karakter.")
    .max(100, "Kata sandi terlalu panjang."),
  jenis_kelamin: z.enum(["L", "P", ""]).optional(),
  setuju_f7: z.literal(true, { error: "Setujui kebijakan privasi UniPath terlebih dahulu." }),
});

export const accountUpdateSchema = z.object({
  username: z
    .string()
    .trim()
    .min(2, "Nama panggilan minimal 2 karakter.")
    .max(50, "Nama panggilan maksimal 50 karakter.")
    .optional(),
  jenis_kelamin: z.enum(["L", "P", ""]).optional(),
  acak_avatar: z.boolean().optional(),
});

export const masukSchema = z.object({
  email: z
    .string({ error: "Email wajib diisi." })
    .trim()
    .email("Format email belum tepat."),
  password: z
    .string({ error: "Kata sandi wajib diisi." })
    .min(1, "Kata sandi wajib diisi."),
});
