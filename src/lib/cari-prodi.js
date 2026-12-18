export function cariProdi(daftar, pilihan) {
  if (pilihan.kode_prodi) {
    const cocok = daftar.find((prodi) => prodi.kode_prodi === pilihan.kode_prodi);
    if (cocok) return cocok;
  }

  // Data lama bisa tidak memiliki jenjang. Gunakan hanya hasil yang tidak ambigu.
  const nama = pilihan.nama_prodi?.trim().toLowerCase();
  if (!nama || !pilihan.ptn) return undefined;
  const cocok = daftar.filter((prodi) =>
    prodi.ptn === pilihan.ptn &&
    prodi.nama_prodi?.trim().toLowerCase() === nama &&
    (!pilihan.jenjang || prodi.jenjang === pilihan.jenjang)
  );
  return cocok.length === 1 ? cocok[0] : undefined;
}
