'use client';

import { usePathname } from 'next/navigation';
import SiteFooter from '@/components/publik/SiteFooter';

export default function PublikFooter() {
  const pathname = usePathname();
  return <SiteFooter variant={pathname === '/' ? 'landing' : 'compact'} />;
}
