#!/usr/bin/env node
/**
 * Pemeriksa rahasia sebelum commit/push untuk repo publik UniPath.
 *
 * Pemakaian:
 *   node scripts/check-secrets.js            -> periksa berkas yang di-stage (dipakai hook)
 *   node scripts/check-secrets.js --staged   -> sama dengan di atas
 *   node scripts/check-secrets.js --all      -> periksa semua berkas terlacak + berkas sensitif di disk
 *   node scripts/check-secrets.js --history  -> pindai seluruh riwayat Git
 *
 * Prinsip: skrip ini TIDAK PERNAH mencetak nilai rahasia. Keluarannya hanya
 * nama berkas, nomor baris, dan jenis pola yang cocok.
 *
 * Menutup temuan T-01, T-02, dan T-06 di docs/AUDIT_PLAN.md.
 */

import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";

const BATAS_UKURAN = 1024 * 1024; // 1 MB
const PENANDA_ABAIKAN = "cek-rahasia:abaikan";
const BERKAS_BASELINE = ".rahasia-baseline.txt";

/** Nama berkas yang tidak boleh masuk repo sama sekali. */
const BERKAS_TERLARANG = [
  { pola: /^\.env$/i, alasan: "berkas environment berisi nilai asli" },
  { pola: /^\.env\.(?!example$)/i, alasan: "berkas environment turunan" },
  { pola: /\.(pem|key|p12|pfx|jks|keystore|crt|cer)$/i, alasan: "kunci atau sertifikat" },
  { pola: /(^|\/)id_(rsa|dsa|ecdsa|ed25519)$/i, alasan: "kunci SSH privat" },
  { pola: /\.(bundle|bak)$/i, alasan: "cadangan repo" },
  { pola: /^npm\//, alasan: "data Nginx Proxy Manager (private key TLS)" },
  { pola: /^\.vercel\//, alasan: "metadata proyek Vercel" },
  { pola: /^\.next\//, alasan: "hasil build" },
  { pola: /(^|\/)node_modules\//, alasan: "dependensi" },
  { pola: /^\.claude\//, alasan: "konfigurasi asisten lokal" },
  { pola: /^CLAUDE\.local\.md$/, alasan: "catatan pribadi" },
  { pola: /(^|\/)secrets?\//i, alasan: "folder rahasia" },
];

/** Pola isi berkas yang menandakan rahasia. */
const POLA_ISI = [
  { nama: "string koneksi MongoDB berisi sandi", pola: /mongodb(\+srv)?:\/\/[^\s"'`]+:[^\s"'`@]+@/i },
  { nama: "kunci privat (PEM)", pola: /-----BEGIN [A-Z ]*PRIVATE KEY-----/ },
  { nama: "kunci OpenAI", pola: /\bsk-[A-Za-z0-9_-]{20,}/ },
  { nama: "kunci Google API", pola: /\bAIza[0-9A-Za-z_-]{30,}/ },
  { nama: "token GitHub", pola: /\bgh[pousr]_[A-Za-z0-9]{20,}/ },
  { nama: "kunci AWS", pola: /\bAKIA[0-9A-Z]{16}\b/ },
  { nama: "token Slack", pola: /\bxox[baprs]-[A-Za-z0-9-]{10,}/ },
  { nama: "JWT bertanda tangan", pola: /\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}/ },
  {
    nama: "nilai rahasia yang ditulis langsung di kode",
    pola: /(api[_-]?key|secret|passwd|password|token)\s*[:=]\s*["'][A-Za-z0-9_\-./+]{20,}["']/i,
  },
];

/** Berkas yang wajar memuat nama pola (dokumentasi), bukan nilai asli. */
const BERKAS_DIPERBOLEHKAN = new Set([".env.example"]);

function jalankanGit(arga) {
  try {
    return execFileSync("git", arga, { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
  } catch (galat) {
    if (galat.status === 1 && galat.stdout) return galat.stdout;
    throw galat;
  }
}

function daftarStaged() {
  const keluaran = jalankanGit(["diff", "--cached", "--name-only", "--diff-filter=ACMR"]);
  return keluaran.split("\n").filter(Boolean);
}

function daftarTerlacak() {
  const keluaran = jalankanGit(["ls-files"]);
  return keluaran.split("\n").filter(Boolean);
}

/**
 * @param {string} jalur nama berkas relatif terhadap akar repo
 * @param {boolean} dariIndex true: baca versi yang di-stage, false: baca berkas di disk
 */
function bacaBerkas(jalur, dariIndex) {
  if (!dariIndex) {
    try {
      return readFileSync(jalur, "utf8");
    } catch {
      return null;
    }
  }
  try {
    const isi = execFileSync("git", ["show", `:${jalur}`], {
      encoding: "utf8",
      maxBuffer: BATAS_UKURAN * 4,
      stdio: ["ignore", "pipe", "ignore"],
    });
    return isi;
  } catch {
    return null;
  }
}

function berkasBiner(isi) {
  return isi.includes("\u0000");
}

function periksaNama(jalur) {
  for (const aturan of BERKAS_TERLARANG) {
    if (aturan.pola.test(jalur)) {
      return `${jalur} — ${aturan.alasan}`;
    }
  }
  return null;
}

function periksaIsi(jalur, isi) {
  const temuan = [];
  if (isi.length > BATAS_UKURAN || berkasBiner(isi)) return temuan;

  const baris = isi.split(/\r?\n/);
  for (let i = 0; i < baris.length; i += 1) {
    const teks = baris[i];
    if (teks.includes(PENANDA_ABAIKAN)) continue;
    for (const aturan of POLA_ISI) {
      if (aturan.pola.test(teks)) {
        temuan.push({ jalur, baris: i + 1, nama: aturan.nama });
        break;
      }
    }
  }
  return temuan;
}

function pindaiBerkas(daftar, dariIndex = true) {
  const namaBermasalah = [];
  const isiBermasalah = [];

  for (const jalur of daftar) {
    const nama = BERKAS_DIPERBOLEHKAN.has(jalur) ? null : periksaNama(jalur);
    if (nama) {
      namaBermasalah.push(nama);
      continue;
    }

    const isi = bacaBerkas(jalur, dariIndex);
    if (isi === null) continue;
    isiBermasalah.push(...periksaIsi(jalur, isi));
  }

  return { namaBermasalah, isiBermasalah };
}

/** Berkas sensitif yang ada di disk tetapi tidak di-ignore oleh aturan repo. */
function berkasDiskBerisiko() {
  const kandidat = [
    ".env",
    ".env.local",
    ".env.production",
    "npm",
    ".claude",
    "CLAUDE.local.md",
    ".vercel",
  ];

  return kandidat.filter((jalur) => {
    if (!existsSync(jalur)) return false;
    try {
      execFileSync("git", ["ls-files", "--error-unmatch", jalur], { stdio: "ignore" });
      return false; // sudah terlacak, ditangani mode staged/all
    } catch {
      // belum terlacak, lanjut cek ignore
    }
    try {
      execFileSync("git", ["check-ignore", "-q", jalur], { stdio: "ignore" });
      return false; // sudah di-ignore
    } catch {
      return true; // ada di disk, belum terlacak, dan belum di-ignore
    }
  });
}

/** Memindai seluruh riwayat memakai pola yang sama seperti pemeriksaan berkas. */
function pindaiRiwayat() {
  let patch = "";
  try {
    patch = execFileSync(
      "git",
      [
        "log",
        "--all",
        "-p",
        "--unified=0",
        "--no-color",
        "--no-ext-diff",
        "--format=__commit__%H",
      ],
      { encoding: "utf8", maxBuffer: 256 * 1024 * 1024, stdio: ["ignore", "pipe", "ignore"] }
    );
  } catch (galat) {
    if (galat.stdout) patch = galat.stdout;
    else return [];
  }

  const temuan = [];
  const sudahAda = new Set();
  let revisi = "";
  let jalur = "";

  for (const baris of patch.split("\n")) {
    if (baris.startsWith("__commit__")) {
      revisi = baris.slice("__commit__".length).trim();
      continue;
    }
    if (baris.startsWith("+++ b/")) {
      jalur = baris.slice(6);
      continue;
    }
    if (!baris.startsWith("+") || baris.startsWith("+++")) continue;
    if (jalur.endsWith("package-lock.json")) continue;

    const isi = baris.slice(1);
    if (isi.includes(PENANDA_ABAIKAN)) continue;

    for (const aturan of POLA_ISI) {
      if (!aturan.pola.test(isi)) continue;
      const kunci = `${revisi}:${jalur}:${aturan.nama}`;
      if (!sudahAda.has(kunci)) {
        sudahAda.add(kunci);
        temuan.push({ revisi, jalur, nama: aturan.nama });
      }
      break;
    }
  }

  return temuan;
}

/** Temuan riwayat yang sudah ditinjau dan diterima, satu baris `<sha>:<jalur>`. */
function bacaBaseline() {
  if (!existsSync(BERKAS_BASELINE)) return [];
  return readFileSync(BERKAS_BASELINE, "utf8")
    .split(/\r?\n/)
    .map((baris) => baris.trim())
    .filter((baris) => baris && !baris.startsWith("#"))
    .map((baris) => {
      const [sha, ...sisa] = baris.split(":");
      return { sha, jalur: sisa.join(":") };
    });
}

function sudahDiterima(temuan, baseline) {
  return baseline.some(
    (catatan) => catatan.jalur === temuan.jalur && temuan.revisi.startsWith(catatan.sha)
  );
}

function cetakJudul(teks) {
  console.log(`\n${teks}`);
}

function laporkan(namaBermasalah, isiBermasalah, diskBerisiko) {
  let gagal = false;

  if (namaBermasalah.length > 0) {
    gagal = true;
    cetakJudul("Berkas yang tidak boleh masuk repo:");
    for (const item of namaBermasalah) console.log(`  - ${item}`);
  }

  if (isiBermasalah.length > 0) {
    gagal = true;
    cetakJudul("Isi berkas yang menyerupai rahasia:");
    for (const item of isiBermasalah) {
      console.log(`  - ${item.jalur}:${item.baris} — ${item.nama}`);
    }
    console.log("  Nilai tidak ditampilkan. Ganti dengan nama variabel di .env.");
  }

  if (diskBerisiko.length > 0) {
    gagal = true;
    cetakJudul("Berkas sensitif ada di disk tetapi belum di-ignore:");
    for (const jalur of diskBerisiko) console.log(`  - ${jalur}`);
    console.log("  Tambahkan pola ke .gitignore agar tidak ikut ter-commit.");
  }

  return gagal;
}

function main() {
  const argumen = new Set(process.argv.slice(2));
  const modeRiwayat = argumen.has("--history");
  const modeSemua = argumen.has("--all");

  if (modeRiwayat) {
    const temuan = pindaiRiwayat();
    const baseline = bacaBaseline();
    const baru = temuan.filter((t) => !sudahDiterima(t, baseline));
    const diterima = temuan.length - baru.length;

    if (baru.length > 0) {
      cetakJudul("Rahasia ditemukan di riwayat Git:");
      for (const t of baru) console.log(`  - ${t.revisi.slice(0, 8)} ${t.jalur} — ${t.nama}`);
      console.log("\nIkuti prosedur bagian 8 docs/AUDIT_PLAN.md: rotasi kunci lebih dulu,");
      console.log("baru bersihkan riwayat.");
      process.exit(1);
    }

    if (diterima > 0) {
      console.log(`Riwayat Git bersih. ${diterima} temuan lama tercatat di ${BERKAS_BASELINE}.`);
    } else {
      console.log("Riwayat Git bersih dari pola rahasia.");
    }
    return;
  }

  const daftar = modeSemua ? daftarTerlacak() : daftarStaged();
  if (daftar.length === 0) {
    console.log("Tidak ada berkas untuk diperiksa.");
    return;
  }

  const { namaBermasalah, isiBermasalah } = pindaiBerkas(daftar, !modeSemua);
  const diskBerisiko = modeSemua ? berkasDiskBerisiko() : [];
  const gagal = laporkan(namaBermasalah, isiBermasalah, diskBerisiko);

  if (gagal) {
    console.log("\nPemeriksaan gagal. Commit dibatalkan demi keamanan repo publik.");
    console.log("Rincian kebijakan: docs/AUDIT_PLAN.md bagian 3.");
    process.exit(1);
  }

  console.log(`Pemeriksaan lulus: ${daftar.length} berkas diperiksa, tidak ada rahasia.`);
}

main();
