import fs from "node:fs";
import path from "node:path";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { connectDB } from "../src/lib/db.js";
import {
  AturanJalur,
  MapelPendukungTka,
  Prodi,
  RoadmapLangkah,
  User,
} from "../src/lib/models/index.js"; // memuat semua model ke mongoose.models
import { DEFAULT_ATURAN_JALUR } from "../src/lib/zona/defaults.js";

function loadEnvIfPresent() {
  for (const file of [".env.local", ".env"]) {
    const full = path.resolve(process.cwd(), file);
    if (fs.existsSync(full) && typeof process.loadEnvFile === "function") {
      process.loadEnvFile(full);
    }
  }
}

function parseArgs(argv) {
  let dataDir = path.resolve(process.cwd(), "data");
  let withDemo = false;

  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === "--data-dir" && argv[i + 1]) {
      dataDir = path.resolve(process.cwd(), argv[i + 1]);
      i += 1;
    } else if (argv[i] === "--with-demo") {
      withDemo = true;
    }
  }

  return { dataDir, withDemo };
}

function parseCsvLine(line) {
  const result = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === "," && !inQuotes) {
      result.push(current.trim());
      current = "";
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

function readCsv(filePath) {
  const raw = fs.readFileSync(filePath, "utf8").replace(/^\uFEFF/, "");
  const lines = raw.split(/\r?\n/).filter((l) => l.trim().length > 0);
  if (lines.length < 2) return [];

  const headers = parseCsvLine(lines[0]).map((h) => h.toLowerCase());
  return lines.slice(1).map((line) => {
    const cols = parseCsvLine(line);
    const row = {};
    headers.forEach((h, idx) => {
      row[h] = cols[idx] ?? "";
    });
    return row;
  });
}

function toNullableInt(val) {
  if (val === undefined || val === null) return null;
  const trimmed = String(val).trim();
  if (!trimmed || trimmed === "-" || trimmed.toUpperCase() === "TD" || trimmed.toUpperCase() === "N/A") {
    return null;
  }
  const cleaned = trimmed.replace(/[^\d.-]/g, "");
  if (!cleaned) return null;
  const n = Number(cleaned);
  return Number.isFinite(n) ? Math.round(n) : null;
}

function cleanText(val) {
  if (val === undefined || val === null) return null;
  const trimmed = String(val).trim();
  if (!trimmed || trimmed.toUpperCase() === "TD" || trimmed === "-") {
    return null;
  }
  return trimmed;
}

function extractFirstUrl(raw) {
  if (!raw) return "";
  const parts = String(raw)
    .split("|")
    .map((p) => p.trim());
  return parts.find((p) => p.startsWith("http")) || "";
}

function normalizePtn(raw) {
  const lower = String(raw || "").toLowerCase();
  if (lower.includes("unud") || lower.includes("udayana")) return "UNUD";
  if (lower.includes("undiksha") || lower.includes("ganesha")) return "Undiksha";
  if (lower.includes("pnb") || lower.includes("politeknik negeri bali")) {
    return "PNB";
  }
  return "UNUD";
}

function normalizeJenjang(raw) {
  const up = String(raw || "S1").toUpperCase();
  if (up.includes("D3") || up.includes("D-III") || up.includes("DIPLOMA 3")) {
    return "D3";
  }
  if (up.includes("D4") || up.includes("D-IV") || up.includes("SARJANA TERAPAN")) {
    return "D4";
  }
  return "S1";
}

async function seedAturan() {
  await AturanJalur.updateOne(
    { kode: DEFAULT_ATURAN_JALUR.kode },
    { $set: DEFAULT_ATURAN_JALUR },
    { upsert: true }
  );
  console.log(`✔ aturan_jalur (${DEFAULT_ATURAN_JALUR.kode}) tersimpan.`);
}

async function seedProdi(dataDir) {
  const csvPath = path.join(dataDir, "data_prodi.csv");
  if (!fs.existsSync(csvPath)) {
    console.log(`ℹ Dilewati: ${csvPath} tidak ditemukan.`);
    return;
  }

  const rows = readCsv(csvPath);
  const ops = rows.map((row, idx) => {
    const ptn = normalizePtn(row.ptn || row.nama_ptn || row.kampus);
    const namaProdi = row.nama_prodi || row.prodi || `Prodi ${idx + 1}`;
    const jenjang = normalizeJenjang(row.jenjang);
    const slug = namaProdi
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    const kodeProdi =
      row.kode_prodi ||
      row.kode ||
      `${ptn}-${jenjang}-${slug}`;
    const wajibCbt =
      ptn === "Undiksha" &&
      DEFAULT_ATURAN_JALUR.prodi_wajib_cbt_undiksha.some((k) =>
        namaProdi.toLowerCase().includes(k.toLowerCase())
      );

    const fakultas = cleanText(row.fakultas);
    const rumpun = cleanText(row.rumpun) || cleanText(row.kelompok) || fakultas || "Umum";
    const tahunAngka =
      /^\d{4}$/.test(String(row.tahun_data || "").trim())
        ? Number(row.tahun_data)
        : 2026;

    return {
      updateOne: {
        filter: { kode_prodi: kodeProdi },
        update: {
          $set: {
            kode_prodi: kodeProdi,
            ptn,
            nama_prodi: namaProdi,
            jenjang,
            rumpun,
            fakultas,
            akreditasi: cleanText(row.akreditasi),
            provinsi_kode: row.provinsi_kode || "501",
            daya_tampung_snbp_2026: toNullableInt(
              row.daya_tampung_snbp_2026 ?? row.daya_tampung_snbp ?? row.dt_snbp_2026
            ),
            peminat_snbp_2025: toNullableInt(
              row.peminat_snbp_2025 ?? row.peminat_snbp
            ),
            daya_tampung_snbt_2026: toNullableInt(
              row.daya_tampung_snbt_2026 ?? row.daya_tampung_snbt ?? row.dt_snbt_2026
            ),
            peminat_snbt_2025: toNullableInt(
              row.peminat_snbt_2025 ?? row.peminat_snbt
            ),
            daya_tampung_mandiri_2026: toNullableInt(
              row.daya_tampung_mandiri_2026 ?? row.daya_tampung_mandiri
            ),
            ukt_rentang: cleanText(row.ukt_rentang),
            butuh_portofolio:
              String(row.butuh_portofolio || "").toLowerCase() === "true" ||
              String(row.portofolio || "").toLowerCase() === "ya",
            wajib_smbjm_cbt: wajibCbt,
            tautan_resmi: row.tautan_resmi || "",
            sumber: row.sumber || "SNPMB (peminat 2025, daya tampung 2026)",
            tahun_data: tahunAngka,
            keterangan_tahun_data: row.tahun_data || "",
            status_data: row.status || "",
          },
        },
        upsert: true,
      },
    };
  });

  if (ops.length > 0) {
    await Prodi.bulkWrite(ops);
  }
  console.log(`✔ prodi: ${ops.length} baris diimpor/diperbarui.`);
}

async function seedRoadmap(dataDir) {
  const csvPath = path.join(dataDir, "roadmap_langkah.csv");
  if (!fs.existsSync(csvPath)) {
    console.log(`ℹ Dilewati: ${csvPath} tidak ditemukan.`);
    return;
  }

  const rows = readCsv(csvPath);
  const ops = rows.map((row, idx) => {
    const jalur = row.jalur || "SNBP";
    const ptn = row.ptn || "UMUM";
    const skema = row.skema || "";
    const urutan = toNullableInt(row.urutan || row.langkah_ke) || idx + 1;
    const judul = row.judul || row.langkah || `Langkah ${urutan}`;
    const kodeLangkah = cleanText(row.id) || `${jalur}-${ptn}-${skema}-${urutan}`;

    return {
      updateOne: {
        filter: { kode_langkah: kodeLangkah },
        update: {
          $set: {
            kode_langkah: kodeLangkah,
            jalur,
            ptn,
            skema,
            urutan,
            judul,
            deskripsi: row.deskripsi || row.catatan || "",
            pelaku: row.pelaku || "",
            berkas: row.berkas
              ? row.berkas
                  .split(";")
                  .map((b) => b.trim())
                  .filter(Boolean)
              : [],
            jadwal_referensi_2026: row.jadwal_referensi_2026 || "",
            tautan_resmi: row.tautan_resmi || extractFirstUrl(row.sumber),
            sumber: row.sumber || "Juknis Resmi 2026",
            tahun: toNullableInt(row.tahun) || 2026,
            status_data: row.status || "",
          },
        },
        upsert: true,
      },
    };
  });

  if (ops.length > 0) {
    await RoadmapLangkah.bulkWrite(ops);
  }
  console.log(`✔ roadmap_langkah: ${ops.length} baris diimpor/diperbarui.`);
}

async function seedMapelTkaDefault() {
  const defaults = [
    {
      nama_prodi: "Teknologi Informasi",
      rumpun: "Teknik dan Komputer",
      mapel_pendukung: ["Matematika Lanjut", "Fisika"],
    },
    {
      nama_prodi: "Kedokteran",
      rumpun: "Kesehatan",
      mapel_pendukung: ["Biologi", "Kimia"],
    },
    {
      nama_prodi: "Akuntansi",
      rumpun: "Ekonomi dan Bisnis",
      mapel_pendukung: ["Ekonomi", "Matematika"],
    },
  ];

  for (const item of defaults) {
    await MapelPendukungTka.updateOne(
      { nama_prodi: item.nama_prodi },
      { $set: { ...item, sumber: "Kepmendikdasmen 102/M/2025" } },
      { upsert: true }
    );
  }
  console.log("✔ mapel_pendukung_tka default tersimpan.");
}

async function seedDemoUsers() {
  const demoPass = process.env.DEMO_USER_PASSWORD;
  if (!demoPass) {
    throw new Error("DEMO_USER_PASSWORD wajib diisi (set di .env.local) untuk seed akun demo.");
  }
  const hash = await bcrypt.hash(demoPass, 10);

  await User.updateOne(
    { email: "siswa.demo@unipath.id" },
    {
      $setOnInsert: {
        email: "siswa.demo@unipath.id",
        username: "Siswa Demo Bali",
        password_hash: hash,
        role: "student",
        consent_f7_at: new Date(),
      },
    },
    { upsert: true }
  );

  await User.updateOne(
    { email: "admin.demo@unipath.id" },
    {
      $setOnInsert: {
        email: "admin.demo@unipath.id",
        username: "Admin Tim UniPath",
        password_hash: hash,
        role: "admin",
        consent_f7_at: new Date(),
      },
    },
    { upsert: true }
  );
  console.log("✔ Akun demo (siswa.demo@unipath.id & admin.demo@unipath.id) siap.");
}

async function main() {
  loadEnvIfPresent();
  const { dataDir, withDemo } = parseArgs(process.argv.slice(2));

  await connectDB();
  // autoIndex mati di produksi (db.js), jadi index unik (email, token, dll.) dibuat di sini. Aditif, tidak menghapus index lain.
  // Gagal bila data lama sudah memuat duplikat: bersihkan dulu, jangan diabaikan.
  for (const model of Object.values(mongoose.models)) {
    await model.createIndexes();
  }
  await seedAturan();
  await seedProdi(dataDir);
  await seedRoadmap(dataDir);
  await seedMapelTkaDefault();
  if (withDemo) {
    await seedDemoUsers();
  }
}

main()
  .then(async () => {
    await mongoose.disconnect();
    console.log("Seed selesai.");
    process.exit(0);
  })
  .catch(async (err) => {
    console.error("Seed gagal:", err);
    await mongoose.disconnect().catch(() => {});
    process.exit(1);
  });
