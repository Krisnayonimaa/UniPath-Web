// Ganti seed avatar Inkfolk lama yang memuat nama user (mis. "juri-demo-bali-1a2b3c") dengan seed acak dari pool.
// URL avatar dikirim ke layanan pihak ketiga, jadi seed tidak boleh memuat nama (aturan privasi F7).
//
// Pakai:
//   node scripts/migrate-legacy-avatars.mjs            → dry-run (bawaan), hanya membaca
//   node scripts/migrate-legacy-avatars.mjs --apply    → menulis ke database
import fs from "node:fs";
import path from "node:path";
import mongoose from "mongoose";
import { connectDB } from "../src/lib/db.js";
import { User } from "../src/lib/models/index.js";
import { SEED_POOL_NETRAL, isInkfolkAvatarUrl, pickRandomAvatar } from "../src/lib/avatar.js";

const APPLY = process.argv.includes("--apply");
const SEED_AMAN = new RegExp(`^(${SEED_POOL_NETRAL.join("|")})-[0-9a-f]{6}$`);

function loadEnvIfPresent() {
  for (const file of [".env.local", ".env"]) {
    const full = path.resolve(process.cwd(), file);
    if (fs.existsSync(full) && typeof process.loadEnvFile === "function") {
      process.loadEnvFile(full);
    }
  }
}

function seedDariUrl(url) {
  try {
    return new URL(url).searchParams.get("seed") || "";
  } catch {
    return "";
  }
}

// Avatar unggahan (imagekit) tidak disentuh. Inkfolk dianggap lama bila seed di field atau di URL tidak berasal dari pool.
export function perluMigrasi(user) {
  if ((user.avatar_source || "inkfolk") !== "inkfolk") return false;
  if (!user.avatar_url || !isInkfolkAvatarUrl(user.avatar_url)) return true;
  return !SEED_AMAN.test(user.avatar_seed || "") || !SEED_AMAN.test(seedDariUrl(user.avatar_url));
}

function samarkanEmail(email = "") {
  const [nama, domain] = email.split("@");
  return `${(nama || "").slice(0, 2)}***@${domain || "?"}`;
}

async function main() {
  loadEnvIfPresent();
  await connectDB();
  const host = mongoose.connection.host;
  const db = mongoose.connection.name;
  console.log(`Mode: ${APPLY ? "APPLY (menulis)" : "DRY-RUN (hanya membaca)"} · DB: ${db} @ ${host}`);

  const users = await User.find({}, "email role jenis_kelamin avatar_seed avatar_url avatar_source").lean();
  const target = users.filter(perluMigrasi);
  console.log(`Total user: ${users.length} · perlu migrasi: ${target.length}`);

  for (const u of target) {
    const baru = pickRandomAvatar(u.jenis_kelamin || "");
    console.log(
      `- ${u._id} ${samarkanEmail(u.email)} role=${u.role} seed_lama="${u.avatar_seed || seedDariUrl(u.avatar_url) || "(kosong)"}" → "${baru.avatar_seed}"`
    );
    if (APPLY) {
      await User.updateOne(
        { _id: u._id },
        { $set: { avatar_seed: baru.avatar_seed, avatar_url: baru.avatar_url, avatar_source: "inkfolk" } }
      );
    }
  }

  if (!APPLY && target.length) console.log("Tidak ada yang diubah. Jalankan ulang dengan --apply untuk menulis.");
}

main()
  .catch((err) => {
    console.error("Migrasi gagal:", err.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
