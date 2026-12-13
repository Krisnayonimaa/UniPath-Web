'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Lock, ShieldAlert } from 'lucide-react';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export default function OrtuView({ token }) {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    fetch(`/api/share-parent/${encodeURIComponent(token)}`)
      .then(async (res) => {
        const json = await res.json().catch(() => ({}));
        if (!res.ok) {
          throw new Error(
            json?.error ||
              'Tautan ringkasan ini sudah tidak aktif atas permintaan pemilik akun.'
          );
        }
        return json;
      })
      .then((json) => {
        if (active) setData(json);
      })
      .catch((err) => {
        if (active) {
          setError(
            err?.message ||
              'Tautan ringkasan ini sudah tidak aktif atas permintaan pemilik akun.'
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [token]);

  if (loading) {
    return (
      <div className="h-52 animate-pulse rounded-xl border border-border bg-card" aria-busy="true" />
    );
  }

  if (error || !data) {
    return (
      <div role="alert" className="rounded-xl border border-border bg-card p-6 text-center">
        <ShieldAlert className="mx-auto size-8 text-warning-foreground" aria-hidden />
        <h2 className="mt-3 font-heading text-lg font-semibold">Tautan tidak aktif</h2>
        <p className="mt-2 text-sm text-muted-foreground">{error}</p>
        <Link href="/" className={cn(buttonVariants({ variant: 'outline' }), 'mt-5')}>
          Ke beranda UniPath
        </Link>
      </div>
    );
  }

  const hasilSnbp = data.zona?.hasil?.snbp || [];
  const hasilSnbt = data.zona?.hasil?.snbt || [];

  return (
    <div className="ux-fade-up space-y-6">
      <div className="rounded-xl border border-border bg-secondary p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-card px-3 py-1 text-xs font-semibold text-foreground">
            <Lock className="size-3.5 text-primary" aria-hidden />
            Hanya-baca · Tanpa akun
          </span>
          <span className="text-xs text-muted-foreground">{data.sumber}</span>
        </div>
        <h2 className="mt-3 font-heading text-xl font-bold">
          Ringkasan rencana PTN {data.nama_panggilan}
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">{data.catatan}</p>
      </div>

      {data.zona && (
        <section className="rounded-xl border border-border bg-card p-5">
          <h3 className="font-heading text-base font-semibold">Zona kesiapan (perkiraan)</h3>
          <p className="mt-1 text-xs text-muted-foreground">
            Pita SNBP: <strong>{data.zona.pita?.snbp?.pita || '-'}</strong> · Pita SNBT:{' '}
            <strong>{data.zona.pita?.snbt?.pita || '-'}</strong>
          </p>
          <ul className="mt-3 space-y-2 text-sm">
            {[...hasilSnbp, ...hasilSnbt].map((item, idx) => (
              <li key={idx} className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-background px-3.5 py-2.5">
                <span>
                  <strong className="text-primary">{item.jalur}</strong> · {item.ptn} {item.nama_prodi} ({item.jenjang})
                </span>
                <span className="font-semibold">
                  {item.zona || item.status_jalur} ({item.label})
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {data.skenario_f3 && (
        <section className="rounded-xl border border-border bg-card p-5">
          <h3 className="font-heading text-base font-semibold">Simulasi skenario jalur (F3)</h3>
          <div className="mt-3 grid gap-3 sm:grid-cols-3">
            {data.skenario_f3.map((s) => (
              <div key={s.id} className="rounded-lg bg-background p-3 text-xs">
                <p className="font-semibold text-foreground">{s.judul}</p>
                <p className="mt-1 text-muted-foreground">{s.catatan}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {data.rencana_b?.length > 0 && (
        <section className="rounded-xl border border-border bg-card p-5">
          <h3 className="font-heading text-base font-semibold">Opsi Rencana B serumpun</h3>
          <ul className="mt-2 space-y-1.5 text-sm text-muted-foreground">
            {data.rencana_b.slice(0, 4).map((r, i) => (
              <li key={i}>
                • {r.ptn} {r.nama_prodi} ({r.jenjang}) — Zona {r.zona} ({r.label})
              </li>
            ))}
          </ul>
        </section>
      )}

      {data.checkin?.length > 0 && (
        <section className="rounded-xl border border-border bg-card p-5">
          <h3 className="font-heading text-base font-semibold">Check-in kesiapan (bukan diagnosis)</h3>
          <ul className="mt-2 space-y-1.5 text-xs text-muted-foreground">
            {data.checkin.map((c, i) => (
              <li key={i}>
                • Tahap {c.tahap}: Arah {c.kejelasan_arah}/5 · Tekanan {c.tekanan_lingkungan}/5 · Kesiapan {c.kesiapan_memutuskan}/5
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
