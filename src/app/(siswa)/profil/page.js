import ProfilWireframe from '@/components/siswa/ProfilWireframe';

export const metadata = {
  title: 'Profil & Cek Zona · UniPath',
  description:
    'Isi check-in skala 1–5, nilai rapor/TKA/UTBK, pilih target prodi UNUD/Undiksha/PNB, dan lihat zona kesiapanmu.',
};

export default function ProfilPage() {
  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-8 md:px-8 md:py-10">
      <div className="max-w-3xl">
        <h1 className="font-heading text-2xl font-bold tracking-tight md:text-3xl">
          Profil nilai &amp; <span className="text-primary">cek zona peluang</span>
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          Semua isian tersimpan di database akunmu dan bisa diperbarui kapan saja. Hasil zona bersifat perkiraan berbasis data resmi SNPMB 2026, bukan penentu kelulusan.
        </p>
      </div>

      <div className="mt-6">
        <ProfilWireframe />
      </div>
    </div>
  );
}
