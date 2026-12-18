export async function cabutTautanOrangTua(kirim = fetch) {
  const pesanGagal = 'Tautan belum berhasil dicabut. Coba lagi.';
  let respons;
  try {
    respons = await kirim('/api/share-parent', { method: 'DELETE' });
  } catch {
    throw new Error(pesanGagal);
  }
  const json = await respons.json().catch(() => null);
  if (!respons.ok) throw new Error(json?.error || pesanGagal);
  return json?.message || 'Tautan aktif dicabut.';
}
