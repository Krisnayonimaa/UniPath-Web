import assert from "node:assert/strict";
import test from "node:test";
import {
  cekMapelTka,
  DEFAULT_ATURAN_JALUR,
  evaluasiMandiri,
  hitungKeketatan,
  hitungPitaRapor,
  hitungPitaUtbk,
  hitungStrategiZona,
  hitungZonaDariMatriks,
  validasiPilihanSnbp,
  validasiPilihanSnbt,
} from "../src/lib/zona/index.js";
import { formatKeketatan, labelKeketatan } from "../src/lib/zona/keketatan.js";

const SAMPLE_PRODI_LIST = [
  {
    kode_prodi: "UNUD-TI",
    ptn: "UNUD",
    nama_prodi: "Teknologi Informasi",
    jenjang: "S1",
    rumpun: "Teknik dan komputer",
    provinsi_kode: "501",
    daya_tampung_snbp_2026: 40,
    peminat_snbp_2025: 476,
    daya_tampung_snbt_2026: 99,
    peminat_snbt_2025: 599,
    tautan_resmi: "https://e-registrasi.unud.ac.id/",
  },
  {
    kode_prodi: "UNDIKSHA-SI",
    ptn: "Undiksha",
    nama_prodi: "Sistem Informasi",
    jenjang: "S1",
    rumpun: "Teknik dan komputer",
    provinsi_kode: "501",
    daya_tampung_snbp_2026: 35,
    peminat_snbp_2025: 100,
    daya_tampung_snbt_2026: 60,
    peminat_snbt_2025: 150,
    tautan_resmi: "https://penerimaan.undiksha.ac.id/",
  },
  {
    kode_prodi: "UNDIKSHA-KED",
    ptn: "Undiksha",
    nama_prodi: "Kedokteran",
    jenjang: "S1",
    rumpun: "Kesehatan",
    provinsi_kode: "501",
    daya_tampung_snbp_2026: 20,
    peminat_snbp_2025: 500,
    daya_tampung_snbt_2026: 30,
    peminat_snbt_2025: 800,
    wajib_smbjm_cbt: true,
    tautan_resmi: "https://penerimaan.undiksha.ac.id/",
  },
  {
    kode_prodi: "PNB-MI",
    ptn: "PNB",
    nama_prodi: "Manajemen Informatika",
    jenjang: "D3",
    rumpun: "Teknik dan komputer",
    provinsi_kode: "501",
    daya_tampung_snbp_2026: 40,
    peminat_snbp_2025: 90,
    daya_tampung_snbt_2026: 50,
    peminat_snbt_2025: 110,
    tautan_resmi: "https://penerimaan.pnb.ac.id/",
  },
  {
    kode_prodi: "PNB-TRPL",
    ptn: "PNB",
    nama_prodi: "Teknologi Rekayasa Perangkat Lunak",
    jenjang: "D4",
    rumpun: "Teknik dan komputer",
    provinsi_kode: "501",
    daya_tampung_snbt_2026: 45,
    peminat_snbt_2025: 140,
  },
];

test("Z1-Z6: Matriks zona SNBP dari berbagai kombinasi keketatan & rapor", () => {
  // Z1: keketatan 35% (Longgar), rapor 92 (Kuat) -> Aman
  assert.equal(
    hitungZonaDariMatriks(
      hitungKeketatan(35, 100).kategori,
      hitungPitaRapor(92).pita
    ),
    "Aman"
  );

  // Z2: keketatan 35% (Longgar), rapor 80 (Kurang) -> Realistis
  assert.equal(
    hitungZonaDariMatriks(
      hitungKeketatan(35, 100).kategori,
      hitungPitaRapor(80).pita
    ),
    "Realistis"
  );

  // Z3: S1 TI UNUD SNBP (40 / 476 = 8.40% Moderat), rapor 89.5 (Sedang) -> Realistis
  const keketatanTiSnbp = hitungKeketatan(40, 476);
  assert.equal(keketatanTiSnbp.rasio, 8.4);
  assert.equal(keketatanTiSnbp.kategori, "Moderat");
  assert.equal(
    hitungZonaDariMatriks(keketatanTiSnbp.kategori, hitungPitaRapor(89.5).pita),
    "Realistis"
  );

  // Z4: keketatan 8.40%, rapor 84.9 -> Menantang
  assert.equal(
    hitungZonaDariMatriks("Moderat", hitungPitaRapor(84.9).pita),
    "Menantang"
  );

  // Z5: keketatan 4% (Ketat), rapor 95 (Kuat) -> Realistis
  assert.equal(
    hitungZonaDariMatriks(
      hitungKeketatan(4, 100).kategori,
      hitungPitaRapor(95).pita
    ),
    "Realistis"
  );

  // Z6: keketatan 4% (Ketat), rapor 87 (Sedang) -> Menantang
  assert.equal(
    hitungZonaDariMatriks(
      hitungKeketatan(4, 100).kategori,
      hitungPitaRapor(87).pita
    ),
    "Menantang"
  );
});

test("Z7: S1 TI UNUD SNBT (99/599 = 16.53%), UTBK 625 tryout -> Realistis + label estimasi", () => {
  const hasil = hitungStrategiZona({
    profil: {
      sekolah: { status_eligible: "ELIGIBLE", tahun_lulus: 2027 },
      utbk_snbt: {
        is_estimasi_tryout: true,
        subtes_7: { pu: 625, ppu: 625, pbm: 625, pk: 625, lbi: 625, lbe: 625, pm: 625 },
      },
    },
    pilihan: {
      pilihan_snbt: [{ ptn: "UNUD", nama_prodi: "Teknologi Informasi" }],
    },
    daftarProdi: SAMPLE_PRODI_LIST,
  });

  const item = hasil.hasil.snbt[0];
  assert.equal(item.keketatan.rasio, 16.53);
  assert.equal(item.zona, "Realistis");
  assert.equal(item.badge_estimasi, true);
  assert.ok(item.catatan.some((c) => c.includes("estimasi/tryout")));
});

test("Z8: Prodi tanpa peminat 2025 -> Data terbatas tanpa angka keketatan", () => {
  const keketatan = hitungKeketatan(30, null);
  assert.equal(keketatan.kategori, "Data terbatas");
  assert.equal(keketatan.rasio, null);
  assert.equal(hitungZonaDariMatriks(keketatan.kategori, "Kuat"), "Data terbatas");
});

test("Z9 & Z10: Batas pita tepat & batas keketatan tepat", () => {
  // Z9
  assert.equal(hitungPitaRapor(90).pita, "Kuat");
  assert.equal(hitungPitaRapor(85).pita, "Sedang");
  assert.equal(hitungPitaRapor(84.99).pita, "Kurang");
  assert.equal(hitungPitaUtbk(650).pita, "Kuat");
  assert.equal(hitungPitaUtbk(550).pita, "Sedang");
  assert.equal(hitungPitaUtbk(549.99).pita, "Kurang");

  // Z10
  assert.equal(hitungKeketatan(5, 100).kategori, "Ketat");
  assert.equal(hitungKeketatan(30, 100).kategori, "Longgar");

  // Label tampilan: 7,33% dan 28,57% berbeda, dan rasio di atas 100% tidak ditulis sebagai angka.
  assert.equal(labelKeketatan(hitungKeketatan(80, 1092)), "Moderat-ketat (7.33%)");
  assert.equal(labelKeketatan(hitungKeketatan(2, 7)), "Moderat (28.57%)");
  assert.equal(labelKeketatan(hitungKeketatan(15, 13)), "Kuota > peminat");
  assert.equal(formatKeketatan(null), "Data terbatas");
});

test("Z11: Status tidak eligible -> SNBP tertutup dan zona tidak dihitung", () => {
  const hasil = hitungStrategiZona({
    profil: {
      sekolah: { status_eligible: "TIDAK_ELIGIBLE", tahun_lulus: 2027 },
      rapor_snbp: { rata_sem_1_5: 95 },
    },
    pilihan: {
      pilihan_snbp: [{ ptn: "UNUD", nama_prodi: "Teknologi Informasi" }],
    },
    daftarProdi: SAMPLE_PRODI_LIST,
  });

  assert.equal(hasil.gerbang.snbp.terbuka, false);
  assert.equal(hasil.hasil.snbp[0].status_jalur, "Tertutup");
  assert.equal(hasil.hasil.snbp[0].zona, null);
});

test("Z12: Cek mapel TKA 2/2, 1/2, 0/2 tanpa mengubah zona", () => {
  const pendukung = ["Matematika Lanjut", "Fisika"];
  assert.equal(cekMapelTka(["Matematika Lanjut", "Fisika"], pendukung).label, "2/2");
  assert.equal(cekMapelTka(["Matematika Lanjut", "Kimia"], pendukung).label, "1/2");
  assert.equal(cekMapelTka(["Ekonomi", "Sosiologi"], pendukung).label, "0/2");

  const zonaDengan2 = hitungStrategiZona({
    profil: {
      sekolah: { status_eligible: "ELIGIBLE" },
      rapor_snbp: { rata_sem_1_5: 89.5 },
      tka_kemendikdasmen: {
        mapel_pilihan: [
          { nama_mapel: "Matematika Lanjut", skor: 700 },
          { nama_mapel: "Fisika", skor: 700 },
        ],
      },
    },
    pilihan: { pilihan_snbp: [{ ptn: "UNUD", nama_prodi: "Teknologi Informasi" }] },
    daftarProdi: SAMPLE_PRODI_LIST,
    petaMapelTka: [{ nama_prodi: "Teknologi Informasi", mapel_pendukung: pendukung }],
  });

  const zonaDengan0 = hitungStrategiZona({
    profil: {
      sekolah: { status_eligible: "ELIGIBLE" },
      rapor_snbp: { rata_sem_1_5: 89.5 },
      tka_kemendikdasmen: {
        mapel_pilihan: [{ nama_mapel: "Ekonomi", skor: 700 }],
      },
    },
    pilihan: { pilihan_snbp: [{ ptn: "UNUD", nama_prodi: "Teknologi Informasi" }] },
    daftarProdi: SAMPLE_PRODI_LIST,
    petaMapelTka: [{ nama_prodi: "Teknologi Informasi", mapel_pendukung: pendukung }],
  });

  assert.equal(zonaDengan2.hasil.snbp[0].tka.label, "2/2");
  assert.equal(zonaDengan0.hasil.snbp[0].tka.label, "0/2");
  assert.equal(zonaDengan2.hasil.snbp[0].zona, zonaDengan0.hasil.snbp[0].zona);
});

test("Z13 & V6: Jalur Mandiri tanpa zona dan Kedokteran Undiksha wajib SMBJM CBT", () => {
  const mandiriBiasa = evaluasiMandiri(SAMPLE_PRODI_LIST[0], {}, DEFAULT_ATURAN_JALUR);
  assert.equal(mandiriBiasa.zona, null);
  assert.ok(mandiriBiasa.skema.length > 0);
  assert.ok(mandiriBiasa.tautan_resmi.includes("unud.ac.id"));

  // V6: Undiksha Kedokteran
  const mandiriKedokteran = evaluasiMandiri(
    SAMPLE_PRODI_LIST[2],
    {},
    DEFAULT_ATURAN_JALUR
  );
  assert.equal(mandiriKedokteran.wajib_smbjm_cbt, true);
  assert.equal(mandiriKedokteran.banner, "Wajib tes SMBJM CBT");
  const aktifList = mandiriKedokteran.skema.filter((s) => s.aktif);
  const nonaktifList = mandiriKedokteran.skema.filter((s) => !s.aktif);
  assert.equal(aktifList.length, 1);
  assert.equal(aktifList[0].nama, "SMBJM CBT");
  assert.ok(nonaktifList.length >= 1);
});

test("V1-V5: Validator pilihan SNBP, SNBT, dan simulasi lockout F3", () => {
  // V1: SNBP 3 prodi -> ditolak
  const v1 = validasiPilihanSnbp(
    [
      { ptn: "UNUD", nama_prodi: "A", provinsi_kode: "501" },
      { ptn: "Undiksha", nama_prodi: "B", provinsi_kode: "501" },
      { ptn: "PNB", nama_prodi: "C", provinsi_kode: "501" },
    ],
    "501"
  );
  assert.equal(v1.sah, false);
  assert.ok(v1.peringatan.some((p) => p.kode === "SNBP_MAKS_PILIHAN"));

  // V2: SNBP 2 prodi, keduanya di luar provinsi sekolah
  const v2 = validasiPilihanSnbp(
    [
      { ptn: "UNUD", nama_prodi: "A", provinsi_kode: "501" },
      { ptn: "Undiksha", nama_prodi: "B", provinsi_kode: "501" },
    ],
    "317" // DKI Jakarta
  );
  assert.equal(v2.sah, false);
  assert.ok(v2.peringatan.some((p) => p.kode === "SNBP_WAJIB_SEPROVINSI"));

  // V3: SNBT 3 prodi vokasi tanpa D3
  const v3 = validasiPilihanSnbt([
    { jenjang: "D4" },
    { jenjang: "D4" },
    { jenjang: "D4" },
  ]);
  assert.equal(v3.sah, false);
  assert.ok(v3.peringatan.some((p) => p.kode === "SNBT_3_VOKASI_WAJIB_D3"));

  // V4: SNBT 4 prodi: 2 akademik + 2 vokasi dengan 1 D3 -> sah
  const v4 = validasiPilihanSnbt([
    { jenjang: "S1" },
    { jenjang: "S1" },
    { jenjang: "D4" },
    { jenjang: "D3" },
  ]);
  assert.equal(v4.sah, true);

  // V5: Simulasi lolos SNBP -> SNBT dan Mandiri tertutup
  const v5 = hitungStrategiZona({
    profil: { sekolah: { status_eligible: "ELIGIBLE", tahun_lulus: 2027 } },
    pilihan: {
      pilihan_snbt: [{ ptn: "UNUD", nama_prodi: "Teknologi Informasi" }],
      pilihan_mandiri: [{ ptn: "UNUD", nama_prodi: "Teknologi Informasi" }],
    },
    daftarProdi: SAMPLE_PRODI_LIST,
    simulasi_lolos_snbp: true,
  });
  assert.equal(v5.gerbang.snbt.terbuka, false);
  assert.equal(v5.gerbang.snbt.status, "Jalur tertutup");
  assert.equal(v5.gerbang.mandiri.terbuka, false);
  assert.equal(v5.gerbang.mandiri.status, "Jalur tertutup");
  assert.equal(v5.skenario_f3[2].aktif, false);
  assert.equal(v5.skenario_f3[2].mandiri_status, "Jalur tertutup");
});

test("A1: SNBT 2027 menerima lulusan 2025-2027 dan menolak 2024", () => {
  const gerbang = (tahun) =>
    hitungStrategiZona({ profil: { sekolah: { tahun_lulus: tahun } } }).gerbang;
  for (const tahun of [2025, 2026, 2027]) assert.equal(gerbang(tahun).snbt.terbuka, true);
  assert.equal(gerbang(2024).snbt.terbuka, false);
});

test("A2: riwayat lulus SNBP 2025/2026/2027 menutup SNBT dan Mandiri 2027", () => {
  const gerbang = (riwayat) =>
    hitungStrategiZona({
      profil: { sekolah: { tahun_lulus: 2027, riwayat_lulus_snbp: riwayat } },
    }).gerbang;
  assert.equal(gerbang(null).snbt.terbuka, true);
  assert.equal(gerbang(null).mandiri.terbuka, true);
  for (const r of [2025, 2026, 2027]) {
    assert.equal(gerbang(r).snbt.terbuka, false);
    assert.equal(gerbang(r).mandiri.terbuka, false);
  }
});

test("A3: SNBP 2027 hanya untuk siswa kelas terakhir 2027", () => {
  const snbp = (tahun) =>
    hitungStrategiZona({
      profil: { sekolah: { tahun_lulus: tahun, status_eligible: "ELIGIBLE" } },
    }).gerbang.snbp;
  assert.equal(snbp(2027).terbuka, true);
  assert.equal(snbp(2026).terbuka, false);
});

test("A4: SNBT 4 pilihan wajib minimal 1 akademik", () => {
  const v = validasiPilihanSnbt([
    { jenjang: "D4" },
    { jenjang: "D4" },
    { jenjang: "D3" },
    { jenjang: "D3" },
  ]);
  assert.equal(v.sah, false);
  assert.ok(v.peringatan.some((p) => p.kode === "SNBT_4_MIN_AKADEMIK"));
});

test("M2: pembagian otomatis tidak menyusun SNBT yang melanggar aturan 3-4 pilihan", async () => {
  const { bagiPilihanJalur } = await import("../src/lib/zona/validator.js");
  const kosong = { snbp: [], snbt: [], mandiri: [] };
  const key = (p) => p.kode_prodi;
  const p = (kode, jenjang) => ({ kode_prodi: kode, ptn: "UNUD", nama_prodi: kode, jenjang });
  const jenjangSnbt = (terpilih) => bagiPilihanJalur(kosong, terpilih, key).snbt.map((x) => x.jenjang).join(",");

  // 3-5 prodi S1: SNBT berhenti di 2 S1, sehingga zona tetap bisa dihitung.
  const limaS1 = ["A", "B", "C", "D", "E"].map((k) => p(k, "S1"));
  const jalur = bagiPilihanJalur(kosong, limaS1, key);
  assert.equal(jenjangSnbt(limaS1.slice(0, 3)), "S1,S1");
  assert.equal(jalur.snbt.length, 2);
  assert.equal(jalur.snbp.length, 2);
  assert.equal(validasiPilihanSnbt(jalur.snbt).sah, true);
  // D4 tidak menggantikan D3: pilihan ke-4 berupa D4 dilewati, D3 diterima.
  assert.equal(jenjangSnbt([p("A", "S1"), p("B", "S1"), p("C", "D4"), p("D", "D4")]), "S1,S1,D4");
  assert.equal(jenjangSnbt([p("A", "S1"), p("B", "S1"), p("C", "D4"), p("D", "D3")]), "S1,S1,D4,D3");
  // Pilihan tersimpan tetap di jalurnya.
  const asal = { snbp: [], snbt: [p("X", "D3")], mandiri: [] };
  assert.equal(bagiPilihanJalur(asal, [p("X", "D3"), p("A", "S1")], key).snbt.map(key).join(","), "X,A");
});
