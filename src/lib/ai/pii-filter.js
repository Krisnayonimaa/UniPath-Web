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
// Nomor HP Indonesia: 08xx / +628xx, boleh dipisah spasi atau tanda hubung.
const PHONE_REGEX = /(?:\+62[\s-]?|\b0)8[\d\s-]{7,12}\d/g;

/**
 * Membersihkan pola PII (email, IP, NISN 10 digit) di dalam teks bebas.
 */
export function stripPiiText(text) {
  if (typeof text !== "string") {
    return "";
  }
  return text
    .replace(EMAIL_REGEX, "[email-disamarkan]")
    .replace(PHONE_REGEX, "[hp-disamarkan]")
    .replace(IPV4_REGEX, "[ip-disamarkan]")
    .replace(NISN_REGEX, "[nisn-disamarkan]")
    .trim();
}

/**
 * Menyamarkan identitas milik user sendiri (nama lengkap dan nama depan) yang diketik bebas.
 * Kata pendek (< 3 huruf) dilewati agar tidak merusak kata umum.
 */
export function samarkanIdentitas(text, identitas = []) {
  if (typeof text !== "string" || !text) {
    return text;
  }
  const kandidat = new Set();
  for (const nilai of identitas) {
    const bersih = String(nilai || "").trim();
    if (bersih.length < 3) continue;
    kandidat.add(bersih);
    const depan = bersih.split(/\s+/)[0];
    if (depan.length >= 3) kandidat.add(depan);
  }
  let hasil = text;
  // Yang terpanjang dulu supaya nama lengkap tidak tersisa sebagian.
  for (const k of [...kandidat].sort((a, b) => b.length - a.length)) {
    const pola = k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    hasil = hasil.replace(new RegExp(`(?<![\\p{L}\\d])${pola}(?![\\p{L}\\d])`, "giu"), "[nama-disamarkan]");
  }
  return hasil;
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
