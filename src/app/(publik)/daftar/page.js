import Link from 'next/link';
import AuthShell, { Field, Divider, btnPrimary, btnOutline } from '@/components/publik/AuthShell';
import AuthForm from '@/components/publik/AuthForm';

export const metadata = { title: 'Buat akun · UniPath' };

export default function DaftarPage() {
  return (
    <AuthShell title="Buat" accent="akun" lead="Gratis. Profil dan pilihan prodimu tersimpan, jadi tidak perlu mengisi ulang.">
      <AuthForm mode="daftar" next="/konfirmasi" className="space-y-5">
        <Field id="nama" label="Nama lengkap" autoComplete="name" placeholder="Contoh: Ni Luh Ayu Lestari" required />
        <Field id="email" label="Email" type="email" autoComplete="email" placeholder="nama@email.com" required />
        <Field id="sekolah" label="Asal sekolah" autoComplete="organization" placeholder="Nama sekolah" required />
        <div className="grid gap-5 sm:grid-cols-2">
          <Field id="sandi" label="Kata sandi" type="password" autoComplete="new-password" minLength={8} placeholder="Minimal 8 karakter" hint="Gabungkan huruf dan angka." required />
          <Field id="sandi2" label="Ulangi kata sandi" type="password" autoComplete="new-password" minLength={8} placeholder="Ketik ulang" required />
        </div>
        <label className="flex items-start gap-2 text-sm">
          <input type="checkbox" name="setuju" required className="mt-0.5 size-4 accent-primary" />
          Saya setuju dengan kebijakan privasi UniPath.
        </label>
        <button type="submit" className={btnPrimary}>Daftar</button>
      </AuthForm>
      <div className="mt-5 space-y-5">
        <Divider />
        <button type="button" className={btnOutline} disabled title="Segera hadir">Daftar dengan Google</button>
        <p className="text-center text-sm text-muted-foreground">
          Sudah punya akun? <Link href="/masuk" className="font-medium text-primary underline-offset-4 hover:underline">Masuk</Link>
        </p>
      </div>
    </AuthShell>
  );
}
