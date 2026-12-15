import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";
import {
  revokeSessionToken,
  signSessionToken,
  verifySessionToken,
} from "../src/lib/session-token.js";

test("Must 1: statistik publik menghitung role student, bukan siswa", () => {
  const sumber = readFileSync("src/lib/publik-stats.js", "utf8");
  assert.ok(sumber.includes("role: 'student'"));
  assert.ok(!sumber.includes("role: 'siswa'"));
});

test("Must 2: token yang sudah dicabut (logout) tidak lagi lolos verifikasi", () => {
  const token = signSessionToken({ uid: "user-revoke-test", role: "student", sid: "sid-revoke-1" });
  assert.ok(verifySessionToken(token));
  revokeSessionToken(token);
  assert.equal(verifySessionToken(token), null);
});

test("Must 3: seed tanpa kredensial hardcoded di repo", () => {
  const seed = readFileSync("scripts/seed.js", "utf8");
  const juri = readFileSync("scripts/seed-juri.js", "utf8");
  for (const rahasia of ["UniPathDemo2026!", "UniPathJuri2026!", "juri2026demo01unipath9876543210abcdef0123456789ab"]) {
    assert.ok(!seed.includes(rahasia), `seed.js masih berisi ${rahasia}`);
    assert.ok(!juri.includes(rahasia), `seed-juri.js masih berisi ${rahasia}`);
  }
});

test("Must 4: login tidak memakai x-forwarded-for; daftar memakai rate limit", () => {
  const masuk = readFileSync("src/app/api/auth/masuk/route.js", "utf8");
  const daftar = readFileSync("src/app/api/auth/daftar/route.js", "utf8");
  assert.ok(!masuk.includes("x-forwarded-for"));
  assert.ok(daftar.includes("checkRateLimit(`daftar:${email}`"));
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
