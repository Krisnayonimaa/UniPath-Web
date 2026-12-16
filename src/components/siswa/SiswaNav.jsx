'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Bot,
  Briefcase,
  GitCompareArrows,
  LayoutDashboard,
  Lightbulb,
  ListChecks,
  Menu,
  Route as RouteIcon,
  Split,
  Target,
  Users,
  X,
} from 'lucide-react';
import { Wordmark } from '@/components/publik/SiteHeader';
import SiteFooter from '@/components/publik/SiteFooter';
import BotKonsulDrawer from '@/components/siswa/BotKonsulDrawer';
import { useSiswaData } from '@/components/siswa/SiswaDataProvider';
import { buildInkfolkAvatarUrl } from '@/lib/avatar';
import { cn } from '@/lib/utils';

const ONBOARDING_STEPS = {
  '/persetujuan': 'Persetujuan data',
  '/check-in': 'Langkah 1 dari 3',
  '/profil': 'Langkah 2 dari 3',
  '/pilih-prodi': 'Langkah 3 dari 3',
};

const SISWA_SIDEBAR = [
  {
    judul: 'Utama',
    items: [
      { href: '/dashboard', label: 'Dashboard', Icon: LayoutDashboard },
      { href: '/pilih-prodi', label: 'Pilih prodi', Icon: ListChecks },
      { href: '/hasil', label: 'Hasil zona', Icon: Target },
      { href: '/portofolio', label: 'Portofolio pilihan', Icon: Briefcase },
    ],
  },
  {
    judul: 'Strategi',
    items: [
      { href: '/rencana-b', label: 'Rencana B', Icon: Lightbulb },
      { href: '/simulasi', label: 'Simulasi strategi', Icon: Split },
      { href: '/bandingkan', label: 'Bandingkan prodi', Icon: GitCompareArrows },
      { href: '/roadmap', label: 'Roadmap', Icon: RouteIcon },
    ],
  },
  {
    judul: 'Bantuan',
    items: [
      { href: '/konsul', label: 'Bot Konsul AI', Icon: Bot },
      { href: '/halaman-orang-tua', matchPath: '/ortu', label: 'Halaman orang tua', Icon: Users },
    ],
  },
];

export default function SiswaNav({ children }) {
  const pathname = usePathname();
  const [menuTerbuka, setMenuTerbuka] = useState(false);
  const { user, portfolio } = useSiswaData();
  const profilAktif =
    pathname === '/pengaturan' ||
    pathname.startsWith('/pengaturan/') ||
    pathname === '/profil-akun' ||
    pathname.startsWith('/profil-akun/');
  const avatarSrc =
    user?.avatar_url ||
    buildInkfolkAvatarUrl(user?.username || 'unipath-siswa', user?.jenis_kelamin || '');

  const stepLabel = Object.entries(ONBOARDING_STEPS).find(
    ([route]) => pathname === route || pathname.startsWith(`${route}/`)
  )?.[1];

  // Siswa yang sudah punya hasil zona tetap melihat sidebar saat mengubah profil/pilihan.
  const sudahOnboarding = Boolean(portfolio?.hasil_zona);

  if (stepLabel && !sudahOnboarding) {
    return (
      <>
        <header className="sticky top-0 z-20 border-b border-[#D5DEE9] bg-[#F7FAFD]/95 backdrop-blur">
          <div className="mx-auto flex w-full max-w-[1440px] items-center justify-between gap-4 px-4 py-3.5 md:px-10">
            <Wordmark href="/dashboard" />
            <p className="text-[13px] leading-[18px] font-normal text-[#6B6B6B]">
              {stepLabel}
            </p>
          </div>
        </header>
        <main id="konten" className="flex flex-1 flex-col bg-[#F7FAFD]">
          {children}
        </main>
        <SiteFooter variant="dashboard" />
      </>
    );
  }

  function renderNavItems(onNavigate) {
    return SISWA_SIDEBAR.map((grup) => (
      <div key={grup.judul} className="flex flex-col gap-1">
        <p className="px-3 pb-0.5 text-[11px] font-semibold tracking-[0.06em] text-[#8FA9CC] uppercase">
          {grup.judul}
        </p>
        {grup.items.map((item) => renderNavItem(item, onNavigate))}
      </div>
    ));
  }

  function renderNavItem(item, onNavigate) {
    const targetPath = item.href.split('#')[0];
    const hasHash = item.href.includes('#');
    const aktif =
      !hasHash &&
      (pathname === targetPath ||
        pathname.startsWith(`${targetPath}/`) ||
        (item.matchPath && pathname.startsWith(item.matchPath)));
    const { Icon } = item;

    return (
      <Link
        key={item.href}
        href={item.href}
        onClick={onNavigate}
        aria-current={aktif ? 'page' : undefined}
        className={cn(
          'flex w-full items-center gap-3 rounded-[8px] px-3 py-2 text-[15px] leading-[22px] transition-colors',
          aktif
            ? 'bg-[#0277CF] font-semibold text-white'
            : 'font-normal text-[#C9D9EE] hover:bg-white/10 hover:text-white'
        )}
      >
        <Icon className="size-5 shrink-0" aria-hidden />
        <span className="truncate">{item.label}</span>
      </Link>
    );
  }

  return (
    <div className="flex min-h-dvh flex-1 flex-col bg-[#F7FAFD] lg:h-dvh lg:min-h-0 lg:flex-none lg:overflow-hidden">
      {/* Mobile & Tablet Topbar */}
      <header className="sticky top-0 z-20 border-b border-[#D5DEE9] bg-[#F7FAFD]/95 backdrop-blur lg:hidden">
        <div className="flex items-center justify-between gap-3 px-4 py-3 md:px-6">
          <Wordmark href="/dashboard" imgClassName="h-9 md:h-10" />
          <button
            type="button"
            aria-expanded={menuTerbuka}
            aria-label={menuTerbuka ? 'Tutup menu siswa' : 'Buka menu siswa'}
            onClick={() => setMenuTerbuka((v) => !v)}
            className="inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-[10px] border-[1.5px] border-[#028DEE] bg-white px-4 font-sans text-[15px] font-semibold tracking-[-0.01em] text-[#0277CF] transition-colors hover:bg-[#E8F4FF]"
          >
            {menuTerbuka ? (
              <X className="size-4" aria-hidden />
            ) : (
              <Menu className="size-4" aria-hidden />
            )}
            <span>Menu</span>
          </button>
        </div>

        {menuTerbuka && (
          <div className="ux-drawer-in border-t border-[#123B70]/20 bg-[#123B70] px-4 py-4 shadow-lg">
            <nav aria-label="Navigasi siswa mobile" className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {renderNavItems(() => setMenuTerbuka(false))}
            </nav>
            <div className="mt-3 border-t border-white/15 pt-3">
              <Link
                href="/profil-akun"
                onClick={() => setMenuTerbuka(false)}
                aria-current={profilAktif ? 'page' : undefined}
                className={cn(
                  'flex items-center gap-3 rounded-[10px] px-3 py-2 transition-colors',
                  profilAktif ? 'bg-[#0277CF] text-white' : 'bg-white/5 text-[#C9D9EE] hover:bg-white/10 hover:text-white'
                )}
              >
                <img
                  src={avatarSrc}
                  alt={user?.username ? `Avatar ${user.username}` : 'Avatar profil siswa'}
                  width={36}
                  height={36}
                  className="size-9 shrink-0 rounded-full border border-white/25 bg-[#F7FAFD] object-cover"
                />
                <div className="min-w-0">
                  <p className="truncate text-[14px] font-semibold text-white">
                    {user?.username || 'Akun siswa'}
                  </p>
                  <p className="truncate text-[12px] text-[#C9D9EE]">
                    Profil &amp; Pengaturan
                  </p>
                </div>
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* Desktop persistent left sidebar + main content */}
      <div className="flex flex-1 lg:h-full lg:min-h-0 lg:overflow-hidden">
        <aside
          aria-label="Sidebar siswa"
          className="hidden w-[240px] shrink-0 flex-col gap-1 bg-[#123B70] px-4 py-6 lg:flex lg:h-full lg:overflow-y-auto"
        >
          <div className="mb-5">
            <Wordmark href="/dashboard" variant="dark" />
          </div>
          <nav aria-label="Navigasi siswa" className="flex flex-col gap-4">
            {renderNavItems()}
          </nav>
          <div className="mt-auto border-t border-white/15 pt-4">
            <Link
              href="/profil-akun"
              aria-current={profilAktif ? 'page' : undefined}
              className={cn(
                'flex items-center gap-3 rounded-[10px] px-2.5 py-2 transition-colors',
                profilAktif
                  ? 'bg-[#0277CF] text-white'
                  : 'bg-white/5 text-[#C9D9EE] hover:bg-white/10 hover:text-white'
              )}
            >
              <img
                src={avatarSrc}
                alt={user?.username ? `Avatar ${user.username}` : 'Avatar profil siswa'}
                width={38}
                height={38}
                className="size-9.5 shrink-0 rounded-full border border-white/25 bg-[#F7FAFD] object-cover"
              />
              <div className="min-w-0">
                <p className="truncate text-[14px] font-semibold text-white">
                  {user?.username || 'Akun siswa'}
                </p>
                <p className="truncate text-[12px] text-[#C9D9EE]">
                  Profil &amp; Pengaturan
                </p>
              </div>
            </Link>
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col bg-[#F7FAFD] lg:h-full lg:overflow-y-auto">
          <main id="konten" className="flex flex-1 flex-col">
            {children}
          </main>
          <SiteFooter variant="dashboard" />
        </div>
      </div>

      <BotKonsulDrawer />
    </div>
  );
}
