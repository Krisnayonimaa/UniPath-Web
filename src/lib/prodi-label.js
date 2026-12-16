// Label tampilan data prodi. Nilai asli di database tidak diubah.

const FAKULTAS = {
  FMIPA: "MIPA",
  FE: "Ekonomi dan Bisnis",
  FTK: "Teknik dan Kejuruan",
  FOK: "Olahraga dan Kesehatan",
  FHIS: "Hukum dan Ilmu Sosial",
  FBS: "Bahasa dan Seni",
  FIP: "Ilmu Pendidikan",
  TD: "Fakultas belum terdata",
  Umum: "Fakultas belum terdata",
};

export function formatFakultas(nilai) {
  const teks = String(nilai || "").trim();
  return FAKULTAS[teks] || teks || FAKULTAS.TD;
}

// Skala lama (A/B/C) ditulis dengan padanan skala baru; huruf aslinya tetap terlihat.
const AKREDITASI = {
  a: "Unggul (A)",
  b: "Baik Sekali (B)",
  c: "Baik (C)",
  unggul: "Unggul",
  "baik sekali": "Baik Sekali",
  baik: "Baik",
  "prodi baru": "Prodi baru",
};

export function formatAkreditasi(nilai) {
  const teks = String(nilai || "").trim();
  if (!teks || teks.toUpperCase() === "TD") return "Data terbatas";
  return AKREDITASI[teks.toLowerCase()] || teks;
}

const TAHUN_DATA = {
  peminat2025: "peminat 2025",
  DT2026: "daya tampung 2026",
  DT_mandiri2025: "daya tampung Mandiri 2025",
  "akr_UKT2026/27": "akreditasi dan UKT 2026/27",
};

/** "DT2026;peminat2025" -> "daya tampung 2026, peminat 2025". Kode tak dikenal tidak ditampilkan. */
export function formatTahunData(kode) {
  const bagian = String(kode || "")
    .split(";")
    .map((k) => TAHUN_DATA[k.trim()])
    .filter(Boolean);
  return bagian.join(", ") || "peminat 2025, daya tampung 2026";
}
