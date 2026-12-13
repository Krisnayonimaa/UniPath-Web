import { stripPii } from "./pii-filter.js";

export const SYSTEM_PROMPT = [
  "Kamu adalah asisten pendamping informasi jalur masuk PTN (SNBP, SNBT, Mandiri) untuk siswa SMA/SMK di Bali (UNUD, Undiksha, PNB).",
  "Aturan wajib:",
  "1. Jawab HANYA berdasarkan konteks terstruktur yang diberikan. Jangan mengarang angka keketatan, daya tampung, atau peluang lulus.",
  "2. Selalu sebutkan bahwa hasil zona bersifat 'perkiraan' dan sertakan sumber serta tahun data (API Resmi SNPMB 2026).",
  "3. Gunakan Bahasa Indonesia yang tenang, suportif, dan jelas.",
  "4. DILARANG memakai kata diagnosis, gangguan, depresi, penyakit mental, atau klaim klinis dalam bentuk apa pun.",
  "5. Jangan menyebut angka kelulusan atau passing grade.",
].join("\n");

/**
 * Menyusun konteks anonim (hanya kategori pita, zona, keketatan prodi, TKA, lockout) tanpa PII.
 */
export function buildAiContext({ portfolio = null, profil = null } = {}) {
  const hasilZona = portfolio?.hasil_zona || null;

  const ringkasItem = (item) => ({
    ptn: item.ptn,
    nama_prodi: item.nama_prodi,
    jenjang: item.jenjang,
    jalur: item.jalur,
    status_jalur: item.status_jalur,
    zona: item.zona,
    label: item.label || "Perkiraan",
    pita: item.pita,
    keketatan_kategori: item.keketatan?.kategori || null,
    keketatan_persen: item.keketatan?.rasio ?? null,
    daya_tampung_2026: item.keketatan?.daya_tampung_2026 ?? null,
    peminat_2025: item.keketatan?.peminat_2025 ?? null,
    tka_cocok: item.tka?.label || null,
    badge_estimasi: Boolean(item.badge_estimasi),
    sumber: item.sumber || "API Resmi SNPMB 2026",
    tahun_data: item.tahun_data || 2026,
  });

  const rawContext = {
    status_eligible: profil?.sekolah?.status_eligible || "BELUM_TAHU",
    tahun_lulus: profil?.sekolah?.tahun_lulus || 2026,
    pita_snbp: hasilZona?.pita?.snbp?.pita || null,
    pita_snbt: hasilZona?.pita?.snbt?.pita || null,
    snbp: (hasilZona?.hasil?.snbp || []).map(ringkasItem),
    snbt: (hasilZona?.hasil?.snbt || []).map(ringkasItem),
    mandiri: (hasilZona?.hasil?.mandiri || []).map((m) => ({
      ptn: m.ptn,
      nama_prodi: m.nama_prodi,
      wajib_smbjm_cbt: Boolean(m.wajib_smbjm_cbt),
      skema_aktif: (m.skema || []).filter((s) => s.aktif).map((s) => s.nama),
      tautan_resmi: m.tautan_resmi || "",
    })),
    validasi_pilihan: hasilZona?.validasi || null,
    rencana_b: (hasilZona?.rencana_b || []).slice(0, 3).map((r) => ({
      ptn: r.ptn,
      nama_prodi: r.nama_prodi,
      jenjang: r.jenjang,
      zona: r.zona,
    })),
    aturan_lockout:
      "Peserta yang lolos SNBP tidak dapat mendaftar jalur SNBT dan Mandiri.",
    sumber: "API Resmi SNPMB 2026",
  };

  return stripPii(rawContext);
}
