const DIAGNOSIS_TERMS_REGEX =
  /\b(diagnosis|mendiagnosis|gangguan\s*(mental|jiwa|kecemasan|psikologis)?|depresi|skizofrenia|bipolar|psikosis|psikiatri|kelainan\s*jiwa|patologis)\b/gi;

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
 * kunci API kosong, seluruh model cadangan limit, atau batas pesan/jam tercapai.
 */
export function buildFallbackAnswer({
  pertanyaan = "",
  konteks = {},
  alasan = "unavailable",
  limitInfo = null,
}) {
  const snbpList = konteks?.snbp || [];
  const snbtList = konteks?.snbt || [];
  const mandiriList = konteks?.mandiri || [];
  const rencanaB = konteks?.rencana_b || [];

  const bagian = [];

  if (alasan === "rate_limit") {
    const batas = limitInfo?.limit || 25;
    bagian.push(
      `Batas ${batas} pesan konsultasi per jam sudah tercapai. Berikut ringkasan panduan cepat berdasarkan hasil strategimu (perkiraan):`
    );
  } else if (alasan === "all_models_limited") {
    bagian.push(
      "Seluruh server AI sedang padat atau mencapai batas sementara, jadi aku beralih otomatis ke panduan cepat berdasarkan hasil perhitungan zona milikmu (perkiraan berbasis data resmi SNPMB 2026, bukan penentu kelulusan):"
    );
  } else {
    bagian.push(
      "Berikut panduan cepat berdasarkan hasil perhitungan zona milikmu (perkiraan berbasis data resmi SNPMB 2026, bukan penentu kelulusan):"
    );
  }

  const semuaHasil = [...snbpList, ...snbtList];
  if (semuaHasil.length > 0) {
    const barisProdi = semuaHasil.slice(0, 4).map((item) => {
      const angka =
        item.keketatan_persen !== null && item.keketatan_persen !== undefined
          ? `keketatan ${item.keketatan_persen}% (daya tampung ${item.daya_tampung_2026 ?? "-"} / peminat ${item.peminat_2025 ?? "-"})`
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

  if (konteks?.status_eligible === "TIDAK_ELIGIBLE") {
    bagian.push(
      "Karena status saat ini tidak eligible SNBP, fokus langkah berikutnya dapat diarahkan ke persiapan SNBT dan jalur Mandiri PTN."
    );
  }

  if (mandiriList.length > 0) {
    const wajibCbt = mandiriList.find((m) => m.wajib_smbjm_cbt);
    if (wajibCbt) {
      bagian.push(
        `Untuk ${wajibCbt.ptn} ${wajibCbt.nama_prodi} di jalur Mandiri, skema yang aktif adalah SMBJM CBT.`
      );
    }
  }

  if (rencanaB.length > 0) {
    const saran = rencanaB
      .slice(0, 2)
      .map((r) => `${r.ptn} ${r.nama_prodi} (Zona ${r.zona}, perkiraan)`)
      .join(", ");
    bagian.push(`Opsi Rencana B serumpun yang lebih longgar: ${saran}.`);
  }

  if (String(pertanyaan).toLowerCase().includes("bingung") || String(pertanyaan).toLowerCase().includes("stres")) {
    bagian.push(
      "Jika terasa berat mengambil keputusan sendiri, kamu bisa berdiskusi dengan guru BK atau orang tua menggunakan tautan ringkasan yang tersedia."
    );
  }

  bagian.push("Sumber data: API Resmi SNPMB 2026 & Juknis PTN 2026.");

  return {
    jawaban: sanitizeDiagnosisWords(bagian.join("\n\n")),
    mode: "panduan_cepat",
    badge: "Mode panduan cepat",
    alasan_fallback: alasan,
    sumber: "API Resmi SNPMB 2026",
  };
}
