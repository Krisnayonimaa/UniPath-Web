import { Suspense } from 'react';
import PilihTargetProdi from '@/components/siswa/PilihTargetProdi';
import SiswaKerangka from '@/components/siswa/SiswaKerangka';
import { ProdiGagalMuat } from '@/components/publik/ProdiStatusMuat';
import { ambilProdiSaatRequest } from '@/lib/prodi-data';

export const metadata = {
  title: 'Pilih target prodi · UniPath',
};

async function Isi() {
  const prodi = await ambilProdiSaatRequest('/pilih-prodi');
  if (!prodi) {
    return (
      <div className="mx-auto w-full max-w-[1120px] px-4 py-10 md:px-8 xl:px-0">
        <ProdiGagalMuat />
      </div>
    );
  }
  return <PilihTargetProdi prodiList={prodi} />;
}

export default function PilihProdiPage() {
  return (
    <Suspense fallback={<SiswaKerangka />}>
      <Isi />
    </Suspense>
  );
}
