'use client';

import { createContext, useContext, useId, useMemo } from 'react';
import * as RechartsPrimitive from 'recharts';
import { cn } from '@/lib/utils';

const ChartContext = createContext(null);

export function useChart() {
  const ctx = useContext(ChartContext);
  if (!ctx) {
    throw new Error('useChart harus dipanggil di dalam <ChartContainer />');
  }
  return ctx;
}

export function ChartContainer({ id, className, children, config = {}, style, ...props }) {
  const uniqueId = useId();
  const chartId = `chart-${id || uniqueId.replace(/:/g, '')}`;

  const colorVars = useMemo(() => {
    const vars = {};
    for (const [key, item] of Object.entries(config)) {
      const color = item?.color;
      if (color) {
        vars[`--color-${key}`] = color;
      }
    }
    return vars;
  }, [config]);

  return (
    <ChartContext.Provider value={{ config }}>
      <div
        data-slot="chart"
        data-chart={chartId}
        style={{ ...colorVars, ...style }}
        className={cn(
          'flex justify-center text-xs [&_.recharts-cartesian-axis-tick_text]:fill-[#6B7280] [&_.recharts-cartesian-grid_line]:stroke-[#E5E7EB] [&_.recharts-curve.recharts-tooltip-cursor]:stroke-[#D5DEE9] [&_.recharts-polar-grid_[stroke="#ccc"]]:stroke-[#E5E7EB] [&_.recharts-reference-line_[stroke="#ccc"]]:stroke-[#D5DEE9] [&_.recharts-sector]:outline-none [&_.recharts-surface]:outline-none',
          className
        )}
        {...props}
      >
        <RechartsPrimitive.ResponsiveContainer width="100%" height="100%">
          {children}
        </RechartsPrimitive.ResponsiveContainer>
      </div>
    </ChartContext.Provider>
  );
}

export const ChartTooltip = RechartsPrimitive.Tooltip;
export const ChartLegend = RechartsPrimitive.Legend;

export function ChartTooltipContent({
  active,
  payload,
  label,
  className,
  hideLabel = false,
  indicator = 'dot',
  labelFormatter,
  formatter,
}) {
  const { config } = useChart();

  if (!active || !payload?.length) {
    return null;
  }

  const formattedLabel = labelFormatter
    ? labelFormatter(label, payload)
    : label;

  return (
    <div
      className={cn(
        'grid min-w-[9rem] gap-1.5 rounded-[10px] border border-[#D5DEE9] bg-white/95 px-3 py-2 text-[12px] text-[#123B70] shadow-md backdrop-blur-sm',
        className
      )}
    >
      {!hideLabel && formattedLabel ? (
        <div className="font-semibold text-[#123B70]">{formattedLabel}</div>
      ) : null}
      <div className="grid gap-1">
        {payload.map((item, idx) => {
          const key = item.dataKey || item.name || String(idx);
          const itemCfg = config?.[key] || {};
          const color =
            item.color ||
            item.payload?.warna ||
            itemCfg.color ||
            '#5B7CFA';

          if (formatter) {
            return (
              <div key={key} className="flex items-center gap-2">
                {formatter(item.value, item.name, item, idx, payload)}
              </div>
            );
          }

          return (
            <div
              key={key}
              className="flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-1.5 text-[#475569]">
                <span
                  aria-hidden
                  className={cn(
                    'shrink-0 rounded-[2px]',
                    indicator === 'line' ? 'h-0.5 w-3' : 'size-2.5 rounded-full'
                  )}
                  style={{ backgroundColor: color }}
                />
                <span>{itemCfg.label || item.name || key}</span>
              </div>
              <span className="font-semibold text-[#123B70] tabular-nums">
                {Array.isArray(item.value)
                  ? `${item.value[0]}–${item.value[1]}`
                  : item.value}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function ChartLegendContent({ payload, className }) {
  const { config } = useChart();

  if (!payload?.length) {
    return null;
  }

  return (
    <div
      className={cn(
        'flex flex-wrap items-center justify-center gap-x-4 gap-y-1 pt-2 text-[12px] text-[#475569]',
        className
      )}
    >
      {payload.map((entry) => {
        const key = entry.dataKey || entry.value;
        const itemCfg = config?.[key] || {};
        return (
          <div key={key} className="flex items-center gap-1.5">
            <span
              aria-hidden
              className="size-2.5 shrink-0 rounded-full"
              style={{ backgroundColor: entry.color || itemCfg.color }}
            />
            <span>{itemCfg.label || entry.value}</span>
          </div>
        );
      })}
    </div>
  );
}
