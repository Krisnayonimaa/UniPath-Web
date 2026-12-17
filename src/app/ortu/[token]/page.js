import { Suspense } from 'react';
import OrtuView from '@/components/ortu/OrtuView';
import SiteFooter from '@/components/publik/SiteFooter';
import { Wordmark } from '@/components/publik/SiteHeader';

export const metadata = {
  title: 'Halaman Orang Tua · UniPath',
  description: 'Tampilan hanya-baca ringkasan rencana jalur masuk PTN siswa.',
  // Tautan privat: tetap bisa dibuka langsung, tapi tidak boleh masuk indeks mesin pencari.
  robots: { index: false, follow: false },
};

async function OrtuContent({ params }) {
  const { token } = await params;
  return <OrtuView token={token} />;
}

export default function OrtuTokenPage({ params }) {
  return (
    <div className="flex min-h-full flex-1 flex-col bg-[#F7FAFD]">
      <header className="border-b border-[#D5DEE9] bg-[#F7FAFD]">
        <div className="mx-auto flex w-full max-w-[1440px] items-center justify-between gap-4 px-4 py-3.5 md:px-10">
          <Wordmark />
          <span className="text-[13px] leading-[18px] text-[#6B6B6B]">
            Halaman orang tua · hanya-baca
          </span>
        </div>
      </header>
      <main id="konten" className="mx-auto w-full flex-1 px-4 pt-10 pb-12 md:px-8 xl:max-w-[720px] xl:px-0">
        <Suspense fallback={<p className="text-sm text-[#6B6B6B]">Memuat ringkasan…</p>}>
          <OrtuContent params={params} />
        </Suspense>
      </main>
      <SiteFooter />
    </div>
  );
}
