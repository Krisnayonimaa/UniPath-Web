import assert from "node:assert/strict";
import test from "node:test";
import { cariLangkahBerikutnya } from "../src/components/siswa/roadmap-progress.js";
import { profileSchema } from "../src/lib/validasi/profile.js";

// Urutan API: alfabetis per jalur, jadi Mandiri muncul lebih dulu.
const steps = [
  { _id: "m1", jalur: "Mandiri", ptn: "UNUD" },
  { _id: "m2", jalur: "Mandiri", ptn: "Undiksha" },
  { _id: "p1", jalur: "SNBP", ptn: "Nasional" },
  { _id: "p2", jalur: "SNBP", ptn: "Nasional" },
];

test("langkah berikutnya mengikuti jalur dan PTN pilihan siswa", () => {
  const cari = (selesai, jalur, ptn) => cariLangkahBerikutnya(steps, selesai, jalur, ptn)?._id;
  assert.equal(cari([], ["SNBP", "Mandiri"], ["Undiksha"]), "p1");
  assert.equal(cari(["p1"], ["SNBP"], []), "p2");
  assert.equal(cari(["p1", "p2"], ["SNBP", "Mandiri"], ["Undiksha"]), "m2");
  assert.equal(cari(["m1", "m2", "p1", "p2"], ["SNBP"], []), undefined);
});

test("profileSchema menerima roadmap_selesai dan menolak isi yang tidak wajar", () => {
  assert.deepEqual(profileSchema.parse({ roadmap_selesai: [] }).roadmap_selesai, []);
  assert.equal(profileSchema.safeParse({ roadmap_selesai: [{ $gt: "" }] }).success, false);
  assert.equal(profileSchema.safeParse({ roadmap_selesai: Array(201).fill("a") }).success, false);
});
