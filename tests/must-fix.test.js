import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";
import {
  isSessionCurrent,
  signSessionToken,
  verifySessionToken,
} from "../src/lib/session-token.js";
import { getClientIp } from "../src/lib/rate-limit.js";

test("Must 1: statistik publik menghitung role student, bukan siswa", () => {
  const sumber = readFileSync("src/lib/publik-stats.js", "utf8");
  assert.ok(sumber.includes("role: 'student'"));
  assert.ok(!sumber.includes("role: 'siswa'"));
});

test("Must 2: token membawa sesi_versi; logout menaikkannya di DB (cek di requireSession)", () => {
  const token = signSessionToken({ uid: "user-revoke-test", role: "student", sid: "sid-revoke-1", sv: 2 });
  assert.equal(verifySessionToken(token).sv, 2);
  const tokenLama = signSessionToken({ uid: "user-revoke-test", role: "student", sid: "sid-revoke-2" });
  assert.equal(verifySessionToken(tokenLama).sv, 0);
  const sesi = verifySessionToken(token);
  assert.equal(isSessionCurrent(sesi, { sesi_versi: 2 }), true);
  assert.equal(isSessionCurrent(sesi, { sesi_versi: 3 }), false, "token pra-logout harus ditolak");
  assert.equal(isSessionCurrent(sesi, null), false, "akun terhapus harus ditolak");
  assert.equal(isSessionCurrent(verifySessionToken(tokenLama), {}), true);
});

test("Must 3: seed tanpa kredensial hardcoded di repo", () => {
  const seed = readFileSync("scripts/seed.js", "utf8");
  const juri = readFileSync("scripts/seed-juri.js", "utf8");
  for (const rahasia of ["UniPathDemo2026!", "UniPathJuri2026!", "juri2026demo01unipath9876543210abcdef0123456789ab"]) {
    assert.ok(!seed.includes(rahasia), `seed.js masih berisi ${rahasia}`);
    assert.ok(!juri.includes(rahasia), `seed-juri.js masih berisi ${rahasia}`);
  }
});

test("Must 4: login pakai IP x-real-ip dari proxy + email; daftar memakai rate limit; preview tak percaya XFF pertama", () => {
  const masuk = readFileSync("src/app/api/auth/masuk/route.js", "utf8");
  const daftar = readFileSync("src/app/api/auth/daftar/route.js", "utf8");
  assert.ok(masuk.includes("`login:${ipKey}:${email}`"));
  assert.ok(daftar.includes("checkRateLimit(`daftar:${email}`"));
  const req = (h) => ({ headers: new Headers(h) });
  assert.equal(getClientIp(req({ "x-forwarded-for": "6.6.6.6", "x-real-ip": "1.2.3.4" })), "1.2.3.4");
  // Hanya x-real-ip (diisi proxy/Vercel) yang dipercaya; x-vercel-forwarded-for dan XFF dari klien diabaikan.
  assert.equal(getClientIp(req({ "x-vercel-forwarded-for": "6.6.6.6, 5.5.5.5" })), "anon");
  assert.equal(getClientIp(req({ "x-forwarded-for": "6.6.6.6" })), "anon");
  assert.equal(getClientIp(req({ "x-real-ip": "2001:db8::1" })), "2001:db8::1");
  assert.equal(getClientIp(req({ "x-real-ip": "1.2.3.4, 5.6.7.8" }), "global"), "global");
});

test("Review2: tombol lupa sandi tak menjanjikan tautan; seed juri cabut tautan lama; verifikasi satu tautan daftar", () => {
  assert.ok(!readFileSync("src/components/publik/KrisnaAuthView.jsx", "utf8").includes("Kirim tautan"));
  assert.ok(readFileSync("scripts/seed-juri.js", "utf8").includes("ShareLink.updateMany({ user_id: user._id }"));
  const verif = readFileSync("src/app/(publik)/verifikasi/page.js", "utf8");
  assert.equal((verif.match(/href="\/daftar"/g) || []).length, 1);
});

test("Nice 10: komponen auth mati sudah dihapus", () => {
  for (const f of ["AuthShell.jsx", "AuthForm.jsx", "KodeOtp.jsx"]) {
    assert.ok(!existsSync(`src/components/publik/${f}`), `${f} masih ada`);
  }
});

test("Nice 11: kunci tanggal agregat memakai Asia/Makassar, bukan UTC", () => {
  assert.ok(readFileSync("src/lib/aggregates.js", "utf8").includes("Asia/Makassar"));
  assert.ok(readFileSync("src/lib/ai/quota-guard.js", "utf8").includes("Asia/Makassar"));
});
