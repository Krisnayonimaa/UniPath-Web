import { JUKNIS_2027, SUMBER_DATA } from "./context-builder.js";

const DIAGNOSIS_TERMS_REGEX =
  /\b(diagnosis|mendiagnosis|gangguan\s*(mental|jiwa|kecemasan|psikologis)?|depresi|skizofrenia|bipolar|psikosis|psikiatri|kelainan\s*jiwa|patologis)\b/gi;

const GREETING_REGEX =
  /^(hal+o+|hai+|hei+|hey+|hel+o+|hi+|pagi|siang|sore|malam|selamat\s*(pagi|siang|sore|malam)|ass?alamu'?alaikum|permisi|tes+|test+|siapa\s*kamu|kamu\s*siapa|pathy|bisa\s*bantu\s*apa)(\s*,?\s*(pathy|kak|kakak|min|bot|semua))?[\s!?.,]*$/i;

const PTN_KEYWORDS_REGEX =
  /\b(ptn|snbp|snbt|utbk|mandiri|smbjm|unud|undiksha|pnb|prodi|jurusan|kampus|kuliah|universitas|politeknik|zona|keketatan|daya\s*tampung|peminat|kuota|peluang|rapor|tka|mapel|mata\s*pelajaran|eligible|lockout|terkunci|kunci|rencana\s*b|portofolio|siswa|sma|smk|lulus|lolos|daftar|seleksi|snpmb|strategi|pilihan|unipath|skor|nilai|tryout|subtes|pu|ppu|pbm|pk|lbi|lbe|pm|bingung|stres|tekanan|lampiran|foto|gambar|dokumen|file|banding|aman|realistis|menantang|ukt|beasiswa|kip|kipk|dtsen|desil|sanggah|pdss|juknis|jadwal|roadmap|persiapan|belajar|informatika|kedokteran|teknik|vokasi|d3|d4|s1|akreditasi|erapor|e-rapor)\b/i;

/**
 * Mendeteksi sapaan atau perkenalan singkat ke Pathy.
 */
export function isGreetingQuestion(pertanyaan = "") {
  const q = String(pertanyaan || "").trim();
  if (!q) return false;
  return GREETING_REGEX.test(q);
}

/**
 * Mendeteksi pertanyaan yang berada di luar topik seleksi PTN UniPath.
 */
export function isOffTopicQuestion(pertanyaan = "") {
  const q = String(pertanyaan || "").trim();
  if (!q) return false;
  return !GREETING_REGEX.test(q) && !PTN_KEYWORDS_REGEX.test(q);
}

/**
 * Memastikan tidak ada istilah diagnosis atau klaim klinis pada teks jawaban.
 */
export function sanitizeDiagnosisWords(text) {
  if (typeof text !== "string") {
    return "";
  }
  return text.replace(DIAGNOSIS_TERMS_REGEX, "tekanan belajar").trim();
}

/**
 * Menyusun jawaban template deterministik saat kuota AI habis, timeout,
 * kunci API kosong, seluruh model cadangan limit, sapaan, pertanyaan off-topic,
 * atau batas pesan/jam tercapai.
 */
export function buildFallbackAnswer({
  pertanyaan = "",
  konteks = {},
  alasan = "unavailable",
  limitInfo = null,
  lampiran = null,
}) {
  const snbpList = konteks?.snbp || [];
  const snbtList = konteks?.snbt || [];
  const mandiriList = konteks?.mandiri || [];
  const rencanaB = konteks?.rencana_b || [];
  const qLower = String(pertanyaan || "").toLowerCase();

  if (alasan !== "rate_limit" && !lampiran) {
    if (isGreetingQuestion(pertanyaan)) {
      return {
        jawaban: sanitizeDiagnosisWords(
          [
            "Halo! Aku Pathy, teman diskusi persiapan PTN kamu di UniPath (UNUD, Undiksha, dan PNB).",
            "Mau bahas apa dulu nih? Misalnya:\n- Posisi zona aman/realistis dari pilihan prodimu sekarang\n- Kalau skor tryout masih kecil, jalur atau Rencana B mana yang masuk akal\n- Aturan lockout SNBP dan perbandingan SNBT vs Mandiri",
          ].join("\n\n")
        ),
        mode: "panduan_cepat",
        badge: "Mode panduan cepat",
        alasan_fallback: "greeting",
        sumber: SUMBER_DATA,
      };
    }

    if (isOffTopicQuestion(pertanyaan)) {
      return {
        jawaban: sanitizeDiagnosisWords(
          [
            "Maaf, aku Pathy — asisten khusus strategi jalur masuk PTN (SNBP, SNBT, Mandiri) untuk UNUD, Undiksha, dan PNB di UniPath, sehingga aku belum bisa menjawab topik di luar seleksi PTN seperti pertanyaan tersebut.",
            "Kalau kamu ingin membahas prodi pilihanmu (termasuk rumpun informatika/teknik), posisi zona perkiraan, kecocokan mapel TKA, aturan lockout SNBP, atau Rencana B, silakan tanyakan di sini ya!",
          ].join("\n\n")
        ),
        mode: "panduan_cepat",
        badge: "Mode panduan cepat",
        alasan_fallback: "off_topic",
        sumber: SUMBER_DATA,
      };
    }
  }

  const bagian = [];

  if (alasan === "rate_limit") {
    const batas = limitInfo?.limit || 25;
    bagian.push(
      `Batas ${batas} pesan konsultasi per jam sudah tercapai. Berikut ringkasan panduan cepat berdasarkan hasil strategimu (perkiraan):`
    );
  } else if (alasan === "all_models_limited") {
    bagian.push(
      `Seluruh server AI sedang padat atau mencapai batas sementara, jadi aku beralih otomatis ke panduan cepat berdasarkan hasil perhitungan zona milikmu (perkiraan dari ${SUMBER_DATA}, bukan penentu kelulusan):`
    );
  } else {
    bagian.push(
      `Berikut panduan cepat berdasarkan hasil perhitungan zona milikmu (perkiraan dari ${SUMBER_DATA}, bukan penentu kelulusan):`
    );
  }

  if (lampiran?.is_image) {
    bagian.push(
      `Lampiran gambar "${lampiran.nama}" tidak dibaca AI demi privasi. Ketik angka yang ingin dibahas (misal skor tryout) tanpa nama atau NISN.`
    );
  } else if (lampiran?.nama) {
    bagian.push(
      `Lampiran "${lampiran.nama}" diterima sementara di memori. Untuk analisis isi dokumen secara mendalam, pastikan model AI aktif di server.`
    );
  }

  const semuaHasil = [...snbpList, ...snbtList];
  const tanyaSkorKecil = /\b(skor\s*(kecil|rendah|kurang|jelek|pas-pasan)|nilai\s*(kecil|rendah|kurang|jelek)|nggak\s*cukup|ga\s*cukup|pakai\s*jalur\s*apa|jalur\s*apa)\b/i.test(
    qLower
  );
  const tanyaTka = /\b(tka|mapel|pendukung|sinkron|cocok)\b/i.test(qLower);
  const tanyaLockout = /\b(lockout|terkunci|kunci|lolos\s*snbp)\b/i.test(qLower);
  const tanyaMandiri = /\b(mandiri|smbjm|cbt)\b/i.test(qLower);
  const tanyaRencanaB = /\b(rencana\s*b|cadangan|alternatif|serumpun)\b/i.test(qLower);
  const tanyaBandingJalur =
    /\b(snbp.*snbt|snbt.*snbp|lebih\s*aman.*snbt|kuota.*snbt)\b/i.test(qLower);

  const tanyaKip = /\b(kip|kipk|dtsen|desil|beasiswa)\b/i.test(qLower);
  const tanyaJadwal =
    /\b(jadwal|tanggal|kapan|sanggah|pengumuman|juknis|biaya\s*(utbk|snbt)|bayar\s*(utbk|snbt))\b/i.test(
      qLower
    );

  if (tanyaKip) {
    bagian.push(JUKNIS_2027.kip);
  } else if (tanyaJadwal) {
    bagian.push(
      `- ${JUKNIS_2027.snbp}\n- ${JUKNIS_2027.snbt}\n- Jadwal Mandiri mengikuti pengumuman resmi tiap PTN.`
    );
  } else if (tanyaSkorKecil) {
    bagian.push(
      "Kalau skor tryout SNBT masih terasa pas-pasan, tenang — masih ada 3 langkah yang bisa langsung kamu pakai:\n- Cek prodi dengan keketatan lebih longgar (D4/D3 vokasi PNB atau prodi berzona Aman/Realistis) di halaman Rencana B (/rencana-b).\n- Kalau nilai rapormu stabil dan status eligible, tetap maksimalkan SNBP untuk 1–2 prodi prioritas.\n- Siapkan jalur Mandiri PTN (seperti SMBJM Undiksha atau Mandiri UNUD/PNB) sambil menaikkan subtes terlemahmu."
    );
    if (semuaHasil.length > 0) {
      const top = semuaHasil
        .slice(0, 3)
        .map((item) => `- ${item.jalur} · ${item.ptn} ${item.nama_prodi}: Zona ${item.zona || item.status_jalur} (perkiraan, keketatan: ${item.keketatan || "Data terbatas"})`)
        .join("\n");
      bagian.push(`Gambaran pilihanmu saat ini:\n${top}`);
    }
  } else if (tanyaTka && semuaHasil.length > 0) {
    const barisTka = semuaHasil.slice(0, 4).map((item) => {
      const saran =
        Array.isArray(item.tka_mapel_disarankan) && item.tka_mapel_disarankan.length > 0
          ? ` (disarankan: ${item.tka_mapel_disarankan.join(", ")})`
          : "";
      return `- ${item.jalur} · ${item.ptn} ${item.nama_prodi}: kecocokan mapel TKA ${item.tka_cocok || "Data terbatas"}${saran}.`;
    });
    bagian.push(barisTka.join("\n"));
    bagian.push("Untuk SNBP 2027, siswa wajib memiliki nilai lengkap TKA Kemendikdasmen.");
  } else if (tanyaLockout) {
    bagian.push(
      konteks?.aturan_lockout ||
        "Peserta yang dinyatakan lolos SNBP tidak dapat mendaftar jalur SNBT dan Mandiri."
    );
    bagian.push(
      "Kamu dapat melihat simulasi skenario SNBP → SNBT → Mandiri secara lengkap di halaman Simulasi Strategi (/simulasi)."
    );
  } else if (tanyaBandingJalur && (snbpList.length > 0 || snbtList.length > 0)) {
    const barisBanding = [];
    for (const item of snbpList.slice(0, 2)) {
      barisBanding.push(
        `- SNBP · ${item.ptn} ${item.nama_prodi}: Zona ${item.zona || item.status_jalur} (perkiraan), daya tampung ${item.daya_tampung_2026 ?? "-"}, keketatan: ${item.keketatan || "Data terbatas"}.`
      );
    }
    for (const item of snbtList.slice(0, 2)) {
      barisBanding.push(
        `- SNBT · ${item.ptn} ${item.nama_prodi}: Zona ${item.zona || item.status_jalur} (perkiraan), daya tampung ${item.daya_tampung_2026 ?? "-"}, keketatan: ${item.keketatan || "Data terbatas"}.`
      );
    }
    bagian.push(barisBanding.join("\n"));
    bagian.push(
      "Catatan strategi: umumnya kuota SNBT lebih besar daripada SNBP, namun jika lolos SNBP sistem mengunci pendaftaran SNBT dan Mandiri sehingga pilihan SNBP sebaiknya benar-benar prioritas utama."
    );
  } else if (tanyaMandiri && mandiriList.length > 0) {
    const barisMandiri = mandiriList.slice(0, 4).map((m) => {
      const skema =
        Array.isArray(m.skema_aktif) && m.skema_aktif.length > 0
          ? m.skema_aktif.join(", ")
          : "Lihat juknis resmi PTN";
      return `- ${m.ptn} ${m.nama_prodi}: skema aktif ${skema}${m.wajib_smbjm_cbt ? " (Wajib tes SMBJM CBT)" : ""}.`;
    });
    bagian.push(barisMandiri.join("\n"));
  } else if (tanyaRencanaB && rencanaB.length > 0) {
    const barisRb = rencanaB
      .slice(0, 3)
      .map((r) => `- ${r.ptn} ${r.nama_prodi} (${r.jenjang}): Zona ${r.zona} (perkiraan).`);
    bagian.push(`Opsi Rencana B serumpun yang lebih longgar:\n${barisRb.join("\n")}`);
  } else if (semuaHasil.length > 0) {
    const barisProdi = semuaHasil.slice(0, 4).map((item) => {
      const angka =
        item.keketatan && item.keketatan !== "Data terbatas"
          ? `keketatan: ${item.keketatan} (daya tampung ${item.daya_tampung_2026 ?? "-"} / peminat ${item.peminat_2025 ?? "-"})`
          : `data terbatas (daya tampung ${item.daya_tampung_2026 ?? "-"})`;
      const labelZona = item.zona ? `Zona ${item.zona} (perkiraan)` : item.status_jalur;
      return `- ${item.jalur} · ${item.ptn} ${item.nama_prodi}: ${labelZona}, ${angka}.`;
    });
    bagian.push(barisProdi.join("\n"));
  } else {
    bagian.push(
      "Belum ada pilihan prodi yang dihitung. Kamu dapat memilih target prodi terlebih dahulu untuk melihat posisi zona SNBP, SNBT, dan Mandiri."
    );
  }

  if (konteks?.status_eligible === "TIDAK_ELIGIBLE" && !tanyaLockout) {
    bagian.push(
      "Karena status saat ini tidak eligible SNBP, fokus langkah berikutnya dapat diarahkan ke persiapan SNBT dan jalur Mandiri PTN."
    );
  }

  if (!tanyaMandiri && mandiriList.length > 0) {
    const wajibCbt = mandiriList.find((m) => m.wajib_smbjm_cbt);
    if (wajibCbt) {
      bagian.push(
        `Untuk ${wajibCbt.ptn} ${wajibCbt.nama_prodi} di jalur Mandiri, skema yang aktif adalah SMBJM CBT.`
      );
    }
  }

  if (!tanyaRencanaB && rencanaB.length > 0) {
    const saran = rencanaB
      .slice(0, 2)
      .map((r) => `${r.ptn} ${r.nama_prodi} (Zona ${r.zona}, perkiraan)`)
      .join(", ");
    bagian.push(`Opsi Rencana B serumpun yang lebih longgar: ${saran}.`);
  }

  if (qLower.includes("bingung") || qLower.includes("stres")) {
    bagian.push(
      "Jika terasa berat mengambil keputusan sendiri, kamu bisa berdiskusi dengan guru BK atau orang tua menggunakan tautan ringkasan yang tersedia."
    );
  }

  bagian.push(`Sumber data: ${SUMBER_DATA}, Juknis SNPMB 2027, KIP Kuliah 2027, dan Juknis Mandiri PTN 2026.`);

  return {
    jawaban: sanitizeDiagnosisWords(bagian.join("\n\n")),
    mode: "panduan_cepat",
    badge: "Mode panduan cepat",
    alasan_fallback: alasan,
    sumber: SUMBER_DATA,
  };
}
