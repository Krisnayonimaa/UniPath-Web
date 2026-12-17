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
  { key: 'lbi', kode: 'LBI', nama: 'Literasi Ilmu Pengetahuan' },
  { key: 'lbe', kode: 'LBE', nama: 'Literasi Bahasa Inggris' },
  { key: 'pm', kode: 'PM', nama: 'Penalaran Matematika' },
];

const UTBK_CHART_CONFIG = {
  kuat: { label: 'Pita Kuat (650)', color: '#2F8687' },
  sedang: { label: 'Pita Sedang (550)', color: '#C9634F' },
  skor: { label: 'Skor kamu', color: '#4462D6' },
};

function getBarColor(skor) {
  if (skor >= 650) return '#2F8687';
  if (skor >= 550) return '#4462D6';
  return '#C9634F';
}

function getPitaMeta(skor) {
  if (skor >= 650) {
    return { label: 'Sudah kuat', cls: 'bg-[#ECF7F7] text-[#287374]' };
  }
  if (skor >= 550) {
    return { label: 'Cukup aman', cls: 'bg-[#F0F3FE] text-[#3B5BDB]' };
  }
  return { label: 'Perlu latihan lagi', cls: 'bg-[#FCF1EF] text-[#B35A49]' };
}

function renderUtbkTooltip(_, __, item) {
  const row = item?.payload;
  if (!row) return null;
  const pita = getPitaMeta(row.skor);
  const selisih = Math.round(650 - row.skor);
  return (
    <div className="space-y-0.5">
      <div className="font-medium text-[#123B70]">
        Skor {row.skor} ({pita.label})
      </div>
      <div className="text-[11px] text-[#6B6B6B]">
        {selisih > 0
          ? `Kurang ${selisih} poin untuk mencapai 650.`
          : 'Sudah melewati batas 650.'}
      </div>
    </div>
  );
}

export default function RadarSubtesUtbk({ subtes7 }) {
  const [mode, setMode] = useState('batang');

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

    return {
      kode: m.kode,
      nama: m.nama,
      skor,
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
    <section className="flex h-full flex-col gap-5 rounded-[16px] border border-[#CBD5E1] bg-white p-5 shadow-[0_1px_3px_rgba(18,59,112,0.06)] text-[#123B70] md:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-[17px] leading-[24px] font-bold">Nilai 7 subtes UTBK</h2>
            <span
              className={cn(
                'rounded-full px-2.5 py-0.5 text-[11px] font-semibold tabular-nums',
                pitaRata.cls
              )}
            >
              Rata-rata {avg}
            </span>
          </div>
          <p className="mt-1 text-[13px] text-[#475569]">
            {mode === 'batang'
              ? 'Skor tiap subtes dengan batas 550 dan 650.'
              : 'Sebaran 7 subtes terhadap target 550 dan 650.'}
          </p>
        </div>

        <div
          role="group"
          aria-label="Pilih gaya grafik UTBK"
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
            onClick={() => setMode('radar')}
            className={cn(
              'cursor-pointer rounded-[6px] px-2.5 py-1 font-medium transition-colors',
              mode === 'radar'
                ? 'bg-[#4462D6] text-white shadow-xs'
                : 'text-[#475569] hover:text-[#123B70]'
            )}
          >
            Radar
          </button>
        </div>
      </div>

      <ChartContainer config={UTBK_CHART_CONFIG} className="h-[280px] w-full min-w-0">
        {mode === 'batang' ? (
          <BarChart
            layout="vertical"
            data={chartData}
            margin={{ top: 10, right: 40, left: 4, bottom: 4 }}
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
            <CartesianGrid horizontal={false} stroke="#D5DEE9" strokeDasharray="3 3" />
            <XAxis
              type="number"
              domain={[200, 1000]}
              ticks={[200, 400, 550, 650, 800, 1000]}
              height={44}
              tick={{ fill: '#475569', fontSize: 12 }}
              tickLine={false}
              axisLine={{ stroke: '#8E8E8E' }}
              label={{ value: 'Skor UTBK', position: 'insideBottom', fill: '#475569', fontSize: 12 }}
            />
            <YAxis
              type="category"
              dataKey="kode"
              width={38}
              tick={{ fill: '#123B70', fontSize: 12, fontWeight: 600 }}
              axisLine={false}
              tickLine={false}
            />
            <ReferenceLine x={550} stroke="#C9634F" strokeWidth={1.5} strokeDasharray="4 4" />
            <ReferenceLine x={650} stroke="#2F8687" strokeWidth={1.5} strokeDasharray="4 4" />
            <ChartTooltip
              cursor={{ fill: 'rgba(68,98,214,0.06)' }}
              content={
                <ChartTooltipContent
                  labelFormatter={(_, payload) =>
                    payload?.[0]?.payload
                      ? `${payload[0].payload.kode} · ${payload[0].payload.nama}`
                      : ''
                  }
                  formatter={renderUtbkTooltip}
                />
              }
            />
            <Bar
              dataKey="skor"
              barSize={20}
              radius={[0, 6, 6, 0]}
              isAnimationActive={false}
            >
              {chartData.map((entry) => (
                <Cell key={entry.kode} fill={getBarColor(entry.skor)} />
              ))}
              <LabelList
                dataKey="skor"
                position="right"
                fill="#123B70"
                fontSize={13}
                fontWeight={700}
                stroke="#FFFFFF"
                strokeWidth={4}
                style={{ paintOrder: 'stroke' }}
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
              tick={{ fill: '#475569', fontSize: 11 }}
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

      {mode === 'batang' && (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[13px] text-[#475569]">
          <span className="inline-flex items-center gap-1.5">
            <span className="size-3 rounded-[3px] bg-[#2F8687]" />
            Sudah kuat (650 ke atas)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="size-3 rounded-[3px] bg-[#4462D6]" />
            Cukup aman (550 sampai 649)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="size-3 rounded-[3px] bg-[#C9634F]" />
            Perlu latihan lagi (di bawah 550)
          </span>
        </div>
      )}

      {isSeragam ? (
        <p className="pt-1 text-[13px] leading-[20px] text-[#475569]">
          Nilai masih memakai rata-rata ({avg}).{' '}
          <Link href="/profil" className="font-semibold text-[#0277CF] underline">
            Isi 7 subtes di Profil
          </Link>{' '}
          agar grafik lebih akurat.
        </p>
      ) : (
        <p className="pt-1 text-[13px] leading-[20px] text-[#475569]">
          Mulai latihan dari{' '}
          <strong className="text-[#123B70]">{prioritas[0].kode}</strong> ({prioritas[0].skor}) dan{' '}
          <strong className="text-[#123B70]">{prioritas[1].kode}</strong> ({prioritas[1].skor}).
        </p>
      )}
    </section>
  );
}
