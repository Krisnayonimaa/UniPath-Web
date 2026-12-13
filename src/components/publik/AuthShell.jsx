import { cn } from '@/lib/utils';
import { buttonVariants } from '@/components/ui/button';

export const btnPrimary = cn(buttonVariants(), 'h-11 w-full text-base hover:bg-primary-hover');
export const btnOutline = cn(buttonVariants({ variant: 'outline' }), 'h-11 w-full text-base');

export function Field({ id, label, hint, ...props }) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-medium">{label}</label>
      <input
        id={id}
        name={id}
        className="h-11 w-full rounded-lg border border-input bg-card px-3 text-base placeholder:text-muted-foreground focus-visible:border-ring focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/30"
        {...props}
      />
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

export function Divider() {
  return (
    <div className="flex items-center gap-3 text-xs text-muted-foreground">
      <span className="h-px flex-1 bg-border" />atau<span className="h-px flex-1 bg-border" />
    </div>
  );
}

const WHY = (
  <aside className="hidden self-start rounded-2xl border border-border bg-secondary p-6 lg:block">
    <h2 className="font-heading text-base font-semibold">Kenapa perlu akun?</h2>
    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
      Profil dan pilihan prodimu tersimpan, jadi kamu tidak perlu mengisi ulang. Siswa lama dengan profil lengkap langsung ke dashboard.
    </p>
  </aside>
);

// center: layar satu kolom rata tengah (lupa sandi, verifikasi, konfirmasi). Selain itu form + panel samping.
export default function AuthShell({ title, accent, lead, center = false, children }) {
  return (
    <section className={cn('mx-auto w-full px-4 py-10 md:px-8 md:py-16', center ? 'max-w-md text-center' : 'grid max-w-5xl gap-10 lg:grid-cols-[minmax(0,28rem)_minmax(0,20rem)] lg:justify-between')}>
      <div>
        <h1 className="font-heading text-3xl font-bold tracking-tight text-balance">
          {title} {accent && <span className="text-primary">{accent}</span>}
        </h1>
        {lead && <p className="mt-3 leading-relaxed text-pretty text-muted-foreground">{lead}</p>}
        <div className={cn('mt-8', center && 'text-left')}>{children}</div>
      </div>
      {!center && WHY}
    </section>
  );
}
