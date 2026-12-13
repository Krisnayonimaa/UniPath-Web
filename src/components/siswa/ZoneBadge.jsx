import { Compass, Info, Lock, Scale, ShieldCheck } from 'lucide-react';
import { cn } from '@/lib/utils';

const ZONA_STYLES = {
  Aman: {
    cls: 'border-[#A7F3D0] bg-success text-success-foreground',
    Icon: ShieldCheck,
    text: 'Aman',
  },
  Realistis: {
    cls: 'border-[#BFDBFE] bg-secondary text-primary',
    Icon: Scale,
    text: 'Realistis',
  },
  Menantang: {
    cls: 'border-[#FED7AA] bg-warning text-warning-foreground',
    Icon: Compass,
    text: 'Menantang',
  },
  Tertutup: {
    cls: 'border-border bg-danger text-danger-foreground',
    Icon: Lock,
    text: 'Tertutup',
  },
  'Jalur tertutup': {
    cls: 'border-border bg-neutral text-neutral-foreground',
    Icon: Lock,
    text: 'Jalur tertutup',
  },
  'Data terbatas': {
    cls: 'border-border bg-neutral text-neutral-foreground',
    Icon: Info,
    text: 'Data terbatas',
  },
};

export default function ZoneBadge({ zona, label = 'Perkiraan', className }) {
  const cfg = ZONA_STYLES[zona] || ZONA_STYLES['Data terbatas'];
  const { Icon } = cfg;
  const showLabel =
    label && zona !== 'Tertutup' && zona !== 'Jalur tertutup' && zona !== 'Data terbatas';

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold',
        cfg.cls,
        className
      )}
    >
      <Icon className="size-3.5 shrink-0" aria-hidden />
      <span>{showLabel ? `${cfg.text} (${label})` : cfg.text}</span>
    </span>
  );
}
