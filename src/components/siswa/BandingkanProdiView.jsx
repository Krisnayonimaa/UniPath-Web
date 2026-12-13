'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { cn } from '@/lib/utils';

function formatKeketatan(dt, peminat) {
  if (!dt || !peminat) return 'Data terbatas';
  return `${((dt / peminat) * 100).toFixed(2)}%`;
}

export default function BandingkanProdiView() {
  const [prodiList, setProdiList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [slots, setSlots] = useState(['', '', '']);

  useEffect(() => {
    let aktif = true;
    async function muat() {
      try {
        const [prodiRes, profRes] = await Promise.all([
          fetch('/api/prodi'),
          fetch('/api/profile'),
        ]);
        const prodiJson = await prodiRes.json().catch(() => ({}));
        const list = prodiJson?.data || [];
        if (!aktif) return;
        setProdiList(list);

        const defaultCodes = list.slice(0, 2).map((p) => p.kode_prodi);
        if (profRes.ok) {
          const profJson = await profRes.json().catch(() => ({}));
          const pf = profJson?.portfolio;
          const picks = [
            ...(pf?.pilihan_snbp || []),
            ...(pf?.pilihan_snbt || []),
            ...(pf?.pilihan_mandiri || []),
          ];
          const matched = [];
          for (const item of picks) {
            const f = list.find(
              (p) =>
                (item.kode_prodi && p.kode_prodi === item.kode_prodi) ||
                (p.ptn === item.ptn && p.nama_prodi === item.nama_prodi)
            );
            if (f && !matched.includes(f.kode_prodi)) {
              matched.push(f.kode_prodi);
            }
            if (matched.length >= 3) break;
          }
          if (matched.length > 0) {
            setSlots([matched[0] || '', matched[1] || '', matched[2] || '']);
            return;
          }
        }
        setSlots([defaultCodes[0] || '', defaultCodes[1] || '', '']);
      } finally {
        if (aktif) setLoading(false);
      }
    }
    muat();
    return () => {
      aktif = false;
    };
  }, []);

  const terpilih = slots.map(
    (kode) => prodiList.find((p) => p.kode_prodi === kode) || null
  );

  const baris = [
    ['PTN', (p) => p.ptn],
    ['Jenjang', (p) => p.jenjang],
    ['Akreditasi', (p) => p.akreditasi || 'Data terbatas'],
    ['Daya tampung SNBP 2026', (p) => p.daya_tampung_snbp_2026 ?? 'Data terbatas'],
    ['Peminat SNBP 2025', (p) => p.peminat_snbp_2025 ?? 'Data terbatas'],
    ['Keketatan SNBP', (p) => formatKeketatan(p.daya_tampung_snbp_2026, p.peminat_snbp_2025)],
    ['Daya tampung SNBT 2026', (p) => p.daya_tampung_snbt_2026 ?? 'Data terbatas'],
    ['Peminat SNBT 2025', (p) => p.peminat_snbt_2025 ?? 'Data terbatas'],
    ['Keketatan SNBT', (p) => formatKeketatan(p.daya_tampung_snbt_2026, p.peminat_snbt_2025)],
    ['Portofolio Seni/Olahraga', (p) => (p.butuh_portofolio ? 'Ya (wajib)' : 'Tidak')],
    ['Rentang UKT', (p) => p.ukt_rentang || 'Data terbatas'],
    ['Sumber & Tahun', (p) => `${p.sumber || 'SNPMB'} (${p.tahun_data || 2026})`],
  ];

  return (
    <section className="ux-fade-up mx-auto flex w-full max-w-[1120px] flex-col gap-6 px-4 pt-10 pb-12 md:px-8 xl:px-0">
      <h1 className="font-heading text-[32px] leading-tight text-[#123B70] md:text-[36px]">
        Bandingkan <span className="text-[#028DEE]">prodi</span>
      </h1>

      <div className="flex items-center gap-4 rounded-[16px] border border-[#9CCBF2] bg-[#E8F4FF] px-4 py-3">
        <Image
          src="/images/maskot-burung.svg"
          alt="Maskot Pathy UniPath"
          width={51}
          height={56}
          unoptimized
          className="h-14 w-auto shrink-0"
        />
        <div className="min-w-0">
          <p className="text-[12px] font-semibold text-[#0266B0]">Tips dari Pathy</p>
          <p className="mt-0.5 text-[14px] leading-[1.5] text-[#123B70]">
            Bandingkan maksimal 3 prodi secara berdampingan. Perhatikan daya tampung SNBP vs SNBT sebelum mengurutkan pilihanmu.
          </p>
        </div>
      </div>

      <p className="text-[15px] leading-[22px] text-[#6B6B6B]">
        Pilih 2–3 prodi dari 133 prodi resmi SNPMB 2026 untuk dilihat berdampingan.
      </p>

      {/* Selector 3 Prodi */}
      <div className="grid gap-3 md:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <label key={i} className="flex flex-col gap-1.5 text-[13px] font-medium text-[#123B70]">
            <span>
              Prodi {i + 1} {i === 2 ? '(opsional)' : ''}
            </span>
            <select
              value={slots[i]}
              disabled={loading}
              onChange={(e) => {
                const copy = [...slots];
                copy[i] = e.target.value;
                setSlots(copy);
              }}
              className="min-h-[46px] w-full rounded-[10px] border border-[#8E8E8E] bg-white px-3 text-[14px] font-normal text-[#123B70] focus:border-[#028DEE] focus:outline-none"
            >
              <option value="">-- Tidak dipilih --</option>
              {prodiList.map((p) => (
                <option key={`${i}-${p.kode_prodi}`} value={p.kode_prodi}>
                  {p.ptn} · {p.nama_prodi} ({p.jenjang})
                </option>
              ))}
            </select>
          </label>
        ))}
      </div>

      {/* Tabel Perbandingan sesuai Figma */}
      {/* Layar sempit: tabel berubah jadi kartu bertumpuk (sesuai Figma) */}
      <div className="flex flex-col gap-4 md:hidden">
        {terpilih.map(
          (p, idx) =>
            p && (
              <section
                key={p.kode_prodi || idx}
                aria-label={`${p.nama_prodi} · ${p.ptn}`}
                className="rounded-[10px] border border-l-4 border-[#D5DEE9] border-l-[#0277CF] bg-white p-4"
              >
                <h2 className="text-[17px] leading-[24px] font-bold text-[#123B70]">
                  {p.nama_prodi} · {p.ptn}
                </h2>
                <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-[14px] leading-[22px]">
                  {baris.map(([label, fn]) => (
                    <div key={label} className="contents">
                      <dt className="text-[#6B6B6B]">{label}</dt>
                      <dd className="font-medium text-[#123B70] tabular-nums">{fn(p)}</dd>
                    </div>
                  ))}
                </dl>
              </section>
            )
        )}
      </div>

      <div className="hidden overflow-hidden rounded-[12px] border border-[#D5DEE9] bg-white md:block">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[620px] border-collapse text-left text-[13px] leading-[18px] text-[#123B70]">
            <thead>
              <tr className="border-b border-[#D5DEE9] bg-[#F5F5F5]">
                <th className="px-4 py-3 font-medium text-[#123B70]">Kriteria</th>
                {terpilih.map((p, idx) => (
                  <th key={idx} className="px-4 py-3 font-bold text-[#123B70]">
                    {p ? `${p.nama_prodi} · ${p.ptn}` : `Slot ${idx + 1} kosong`}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {baris.map(([label, fn], rIdx) => (
                <tr
                  key={label}
                  className={cn(
                    'border-b border-[#D5DEE9] last:border-b-0',
                    rIdx % 2 === 1 && 'bg-[#F7FAFD]'
                  )}
                >
                  <td className="px-4 py-2.5 font-medium text-[#6B6B6B]">{label}</td>
                  {terpilih.map((p, idx) => (
                    <td key={idx} className="px-4 py-2.5 font-medium text-[#123B70] tabular-nums">
                      {p ? fn(p) : '—'}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </section>
  );
}
