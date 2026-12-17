import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { checkRateLimit, isRateLimited, resetRateLimit } from "../src/lib/rate-limit.js";

test("A2: isRateLimited hanya membaca, terkunci setelah batas kegagalan tercapai", async () => {
  delete process.env.MONGODB_URI;
  const key = "login-gagal-email:uji@contoh.id";
  resetRateLimit(key);
  assert.equal(await isRateLimited(key, 3), false);
  for (let i = 0; i < 2; i++) await checkRateLimit(key, { limit: 3, windowMs: 60_000 });
  assert.equal(await isRateLimited(key, 3), false);
  assert.equal(await isRateLimited(key, 3), false, "peek tidak boleh menambah hitungan");
  await checkRateLimit(key, { limit: 3, windowMs: 60_000 });
  assert.equal(await isRateLimited(key, 3), true);
  resetRateLimit(key);
});

test("A2: login menghitung gagal per email dan per IP, dicek sebelum verifikasi sandi", () => {
  const masuk = readFileSync("src/app/api/auth/masuk/route.js", "utf8");
  assert.ok(masuk.includes("`login-gagal-email:${email}`"));
  assert.ok(masuk.includes("`login-gagal-ip:${ipKey}`"));
  assert.ok(masuk.indexOf("isRateLimited(") < masuk.indexOf("verifyPassword("));
});
