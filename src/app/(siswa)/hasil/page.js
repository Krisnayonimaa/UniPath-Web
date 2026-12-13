import { Suspense } from 'react';
import HasilZonaView from '@/components/siswa/HasilZonaView';

export const metadata = {
  title: 'Hasil zona · UniPath',
};

export default function HasilPage() {
  return (
    <Suspense fallback={<div className="mx-auto w-full max-w-5xl px-4 py-8 text-sm text-muted-foreground">Memuat hasil zona…</div>}>
      <HasilZonaView />
    </Suspense>
  );
}
