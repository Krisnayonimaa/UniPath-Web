import crypto from "crypto";

const INKFOLK_SVG_BASE = "https://ink-folk.vercel.app/api/v1/folk/svg";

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

const SEED_POOL_NETRAL = [...SEED_POOL_COWOK, ...SEED_POOL_CEWEK];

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
 * Menggunakan shape=circle agar cocok di kartu profil sidebar & halaman akun.
 */
export function buildInkfolkAvatarUrl(seed, jenisKelamin = "") {
  const cleanSeed = String(seed || "unipath-siswa").trim() || "unipath-siswa";
  const params = new URLSearchParams({
    seed: cleanSeed,
    shape: "circle",
  });
  const gender = resolveInkfolkGender(jenisKelamin);
  if (gender) {
    params.set("gender", gender);
  }
  return `${INKFOLK_SVG_BASE}?${params.toString()}`;
}

/**
 * Pilih seed acak + URL SVG Inkfolk berdasarkan jenis kelamin user ('L' cowok, 'P' cewek).
 */
export function pickRandomAvatar(jenisKelamin = "", usernameHint = "") {
  const pool =
    jenisKelamin === "L"
      ? SEED_POOL_COWOK
      : jenisKelamin === "P"
        ? SEED_POOL_CEWEK
        : SEED_POOL_NETRAL;

  const baseSeed = pool[crypto.randomInt(0, pool.length)];
  const suffix = crypto.randomBytes(3).toString("hex");
  const hintSlug = String(usernameHint || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 14);
  const avatar_seed = hintSlug ? `${hintSlug}-${suffix}` : `${baseSeed}-${suffix}`;

  return {
    avatar_seed,
    avatar_url: buildInkfolkAvatarUrl(avatar_seed, jenisKelamin),
  };
}
