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
