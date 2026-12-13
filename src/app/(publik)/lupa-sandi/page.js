import Link from 'next/link';
import AuthShell, { Field, btnPrimary } from '@/components/publik/AuthShell';
import AuthForm from '@/components/publik/AuthForm';

export const metadata = { title: 'Lupa kata sandi · UniPath' };

export default function LupaSandiPage() {
  return (
    <AuthShell center title="Lupa kata sandi?" lead="Masukkan email akunmu. Kami kirim tautan untuk mengatur ulang kata sandi.">
      <AuthForm next="/verifikasi" className="space-y-5">
        <Field id="email" label="Email" type="email" autoComplete="email" placeholder="nama@email.com" required />
        <button type="submit" className={btnPrimary}>Kirim tautan</button>
      </AuthForm>
      <p className="mt-5 text-center text-sm">
        <Link href="/masuk" className="font-medium text-primary underline-offset-4 hover:underline">Kembali ke Masuk</Link>
      </p>
    </AuthShell>
  );
}
