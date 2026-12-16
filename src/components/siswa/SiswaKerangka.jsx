/** Kerangka abu-abu selama halaman siswa dimuat, agar tidak tampil layar putih kosong. */
export default function SiswaKerangka() {
  return (
    <section
      className="mx-auto w-full max-w-[1120px] space-y-4 px-4 py-10 md:px-8 xl:px-0"
      aria-busy="true"
      aria-label="Memuat halaman"
    >
      <div className="h-20 animate-pulse rounded-[16px] bg-white" />
      <div className="grid gap-4 lg:grid-cols-12">
        <div className="h-56 animate-pulse rounded-[16px] border border-[#DCE6F2] bg-white lg:col-span-5" />
        <div className="h-56 animate-pulse rounded-[16px] border border-[#DCE6F2] bg-white lg:col-span-7" />
      </div>
    </section>
  );
}
