'use client';

import { useEffect, useMemo, useState } from 'react';
import { Calendar, ExternalLink, FileText } from 'lucide-react';
import { cn } from '@/lib/utils';

const JALUR_OPSI = ['Semua', 'SNBP', 'SNBT', 'Mandiri'];
const PTN_OPSI = ['Semua', 'Nasional', 'UNUD', 'Undiksha', 'PNB'];

export default function RoadmapView() {
  const [steps, setSteps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [jalur, setJalur] = useState('Semua');
  const [ptn, setPtn] = useState('Semua');

  useEffect(() => {
    let active = true;
    fetch('/api/prodi?roadmap=1')
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        if (active && Array.isArray(json?.roadmap)) {
          setSteps(json.roadmap);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    return steps.filter((s) => {
      if (jalur !== 'Semua' && !String(s.jalur || '').toLowerCase().includes(jalur.toLowerCase())) {
        return false;
      }
      if (ptn !== 'Semua' && String(s.ptn || '').toLowerCase() !== ptn.toLowerCase()) {
        return false;
      }
      return true;
    });
  }, [steps, jalur, ptn]);

  if (loading) {
    return <div className="h-48 animate-pulse rounded-xl border border-border bg-card" aria-busy="true" />;
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card p-4">
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter jalur roadmap">
          {JALUR_OPSI.map((j) => (
            <button
              key={j}
              type="button"
              onClick={() => setJalur(j)}
              className={cn(
                'rounded-lg px-3 py-1.5 text-xs font-semibold',
                jalur === j ? 'bg-primary text-primary-foreground' : 'bg-background text-muted-foreground hover:text-foreground'
              )}
            >
              {j}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter PTN roadmap">
          {PTN_OPSI.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setPtn(p)}
              className={cn(
                'rounded-lg px-3 py-1.5 text-xs font-semibold',
                ptn === p ? 'bg-foreground text-gold' : 'bg-background text-muted-foreground hover:text-foreground'
              )}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      <p className="text-sm text-muted-foreground">
        Menampilkan <strong className="text-foreground">{filtered.length}</strong> dari {steps.length} langkah resmi (referensi 2026).
      </p>

      <ol className="space-y-3">
        {filtered.map((item) => (
          <li key={item._id || item.kode_langkah} className="rounded-xl border border-border bg-card p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="rounded-md bg-secondary px-2 py-0.5 text-xs font-semibold text-primary">
                {item.jalur} · {item.ptn}
                {item.skema && item.skema !== item.jalur ? ` · ${item.skema}` : ''}
              </span>
              {item.jadwal_referensi_2026 && (
                <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                  <Calendar className="size-3.5" aria-hidden />
                  {item.jadwal_referensi_2026}
                </span>
              )}
            </div>
            <h2 className="mt-2 font-heading text-base font-semibold">
              Langkah {item.urutan}: {item.judul}
            </h2>
            {item.pelaku && (
              <p className="mt-0.5 text-xs text-muted-foreground">Pelaku: {item.pelaku}</p>
            )}
            {item.deskripsi && (
              <p className="mt-2 text-sm text-muted-foreground">{item.deskripsi}</p>
            )}
            {item.berkas?.length > 0 && (
              <p className="mt-2 flex items-start gap-1.5 text-xs text-foreground">
                <FileText className="mt-0.5 size-3.5 shrink-0 text-primary" aria-hidden />
                <span>Berkas: {item.berkas.join(', ')}</span>
              </p>
            )}
            {item.tautan_resmi && (
              <a
                href={item.tautan_resmi}
                target="_blank"
                rel="noreferrer"
                className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
              >
                Panduan resmi <ExternalLink className="size-3" aria-hidden />
              </a>
            )}
          </li>
        ))}
      </ol>
    </div>
  );
}
