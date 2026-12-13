import ProdiExplorer from '@/components/publik/ProdiExplorer';

export const metadata = {
  title: 'Data 133 Prodi PTN Bali · UniPath',
  description:
    'Daftar lengkap 133 program studi UNUD, Undiksha, dan PNB dengan daya tampung 2026, peminat 2025, dan rasio keketatan SNBP/SNBT.',
};

export default function ProdiPublikPage() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 md:px-8 md:py-12">
      <div className="max-w-3xl">
        <h1 className="font-heading text-3xl font-bold tracking-tight text-balance md:text-4xl">
          Data publik <span className="text-primary">133 prodi</span> PTN di Bali
        </h1>
        <p className="mt-3 text-base leading-relaxed text-pretty text-muted-foreground">
          Bisa diakses tanpa login. Seluruh angka daya tampung 2026 dan peminat 2025 bersumber dari API resmi SNPMB 2026 untuk UNUD, Undiksha, dan PNB sebagai gambaran persaingan (perkiraan, bukan penentu kelulusan).
        </p>
      </div>

      <div className="mt-8">
        <ProdiExplorer />
      </div>
    </div>
  );
}
