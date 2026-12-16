import { Suspense } from 'react';
import RencanaBView from '@/components/siswa/RencanaBView';
import SiswaKerangka from '@/components/siswa/SiswaKerangka';
import { ambilProdiSaatRequest } from '@/lib/prodi-data';

export const metadata = {
  title: 'Rencana B · UniPath',
};

async function Isi() {
  return <RencanaBView prodiList={await ambilProdiSaatRequest('/rencana-b')} />;
}

export default function RencanaBPage() {
  return (
    <Suspense fallback={<SiswaKerangka />}>
      <Isi />
    </Suspense>
  );
}
