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
  segmented = false,
}) {
  const numMin = Number(min);
  const numMax = Number(max);
  const numVal = typeof value === 'number' && !Number.isNaN(value) ? value : numMin;
  const span = numMax - numMin;
  const rawPct = span > 0 ? ((numVal - numMin) / span) * 100 : 0;
  const pct = Math.min(100, Math.max(0, rawPct));
  const jumlahSegmen = span / step + 1;

  return (
    <div
      className={cn(
        'relative flex h-6 w-full select-none items-center',
        disabled && !segmented && 'opacity-50',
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
        {...(segmented && {
          role: 'slider',
          tabIndex: disabled ? -1 : 0,
          'aria-valuemin': numMin,
          'aria-valuemax': numMax,
          'aria-valuenow': numVal,
        })}
        onChange={(e) => onChange?.(Number(e.target.value))}
        className={cn(
          'peer absolute inset-0 z-10 h-full w-full opacity-0',
          segmented
            ? 'cursor-grab active:cursor-grabbing disabled:cursor-default forced-colors:opacity-100 [@media(forced-colors:none)]:appearance-none'
              + ' [@media(forced-colors:none)]:[&::-webkit-slider-thumb]:h-6'
              + ' [@media(forced-colors:none)]:[&::-webkit-slider-thumb]:w-(--slider-step)'
              + ' [@media(forced-colors:none)]:[&::-webkit-slider-thumb]:appearance-none'
              + ' [@media(forced-colors:none)]:[&::-moz-range-thumb]:w-(--slider-step)'
            : 'cursor-pointer disabled:cursor-not-allowed',
        )}
        // Lebar thumb menyelaraskan titik klik native dengan kelima segmen terlihat.
        style={segmented ? { '--slider-step': `${100 / jumlahSegmen}%` } : undefined}
      />
      {segmented ? (
        <div
          aria-hidden="true"
          className="flex h-full w-full items-center gap-1 rounded-sm peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[#0266B0] dark:peer-focus-visible:outline-[#7CC8FF] forced-colors:invisible"
        >
          {Array.from({ length: jumlahSegmen }, (_, index) => {
            const segmentValue = numMin + index * step;
            return (
              <span
                key={segmentValue}
                className={cn(
                  'h-2 flex-1 rounded-full border transition-all duration-300 ease-out motion-reduce:transition-none',
                  segmentValue <= numVal
                    ? 'border-[#0277CF] bg-[#0277CF] dark:border-[#7CC8FF] dark:bg-[#7CC8FF]'
                    : 'border-[#6888AC] bg-[#E8F1FA] dark:border-[#6385AC] dark:bg-[#1E3A63]',
                )}
              />
            );
          })}
          {!disabled && (
            <span
              className="absolute top-1/2 size-3.5 -translate-1/2 rounded-full border-2 border-[#0266B0] bg-white transition-[left] duration-300 ease-out motion-reduce:transition-none dark:border-[#7CC8FF] dark:bg-[#0F2647]"
              style={{ left: `${((numVal - numMin) / step + 0.5) * 100 / jumlahSegmen}%` }}
            />
          )}
        </div>
      ) : (
        <>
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
        </>
      )}
    </div>
  );
}
