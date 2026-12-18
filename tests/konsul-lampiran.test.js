import assert from "node:assert/strict";
import test from "node:test";
import { konsulSchema } from "../src/lib/validasi/konsul.js";

const catatan = {
  nama: "tryout.txt",
  tipe: "text/plain",
  ukuran: 40,
  teks_ekstrak: "Skor tryout UTBK: 673,25",
};
const validasi = (lampiran) => konsulSchema.safeParse({
  pertanyaan: "Tolong periksa nilai ini.",
  lampiran,
});

test("Bot Konsul menerima ekstrak dari empat format lampiran teks UI", () => {
  for (const [nama, tipe] of [
    ["tryout.TXT", "text/plain"],
    ["nilai.csv", "text/csv"],
    ["catatan.md", "text/markdown"],
    ["hasil.json", "application/json"],
  ]) {
    const hasil = validasi({ ...catatan, nama, tipe });
    assert.equal(hasil.success, true, nama);
    assert.equal(hasil.data.lampiran.teks_ekstrak, catatan.teks_ekstrak);
  }
  assert.equal(validasi(null).success, true);
});

test("Bot Konsul menolak is_image, tipe bebas, ekstensi yang tidak cocok, dan teks kosong", () => {
  for (const lampiran of [
    { ...catatan, is_image: true },
    { ...catatan, tipe: "image/png" },
    { ...catatan, tipe: "application/pdf" },
    { ...catatan, nama: "foto.png" },
    { ...catatan, nama: "nilai.csv" },
    { ...catatan, teks_ekstrak: "   " },
  ]) {
    const hasil = validasi(lampiran);
    assert.equal(hasil.success, false);
    assert.equal(hasil.error.issues[0].path[0], "lampiran");
  }
});
