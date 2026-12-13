'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ReferenceArea,
  ReferenceLine,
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

const SUBTES_META = [
  { key: 'pu', kode: 'PU', nama: 'Penalaran Umum' },
  { key: 'ppu', kode: 'PPU', nama: 'Pengetahuan & Pemahaman Umum' },
  { key: 'pbm', kode: 'PBM', nama: 'Pemahaman Bacaan & Menulis' },
  { key: 'pk', kode: 'PK', nama: 'Pengetahuan Kuantitatif' },
  { key: 'lbi', kode: 'LBI', nama: 'Literasi B. Indonesia' },
  { key: 'lbe', kode: 'LBE', nama: 'Literasi B. Inggris' },
  { key: 'pm', kode: 'PM', nama: 'Penalaran Matematika' },
];

const UTBK_CHART_CONFIG = {
  kuat: { label: 'Pita Kuat (650)', color: '#3D9A9B' },
  sedang: { label: 'Pita Sedang (550)', color: '#D67D6B' },
  skor: { label: 'Skor kamu', color: '#5B7CFA' },
  rentang: { label: 'Jarak ke 650', color: '#5B7CFA' },
};

function getBarColor(skor) {
  if (skor >= 650) return '#3D9A9B';
  if (skor >= 550) return '#5B7CFA';
  return '#D67D6B';
}

function getPitaMeta(skor) {
  if (skor >= 650) {
    return { label: 'Kuat', cls: 'bg-[#ECF7F7] text-[#287374]' };
  }
  if (skor >= 550) {
    return { label: 'Sedang', cls: 'bg-[#F0F3FE] text-[#3B5BDB]' };
  }
  return { label: 'Perlu penguatan', cls: 'bg-[#FCF1EF] text-[#B35A49]' };
}

function renderUtbkRangeTooltip(_, __, item) {
  const row = item?.payload;
  if (!row) return null;
  const pita = getPitaMeta(row.skor);
  const selisih = Math.round(650 - row.skor);
  return (
    <div className="space-y-0.5">
      <div className="font-medium text-[#123B70]">
        Skor: <strong>{row.skor}</strong> ({pita.label})
      </div>
      <div className="text-[11px] text-[#6B6B6B]">
        {selisih > 0
          ? `+${selisih} poin menuju Pita Kuat (650)`
          : `Di atas Pita Kuat (+${Math.abs(selisih)})`}
      </div>
    </div>
  );
}

export default function RadarSubtesUtbk({ subtes7 }) {
  const [mode, setMode] = useState('range');

  if (!subtes7 || typeof subtes7 !== 'object') return null;

  const validVals = SUBTES_META.map((m) => subtes7[m.key]).filter(
    (v) => typeof v === 'number' && !Number.isNaN(v)
  );
  if (validVals.length === 0) return null;

  const isSeragam = new Set(validVals).size <= 1;
  const avg = Math.round(
    validVals.reduce((a, b) => a + b, 0) / validVals.length
  );
  const pitaRata = getPitaMeta(avg);

  const chartData = SUBTES_META.map((m) => {
    const val = subtes7[m.key];
    const skor = typeof val === 'number' && !Number.isNaN(val) ? val : avg;
    const rentang =
      skor === 650
        ? [642, 658]
        : [Math.min(skor, 650), Math.max(skor, 650)];

    return {
      kode: m.kode,
      nama: m.nama,
      skor,
      rentang,
      sedang: 550,
      kuat: 650,
    };
  });

  const prioritas = [...chartData]
    .sort((a, b) => a.skor - b.skor)
    .slice(0, 2)
    .map((item) => {
      const target = item.skor < 550 ? 550 : item.skor < 650 ? 650 : 750;
      const targetLabel =
        item.skor < 550
          ? 'Pita Sedang (550)'
          : item.skor < 650
            ? 'Pita Kuat (650)'
            : 'Target 750';
      const selisih = Math.max(0, Math.round(target - item.skor));
      return { ...item, selisih, targetLabel };
    });

  return (
    <section className="flex flex-col gap-3 rounded-[12px] border border-[#D9E3EF] bg-white p-5 text-[#123B70]">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-[16px] font-semibold">Peta 7 subtes UTBK</h2>
            <span
              className={cn(
                'rounded-full px-2.5 py-0.5 text-[11px] font-semibold tabular-nums',
                pitaRata.cls
              )}
            >
              Rata-rata {avg} · {pitaRata.label}
            </span>
          </div>
          <p className="mt-0.5 text-[12px] text-[#475569]">
            {mode === 'range'
              ? 'Jarak tiap subtes terhadap ambang Pita Kuat (650) dan zona Pita Sedang (550)'
              : 'Profil sebaran 7 subtes dibanding poligon Pita Sedang (550) & Kuat (650)'}
          </p>
        </div>

        <div
          role="group"
          aria-label="Pilih gaya grafik UTBK"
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
            onClick={() => setMode('radar')}
            className={cn(
              'cursor-pointer rounded-[6px] px-2.5 py-1 font-medium transition-colors',
              mode === 'radar'
                ? 'bg-[#5B7CFA] text-white shadow-xs'
                : 'text-[#475569] hover:text-[#123B70]'
            )}
          >
            Radar
          </button>
        </div>
      </div>

      <ChartContainer config={UTBK_CHART_CONFIG} className="h-[270px] w-full min-w-0">
        {mode === 'range' ? (
          <BarChart
            layout="vertical"
            data={chartData}
            margin={{ top: 10, right: 38, left: 4, bottom: 4 }}
            barCategoryGap="24%"
          >
            <ReferenceArea
              x1={550}
              x2={650}
              fill="#F0F3FE"
              fillOpacity={0.7}
              ifOverflow="extendDomain"
            />
            <ReferenceArea
              x1={650}
              x2={1000}
              fill="#ECF7F7"
              fillOpacity={0.7}
              ifOverflow="extendDomain"
            />
            <CartesianGrid horizontal={false} strokeDasharray="3 3" />
            <XAxis
              type="number"
              domain={[200, 1000]}
              ticks={[200, 400, 550, 650, 800, 1000]}
              tickLine={false}
              axisLine={{ stroke: '#D5DEE9' }}
            />
            <YAxis
              type="category"
              dataKey="kode"
              width={38}
              tick={{ fill: '#123B70', fontSize: 12, fontWeight: 600 }}
              axisLine={false}
              tickLine={false}
            />
            <ReferenceLine x={550} stroke="#D67D6B" strokeDasharray="4 4" />
            <ReferenceLine x={650} stroke="#3D9A9B" strokeDasharray="4 4" />
            <ChartTooltip
              cursor={{ fill: 'rgba(91,124,250,0.06)' }}
              content={
                <ChartTooltipContent
                  labelFormatter={(_, payload) =>
                    payload?.[0]?.payload
                      ? `${payload[0].payload.kode} · ${payload[0].payload.nama}`
                      : ''
                  }
                  formatter={renderUtbkRangeTooltip}
                />
              }
            />
            <Bar
              dataKey="rentang"
              barSize={15}
              radius={[8, 8, 8, 8]}
              isAnimationActive={false}
            >
              {chartData.map((entry) => (
                <Cell key={entry.kode} fill={getBarColor(entry.skor)} />
              ))}
              <LabelList
                dataKey="skor"
                position="right"
                fill="#123B70"
                fontSize={11}
                fontWeight={600}
              />
            </Bar>
          </BarChart>
        ) : (
          <RadarChart data={chartData} outerRadius="72%">
            <PolarGrid />
            <PolarAngleAxis
              dataKey="kode"
              tick={{ fill: '#123B70', fontSize: 12, fontWeight: 600 }}
            />
            <PolarRadiusAxis
              angle={90}
              domain={[0, 1000]}
              tick={{ fill: '#6B7280', fontSize: 10 }}
              tickCount={5}
            />
            <Radar
              name="Pita Kuat (650)"
              dataKey="kuat"
              stroke="var(--color-kuat)"
              strokeDasharray="4 4"
              fill="none"
            />
            <Radar
              name="Pita Sedang (550)"
              dataKey="sedang"
              stroke="var(--color-sedang)"
              strokeDasharray="3 3"
              fill="none"
            />
            <Radar
              name="Skor kamu"
              dataKey="skor"
              stroke="var(--color-skor)"
              strokeWidth={2}
              fill="var(--color-skor)"
              fillOpacity={0.22}
            />
            <ChartTooltip
              content={
                <ChartTooltipContent
                  labelFormatter={(_, payload) =>
                    payload?.[0]?.payload?.nama || ''
                  }
                />
              }
            />
            <ChartLegend content={<ChartLegendContent />} />
          </RadarChart>
        )}
      </ChartContainer>

      {mode === 'range' && (
        <div className="flex flex-wrap items-center gap-3 text-[11px] text-[#475569]">
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2.5 rounded-full bg-[#3D9A9B]" />
            Kuat (≥650)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2.5 rounded-full bg-[#5B7CFA]" />
            Sedang (550–649)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2.5 rounded-full bg-[#D67D6B]" />
            Perlu penguatan (&lt;550)
          </span>
        </div>
      )}

      {isSeragam ? (
        <div className="rounded-[8px] border border-[#D5DEE9] bg-[#E8F4FF] px-3 py-2 text-[12px] leading-[18px] text-[#123B70]">
          Saat ini memakai rata-rata estimasi seragam ({avg}).{' '}
          <Link href="/profil" className="font-semibold text-[#0277CF] underline">
            Isi rincian 7 subtes di Profil
          </Link>{' '}
          untuk melihat peta kekuatan tiap subtes.
        </div>
      ) : (
        <div className="rounded-[8px] bg-[#F7FAFD] px-3 py-2 text-[12px] leading-[18px] text-[#123B70]">
          Fokus latihan bertahap yang bisa diprioritaskan:{' '}
          {prioritas.map((p, idx) => (
            <span key={p.kode}>
              {idx > 0 ? ' dan ' : ''}
              <strong>{p.kode}</strong> ({p.skor}
              {p.selisih > 0 ? `, +${p.selisih} menuju ${p.targetLabel}` : ''})
            </span>
          ))}
          .
        </div>
      )}
    </section>
  );
}
