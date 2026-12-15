'use client';

import { cn } from '@/lib/utils';

export function Slider({
  id,
  min = 0,
  max = 100,
  step = 1,
  value,
  onChange,
  ariaLabel,
  ariaValueText,
  disabled = false,
  className,
}) {
  const numMin = Number(min);
  const numMax = Number(max);
  const numVal = typeof value === 'number' && !Number.isNaN(value) ? value : numMin;
  const span = numMax - numMin;
  const rawPct = span > 0 ? ((numVal - numMin) / span) * 100 : 0;
  const pct = Math.min(100, Math.max(0, rawPct));

  return (
    <div
      className={cn(
        'relative flex h-6 w-full select-none items-center',
        disabled && 'opacity-50',
        className
      )}
    >
      <input
        id={id}
        type="range"
        min={numMin}
        max={numMax}
        step={step}
        value={numVal}
        disabled={disabled}
        aria-label={ariaLabel}
        aria-valuetext={ariaValueText}
        onChange={(e) => onChange?.(Number(e.target.value))}
        className="peer absolute inset-0 z-10 h-full w-full cursor-pointer opacity-0 disabled:cursor-not-allowed"
      />
      <div className="relative h-2 w-full overflow-hidden rounded-full bg-[#DCE6F2]">
        <div
          className="h-full rounded-full bg-[#0277CF] transition-[width] duration-75"
          style={{ width: `${pct}%` }}
        />
      </div>
      <span
        aria-hidden
        className="pointer-events-none absolute top-1/2 size-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#0277CF] bg-white shadow-sm transition-[left,box-shadow] duration-75 peer-focus-visible:ring-4 peer-focus-visible:ring-[#0277CF]/20"
        style={{ left: `${pct}%` }}
      />
    </div>
  );
}
