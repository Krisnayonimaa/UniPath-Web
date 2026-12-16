export const KUNCI_SELESAI = 'unipath:roadmap-selesai';

export function idLangkah(item) {
  return String(item._id || item.kode_langkah);
}

export function bacaLocalArray(kunci) {
  try {
    const parsed = JSON.parse(window.localStorage.getItem(kunci) || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

/** Langkah pertama yang belum selesai, mengikuti urutan jalur pilihan siswa. */
export function cariLangkahBerikutnya(steps, selesai, jalurDipilih = [], ptnDipilih = []) {
  const belum = steps.filter((s) => !selesai.includes(idLangkah(s)));
  const ptnCocok = (s) => ['Nasional', 'UMUM', ...ptnDipilih].includes(s.ptn);
  for (const jalur of jalurDipilih) {
    const langkah = belum.find((s) => s.jalur === jalur && ptnCocok(s));
    if (langkah) return langkah;
  }
  return belum[0] || null;
}
