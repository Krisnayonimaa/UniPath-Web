import Link from 'next/link';
import { CircleCheck } from 'lucide-react';
import AuthShell, { btnPrimary, btnOutline } from '@/components/publik/AuthShell';

export const metadata = { title: 'Akun siap · UniPath' };

const LANJUT = ['Isi nilai rapor dan TKA', 'Pilih target prodi', 'Lihat zona peluang dan rencana jalur'];

export default function KonfirmasiPage() {
  return (
    <div className="ux-fade-up">
      <AuthShell center title="Akun siap!" lead="Selamat datang di UniPath. Akunmu sudah aktif. Lengkapi profil supaya zona peluangmu bisa dihitung.">
        <div className="ux-hover-lift rounded-xl border border-border bg-card p-5">
          <p className="flex items-center gap-2 font-heading font-semibold">
            <CircleCheck className="size-5 text-success-foreground" aria-hidden /> Langkah berikutnya
          </p>
          <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-sm text-muted-foreground">
            {LANJUT.map((l) => <li key={l}>{l}</li>)}
          </ol>
        </div>
        <div className="mt-6 space-y-3">
          <Link href="/persetujuan" className={btnPrimary}>Mulai persetujuan &amp; profil</Link>
          <Link href="/prodi" className={btnOutline}>Lihat 133 prodi dulu</Link>
        </div>
        <p className="mt-5 text-center text-xs text-muted-foreground">Data bisa diubah kapan saja di Pengaturan akun.</p>
      </AuthShell>
    </div>
  );
}
