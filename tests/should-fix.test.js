import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import test from "node:test";

test("proxy matcher menutup semua rute siswa", () => {
  const sumberProxy = readFileSync("src/proxy.js", "utf8");
  const matcher = [...sumberProxy.matchAll(/"(\/[^"]*)"/g)].map((m) => m[1]);
  const ruteSiswa = readdirSync("src/app/(siswa)", { withFileTypes: true })
    .filter((e) => e.isDirectory())
    .map((e) => e.name);
  for (const rute of ruteSiswa) {
    const tercakup = matcher.some(
      (m) => m === `/${rute}` || m.startsWith(`/${rute}/`),
    );
    assert.ok(tercakup, `matcher belum menutup /${rute}`);
  }
});

test("halaman verifikasi & lupa sandi tidak menjanjikan email yang tidak dikirim", () => {
  const verifikasi = readFileSync("src/app/(publik)/verifikasi/page.js", "utf8");
  const krisna = readFileSync("src/components/publik/KrisnaAuthView.jsx", "utf8");
  for (const klaimPalsu of [
    "Kami mengirim kode 6 digit",
    "Kode berlaku 10 menit",
    "Kami kirim tautan untuk mengatur ulang kata sandi",
    "kamu akan menerima tautan untuk mengatur ulang kata sandi",
  ]) {
    assert.ok(!verifikasi.includes(klaimPalsu), `verifikasi masih berisi: ${klaimPalsu}`);
    assert.ok(!krisna.includes(klaimPalsu), `lupa sandi masih berisi: ${klaimPalsu}`);
  }
  assert.match(verifikasi, /belum aktif/i);
  assert.match(krisna, /belum (aktif|tersedia)/i);
});

test("getClientIp mengabaikan x-vercel-forwarded-for yang bisa dipalsukan", async () => {
  const { getClientIp } = await import("../src/lib/rate-limit.js");
  const req = (h) => ({ headers: new Headers(h) });
  assert.equal(getClientIp(req({ "x-vercel-forwarded-for": "1.2.3.4" })), "anon");
  assert.equal(getClientIp(req({ "x-real-ip": "5.6.7.8" })), "5.6.7.8");
});

test("compose tidak membuka port app langsung dan panel NPM hanya loopback", () => {
  const c = readFileSync("docker-compose.yml", "utf8");
  assert.ok(!/^\s*-\s*"3000:3000"/m.test(c));
  assert.ok(c.includes('"127.0.0.1:81:81"'));
});

test("hapus akun wajib kata sandi; Dockerfile tidak jalan sebagai root; seed membuat index", () => {
  const akun = readFileSync("src/app/api/account/route.js", "utf8");
  assert.ok(akun.includes("verifyPassword(password, pemilik.password_hash)"));
  assert.ok(readFileSync("src/components/siswa/PengaturanAkun.jsx", "utf8").includes("password: sandiHapus"));
  assert.ok(/^USER node$/m.test(readFileSync("Dockerfile", "utf8")));
  assert.ok(readFileSync("scripts/seed.js", "utf8").includes("model.createIndexes()"));
});
