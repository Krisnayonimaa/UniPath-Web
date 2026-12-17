import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { MAKS_PILIHAN, zoneCalculateSchema } from "../src/lib/validasi/portfolio.js";

const item = (nama, jenjang = "S1") => ({ ptn: "UNUD", nama_prodi: nama, jenjang });

test("A3: payload normal (2 SNBP, 4 SNBT sah, 2 Mandiri) tetap lolos", () => {
  const hasil = zoneCalculateSchema.safeParse({
    pilihan_snbp: [item("Informatika"), item("Kedokteran")],
    pilihan_snbt: [item("Informatika"), item("Kedokteran"), item("TRPL", "D4"), item("Akuntansi", "D3")],
    pilihan_mandiri: [item("Informatika"), item("Farmasi")],
  });
  assert.equal(hasil.success, true, JSON.stringify(hasil.error?.issues));
});

test("A3: pilihan berlebih dan nama prodi terlalu panjang ditolak 400", () => {
  const kasus = [
    { pilihan_snbp: [item("A"), item("B"), item("C")] },
    { pilihan_snbt: Array.from({ length: 5 }, (_, i) => item(`P${i}`, "D3")) },
    { pilihan_mandiri: Array.from({ length: MAKS_PILIHAN.mandiri + 1 }, (_, i) => item(`M${i}`)) },
    { pilihan_mandiri: [item("x".repeat(200_000))] },
  ];
  for (const payload of kasus) {
    const hasil = zoneCalculateSchema.safeParse(payload);
    assert.equal(hasil.success, false, JSON.stringify(payload).slice(0, 80));
  }
  // Route mengubah kegagalan zod menjadi 400 lewat jsonZodError (http.js memanggil jsonError(..., 400)).
  assert.ok(readFileSync("src/app/api/zone/calculate/route.js", "utf8").includes("return jsonZodError(parsed.error)"));
  assert.match(readFileSync("src/lib/http.js", "utf8"), /return jsonError\(firstMessage, 400/);
});

test("A13: profil, cabut tautan, dan baca tautan orang tua memakai rate limit", () => {
  const profil = readFileSync("src/app/api/profile/route.js", "utf8");
  const share = readFileSync("src/app/api/share-parent/route.js", "utf8");
  const token = readFileSync("src/app/api/share-parent/[token]/route.js", "utf8");
  assert.ok(profil.includes("`profile-put:${session.uid}`"));
  assert.ok(share.includes("`share-parent-delete:${session.uid}`"));
  assert.ok(token.includes("`ortu-ip:${ip}`"));
  assert.ok(token.includes("`ortu-gagal-ip:${ip}`"));
  // Token salah dicek dulu sebelum query DB, dan baru dihitung setelah token terbukti tidak aktif.
  assert.ok(token.indexOf("isRateLimited(") < token.indexOf("ShareLink.findOne("));
});

test("A13: satu Wi-Fi tetap bisa membuka tautan sah, tebakan token salah terkunci setelah 20 kali", async () => {
  const { checkRateLimit, isRateLimited, resetRateLimit } = await import("../src/lib/rate-limit.js");
  delete process.env.MONGODB_URI;
  const ip = "10.0.0.1";
  const jendela = { windowMs: 15 * 60 * 1000 };
  resetRateLimit(`ortu-ip:${ip}`);
  resetRateLimit(`ortu-gagal-ip:${ip}`);
  for (let i = 0; i < 300; i++) {
    assert.equal((await checkRateLimit(`ortu-ip:${ip}`, { limit: 300, ...jendela })).allowed, true);
  }
  assert.equal(await isRateLimited(`ortu-gagal-ip:${ip}`, 20), false, "akses sah tidak menambah hitungan gagal");
  for (let i = 0; i < 20; i++) await checkRateLimit(`ortu-gagal-ip:${ip}`, { limit: 20, ...jendela });
  assert.equal(await isRateLimited(`ortu-gagal-ip:${ip}`, 20), true);
  resetRateLimit(`ortu-ip:${ip}`);
  resetRateLimit(`ortu-gagal-ip:${ip}`);
});
