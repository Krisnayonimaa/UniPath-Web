import { Suspense } from 'react';
import SiteHeader from '@/components/publik/SiteHeader';
import PublikFooter from '@/components/publik/PublikFooter';

export default function PublikLayout({ children }) {
  return (
    <>
      <SiteHeader />
      <main id="konten" className="flex flex-1 flex-col bg-white">
        {children}
      </main>
      <Suspense fallback={<footer className="h-14 border-t border-[#E6EEF6] bg-white" />}>
        <PublikFooter />
      </Suspense>
    </>
  );
}
