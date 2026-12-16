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
