import { Suspense } from 'react';
import SiteHeader from '@/components/publik/SiteHeader';
import SiteFooter from '@/components/publik/SiteFooter';
import PublikFooter from '@/components/publik/PublikFooter';

export default function PublikLayout({ children }) {
  return (
    <>
      <SiteHeader />
      <main id="konten" className="flex flex-1 flex-col">
        {children}
      </main>
      <Suspense fallback={<SiteFooter variant="compact" />}>
        <PublikFooter />
      </Suspense>
    </>
  );
}
