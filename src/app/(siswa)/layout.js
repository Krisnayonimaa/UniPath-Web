import { Suspense } from 'react';
import { SiswaDataProvider } from '@/components/siswa/SiswaDataProvider';
import SiswaKerangka from '@/components/siswa/SiswaKerangka';
import SiswaNav from '@/components/siswa/SiswaNav';

export default function SiswaLayout({ children }) {
  return (
    <Suspense fallback={<SiswaKerangka />}>
      <SiswaDataProvider>
        <SiswaNav>{children}</SiswaNav>
      </SiswaDataProvider>
    </Suspense>
  );
}
