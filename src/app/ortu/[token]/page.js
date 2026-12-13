import { Suspense } from 'react';
import OrtuView from '@/components/ortu/OrtuView';
import SiteFooter from '@/components/publik/SiteFooter';
import { Wordmark } from '@/components/publik/SiteHeader';

export const metadata = {
  title: 'Ringkasan Orang Tua · UniPath',
  description: 'Tampilan hanya-baca ringkasan rencana jalur masuk PTN siswa.',
};

async function OrtuContent({ params }) {
  const { token } = await params;
  return <OrtuView token={token} />;
}

export default function OrtuTokenPage({ params }) {
  return (
    <>
      <header className="border-b border-border bg-background">
        <div className="mx-auto flex h-16 max-w-4xl items-center justify-between px-4 md:px-8">
          <Wordmark />
          <span className="text-xs font-medium text-muted-foreground">Mode Orang Tua / Wali</span>
        </div>
      </header>
      <main id="konten" className="mx-auto w-full max-w-4xl flex-1 px-4 py-8 md:px-8 md:py-10">
        <Suspense fallback={<p className="text-sm text-muted-foreground">Memuat ringkasan…</p>}>
          <OrtuContent params={params} />
        </Suspense>
      </main>
      <SiteFooter />
    </>
  );
}
