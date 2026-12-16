import assert from "node:assert/strict";
import test from "node:test";
import { checkRateLimit, resetRateLimit } from "../src/lib/rate-limit.js";
import {
  buildPreviewProfil,
  buildPreviewSubtes7,
  zonePreviewSchema,
} from "../src/lib/validasi/preview.js";
import { DEFAULT_ATURAN_JALUR, hitungStrategiZona } from "../src/lib/zona/index.js";

const SAMPLE_PRODI = [
  {
    kode_prodi: "UNUD-INF",
    ptn: "UNUD",
    nama_prodi: "Informatika",
    jenjang: "S1",
    rumpun: "Teknik",
    provinsi_kode: "501",
    daya_tampung_snbp_2026: 35,
    peminat_snbp_2025: 500,
    daya_tampung_snbt_2026: 70,
    peminat_snbt_2025: 750,
  },
  {
    kode_prodi: "UNDIKSHA-SI",
    ptn: "Undiksha",
    nama_prodi: "Sistem Informasi",
    jenjang: "S1",
    rumpun: "Teknik",
    provinsi_kode: "501",
    daya_tampung_snbp_2026: 45,
    peminat_snbp_2025: 120,
    daya_tampung_snbt_2026: 80,
    peminat_snbt_2025: 200,
  },
];

const SAMPLE_TKA = [
  {
    kode_prodi: "UNUD-INF",
    nama_prodi: "Informatika",
    mapel_pendukung: ["Matematika Lanjut", "Fisika"],
  },
];

test("zonePreviewSchema: menerima payload valid dan menolak input tidak valid", () => {
  const valid = zonePreviewSchema.safeParse({
    status_eligible: "ELIGIBLE",
    rata_rapor: 88.5,
    rata_utbk: 615,
    mapel_tka_pilihan: ["Matematika Lanjut", "Fisika"],
    pilihan_prodi: [
      { kode_prodi: "UNUD-INF", ptn: "UNUD", nama_prodi: "Informatika", jenjang: "S1" },
    ],
  });
  assert.equal(valid.success, true);

  assert.equal(zonePreviewSchema.safeParse({}).success, false);
  assert.equal(
    zonePreviewSchema.safeParse({
      rata_rapor: 120,
      pilihan_prodi: [{ ptn: "UNUD", nama_prodi: "Informatika" }],
    }).success,
    false
  );
  assert.equal(
    zonePreviewSchema.safeParse({
      rata_utbk: 150,
      pilihan_prodi: [{ ptn: "UNUD", nama_prodi: "Informatika" }],
    }).success,
    false
  );
  assert.equal(
    zonePreviewSchema.safeParse({
      mapel_tka_pilihan: ["A", "B", "C"],
      pilihan_prodi: [{ ptn: "UNUD", nama_prodi: "Informatika" }],
    }).success,
    false
  );
});

test("buildPreviewSubtes7: konversi rata_utbk seragam dan pertahankan subtes_7 spesifik", () => {
  const seragam = buildPreviewSubtes7(615, undefined);
  assert.deepEqual(seragam, {
    pu: 615,
    ppu: 615,
    pbm: 615,
    pk: 615,
    lbi: 615,
    lbe: 615,
    pm: 615,
  });

  const spesifik = buildPreviewSubtes7(615, {
    pu: 700,
    ppu: 610,
    pbm: 600,
    pk: 680,
    lbi: 620,
    lbe: 630,
    pm: 690,
  });
  assert.equal(spesifik.pu, 700);
  assert.equal(spesifik.pm, 690);
});

test("buildPreviewProfil + hitungStrategiZona: hasil deterministik tanpa PII", () => {
  const parsed = zonePreviewSchema.parse({
    status_eligible: "ELIGIBLE",
    rata_rapor: 88.5,
    rata_utbk: 615,
    mapel_tka_pilihan: ["Matematika Lanjut", "Fisika"],
    pilihan_prodi: [
      { kode_prodi: "UNUD-INF", ptn: "UNUD", nama_prodi: "Informatika", jenjang: "S1" },
      { kode_prodi: "UNDIKSHA-SI", ptn: "Undiksha", nama_prodi: "Sistem Informasi", jenjang: "S1" },
    ],
  });

  const profil = buildPreviewProfil(parsed);
  assert.equal("nama" in profil, false);
  assert.equal("email" in profil, false);

  const hasil = hitungStrategiZona({
    profil,
    pilihan: {
      pilihan_snbp: parsed.pilihan_prodi,
      pilihan_snbt: parsed.pilihan_prodi,
      pilihan_mandiri: [],
    },
    daftarProdi: SAMPLE_PRODI,
    petaMapelTka: SAMPLE_TKA,
    aturan: DEFAULT_ATURAN_JALUR,
  });

  assert.equal(hasil.pita.snbp.pita, "Sedang");
  assert.equal(hasil.pita.snbt.pita, "Sedang");
  assert.equal(hasil.hasil.snbp.length, 2);
  assert.equal(hasil.hasil.snbt.length, 2);
  assert.equal(hasil.hasil.snbp[0].label, "Perkiraan");
});

test("checkRateLimit: memblokir permintaan preview setelah batas terlampaui", async () => {
  const key = "zone-preview:test-ip";
  resetRateLimit(key);
  for (let i = 0; i < 3; i += 1) {
    assert.equal((await checkRateLimit(key, { limit: 3, windowMs: 60_000 })).allowed, true);
  }
  assert.equal((await checkRateLimit(key, { limit: 3, windowMs: 60_000 })).allowed, false);
  resetRateLimit(key);
});
