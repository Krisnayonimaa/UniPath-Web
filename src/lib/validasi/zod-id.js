import { z } from "zod";

/**
 * Pesan bawaan Zod dalam Bahasa Indonesia yang ringkas. Pesan khusus di schema tetap menang;
 * ini hanya mengganti pesan bawaan (yang sebelumnya bocor berbahasa Inggris). Logika validasi
 * dan status HTTP 400 tidak berubah. Kasus yang tidak dipetakan jatuh ke locale `id` milik Zod.
 */
const NAMA_TIPE = {
  string: "teks",
  number: "angka",
  int: "bilangan bulat",
  boolean: "ya/tidak",
  array: "daftar",
  object: "data",
  date: "tanggal",
};

const namaTipe = (t) => NAMA_TIPE[t] || t;

export function pesanZodId(iss) {
  switch (iss.code) {
    case "invalid_type":
      if (iss.input === undefined) return "Wajib diisi.";
      if (!iss.path?.length) return "Data yang dikirim belum lengkap atau formatnya belum sesuai.";
      return `Harus berupa ${namaTipe(iss.expected)}.`;
    case "too_small": {
      const batas = iss.inclusive === false ? `lebih dari ${iss.minimum}` : `${iss.minimum}`;
      if (iss.origin === "string") {
        return Number(iss.minimum) <= 1 ? "Wajib diisi." : `Minimal ${batas} karakter.`;
      }
      if (iss.origin === "array" || iss.origin === "set") {
        return `Pilih minimal ${batas}.`;
      }
      return `Minimal ${batas}.`;
    }
    case "too_big": {
      const batas = iss.inclusive === false ? `kurang dari ${iss.maximum}` : `${iss.maximum}`;
      if (iss.origin === "string") return `Maksimal ${batas} karakter.`;
      if (iss.origin === "array" || iss.origin === "set") return `Maksimal ${batas} pilihan.`;
      return `Maksimal ${batas}.`;
    }
    case "invalid_format":
      return iss.format === "email" ? "Format email belum tepat." : "Format belum sesuai.";
    case "invalid_value":
      return "Pilihan belum sesuai.";
    default:
      return undefined;
  }
}

z.config({ ...z.locales.id(), customError: pesanZodId });
