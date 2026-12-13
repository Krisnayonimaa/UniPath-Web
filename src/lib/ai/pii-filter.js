const FORBIDDEN_KEYS = new Set([
  "nama",
  "nama_siswa",
  "username",
  "email",
  "nisn",
  "nama_sekolah",
  "sekolah_nama",
  "alamat",
  "ip",
  "ip_address",
  "telepon",
  "no_hp",
  "password",
  "password_hash",
  "token",
  "token_acak",
  "user_id",
  // Angka mentah privat siswa tidak dikirim ke AI
  "rata_sem_1_5",
  "nilai_rata",
  "skor",
  "subtes_7",
  "pu",
  "ppu",
  "pbm",
  "pk",
  "lbi",
  "lbe",
  "pm",
]);

const EMAIL_REGEX = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;
const IPV4_REGEX = /\b(?:\d{1,3}\.){3}\d{1,3}\b/g;
const NISN_REGEX = /\b\d{10}\b/g;

/**
 * Membersihkan pola PII (email, IP, NISN 10 digit) di dalam teks bebas.
 */
export function stripPiiText(text) {
  if (typeof text !== "string") {
    return "";
  }
  return text
    .replace(EMAIL_REGEX, "[email-disamarkan]")
    .replace(IPV4_REGEX, "[ip-disamarkan]")
    .replace(NISN_REGEX, "[nisn-disamarkan]")
    .trim();
}

/**
 * Menghapus field PII dan nilai mentah privat secara rekursif sebelum dikirim ke AI.
 */
export function stripPii(value) {
  if (value === null || value === undefined) {
    return value;
  }
  if (typeof value === "string") {
    return stripPiiText(value);
  }
  if (Array.isArray(value)) {
    return value.map((item) => stripPii(item));
  }
  if (typeof value === "object") {
    const clean = {};
    for (const [key, val] of Object.entries(value)) {
      if (FORBIDDEN_KEYS.has(key.toLowerCase())) {
        continue;
      }
      clean[key] = stripPii(val);
    }
    return clean;
  }
  return value;
}
