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
    { pilihan_mandiri: [{ ...item("Informatika"), kode_prodi: "k".repeat(200_000) }] },
  ];
  for (const payload of kasus) {
    const hasil = zoneCalculateSchema.safeParse(payload);
    assert.equal(hasil.success, false, JSON.stringify(payload).slice(0, 80));
  }
  // Route mengubah kegagalan zod menjadi 400 lewat jsonZodError (http.js memanggil jsonError(..., 400)).
  assert.ok(readFileSync("src/app/api/zone/calculate/route.js", "utf8").includes("return jsonZodError(parsed.error)"));
  assert.match(readFileSync("src/lib/http.js", "utf8"), /return jsonError\(firstMessage, 400/);
});

test("M1: kode_prodi seluruh 133 prodi di data/data_prodi.csv lolos validasi", () => {
  // Sama dengan pembentukan kode di scripts/seed.js (`${ptn}-${jenjang}-${slug}`); CSV sudah memakai ptn & jenjang baku.
  const [kepala, ...baris] = readFileSync("data/data_prodi.csv", "utf8").replace(/^\uFEFF/, "").trim().split(/\r?\n/);
  const kolom = kepala.split(",");
  const pecah = (line) => line.match(/("([^"]|"")*"|[^,]*)(,|$)/g).map((s) => s.replace(/,$/, "").replace(/^"|"$/g, ""));
  const prodi = baris.map((line) => Object.fromEntries(pecah(line).map((v, i) => [kolom[i], v])));
  assert.equal(prodi.length, 133);
  const kode = prodi.map((p) => {
    const slug = p.nama_prodi.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    return `${p.ptn}-${p.jenjang || "S1"}-${slug}`;
  });
  assert.equal(Math.max(...kode.map((k) => k.length)), 66);
  for (let i = 0; i < prodi.length; i++) {
    const hasil = zoneCalculateSchema.safeParse({
      pilihan_mandiri: [{ kode_prodi: kode[i], ptn: prodi[i].ptn, nama_prodi: prodi[i].nama_prodi, jenjang: prodi[i].jenjang }],
    });
    assert.equal(hasil.success, true, `${kode[i]}: ${JSON.stringify(hasil.error?.issues)}`);
  }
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
