import { AlertTriangle, Check, Compass, Info, Lock } from 'lucide-react';
import { cn } from '@/lib/utils';

const ZONA_STYLES = {
  Aman: {
    pillCls: 'bg-[#E4F3EA] text-[#1D7347]',
    iconBgCls: 'bg-[#1D7347]',
    accentCls: 'bg-[#1D7347]',
    Icon: Check,
    text: 'Aman',
  },
  Realistis: {
    pillCls: 'bg-[#EAF0FD] text-[#2456D3]',
    iconBgCls: 'bg-[#2456D3]',
    accentCls: 'bg-[#2456D3]',
    Icon: Compass,
    text: 'Realistis',
  },
  Menantang: {
    pillCls: 'bg-[#FCEDE2] text-[#A84B14]',
    iconBgCls: 'bg-[#A84B14]',
    accentCls: 'bg-[#A84B14]',
    Icon: AlertTriangle,
    text: 'Menantang',
  },
  Tertutup: {
    pillCls: 'bg-[#F8E9E6] text-[#934B3C]',
    iconBgCls: 'bg-[#934B3C]',
    accentCls: 'bg-[#934B3C]',
    Icon: Lock,
    text: 'Tertutup',
  },
  'Jalur tertutup': {
    pillCls: 'bg-[#ECEEF2] text-[#555D6B]',
    iconBgCls: 'bg-[#555D6B]',
    accentCls: 'bg-[#555D6B]',
    Icon: Lock,
    text: 'Jalur tertutup',
  },
  'Data terbatas': {
    pillCls: 'bg-[#ECEEF2] text-[#555D6B]',
    iconBgCls: 'bg-[#555D6B]',
    accentCls: 'bg-[#555D6B]',
    Icon: Info,
    text: 'Data terbatas',
  },
};

export function getZoneAccentClass(zona) {
  return (ZONA_STYLES[zona] || ZONA_STYLES['Data terbatas']).accentCls;
}

export default function ZoneBadge({
  zona,
  label = 'Perkiraan',
  showEstimateText = false,
  className,
}) {
  const cfg = ZONA_STYLES[zona] || ZONA_STYLES['Data terbatas'];
  const { Icon } = cfg;
  const hasLabel =
    label &&
    zona !== 'Tertutup' &&
    zona !== 'Jalur tertutup' &&
    zona !== 'Data terbatas';

  return (
    <span
      title={hasLabel ? `${cfg.text} (${label})` : cfg.text}
      className={cn(
        'inline-flex w-fit items-center gap-1.5 rounded-full py-[3px] pr-[10px] pl-[3px] text-[12px] leading-none font-medium',
        cfg.pillCls,
        className
      )}
    >
      <span
        aria-hidden
        className={cn(
          'grid size-[18px] shrink-0 place-items-center rounded-full text-white',
          cfg.iconBgCls
        )}
      >
        <Icon className="size-[11px] stroke-[2.5]" />
      </span>
      <span className="whitespace-nowrap">
        {showEstimateText && hasLabel ? `${cfg.text} (${label})` : cfg.text}
      </span>
    </span>
  );
}
