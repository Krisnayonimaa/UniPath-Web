import { Suspense } from 'react';
import { redirect } from 'next/navigation';
import AdminDashboard from '@/components/admin/AdminDashboard';
import { getSession } from '@/lib/auth';

export const metadata = {
  title: 'Dashboard Admin Agregat · UniPath',
  description: 'Pantau metrik agregat check-in, pemakaian AI, dan kelola data publik UniPath.',
};

/**
 * Peran dibaca dari token sesi bertanda tangan agar siswa tidak memuat dashboard admin
 * (dan memicu 403 di konsol). Verifikasi penuh tetap di setiap API admin.
 */
async function GerbangAdmin() {
  const session = await getSession();
  if (!session) redirect('/masuk?next=/admin');
  if (session.role !== 'admin') redirect('/dashboard');
  return <AdminDashboard />;
}

export default function AdminPage() {
  return (
    <Suspense fallback={null}>
      <GerbangAdmin />
    </Suspense>
  );
}
