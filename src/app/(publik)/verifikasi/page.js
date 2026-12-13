import Link from 'next/link';
import AuthShell, { btnPrimary } from '@/components/publik/AuthShell';
import AuthForm from '@/components/publik/AuthForm';

export const metadata = { title: 'Verifikasi email · UniPath' };

export default function VerifikasiPage() {
  return (
    <div className="ux-fade-up">
      <AuthShell center title="Cek email kamu" lead="Kami mengirim kode 6 digit ke emailmu. Kode berlaku 10 menit.">
        <AuthForm next="/konfirmasi" className="ux-hover-lift space-y-5 rounded-xl border border-border bg-card p-5">
          <label htmlFor="kode" className="block text-center text-sm font-medium">Kode verifikasi</label>
          <input
            id="kode"
            name="kode"
            inputMode="numeric"
            autoComplete="one-time-code"
            pattern="[0-9]{6}"
            maxLength={6}
            required
            placeholder="••••••"
            className="h-14 w-full rounded-lg border border-input bg-card text-center font-mono text-2xl tracking-[0.6em] placeholder:text-muted-foreground focus-visible:border-ring focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/30"
          />
          <button type="submit" className={btnPrimary}>Verifikasi</button>
        </AuthForm>
        <p className="mt-5 text-center text-sm text-muted-foreground">
          Belum menerima kode? <button type="button" disabled title="Aktif setelah backend email siap" className="font-medium text-primary disabled:cursor-not-allowed disabled:opacity-60">Kirim ulang</button>
          <span className="mx-2" aria-hidden>·</span>
          <Link href="/daftar" className="font-medium text-primary underline-offset-4 hover:underline">Ganti email</Link>
        </p>
      </AuthShell>
    </div>
  );
}
