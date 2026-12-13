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
  const tahunLulus = Number(profil?.sekolah?.tahun_lulus ?? 2026);
  const tahunValidSnbt = aturan?.syarat_tahun_lulus_snbt || [2024, 2025, 2026];

  const snbpTerbuka = statusEligible !== "TIDAK_ELIGIBLE";
  const snbpAlasan = snbpTerbuka
    ? statusEligible === "BELUM_TAHU"
      ? "Status eligible belum dipastikan; hasil SNBP masih bersifat simulasi awal."
      : null
    : "Siswa tercatat tidak eligible di sekolah sehingga jalur SNBP tertutup.";

  const lolosSnbp = Boolean(simulasi_lolos_snbp);
  const snbtEligibleTahun = tahunValidSnbt.includes(tahunLulus);
  const snbtTerbuka = !lolosSnbp && snbtEligibleTahun;

  let snbtAlasan = null;
  if (lolosSnbp) {
    snbtAlasan =
      "Jalur tertutup: peserta yang dinyatakan lulus SNBP tidak dapat mendaftar SNBT maupun Mandiri.";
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
      status: snbtTerbuka ? "Terbuka" : lolosSnbp ? "Jalur tertutup" : "Tertutup",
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
