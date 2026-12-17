'use client';

import { Tabs as TabsPrimitive } from '@base-ui/react/tabs';
import { cn } from '@/lib/utils';

export const Tabs = TabsPrimitive.Root;
export const TabsContent = TabsPrimitive.Panel;

/** Deretan tab dengan satu indikator yang bergeser mengikuti tab aktif (shared element). */
export function TabsList({ className, children, ...props }) {
  return (
    <TabsPrimitive.List
      className={cn('relative flex gap-1 rounded-[12px] border border-[#D5DEE9] bg-white p-1', className)}
      {...props}
    >
      <TabsPrimitive.Indicator className="absolute top-(--active-tab-top) left-0 h-(--active-tab-height) w-(--active-tab-width) translate-x-(--active-tab-left) rounded-[9px] bg-[#0277CF] transition-[translate,width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none" />
      {children}
    </TabsPrimitive.List>
  );
}

export function TabsTrigger({ className, ...props }) {
  return (
    <TabsPrimitive.Tab
      className={cn(
        'relative z-10 min-h-11 flex-1 cursor-pointer rounded-[9px] px-2 py-2 text-center text-[13px] leading-[17px] font-semibold text-[#475569] transition-colors duration-200 outline-none hover:text-[#0277CF] focus-visible:ring-2 focus-visible:ring-[#028DEE] focus-visible:ring-offset-1 data-active:text-white md:text-[14px]',
        className
      )}
      {...props}
    />
  );
}
