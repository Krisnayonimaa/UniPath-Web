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

  const terpilih = slots.map((kode) =>
    prodiList.find((p) => p.kode_prodi === kode) || null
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
    <section className="ux-fade-up mx-auto w-full max-w-5xl px-4 py-8 md:px-8 md:py-10">
      <h1 className="font-heading text-3xl font-bold tracking-tight text-foreground md:text-4xl">
        Bandingkan <span className="text-primary">prodi</span>
      </h1>
      <p className="mt-2 text-sm text-muted-foreground sm:text-base">
        Pilih 2–3 prodi dari 133 prodi resmi SNPMB 2026 untuk dilihat berdampingan.
      </p>

      <div className="mt-5 flex items-center gap-4 rounded-2xl border border-primary/25 bg-secondary px-4 py-3.5">
        <Image
          src="/images/maskot-burung.svg"
          alt="Maskot Pathy UniPath"
          width={48}
          height={52}
          unoptimized
          className="h-12 w-auto shrink-0"
        />
        <div>
          <p className="text-xs font-semibold text-primary">Tips dari Pathy</p>
          <p className="mt-0.5 text-xs leading-relaxed text-foreground sm:text-sm">
            Bandingkan maksimal 3 prodi secara berdampingan. Perhatikan perbandingan kursi SNBP vs SNBT sebelum menentukan urutan pilihan.
          </p>
        </div>
      </div>

      {/* Selector 3 Prodi */}
      <div className="mt-6 grid gap-3 md:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <label key={i} className="space-y-1 text-xs font-semibold text-foreground">
            <span>Prodi {i + 1} {i === 2 ? '(opsional)' : ''}</span>
            <select
              value={slots[i]}
              disabled={loading}
              onChange={(e) => {
                const copy = [...slots];
                copy[i] = e.target.value;
                setSlots(copy);
              }}
              className="h-10 w-full rounded-lg border border-input bg-card px-2.5 text-sm font-normal text-foreground"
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

      {/* Tabel Perbandingan */}
      <div className="mt-6 overflow-x-auto rounded-2xl border border-border bg-card">
        <table className="w-full min-w-[600px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-border bg-secondary/70">
              <th className="px-4 py-3 font-heading text-xs font-bold uppercase tracking-wide text-muted-foreground">
                Kriteria
              </th>
              {terpilih.map((p, idx) => (
                <th key={idx} className="px-4 py-3 font-heading text-sm font-bold text-foreground">
                  {p ? `${p.nama_prodi}` : `Slot ${idx + 1} kosong`}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {baris.map(([label, fn], rIdx) => (
              <tr key={label} className={cn('border-b border-border/70', rIdx % 2 === 1 && 'bg-background/50')}>
                <td className="px-4 py-2.5 text-xs font-medium text-muted-foreground">{label}</td>
                {terpilih.map((p, idx) => (
                  <td key={idx} className="px-4 py-2.5 text-xs font-medium text-foreground tabular-nums">
                    {p ? fn(p) : '—'}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
