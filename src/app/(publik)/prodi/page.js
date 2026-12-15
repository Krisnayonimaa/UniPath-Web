import { Suspense } from 'react';
import { connection } from 'next/server';
import ProdiExplorer from '@/components/publik/ProdiExplorer';
import { getCachedProdiList } from '@/lib/prodi-data';

export const metadata = {
  title: 'Data Prodi dan Sumber · UniPath',
  description:
    'Data publik 133 program studi UNUD, Undiksha, dan PNB dari SNPMB dan laman resmi PTN. Bisa dibuka tanpa akun.',
};

async function DaftarProdi() {
  // .env tidak ada saat `docker build`: ambil saat request, lalu dilayani dari cache "prodi" di server.
  await connection();
  const prodi = await getCachedProdiList().then(
    (hasil) => hasil.prodi,
    (err) => {
      console.error('[/prodi] Gagal memuat data prodi:', err?.message);
      return null;
    }
  );
  if (!prodi) {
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
  return <ProdiExplorer initialData={prodi} />;
}

function KerangkaProdi() {
  return (
    <div className="space-y-4" aria-busy="true">
      <div className="h-12 animate-pulse rounded-[10px] border border-[#D5DEE9] bg-white" />
      <div className="h-72 animate-pulse rounded-[12px] border border-[#D5DEE9] bg-white" />
    </div>
  );
}

export default function ProdiPublikPage() {
  return (
    <div className="mx-auto flex w-full max-w-[1120px] flex-1 flex-col gap-6 px-4 pt-10 pb-12 md:px-8 xl:px-0">
      <div className="space-y-2">
        <h1 className="font-heading text-[30px] leading-tight text-[#123B70]">
          Data prodi dan <span className="text-[#028DEE]">sumber</span>
        </h1>
        <p className="text-[15px] leading-[22px] text-[#6B6B6B]">
          Data publik dari SNPMB dan laman resmi PTN. Bisa dibuka tanpa akun.
        </p>
      </div>

      <Suspense fallback={<KerangkaProdi />}>
        <DaftarProdi />
      </Suspense>
    </div>
  );
}
