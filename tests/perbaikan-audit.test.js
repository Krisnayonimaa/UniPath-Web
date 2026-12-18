import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import test from "node:test";
import { cabutTautanOrangTua } from "../src/lib/cabut-tautan-orang-tua.js";
import { cariProdi } from "../src/lib/cari-prodi.js";
import { nilaiProfil } from "../src/lib/nilai-profil.js";
import { buildPreviewProfil, zonePreviewSchema } from "../src/lib/validasi/preview.js";
import { hitungStrategiZona } from "../src/lib/zona/index.js";

const pasangan = [
  ["UNUD", "Akuntansi", 201, 1041, 36, 775, 4.65],
  ["Undiksha", "Kebidanan", 28, 93, 51, 305, 16.72],
];

for (const [ptn, nama, kursiS1, peminatS1, kursiD3, peminatD3, rasioD3] of pasangan) {
  test(`Kode dan jenjang ${nama} ${ptn} menentukan data zona`, () => {
    const prodi = (jenjang, kursi, peminat) => ({
      ptn, nama_prodi: nama, jenjang, kode_prodi: `${ptn}-${jenjang}-${nama}`,
      daya_tampung_snbt_2026: kursi, peminat_snbt_2025: peminat,
    });
    const s1 = prodi("S1", kursiS1, peminatS1);
    const d3 = prodi("D3", kursiD3, peminatD3);
    const daftar = [s1, d3];
    const hasil = hitungStrategiZona({
      daftarProdi: daftar,
      pilihan: { pilihan_snbt: [d3] },
    }).hasil.snbt[0];
    assert.equal(hasil.kode_prodi, d3.kode_prodi);
    assert.equal(hasil.jenjang, "D3");
    assert.equal(hasil.keketatan.rasio, rasioD3);
    assert.equal(cariProdi(daftar, { ...d3, kode_prodi: undefined }), d3);
    assert.equal(cariProdi(daftar, { ptn, nama_prodi: nama }), undefined);
  });
}

test("Respons JSON tautan orang tua mengirim kategori pita tanpa nilai mentah", async () => {
  const stub = {
    "@/lib/db": "export const connectDB = async () => {};",
    "@/lib/http": "export const jsonOk = data => Response.json(data); export const jsonError = msg => { throw Error(msg); }; export const handleRouteError = (_, err) => { throw err; };",
    "@/lib/rate-limit": "export const checkRateLimit = async () => ({ allowed: true }); export const getClientIp = () => 'uji'; export const isRateLimited = async () => false;",
    "@/lib/zone-data": "export const getCachedZoneData = async () => ({ daftarProdi: [] });",
    "@/lib/models": `
      export const ShareLink = { findOne: () => ({ lean: async () => ({
        bagian_dibagikan: ['zona'], kedaluwarsa_at: '2099-01-01',
      }) }) };
      export const User = { findById: () => ({ select: () => ({ lean: async () => ({ username: 'Siswa' }) }) }) };
      export const Portfolio = { findOne: () => ({ lean: async () => ({ hasil_zona: {
        pita: { snbp: { pita: 'Kuat', is_estimasi: false, rata: 93 },
          snbt: { pita: 'Kuat', is_estimasi: true, rata: 700 } },
      } }) }) };
      export const Checkin = {};
    `,
  };
  const hooks = registerHooks({
    resolve(specifier, context, next) {
      if (Object.hasOwn(stub, specifier)) {
        return { url: `data:text/javascript,${encodeURIComponent(stub[specifier])}`, shortCircuit: true };
      }
      return next(specifier, context);
    },
  });
  try {
    const { GET } = await import("../src/app/api/share-parent/[token]/route.js");
    const respons = await GET(new Request("http://localhost"), { params: { token: "a".repeat(32) } });
    assert.equal(respons.status, 200);
    const json = await respons.json();
    assert.deepEqual(json.zona.pita, {
      snbp: { pita: "Kuat", is_estimasi: false },
      snbt: { pita: "Kuat", is_estimasi: true },
    });
    assert.doesNotMatch(JSON.stringify(json), /"rata":/);
  } finally {
    hooks.deregister();
  }
});

test("Gagal cabut tidak menghasilkan konfirmasi sukses", async () => {
  await assert.rejects(() => cabutTautanOrangTua(async () =>
    Response.json({ error: "Tunggu sebentar." }, { status: 429 })), /Tunggu sebentar/);
  await assert.rejects(() => cabutTautanOrangTua(async () =>
    new Response(null, { status: 500 })), /belum berhasil dicabut/);
  assert.equal(await cabutTautanOrangTua(async () =>
    Response.json({ message: "Tautan aktif dicabut." })), "Tautan aktif dicabut.");
});

test("Preview alumni mempertahankan riwayat SNBP dan gerbang skenario", () => {
  const input = zonePreviewSchema.parse({
    tahun_lulus: 2026, riwayat_lulus_snbp: 2026, rata_utbk: 700,
    pilihan_snbt: [{ ptn: "UNUD", nama_prodi: "Akuntansi", jenjang: "D3" }],
  });
  const profil = buildPreviewProfil(input);
  const hasil = hitungStrategiZona({ profil, pilihan: input, simulasi_lolos_snbp: true });
  assert.equal(profil.sekolah.tahun_lulus, 2026);
  assert.equal(hasil.gerbang.snbt.terbuka, false);
  assert.match(hasil.gerbang.snbt.alasan, /2026/);
  assert.equal(hasil.hasil.snbt[0].zona, null);
  assert.equal(hasil.skenario_f3[1].aktif, false);
  assert.equal(hasil.skenario_f3[2].mandiri_status, "Jalur tertutup");
  assert.equal(hasil.skenario_f3[2].aktif, false);
  assert.match(hasil.skenario_f3[2].catatan, /2026/);

  const tahunIni = hitungStrategiZona({
    profil: { sekolah: { tahun_lulus: 2027, riwayat_lulus_snbp: 2027 } },
  });
  assert.equal(tahunIni.skenario_f3[2].mandiri_status, "Jalur tertutup");
  assert.equal(tahunIni.skenario_f3[2].aktif, false);
});

test("Nilai umum yang baru dipilih menggantikan rincian lama", () => {
  assert.deepEqual(nilaiProfil(750, Array(7).fill("600"), true), Array(7).fill(750));
  assert.deepEqual(nilaiProfil(700, ["600", "650"], true), [700, 700]);
  assert.deepEqual(nilaiProfil(700, ["0", "650", ""], false), [0, 650, 700]);
  assert.deepEqual(nilaiProfil(null, ["600", "650"], true), [null, null]);
});

test("Hasil zona menyertakan ambang dan matriks yang dipakai saat aturan diubah", () => {
  const aturan = {
    pita_rapor: { kuat_min: 82 },
    matriks_zona: { Longgar: { Kuat: "Realistis" } },
  };
  const prodi = {
    ptn: "UNUD", nama_prodi: "Akuntansi", jenjang: "D3",
    daya_tampung_snbp_2026: 50, peminat_snbp_2025: 100,
  };
  const hasil = hitungStrategiZona({
    aturan,
    profil: { sekolah: { status_eligible: "ELIGIBLE" }, rapor_snbp: { rata_sem_1_5: 83 } },
    pilihan: { pilihan_snbp: [prodi] },
    daftarProdi: [prodi],
  });
  assert.equal(hasil.aturan_zona.pita_rapor.kuat_min, 82);
  assert.equal(hasil.aturan_zona.pita_rapor.sedang_min, 85);
  assert.equal(hasil.aturan_zona.matriks_zona.Longgar.Kuat, hasil.hasil.snbp[0].zona);
  assert.equal(hasil.hasil.snbp[0].zona, "Realistis");
});
