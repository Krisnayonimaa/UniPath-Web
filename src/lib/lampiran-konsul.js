const TIPE_PER_EKSTENSI = {
  ".txt": "text/plain",
  ".csv": "text/csv",
  ".md": "text/markdown",
  ".json": "application/json",
};

export const EKSTENSI_LAMPIRAN_KONSUL = Object.keys(TIPE_PER_EKSTENSI).join(",");
export const TIPE_LAMPIRAN_KONSUL = Object.values(TIPE_PER_EKSTENSI);

export function tipeLampiranKonsul(nama) {
  const ekstensi = nama.slice(nama.lastIndexOf(".")).toLowerCase();
  return TIPE_PER_EKSTENSI[ekstensi];
}
