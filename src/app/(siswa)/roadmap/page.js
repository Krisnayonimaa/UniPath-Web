import RoadmapView from '@/components/siswa/RoadmapView';

export const metadata = {
  title: 'Roadmap Jalur Masuk PTN · UniPath',
  description: '71 langkah resmi persiapan SNBP, SNBT, dan Mandiri UNUD, Undiksha, PNB.',
};

export default function RoadmapPage() {
  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-8 md:px-8 md:py-10">
      <h1 className="font-heading text-2xl font-bold tracking-tight md:text-3xl">
        Roadmap <span className="text-primary">71 langkah</span> jalur masuk PTN
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Urutan langkah dan berkas berdasarkan juknis referensi SNPMB 2026 serta penerimaan Mandiri UNUD, Undiksha, dan PNB.
      </p>
      <div className="mt-6">
        <RoadmapView />
      </div>
    </div>
  );
}
