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
  kejelasan_arah: { label: 'Kejelasan arah', color: '#4462D6' },
  tekanan_lingkungan: { label: 'Tekanan pilihan', color: '#C9634F' },
  kesiapan_memutuskan: { label: 'Kesiapan melangkah', color: '#2F8687' },
  awal: { label: 'Awal', color: '#8E8E8E' },
  akhir: { label: 'Sekarang', color: '#0277CF' },
  skor: { label: 'Skor', color: '#4462D6' },
};

function formatDelta(val) {
  if (val > 0) return `+${val}`;
  return `${val}`;
}

function renderPerubahanTooltip(value, _, item) {
  const sekarang = item?.dataKey === 'akhir';
  return (
    <div className="space-y-0.5">
      <div className="font-medium text-[#123B70]">
        {sekarang ? 'Sekarang' : 'Awal'}: {value} dari 5
      </div>
      {sekarang && <div className="text-[11px] text-[#475569]">{item.payload?.statusTeks}</div>}
    </div>
  );
}

export default function CheckinTrendChart({ checkins = [] }) {
  const [mode, setMode] = useState('batang');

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

  const perubahanData = aspekMeta.map((item) => {
    const delta = item.akhir - item.awal;
    const improved = item.lowerIsBetter ? delta < 0 : delta > 0;
    const statusTeks =
      delta === 0
        ? 'Masih sama seperti awal.'
        : improved
          ? 'Terlihat lebih tenang dan siap.'
          : 'Tidak apa-apa, coba pelan-pelan lagi.';

    return { ...item, statusTeks };
  });

  return (
    <section className="flex h-full flex-col gap-5 rounded-[16px] border border-[#CBD5E1] bg-white p-5 shadow-[0_1px_3px_rgba(18,59,112,0.06)] text-[#123B70] md:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-[17px] leading-[24px] font-bold">
            Perasaanmu dari awal sampai sekarang
          </h2>
          <p className="mt-1 text-[13px] text-[#475569]">
            Skala 1 sampai 5. Untuk tekanan, makin rendah makin ringan. Ini bukan diagnosis.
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
              onClick={() => setMode('batang')}
              className={cn(
                'cursor-pointer rounded-[6px] px-2.5 py-1 font-medium transition-colors',
                mode === 'batang'
                  ? 'bg-[#4462D6] text-white shadow-xs'
                  : 'text-[#475569] hover:text-[#123B70]'
              )}
            >
              Batang
            </button>
            <button
              type="button"
              onClick={() => setMode('tren')}
              className={cn(
                'cursor-pointer rounded-[6px] px-2.5 py-1 font-medium transition-colors',
                mode === 'tren'
                  ? 'bg-[#4462D6] text-white shadow-xs'
                  : 'text-[#475569] hover:text-[#123B70]'
              )}
            >
              Garis
            </button>
          </div>
        )}
      </div>

      <ChartContainer config={CHECKIN_CHART_CONFIG} className="h-[280px] w-full min-w-0">
        {data.length === 1 ? (
          <BarChart
            layout="vertical"
            data={[
              { aspek: 'Kejelasan arah', skor: pertama.kejelasan_arah },
              { aspek: 'Tekanan pilihan', skor: pertama.tekanan_lingkungan },
              { aspek: 'Kesiapan melangkah', skor: pertama.kesiapan_memutuskan },
            ]}
            margin={{ top: 10, right: 28, left: 6, bottom: 4 }}
            barCategoryGap="28%"
          >
            <CartesianGrid horizontal={false} stroke="#D5DEE9" strokeDasharray="3 3" />
            <XAxis
              type="number"
              domain={[0, 5]}
              ticks={[0, 1, 2, 3, 4, 5]}
              tick={{ fill: '#475569', fontSize: 12 }}
              axisLine={{ stroke: '#8E8E8E' }}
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
              cursor={{ fill: 'rgba(68,98,214,0.06)' }}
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
              barSize={20}
              radius={[0, 6, 6, 0]}
              background={{ fill: '#E8F1FA', radius: [0, 6, 6, 0] }}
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
                fontSize={13}
                fontWeight={700}
              />
            </Bar>
          </BarChart>
        ) : mode === 'batang' ? (
          <BarChart
            layout="vertical"
            data={perubahanData}
            margin={{ top: 10, right: 28, left: 6, bottom: 4 }}
            barCategoryGap="22%"
            barGap={3}
          >
            <CartesianGrid horizontal={false} stroke="#D5DEE9" strokeDasharray="3 3" />
            <XAxis
              type="number"
              domain={[0, 5]}
              ticks={[0, 1, 2, 3, 4, 5]}
              tick={{ fill: '#475569', fontSize: 12 }}
              axisLine={{ stroke: '#8E8E8E' }}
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
              cursor={{ fill: 'rgba(68,98,214,0.06)' }}
              content={
                <ChartTooltipContent
                  labelFormatter={(_, payload) =>
                    payload?.[0]?.payload?.aspek || ''
                  }
                  formatter={renderPerubahanTooltip}
                />
              }
            />
            <ChartLegend itemSorter={null} content={<ChartLegendContent />} />
            {['awal', 'akhir'].map((kunci) => (
              <Bar
                key={kunci}
                dataKey={kunci}
                fill={`var(--color-${kunci})`}
                barSize={16}
                radius={[0, 6, 6, 0]}
                background={{ fill: '#E8F1FA', radius: [0, 6, 6, 0] }}
                isAnimationActive={false}
              >
                <LabelList
                  dataKey={kunci}
                  position="right"
                  offset={8}
                  fill="#123B70"
                  fontSize={13}
                  fontWeight={700}
                />
              </Bar>
            ))}
          </BarChart>
        ) : (
          <LineChart
            data={data}
            margin={{ top: 10, right: 14, left: -14, bottom: 4 }}
          >
            <CartesianGrid stroke="#D5DEE9" strokeDasharray="3 3" />
            <XAxis dataKey="label" tick={{ fill: '#123B70', fontSize: 12 }} />
            <YAxis domain={[1, 5]} ticks={[1, 2, 3, 4, 5]} tick={{ fill: '#475569', fontSize: 12 }} />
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
        <p className="pt-1 text-[13px] leading-[20px] text-[#475569]">
          Dibanding awal: arah{' '}
          <strong className="text-[#123B70]">{formatDelta(terakhir.kejelasan_arah - pertama.kejelasan_arah)}</strong>, tekanan{' '}
          <strong className="text-[#123B70]">{formatDelta(terakhir.tekanan_lingkungan - pertama.tekanan_lingkungan)}</strong>, kesiapan{' '}
          <strong className="text-[#123B70]">{formatDelta(terakhir.kesiapan_memutuskan - pertama.kesiapan_memutuskan)}</strong>.
        </p>
      ) : (
        <p className="pt-1 text-[13px] leading-[20px] text-[#475569]">
          Baru ada 1 catatan. Isi check-in sesudah di atas untuk melihat perubahannya.
        </p>
      )}
    </section>
  );
}
