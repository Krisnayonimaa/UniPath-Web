import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { connectDB } from "../src/lib/db.js";
import {
  AturanJalur,
  Checkin,
  MapelPendukungTka,
  Portfolio,
  Prodi,
  Profile,
  ShareLink,
  User,
} from "../src/lib/models/index.js";
import { DEFAULT_ATURAN_JALUR, hitungStrategiZona } from "../src/lib/zona/index.js";

const JURI_EMAIL = "juri.demo@unipath.id";

function loadEnvIfPresent() {
  for (const file of [".env.local", ".env"]) {
    const full = path.resolve(process.cwd(), file);
    if (fs.existsSync(full) && typeof process.loadEnvFile === "function") {
      process.loadEnvFile(full);
    }
  }
}

function toPilihanItem(prodi) {
  return {
    kode_prodi: prodi.kode_prodi,
    ptn: prodi.ptn,
    nama_prodi: prodi.nama_prodi,
    jenjang: prodi.jenjang,
    provinsi_kode: prodi.provinsi_kode || "501",
  };
}

async function main() {
  loadEnvIfPresent();
  const JURI_PASSWORD = process.env.JURI_DEMO_PASSWORD;
  if (!JURI_PASSWORD) {
    throw new Error("JURI_DEMO_PASSWORD wajib diisi (set di .env.local) untuk seed akun juri.");
  }
  const JURI_TOKEN_ORTU = crypto.randomBytes(24).toString("hex");
  await connectDB();

  const passwordHash = await bcrypt.hash(JURI_PASSWORD, 10);
  const user = await User.findOneAndUpdate(
    { email: JURI_EMAIL },
    {
      $set: {
        email: JURI_EMAIL,
        username: "Juri Demo Bali",
        password_hash: passwordHash,
        role: "student",
        consent_f7_at: new Date(),
      },
    },
    { upsert: true, new: true }
  );

  const profilData = {
    user_id: user._id,
    sekolah: {
      provinsi_kode: "501",
      jenis: "SMA",
      akreditasi: "A",
      pakai_erapor: true,
      status_eligible: "ELIGIBLE",
      tahun_lulus: 2026,
    },
    rapor_snbp: {
      rata_sem_1_5: 88.5,
      siap_portofolio_seni_olahraga: false,
    },
    tka_kemendikdasmen: {
      memiliki_nilai_tka: true,
      is_estimasi: true,
      mapel_pilihan: [
        { nama_mapel: "Matematika Lanjut", skor: 660 },
        { nama_mapel: "Fisika", skor: 635 },
      ],
    },
    utbk_snbt: {
      is_estimasi_tryout: true,
      subtes_7: {
        pu: 675,
        ppu: 610,
        pbm: 585,
        pk: 645,
        lbi: 660,
        lbe: 620,
        pm: 560,
      },
    },
    minat: {
      rumpun_minat: ["Teknik", "MIPA"],
      ptn_diutamakan: ["UNUD", "Undiksha"],
    },
    updated_at: new Date(),
  };

  await Profile.findOneAndUpdate(
    { user_id: user._id },
    { $set: profilData },
    { upsert: true, new: true }
  );

  const [daftarProdi, petaMapelTka, aturanDb] = await Promise.all([
    Prodi.find({}).lean(),
    MapelPendukungTka.find({}).lean(),
    AturanJalur.findOne({ kode: "default_2026" }).lean(),
  ]);

  const unudInf =
    daftarProdi.find((p) => p.ptn === "UNUD" && /informatika/i.test(p.nama_prodi)) ||
    daftarProdi.find((p) => p.ptn === "UNUD");
  const undikshaIlkom =
    daftarProdi.find(
      (p) => p.ptn === "Undiksha" && /ilmu komputer/i.test(p.nama_prodi)
    ) || daftarProdi.find((p) => p.ptn === "Undiksha");
  const undikshaSi = daftarProdi.find(
    (p) => p.ptn === "Undiksha" && /sistem informasi/i.test(p.nama_prodi)
  );
  const undikshaKed = daftarProdi.find(
    (p) => p.ptn === "Undiksha" && /kedokteran/i.test(p.nama_prodi)
  );

  const pilihanSnbp = [unudInf, undikshaIlkom].filter(Boolean).map(toPilihanItem);
  const pilihanSnbt = [unudInf, undikshaIlkom, undikshaSi]
    .filter(Boolean)
    .map(toPilihanItem);
  const pilihanMandiri = [unudInf, undikshaKed].filter(Boolean).map(toPilihanItem);

  const pilihan = {
    pilihan_snbp: pilihanSnbp,
    pilihan_snbt: pilihanSnbt,
    pilihan_mandiri: pilihanMandiri,
  };

  const hasilKalkulasi = hitungStrategiZona({
    profil: profilData,
    pilihan,
    daftarProdi,
    petaMapelTka,
    aturan: aturanDb || DEFAULT_ATURAN_JALUR,
    simulasi_lolos_snbp: false,
  });

  await Portfolio.findOneAndUpdate(
    { user_id: user._id },
    {
      $set: {
        user_id: user._id,
        pilihan_snbp: pilihan.pilihan_snbp,
        pilihan_snbt: pilihan.pilihan_snbt,
        pilihan_mandiri: pilihan.pilihan_mandiri,
        hasil_zona: hasilKalkulasi,
        hasil_validasi: hasilKalkulasi.validasi,
        skenario_f3: hasilKalkulasi.skenario_f3,
      },
    },
    { upsert: true, new: true }
  );

  // Pastikan tepat 2 check-in (SEBELUM lebih lama, SESUDAH lebih baru) untuk tren grafik nyata
  await Checkin.deleteMany({ user_id: user._id });
  const now = Date.now();
  await Checkin.insertMany([
    {
      user_id: user._id,
      tahap: "SEBELUM",
      kejelasan_arah: 2,
      tekanan_lingkungan: 4,
      kesiapan_memutuskan: 2,
      created_at: new Date(now - 3 * 24 * 60 * 60 * 1000),
      updated_at: new Date(now - 3 * 24 * 60 * 60 * 1000),
    },
    {
      user_id: user._id,
      tahap: "SESUDAH",
      kejelasan_arah: 4,
      tekanan_lingkungan: 2,
      kesiapan_memutuskan: 4,
      created_at: new Date(now - 60 * 1000),
      updated_at: new Date(now - 60 * 1000),
    },
  ]);

  const expiredAt = new Date(now + 90 * 24 * 60 * 60 * 1000);
  await ShareLink.updateMany({ user_id: user._id }, { $set: { is_revoked: true } });
  await ShareLink.findOneAndUpdate(
    { token_acak: JURI_TOKEN_ORTU },
    {
      $set: {
        user_id: user._id,
        token_acak: JURI_TOKEN_ORTU,
        bagian_dibagikan: [
          "zona",
          "portofolio",
          "skenario_f3",
          "rencana_b",
          "checkin",
        ],
        is_revoked: false,
        kedaluwarsa_at: expiredAt,
      },
    },
    { upsert: true, new: true }
  );

  console.log("✔ Akun demo khusus juri siap:");
  console.log(`  - Email    : ${JURI_EMAIL}`);
  console.log(`  - Prodi    : SNBP=${pilihanSnbp.length}, SNBT=${pilihanSnbt.length}, Mandiri=${pilihanMandiri.length}`);
  console.log(`  - Ortu URL : /ortu/${JURI_TOKEN_ORTU}`);
}

main()
  .catch((err) => {
    console.error("Seed juri gagal:", err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect().catch(() => {});
  });
