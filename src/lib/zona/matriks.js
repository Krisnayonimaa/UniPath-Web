import { DEFAULT_ATURAN_JALUR } from "./defaults.js";

/**
 * Menilai gerbang syarat keikutsertaan jalur SNBP, SNBT, dan Mandiri.
 */
export function cekGerbangSyarat(
  profil = {},
  { simulasi_lolos_snbp = false } = {},
  aturan = DEFAULT_ATURAN_JALUR
) {
  const statusEligible = profil?.sekolah?.status_eligible || "BELUM_TAHU";
  const tahunLulus = Number(profil?.sekolah?.tahun_lulus ?? 2027);
  const tahunValidSnbt = aturan?.syarat_tahun_lulus_snbt || [2025, 2026, 2027];
  const tahunSnbp = aturan?.tahun_peserta_snbp ?? 2027;
  const riwayatTutup = aturan?.riwayat_snbp_tutup_snbt || [2025, 2026, 2027];
  const riwayat = Number(profil?.sekolah?.riwayat_lulus_snbp) || null;
  const riwayatTutupSnbt = riwayat !== null && riwayatTutup.includes(riwayat);

  const snbpTahunSesuai = tahunLulus === tahunSnbp;
  const snbpTerbuka = snbpTahunSesuai && statusEligible !== "TIDAK_ELIGIBLE";
  const snbpAlasan = !snbpTahunSesuai
    ? `SNBP ${tahunSnbp} hanya untuk siswa kelas terakhir tahun ${tahunSnbp}. Periksa tahun lulus di profilmu.`
    : !snbpTerbuka
      ? "Siswa tercatat tidak eligible di sekolah sehingga jalur SNBP tertutup."
      : statusEligible === "BELUM_TAHU"
        ? "Status eligible belum dipastikan; hasil SNBP masih bersifat simulasi awal."
        : null;

  // Lulus SNBP tahun ini menutup SNBT dan Mandiri; riwayat 2025/2026 hanya menutup SNBT.
  const lolosSnbp = Boolean(simulasi_lolos_snbp) || riwayat === tahunSnbp;
  const snbtEligibleTahun = tahunValidSnbt.includes(tahunLulus);
  const snbtTerbuka = !lolosSnbp && !riwayatTutupSnbt && snbtEligibleTahun;

  let snbtAlasan = null;
  if (lolosSnbp) {
    snbtAlasan =
      "Jalur tertutup: peserta yang dinyatakan lulus SNBP tidak dapat mendaftar SNBT maupun Mandiri.";
  } else if (riwayatTutupSnbt) {
    snbtAlasan = `Jalur tertutup: kelulusan SNBP ${riwayat} tidak dapat dipakai mendaftar UTBK-SNBT ${tahunSnbp}.`;
  } else if (!snbtEligibleTahun) {
    snbtAlasan = `Jalur SNBT hanya terbuka untuk lulusan ${tahunValidSnbt.join(", ")}.`;
  }

  const mandiriTerbuka = !lolosSnbp;
  const mandiriAlasan = lolosSnbp
    ? "Jalur tertutup: kelulusan SNBP mengunci pendaftaran jalur Mandiri di PTN."
    : null;

  return {
    snbp: { terbuka: snbpTerbuka, status: snbpTerbuka ? "Terbuka" : "Tertutup", alasan: snbpAlasan },
    snbt: {
      terbuka: snbtTerbuka,
      status: snbtTerbuka
        ? "Terbuka"
        : lolosSnbp || riwayatTutupSnbt
          ? "Jalur tertutup"
          : "Tertutup",
      alasan: snbtAlasan,
    },
    mandiri: {
      terbuka: mandiriTerbuka,
      status: mandiriTerbuka ? "Terbuka" : "Jalur tertutup",
      alasan: mandiriAlasan,
    },
    lockout_snbp: lolosSnbp,
  };
}

/**
 * Mengambil label zona dari matriks 3x3 berdasarkan keketatan prodi dan pita siswa.
 */
export function hitungZonaDariMatriks(
  kategoriKeketatan,
  pita,
  aturan = DEFAULT_ATURAN_JALUR
) {
  if (kategoriKeketatan === "Data terbatas" || !pita) {
    return "Data terbatas";
  }

  const matriks = aturan?.matriks_zona || DEFAULT_ATURAN_JALUR.matriks_zona;
  const zona = matriks?.[kategoriKeketatan]?.[pita];
  return zona || "Data terbatas";
}
