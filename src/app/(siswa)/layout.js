import { Suspense } from 'react';
import SiswaNav from '@/components/siswa/SiswaNav';

export default function SiswaLayout({ children }) {
  return (
    <Suspense fallback={<div className="min-h-full flex-1 bg-[#F7FAFD]" />}>
      <SiswaNav>{children}</SiswaNav>
    </Suspense>
  );
}
