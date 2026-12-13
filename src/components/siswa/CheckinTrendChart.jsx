'use client';

import { useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  Line,
  LineChart,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
} from '@/components/ui/chart';
import { cn } from '@/lib/utils';

const CHECKIN_CHART_CONFIG = {
  kejelasan_arah: { label: 'Kejelasan arah', color: '#5B7CFA' },
  tekanan_lingkungan: { label: 'Tekanan pilihan', color: '#D67D6B' },
  kesiapan_memutuskan: { label: 'Kesiapan melangkah', color: '#3D9A9B' },
  rentang: { label: 'Rentang perubahan', color: '#3D9A9B' },
  skor: { label: 'Skor', color: '#5B7CFA' },
};

function formatDelta(val) {
  if (val > 0) return `+${val}`;
  return `${val}`;
}

function getRangeCapsuleColor(delta, lowerIsBetter) {
  if (delta === 0) return '#5B7CFA';
  const improved = lowerIsBetter ? delta < 0 : delta > 0;
  return improved ? '#3D9A9B' : '#D67D6B';
}

function renderCheckinRangeTooltip(_, __, item) {
  const row = item?.payload;
  if (!row) return null;
  return (
    <div className="space-y-0.5">
      <div className="font-medium text-[#123B70]">
        Awal: <strong>{row.awal}/5</strong> → Terakhir:{' '}
        <strong>{row.akhir}/5</strong> ({formatDelta(row.delta)})
      </div>
      <div className="text-[11px] text-[#6B6B6B]">{row.statusTeks}</div>
    </div>
  );
}

export default function CheckinTrendChart({ checkins = [] }) {
  const [mode, setMode] = useState('range');

  if (!Array.isArray(checkins) || checkins.length === 0) return null;

  // API mengembalikan created_at terbaru dulu -> balik salinan agar kiri-ke-kanan kronologis
  const ordered = [...checkins].reverse();

  const data = ordered.map((c, idx) => {
    let label = 'Awal';
    if (c.tahap !== 'SEBELUM') {
      const sesudahKe = ordered
        .slice(0, idx + 1)
        .filter((item) => item.tahap !== 'SEBELUM').length;
      label = ordered.length > 2 ? `Sesudah #${sesudahKe}` : 'Sesudah';
    } else if (idx > 0) {
      label = `Awal #${idx + 1}`;
    }

    return {
      label,
      kejelasan_arah: Number(c.kejelasan_arah) || 0,
      tekanan_lingkungan: Number(c.tekanan_lingkungan) || 0,
      kesiapan_memutuskan: Number(c.kesiapan_memutuskan) || 0,
    };
  });

  const pertama = data[0];
  const terakhir = data[data.length - 1];

  const aspekMeta = [
    {
      aspek: 'Kejelasan arah',
      awal: pertama.kejelasan_arah,
      akhir: terakhir.kejelasan_arah,
      lowerIsBetter: false,
    },
    {
      aspek: 'Tekanan pilihan',
      awal: pertama.tekanan_lingkungan,
      akhir: terakhir.tekanan_lingkungan,
      lowerIsBetter: true,
    },
    {
      aspek: 'Kesiapan melangkah',
      awal: pertama.kesiapan_memutuskan,
      akhir: terakhir.kesiapan_memutuskan,
      lowerIsBetter: false,
    },
  ];

  const rangeData = aspekMeta.map((item) => {
    const delta = item.akhir - item.awal;
    const minVal = Math.min(item.awal, item.akhir);
    const maxVal = Math.max(item.awal, item.akhir);
    const rentang =
      minVal === maxVal
        ? [Math.max(0.2, minVal - 0.14), Math.min(5, minVal + 0.14)]
        : [minVal, maxVal];
    const warna = getRangeCapsuleColor(delta, item.lowerIsBetter);
    const improved = item.lowerIsBetter ? delta < 0 : delta > 0;
    const statusTeks =
      delta === 0
        ? 'Tetap stabil sejak awal'
        : improved
          ? 'Bergerak ke arah lebih tenang/siap'
          : 'Boleh dicermati pelan-pelan';

    return {
      ...item,
      delta,
      rentang,
      warna,
      statusTeks,
      ringkas: `${item.awal} → ${item.akhir}`,
    };
  });

  return (
    <section className="flex flex-col gap-3 rounded-[12px] border border-[#D9E3EF] bg-white p-5 text-[#123B70]">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-[16px] font-semibold">
            Perkembangan refleksi check-in
          </h2>
          <p className="text-[12px] text-[#475569]">
            Skala 1–5 per sesi refleksi · bukan alat diagnosis
          </p>
        </div>

        {data.length >= 2 && (
          <div
            role="group"
            aria-label="Pilih gaya grafik check-in"
            className="inline-flex rounded-[8px] border border-[#D5DEE9] bg-[#F7FAFD] p-0.5 text-[12px]"
          >
            <button
              type="button"
              onClick={() => setMode('range')}
              className={cn(
                'cursor-pointer rounded-[6px] px-2.5 py-1 font-medium transition-colors',
                mode === 'range'
                  ? 'bg-[#5B7CFA] text-white shadow-xs'
                  : 'text-[#475569] hover:text-[#123B70]'
              )}
            >
              Range Bar
            </button>
            <button
              type="button"
              onClick={() => setMode('tren')}
              className={cn(
                'cursor-pointer rounded-[6px] px-2.5 py-1 font-medium transition-colors',
                mode === 'tren'
                  ? 'bg-[#5B7CFA] text-white shadow-xs'
                  : 'text-[#475569] hover:text-[#123B70]'
              )}
            >
              Tren Garis
            </button>
          </div>
        )}
      </div>

      <ChartContainer config={CHECKIN_CHART_CONFIG} className="h-[270px] w-full min-w-0">
        {data.length === 1 ? (
          <BarChart
            layout="vertical"
            data={[
              { aspek: 'Kejelasan arah', skor: pertama.kejelasan_arah },
              { aspek: 'Tekanan pilihan', skor: pertama.tekanan_lingkungan },
              { aspek: 'Kesiapan melangkah', skor: pertama.kesiapan_memutuskan },
            ]}
            margin={{ top: 10, right: 16, left: 6, bottom: 4 }}
            barCategoryGap="28%"
          >
            <CartesianGrid horizontal={false} strokeDasharray="3 3" />
            <XAxis
              type="number"
              domain={[0, 5.8]}
              ticks={[1, 2, 3, 4, 5]}
              axisLine={{ stroke: '#D5DEE9' }}
              tickLine={false}
            />
            <YAxis
              type="category"
              dataKey="aspek"
              width={122}
              tick={{ fill: '#123B70', fontSize: 12, fontWeight: 500 }}
              axisLine={false}
              tickLine={false}
            />
            <ChartTooltip
              cursor={{ fill: 'rgba(91,124,250,0.06)' }}
              content={
                <ChartTooltipContent
                  labelFormatter={(_, payload) =>
                    payload?.[0]?.payload?.aspek || ''
                  }
                />
              }
            />
            <Bar
              dataKey="skor"
              barSize={18}
              radius={[8, 8, 8, 8]}
              background={{ fill: '#F3F4F8', radius: 8 }}
              isAnimationActive={false}
            >
              <Cell fill="var(--color-kejelasan_arah)" />
              <Cell fill="var(--color-tekanan_lingkungan)" />
              <Cell fill="var(--color-kesiapan_memutuskan)" />
              <LabelList
                dataKey="skor"
                position="right"
                offset={8}
                fill="#123B70"
                fontSize={12}
                fontWeight={600}
              />
            </Bar>
          </BarChart>
        ) : mode === 'range' ? (
          <BarChart
            layout="vertical"
            data={rangeData}
            margin={{ top: 10, right: 16, left: 6, bottom: 4 }}
            barCategoryGap="28%"
          >
            <CartesianGrid horizontal={false} strokeDasharray="3 3" />
            <XAxis
              type="number"
              domain={[0, 5.8]}
              ticks={[1, 2, 3, 4, 5]}
              axisLine={{ stroke: '#D5DEE9' }}
              tickLine={false}
            />
            <YAxis
              type="category"
              dataKey="aspek"
              width={122}
              tick={{ fill: '#123B70', fontSize: 12, fontWeight: 500 }}
              axisLine={false}
              tickLine={false}
            />
            <ChartTooltip
              cursor={{ fill: 'rgba(91,124,250,0.06)' }}
              content={
                <ChartTooltipContent
                  labelFormatter={(_, payload) =>
                    payload?.[0]?.payload?.aspek || ''
                  }
                  formatter={renderCheckinRangeTooltip}
                />
              }
            />
            <Bar
              dataKey="rentang"
              barSize={18}
              radius={[8, 8, 8, 8]}
              background={{ fill: '#F3F4F8', radius: 8 }}
              isAnimationActive={false}
            >
              {rangeData.map((entry) => (
                <Cell key={entry.aspek} fill={entry.warna} />
              ))}
              <LabelList
                dataKey="ringkas"
                position="right"
                offset={8}
                fill="#123B70"
                fontSize={11}
                fontWeight={600}
              />
            </Bar>
          </BarChart>
        ) : (
          <LineChart
            data={data}
            margin={{ top: 10, right: 14, left: -14, bottom: 4 }}
          >
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="label" tick={{ fill: '#123B70', fontSize: 12 }} />
            <YAxis domain={[1, 5]} ticks={[1, 2, 3, 4, 5]} />
            <ChartTooltip content={<ChartTooltipContent />} />
            <ChartLegend content={<ChartLegendContent />} />
            <Line
              type="monotone"
              dataKey="kejelasan_arah"
              name="Kejelasan arah"
              stroke="var(--color-kejelasan_arah)"
              strokeWidth={2.5}
              dot={{ r: 4 }}
            />
            <Line
              type="monotone"
              dataKey="tekanan_lingkungan"
              name="Tekanan pilihan"
              stroke="var(--color-tekanan_lingkungan)"
              strokeWidth={2.5}
              dot={{ r: 4 }}
            />
            <Line
              type="monotone"
              dataKey="kesiapan_memutuskan"
              name="Kesiapan melangkah"
              stroke="var(--color-kesiapan_memutuskan)"
              strokeWidth={2.5}
              dot={{ r: 4 }}
            />
          </LineChart>
        )}
      </ChartContainer>

      {data.length >= 2 ? (
        <p className="rounded-[8px] bg-[#F7FAFD] px-3 py-2 text-[12px] leading-[18px] text-[#123B70]">
          Perubahan sejak check-in awal: Kejelasan arah{' '}
          <strong>{formatDelta(terakhir.kejelasan_arah - pertama.kejelasan_arah)}</strong> · Tekanan pilihan{' '}
          <strong>{formatDelta(terakhir.tekanan_lingkungan - pertama.tekanan_lingkungan)}</strong> · Kesiapan melangkah{' '}
          <strong>{formatDelta(terakhir.kesiapan_memutuskan - pertama.kesiapan_memutuskan)}</strong>.
        </p>
      ) : (
        <p className="rounded-[8px] bg-[#E8F4FF] px-3 py-2 text-[12px] leading-[18px] text-[#123B70]">
          Baru 1 check-in tercatat. Isi check-in sesudah di atas untuk melihat rentang perubahanmu.
        </p>
      )}
    </section>
  );
}
