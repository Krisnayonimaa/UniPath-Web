export function nilaiProfil(umum, rincian, pakaiUmum) {
  return rincian.map((nilai) =>
    pakaiUmum || String(nilai ?? '').trim() === '' ? umum : Number(nilai)
  );
}
