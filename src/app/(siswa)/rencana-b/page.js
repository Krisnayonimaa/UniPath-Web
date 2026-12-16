import { Suspense } from 'react';
import RencanaBView from '@/components/siswa/RencanaBView';
import SiswaKerangka from '@/components/siswa/SiswaKerangka';
import { ProdiGagalMuat } from '@/components/publik/ProdiStatusMuat';
import { ambilProdiSaatRequest } from '@/lib/prodi-data';

export const metadata = {
  title: 'Rencana B · UniPath',
};

async function Isi() {
  const prodi = await ambilProdiSaatRequest('/rencana-b');
  if (!prodi) {
    return (
      <div className="mx-auto w-full max-w-[1120px] px-4 py-10 md:px-8 xl:px-0">
        <ProdiGagalMuat />
      </div>
    );
  }
  return <RencanaBView prodiList={prodi} />;
}

export default function RencanaBPage() {
  return (
    <Suspense fallback={<SiswaKerangka />}>
      <Isi />
    </Suspense>
  );
}
