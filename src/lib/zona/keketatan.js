import { DEFAULT_ATURAN_JALUR } from "./defaults.js";

/**
 * Menghitung rasio keketatan = daya_tampung_2026 / peminat_2025 * 100.
 * Tanpa peminat_2025 -> kategori "Data terbatas" tanpa angka keketatan palsu.
 */
export function hitungKeketatan(
  dayaTampung2026,
  peminat2025,
  aturan = DEFAULT_ATURAN_JALUR
) {
  const kursi =
    dayaTampung2026 !== null && dayaTampung2026 !== undefined
      ? Number(dayaTampung2026)
      : null;
  const peminat =
    peminat2025 !== null && peminat2025 !== undefined ? Number(peminat2025) : null;

  if (!peminat || peminat <= 0 || kursi === null || Number.isNaN(kursi)) {
    return {
      kategori: "Data terbatas",
      rasio: null,
      daya_tampung_2026: Number.isNaN(kursi) ? null : kursi,
      peminat_2025: null,
    };
  }

  const rasio = Number(((kursi / peminat) * 100).toFixed(2));
  const ketatMax = aturan?.keketatan?.ketat_max ?? 5;
  const longgarMin = aturan?.keketatan?.longgar_min ?? 30;

  let kategori = "Moderat";
  if (rasio <= ketatMax) {
    kategori = "Ketat";
  } else if (rasio >= longgarMin) {
    kategori = "Longgar";
  }

  return {
    kategori,
    rasio,
    daya_tampung_2026: kursi,
    peminat_2025: peminat,
  };
}
