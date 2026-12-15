import AdminDashboard from '@/components/admin/AdminDashboard';

export const metadata = {
  title: 'Dashboard Admin Agregat · UniPath',
  description: 'Pantau metrik agregat check-in, pemakaian AI, dan kelola data publik UniPath.',
};

export default function AdminPage() {
  return <AdminDashboard />;
}
