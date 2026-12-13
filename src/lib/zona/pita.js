import { DEFAULT_ATURAN_JALUR } from "./defaults.js";

/**
 * Menentukan pita kesiapan SNBP dari rata-rata nilai rapor semester 1-5.
 */
export function hitungPitaRapor(rataSem15, aturan = DEFAULT_ATURAN_JALUR) {
  if (rataSem15 === null || rataSem15 === undefined || Number.isNaN(Number(rataSem15))) {
    return {
      pita: null,
      rata: null,
      is_estimasi: false,
    };
  }

  const nilai = Number(rataSem15);
  const kuatMin = aturan?.pita_rapor?.kuat_min ?? 90;
  const sedangMin = aturan?.pita_rapor?.sedang_min ?? 85;

  let pita = "Kurang";
  if (nilai >= kuatMin) {
    pita = "Kuat";
  } else if (nilai >= sedangMin) {
    pita = "Sedang";
  }

  return {
    pita,
    rata: Number(nilai.toFixed(2)),
    is_estimasi: false,
  };
}

/**
 * Menghitung rata-rata 7 subtes UTBK (atau memakai rata langsung) dan menentukan pita SNBT.
 */
export function hitungPitaUtbk(
  subtesAtauRata,
  aturan = DEFAULT_ATURAN_JALUR,
  isEstimasiTryout = true
) {
  let rata = null;

  if (typeof subtesAtauRata === "number" && !Number.isNaN(subtesAtauRata)) {
    rata = subtesAtauRata;
  } else if (subtesAtauRata && typeof subtesAtauRata === "object") {
    const keys = ["pu", "ppu", "pbm", "pk", "lbi", "lbe", "pm"];
    const values = keys
      .map((k) => subtesAtauRata[k])
      .filter((v) => v !== null && v !== undefined && !Number.isNaN(Number(v)))
      .map(Number);

    if (values.length > 0) {
      rata = values.reduce((acc, val) => acc + val, 0) / values.length;
    }
  }

  if (rata === null || Number.isNaN(rata)) {
    return {
      pita: null,
      rata: null,
      is_estimasi: Boolean(isEstimasiTryout),
    };
  }

  const kuatMin = aturan?.pita_utbk?.kuat_min ?? 650;
  const sedangMin = aturan?.pita_utbk?.sedang_min ?? 550;

  let pita = "Kurang";
  if (rata >= kuatMin) {
    pita = "Kuat";
  } else if (rata >= sedangMin) {
    pita = "Sedang";
  }

  return {
    pita,
    rata: Number(rata.toFixed(2)),
    is_estimasi: Boolean(isEstimasiTryout),
  };
}
