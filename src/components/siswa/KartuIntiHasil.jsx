import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

/** Merangkum zona yang sudah dihitung server menjadi satu kalimat; tidak menghitung zona baru. */
export function ringkasHasil(hasilZona) {
  const zona = [...(hasilZona?.hasil?.snbp || []), ...(hasilZona?.hasil?.snbt || [])]
    .map((item) => item.zona)
    .filter((z) => ['Aman', 'Realistis', 'Menantang'].includes(z));
  const longgar = zona.filter((z) => z !== 'Menantang').length;

  if (zona.length === 0) {
    return {
      kalimat: 'Zona SNBP dan SNBT pilihanmu belum bisa dihitung karena datanya terbatas atau jalurnya tertutup.',
      perluCadangan: false,
    };
  }
  if (longgar === 0) {
    return {
      kalimat: 'Pilihanmu masih di zona Menantang. Tetap boleh dikejar, asal kamu juga punya cadangan.',
      perluCadangan: true,
    };
  }
  return {
    kalimat:
      longgar === zona.length
        ? 'Pilihanmu yang sudah dihitung ada di zona Aman atau Realistis.'
        : `${longgar} dari ${zona.length} pilihanmu ada di zona Aman atau Realistis, sisanya Menantang.`,
    perluCadangan: false,
  };
}

export default function KartuIntiHasil({ kalimat, judulAksi, detail, href, label, adaHasil = true }) {
  return (
    <section
      aria-labelledby="judul-inti-hasil"
      className="flex flex-wrap items-center justify-between gap-4 rounded-[16px] border border-[#9CCBF2] bg-[#E8F4FF] p-5"
    >
      <div className="min-w-0 flex-1 basis-[260px]">
        <h2 id="judul-inti-hasil" className="text-[13px] font-semibold text-[#0266B0]">
          Inti hasilmu &amp; aksi sekarang
        </h2>
        <p className="mt-1 text-[17px] leading-[25px] font-semibold text-[#123B70]">{kalimat}</p>
        <p className="mt-1 text-[14px] leading-[21px] text-[#123B70]">
          <strong>Sekarang:</strong> {judulAksi}
        </p>
        {detail && <p className="text-[13px] leading-[19px] text-[#475569]">{detail}</p>}
        {adaHasil && (
          <p className="mt-1 text-[12px] text-[#475569]">
            Perkiraan · Sumber: SNPMB, peminat 2025 dan daya tampung 2026
          </p>
        )}
      </div>
      <Link
        href={href}
        className="inline-flex shrink-0 items-center gap-2 rounded-[10px] bg-[#0277CF] px-5 py-3 text-[15px] font-semibold text-white transition-colors hover:bg-[#0266B0]"
      >
        {label}
        <ArrowRight className="size-4" aria-hidden />
      </Link>
    </section>
  );
}
