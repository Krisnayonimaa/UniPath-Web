import Link from 'next/link';
import AuthShell, { Field, Divider, btnPrimary, btnOutline } from '@/components/publik/AuthShell';
import AuthForm from '@/components/publik/AuthForm';

export const metadata = { title: 'Masuk · UniPath' };

export default function MasukPage() {
  return (
    <AuthShell title="Masuk ke" accent="akunmu" lead="Senang bertemu lagi. Masuk untuk melihat zona peluang dan rencana jalurmu.">
      <AuthForm mode="masuk" next="/dashboard" className="space-y-5">
        <Field id="email" label="Email" type="email" autoComplete="email" placeholder="nama@email.com" required />
        <Field id="sandi" label="Kata sandi" type="password" autoComplete="current-password" minLength={8} placeholder="Minimal 8 karakter" required />
        <div className="flex items-center justify-between text-sm">
          <label className="flex items-center gap-2"><input type="checkbox" name="ingat" className="size-4 accent-primary" />Ingat saya</label>
          <Link href="/lupa-sandi" className="font-medium text-primary underline-offset-4 hover:underline">Lupa kata sandi?</Link>
        </div>
        <button type="submit" className={btnPrimary}>Masuk</button>
      </AuthForm>
      <div className="mt-5 space-y-5">
        <Divider />
        <button type="button" className={btnOutline} disabled title="Segera hadir">Masuk dengan Google</button>
        <p className="text-center text-sm text-muted-foreground">
          Belum punya akun? <Link href="/daftar" className="font-medium text-primary underline-offset-4 hover:underline">Daftar</Link>
        </p>
      </div>
    </AuthShell>
  );
}
