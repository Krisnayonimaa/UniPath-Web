import { Suspense } from 'react';
import BandingkanProdiView from '@/components/siswa/BandingkanProdiView';
import SiswaKerangka from '@/components/siswa/SiswaKerangka';
import { ProdiGagalMuat } from '@/components/publik/ProdiStatusMuat';
import { ambilProdiSaatRequest } from '@/lib/prodi-data';

export const metadata = {
  title: 'Bandingkan prodi · UniPath',
};

async function Isi() {
  const prodi = await ambilProdiSaatRequest('/bandingkan');
  if (!prodi) {
    return (
      <div className="mx-auto w-full max-w-[1120px] px-4 py-10 md:px-8 xl:px-0">
        <ProdiGagalMuat />
      </div>
    );
  }
  return <BandingkanProdiView prodiList={prodi} />;
}

export default function BandingkanPage() {
  return (
    <Suspense fallback={<SiswaKerangka />}>
      <Isi />
    </Suspense>
  );
}
