import crypto from "crypto";

const INKFOLK_SVG_BASE = "https://ink-folk.vercel.app/api/v1/folk/svg";

// Seed netral saat avatar_seed kosong: jangan pernah memakai username/nama user.
export const DEFAULT_AVATAR_SEED = "unipath-siswa";

const SEED_POOL_COWOK = [
  "arya-bali",
  "made-denpasar",
  "bagus-unud",
  "dimas-teknik",
  "rizky-gianyar",
  "putu-buleleng",
  "fajar-badung",
  "rendi-tabanan",
];

const SEED_POOL_CEWEK = [
  "putri-bali",
  "ayu-denpasar",
  "sinta-undiksha",
  "nadia-pnb",
  "intan-gianyar",
  "dewi-badung",
  "citra-tabanan",
  "ratna-klungkung",
];

export const SEED_POOL_NETRAL = [...SEED_POOL_COWOK, ...SEED_POOL_CEWEK];

/**
 * Konversi jenis kelamin internal ('L'/'P'/'') ke parameter gender API Inkfolk.
 */
export function resolveInkfolkGender(jenisKelamin = "") {
  if (jenisKelamin === "L") return "masculine";
  if (jenisKelamin === "P") return "feminine";
  return "";
}

/**
 * Bangun URL SVG avatar dinamis dari layanan Inkfolk (lisensi MIT).
 * Memakai mode Folk (style=folk) dan latar #F7FAFD agar selaras dengan tema UniPath.
 */
export function buildInkfolkAvatarUrl(seed, jenisKelamin = "") {
  const cleanSeed = String(seed || DEFAULT_AVATAR_SEED).trim() || DEFAULT_AVATAR_SEED;
  const params = new URLSearchParams({
    seed: cleanSeed,
    style: "folk",
    shape: "circle",
    background: "F7FAFD",
  });
  const gender = resolveInkfolkGender(jenisKelamin);
  if (gender) {
    params.set("gender", gender);
  }
  return `${INKFOLK_SVG_BASE}?${params.toString()}`;
}

export function isInkfolkAvatarUrl(url) {
  return String(url || "").startsWith(INKFOLK_SVG_BASE);
}

/**
 * Selaraskan URL Inkfolk lama agar selalu memakai style=folk & background=F7FAFD
 * tanpa menimpa foto profil custom (Cloudinary).
 */
export function normalizeInkfolkAvatarUrl(url, seed, jenisKelamin = "") {
  if (!url || !isInkfolkAvatarUrl(url)) return url || "";
  if (url.includes("style=folk") && url.includes("background=F7FAFD")) {
    return url;
  }
  return buildInkfolkAvatarUrl(seed, jenisKelamin);
}

/**
 * Pilih seed acak + URL SVG Inkfolk berdasarkan jenis kelamin user ('L' cowok, 'P' cewek).
 */
// Seed tidak memuat nama user: URL avatar dikirim ke layanan pihak ketiga (Inkfolk).
export function pickRandomAvatar(jenisKelamin = "") {
  const pool =
    jenisKelamin === "L"
      ? SEED_POOL_COWOK
      : jenisKelamin === "P"
        ? SEED_POOL_CEWEK
        : SEED_POOL_NETRAL;

  const baseSeed = pool[crypto.randomInt(0, pool.length)];
  const suffix = crypto.randomBytes(3).toString("hex");
  const avatar_seed = `${baseSeed}-${suffix}`;

  return {
    avatar_seed,
    avatar_url: buildInkfolkAvatarUrl(avatar_seed, jenisKelamin),
  };
}
