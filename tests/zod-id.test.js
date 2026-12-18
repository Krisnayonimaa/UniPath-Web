import { test } from "node:test";
import assert from "node:assert/strict";
import { zonePreviewSchema } from "../src/lib/validasi/preview.js";
import { daftarSchema } from "../src/lib/validasi/auth.js";
import { zoneCalculateSchema } from "../src/lib/validasi/portfolio.js";

const pesan = (r) => r.error.issues.map((i) => i.message);

test("A12: pesan bawaan Zod berbahasa Indonesia, pesan khusus schema tetap dipakai", () => {
  assert.deepEqual(pesan(zonePreviewSchema.safeParse(null)), [
    "Data yang dikirim belum lengkap atau formatnya belum sesuai.",
  ]);
  const daftar = pesan(daftarSchema.safeParse({ email: "bukan-email", username: "ab", password: "123", jenis_kelamin: "X" }));
  assert.ok(daftar.includes("Format email belum tepat."));
  assert.ok(daftar.includes("Kata sandi minimal 8 karakter."), "pesan khusus schema menang");
  assert.ok(daftar.includes("Pilihan belum sesuai."));
  const calc = pesan(zoneCalculateSchema.safeParse({ pilihan_snbp: "bukan-array", pilihan_mandiri: [{ ptn: "ITB", nama_prodi: "" }] }));
  assert.ok(calc.includes("Harus berupa daftar."));
  assert.ok(calc.includes("PTN harus salah satu dari UNUD, Undiksha, atau PNB."));
  assert.ok(calc.includes("Nama prodi wajib diisi."));
  for (const m of [...daftar, ...calc]) assert.doesNotMatch(m, /Invalid|expected|received|Too (small|big)/);
});

test("pendaftaran memerlukan persetujuan privasi yang eksplisit", () => {
  const data = { email: "siswa@example.invalid", username: "Siswa", password: "sandi-panjang" };
  assert.deepEqual(pesan(daftarSchema.safeParse(data)), [
    "Setujui kebijakan privasi UniPath terlebih dahulu.",
  ]);
  assert.equal(daftarSchema.safeParse({ ...data, setuju_f7: false }).success, false);
  assert.equal(daftarSchema.safeParse({ ...data, setuju_f7: true }).success, true);
});
