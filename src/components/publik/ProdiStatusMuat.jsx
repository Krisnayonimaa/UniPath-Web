/** Tampilan saat data prodi gagal dimuat di server (/prodi, /pilih-prodi, /bandingkan). */
export function ProdiGagalMuat() {
  return (
    <div
      role="alert"
      className="rounded-[10px] border border-danger-foreground/25 bg-danger p-6 text-danger-foreground"
    >
      <p className="font-heading font-semibold">Data belum berhasil dimuat</p>
      <p className="mt-1 text-sm">Koneksi terganggu saat memuat data prodi. Muat ulang halaman sebentar lagi.</p>
    </div>
  );
}

export function KerangkaProdi() {
  return (
    <div className="space-y-4" aria-busy="true">
      <div className="h-12 animate-pulse rounded-[10px] border border-[#D5DEE9] bg-white" />
      <div className="h-72 animate-pulse rounded-[12px] border border-[#D5DEE9] bg-white" />
    </div>
  );
}
