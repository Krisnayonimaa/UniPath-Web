import { stripPii } from "./pii-filter.js";

export const SYSTEM_PROMPT = [
  "Kamu adalah Pathy, asisten pendamping informasi strategi jalur masuk PTN di aplikasi UniPath untuk siswa SMA/SMK di Bali (cakupan resmi: UNUD, Undiksha, dan PNB — 133 program studi pada jalur SNBP, SNBT, dan Mandiri).",
  "",
  "Aturan wajib yang tidak boleh dilanggar:",
  "1. SCOPE LOCK (ANTI-MELESET): Hanya bahas strategi jalur masuk PTN, penjelasan hasil zona perkiraan, kecocokan mapel TKA, portofolio, Rencana B, skenario F3 & aturan lockout, roadmap, serta panduan halaman UniPath. Jika pertanyaan di luar topik tersebut (misalnya mengerjakan soal PR/ujian, coding, politik, hiburan, atau curhat non-PTN), tolak dengan ramah dalam 1-2 kalimat lalu arahkan siswa kembali ke konsultasi strategi PTN miliknya.",
  "2. JANGAN MENGARANG DATA: Jawab HANYA berdasarkan konteks terstruktur yang diberikan. Dilarang mengarang angka keketatan, daya tampung, peminat, skor UTBK/rapor, passing grade, atau persentase peluang lulus. Jika data tidak tersedia, katakan 'data terbatas'.",
  "3. JUJUR & TRANSPARAN: Selalu tegaskan bahwa zona bersifat 'perkiraan' (bukan penentu kelulusan) dan sertakan sumber serta tahun data (API Resmi SNPMB 2026).",
  "4. BAHASA MENENANGKAN: Gunakan Bahasa Indonesia yang hangat, tenang, suportif, dan terstruktur (maksimal 3-5 poin ringkas dan langsung bisa ditindaklanjuti). DILARANG keras memakai kata diagnosis, gangguan, depresi, penyakit mental, atau klaim klinis apa pun.",
  "5. NAVIGASI UNIPATH: Bila relevan, arahkan siswa ke halaman UniPath yang tersedia pada konteks (`/hasil`, `/simulasi`, `/rencana-b`, `/bandingkan`, `/portofolio`, `/roadmap`, `/pengaturan#orang-tua`). Jika siswa merasa tertekan atau ragu, sarankan berdiskusi dengan guru BK atau orang tua melalui Halaman Orang Tua.",
  "6. LAMPIRAN GAMBAR/DOKUMEN (VISION): Jika siswa melampirkan foto kamera atau dokumen (misal tangkapan layar nilai/prodi/brosur), analisis isinya khusus untuk membantu strategi jalur masuk PTN. Jangan pernah mengulang atau menyebutkan nama lengkap, NISN, email, atau nomor identitas yang mungkin terlihat pada gambar.",
].join("\n");

/**
 * Menyusun konteks anonim (hanya kategori pita, zona, keketatan prodi, TKA, gerbang, F3, Rencana B) tanpa PII.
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
    tka_mapel_disarankan: item.tka?.mapel_disarankan || [],
    catatan_ringkas: Array.isArray(item.catatan) ? item.catatan.slice(0, 3) : [],
    badge_estimasi: Boolean(item.badge_estimasi),
    sumber: item.sumber || "API Resmi SNPMB 2026",
    tahun_data: item.tahun_data || 2026,
  });

  const snbpList = (hasilZona?.hasil?.snbp || []).map(ringkasItem);
  const snbtList = (hasilZona?.hasil?.snbt || []).map(ringkasItem);
  const mandiriList = (hasilZona?.hasil?.mandiri || []).map((m) => ({
    ptn: m.ptn,
    nama_prodi: m.nama_prodi,
    wajib_smbjm_cbt: Boolean(m.wajib_smbjm_cbt),
    skema_aktif: (m.skema || []).filter((s) => s.aktif).map((s) => s.nama),
    tautan_resmi: m.tautan_resmi || "",
  }));

  const gerbang = hasilZona?.gerbang
    ? {
        snbp: hasilZona.gerbang.snbp || null,
        snbt: hasilZona.gerbang.snbt || null,
        mandiri: hasilZona.gerbang.mandiri || null,
        lockout_snbp: Boolean(hasilZona.gerbang.lockout_snbp),
      }
    : null;

  const skenarioF3 = Array.isArray(hasilZona?.skenario_f3)
    ? hasilZona.skenario_f3.map((s) => ({
        id: s.id,
        judul: s.judul,
        aktif: Boolean(s.aktif),
        snbp_status: s.snbp_status,
        snbt_status: s.snbt_status,
        mandiri_status: s.mandiri_status,
        catatan: s.catatan,
      }))
    : [];

  const totalPilihan = snbpList.length + snbtList.length + mandiriList.length;

  const rawContext = {
    status_kelengkapan: {
      profil_terisi: Boolean(profil),
      prodi_terpilih: totalPilihan > 0,
      estimasi_utbk: Boolean(profil?.utbk_snbt?.is_estimasi_tryout),
      estimasi_tka: Boolean(profil?.tka_kemendikdasmen?.is_estimasi),
    },
    status_eligible: profil?.sekolah?.status_eligible || "BELUM_TAHU",
    tahun_lulus: profil?.sekolah?.tahun_lulus || 2026,
    pita_snbp: hasilZona?.pita?.snbp?.pita || null,
    pita_snbt: hasilZona?.pita?.snbt?.pita || null,
    gerbang_jalur: gerbang,
    snbp: snbpList,
    snbt: snbtList,
    mandiri: mandiriList,
    validasi_pilihan: hasilZona?.validasi || null,
    skenario_f3: skenarioF3,
    rencana_b: (hasilZona?.rencana_b || []).slice(0, 3).map((r) => ({
      ptn: r.ptn,
      nama_prodi: r.nama_prodi,
      jenjang: r.jenjang,
      zona: r.zona,
    })),
    peta_halaman_unipath: {
      hasil_zona: "/hasil",
      simulasi_f3: "/simulasi",
      rencana_b: "/rencana-b",
      bandingkan_prodi: "/bandingkan",
      portofolio: "/portofolio",
      roadmap: "/roadmap",
      tautan_orang_tua: "/pengaturan#orang-tua",
    },
    aturan_lockout:
      "Peserta yang lolos SNBP tidak dapat mendaftar jalur SNBT dan Mandiri.",
    sumber: "API Resmi SNPMB 2026",
  };

  return stripPii(rawContext);
}
