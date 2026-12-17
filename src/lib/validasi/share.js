import { z } from "zod";
import "./zod-id.js"; // pesan bawaan Zod berbahasa Indonesia

export const BAGIAN_SHARE_VALID = [
  "zona",
  "portofolio",
  "skenario_f3",
  "rencana_b",
  "checkin",
];

export const shareParentCreateSchema = z.object({
  bagian_dibagikan: z
    .array(z.enum(["zona", "portofolio", "skenario_f3", "rencana_b", "checkin"]))
    .min(1, "Pilih minimal satu bagian untuk dibagikan.")
    .default(["zona", "portofolio", "skenario_f3", "rencana_b"]),
  masa_aktif_hari: z
    .number()
    .int()
    .min(1, "Masa aktif minimal 1 hari.")
    .max(90, "Masa aktif maksimal 90 hari.")
    .default(14),
});
