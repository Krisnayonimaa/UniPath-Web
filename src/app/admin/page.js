import Link from 'next/link';
import AdminDashboard from '@/components/admin/AdminDashboard';
import SiteFooter from '@/components/publik/SiteFooter';
import { Wordmark } from '@/components/publik/SiteHeader';

export const metadata = {
  title: 'Dashboard Admin Agregat · UniPath',
  description: 'Pantau metrik agregat check-in, pemakaian AI, dan kelola data publik UniPath.',
};

export default function AdminPage() {
  return (
    <>
      <header className="border-b border-border bg-background">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 md:px-8">
          <Wordmark />
          <nav className="flex items-center gap-4 text-sm">
            <Link href="/prodi" className="text-muted-foreground hover:text-foreground">Data 133 Prodi</Link>
            <Link href="/dashboard" className="text-muted-foreground hover:text-foreground">Dashboard Siswa</Link>
          </nav>
        </div>
      </header>
      <main id="konten" className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 md:px-8 md:py-10">
        <h1 className="font-heading text-2xl font-bold tracking-tight md:text-3xl">
          Dashboard <span className="text-primary">Admin (Agregat)</span>
        </h1>
        <div className="mt-6">
          <AdminDashboard />
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
