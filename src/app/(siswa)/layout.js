import { Suspense } from 'react';
import { SiswaDataProvider } from '@/components/siswa/SiswaDataProvider';
import SiswaNav from '@/components/siswa/SiswaNav';

export default function SiswaLayout({ children }) {
  return (
    <Suspense fallback={<div className="min-h-full flex-1 bg-[#F7FAFD]" />}>
      <SiswaDataProvider>
        <SiswaNav>{children}</SiswaNav>
      </SiswaDataProvider>
    </Suspense>
  );
}
