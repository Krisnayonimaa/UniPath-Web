'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Flame,
  HelpCircle,
  Info,
  Search,
} from 'lucide-react';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';

const PTN_LIST = ['Semua', 'UNUD', 'Undiksha', 'PNB'];
const JENJANG_LIST = ['Semua', 'S1', 'D4', 'D3'];

function hitungKeketatanPublik(dayaTampung, peminat) {
  if (!peminat || peminat <= 0 || dayaTampung === null || dayaTampung === undefined) {
    return { kategori: 'Data terbatas', rasio: null };
  }
  const rasio = Number(((dayaTampung / peminat) * 100).toFixed(2));
  if (rasio <= 5) return { kategori: 'Ketat', rasio };
  if (rasio >= 30) return { kategori: 'Longgar', rasio };
  return { kategori: 'Moderat', rasio };
}

function badgeKeketatan(kategori) {
  switch (kategori) {
    case 'Longgar':
      return {
        cls: 'bg-success text-success-foreground',
        Icon: CheckCircle2,
        label: 'Longgar (≥30%)',
      };
    case 'Moderat':
      return {
        cls: 'bg-warning text-warning-foreground',
        Icon: AlertTriangle,
        label: 'Moderat (5–30%)',
      };
    case 'Ketat':
      return {
        cls: 'bg-danger text-danger-foreground',
        Icon: Flame,
        label: 'Ketat (≤5%)',
      };
    default:
      return {
        cls: 'bg-neutral text-neutral-foreground',
        Icon: HelpCircle,
        label: 'Data terbatas',
      };
  }
}

export default function ProdiExplorer() {
  const [prodiList, setProdiList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  const [ptn, setPtn] = useState('Semua');
  const [jenjang, setJenjang] = useState('Semua');
  const [jalur, setJalur] = useState('SNBP');
  const [query, setQuery] = useState('');

  useEffect(() => {
    let active = true;
    fetch('/api/prodi')
      .then(async (res) => {
        const json = await res.json().catch(() => ({}));
        if (!res.ok) {
          throw new Error(json?.error || 'Gagal memuat data prodi.');
        }
        return Array.isArray(json.data) ? json.data : [];
      })
      .then((list) => {
        if (active) setProdiList(list);
      })
      .catch((err) => {
        if (active) {
          setError(
            err?.message || 'Koneksi terganggu saat memuat data prodi. Coba lagi.'
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [reloadKey]);

  function handleRetry() {
    setLoading(true);
    setError('');
    setReloadKey((k) => k + 1);
  }

  const hitunganPtn = useMemo(() => {
    const counts = { Semua: prodiList.length, UNUD: 0, Undiksha: 0, PNB: 0 };
    for (const item of prodiList) {
      if (counts[item.ptn] !== undefined) counts[item.ptn] += 1;
    }
    return counts;
  }, [prodiList]);

  const hasilFilter = useMemo(() => {
    const q = query.trim().toLowerCase();
    return prodiList.filter((item) => {
      if (ptn !== 'Semua' && item.ptn !== ptn) return false;
      if (jenjang !== 'Semua' && item.jenjang !== jenjang) return false;
      if (!q) return true;
      return (
        item.nama_prodi?.toLowerCase().includes(q) ||
        item.ptn?.toLowerCase().includes(q) ||
        item.fakultas?.toLowerCase().includes(q) ||
        item.rumpun?.toLowerCase().includes(q)
      );
    });
  }, [prodiList, ptn, jenjang, query]);

  if (loading) {
    return (
      <div className="space-y-4" aria-busy="true">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-20 animate-pulse rounded-xl border border-border bg-card" />
          ))}
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="h-44 animate-pulse rounded-xl border border-border bg-card" />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div role="alert" className="rounded-xl border border-danger-foreground/25 bg-danger p-6 text-danger-foreground">
        <p className="font-heading font-semibold">Data belum berhasil dimuat</p>
        <p className="mt-1 text-sm">{error}</p>
        <button
          type="button"
          onClick={handleRetry}
          className={cn(buttonVariants({ variant: 'outline' }), 'mt-4 bg-card text-foreground')}
        >
          Coba lagi
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* 4 kartu ringkasan PTN */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {PTN_LIST.map((namaPtn) => {
          const aktif = ptn === namaPtn;
          return (
            <button
              key={namaPtn}
              type="button"
              onClick={() => setPtn(namaPtn)}
              aria-pressed={aktif}
              className={cn(
                'rounded-xl border p-4 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
                aktif
                  ? 'border-primary bg-secondary text-foreground'
                  : 'border-border bg-card text-muted-foreground hover:border-primary/50 hover:text-foreground'
              )}
            >
              <span className="block text-xs font-medium">{namaPtn === 'Semua' ? 'Semua PTN Bali' : namaPtn}</span>
              <span className="mt-1 block font-heading text-2xl font-bold text-foreground">
                {hitunganPtn[namaPtn]}
              </span>
              <span className="text-xs">prodi</span>
            </button>
          );
        })}
      </div>

      {/* Baris filter & pencarian */}
      <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4 md:flex-row md:items-center md:justify-between">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari nama prodi, fakultas, atau kampus..."
            aria-label="Cari program studi"
            className="h-11 w-full rounded-lg border border-input bg-background pr-3 pl-9 text-sm placeholder:text-muted-foreground focus-visible:border-ring focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/30"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex rounded-lg border border-border bg-background p-1" role="group" aria-label="Filter jenjang">
            {JENJANG_LIST.map((j) => (
              <button
                key={j}
                type="button"
                onClick={() => setJenjang(j)}
                aria-pressed={jenjang === j}
                className={cn(
                  'rounded-md px-3 py-1.5 text-xs font-medium transition-colors',
                  jenjang === j ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'
                )}
              >
                {j}
              </button>
            ))}
          </div>

          <div className="flex rounded-lg border border-border bg-background p-1" role="group" aria-label="Pilih jalur tampilan">
            {['SNBP', 'SNBT'].map((j) => (
              <button
                key={j}
                type="button"
                onClick={() => setJalur(j)}
                aria-pressed={jalur === j}
                className={cn(
                  'rounded-md px-3 py-1.5 text-xs font-medium transition-colors',
                  jalur === j ? 'bg-foreground text-gold' : 'text-muted-foreground hover:text-foreground'
                )}
              >
                {j}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Info jumlah hasil */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-muted-foreground">
        <p>
          Menampilkan <strong className="text-foreground">{hasilFilter.length}</strong> dari {prodiList.length} program studi (jalur {jalur}).
        </p>
        <Link href="/daftar" className="inline-flex items-center gap-1 font-medium text-primary underline-offset-4 hover:underline">
          Cek zona pribadimu <ArrowRight className="size-4" aria-hidden />
        </Link>
      </div>

      {/* Daftar kartu prodi */}
      {hasilFilter.length === 0 ? (
        <div className="rounded-xl border border-border bg-card p-8 text-center">
          <p className="font-heading font-semibold">Tidak ada prodi yang cocok dengan pencarianmu.</p>
          <p className="mt-1 text-sm text-muted-foreground">Coba hapus kata kunci atau ubah filter PTN dan jenjang.</p>
          <button
            type="button"
            onClick={() => {
              setPtn('Semua');
              setJenjang('Semua');
              setQuery('');
            }}
            className={cn(buttonVariants({ variant: 'outline' }), 'mt-4')}
          >
            Reset filter
          </button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {hasilFilter.map((item) => {
            const dt = jalur === 'SNBP' ? item.daya_tampung_snbp_2026 : item.daya_tampung_snbt_2026;
            const peminat = jalur === 'SNBP' ? item.peminat_snbp_2025 : item.peminat_snbt_2025;
            const keketatan = hitungKeketatanPublik(dt, peminat);
            const badge = badgeKeketatan(keketatan.kategori);
            const BadgeIcon = badge.Icon;

            return (
              <article
                key={item._id || item.kode_prodi}
                className="flex flex-col justify-between rounded-xl border border-border bg-card p-5"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-md bg-secondary px-2 py-0.5 text-xs font-semibold text-foreground">
                      {item.ptn} · {item.jenjang}
                    </span>
                    <span className={cn('inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium', badge.cls)}>
                      <BadgeIcon className="size-3.5" aria-hidden />
                      {badge.label}
                    </span>
                  </div>

                  <h2 className="mt-3 font-heading text-base font-semibold leading-snug text-foreground">
                    {item.nama_prodi}
                  </h2>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {item.fakultas || item.rumpun || 'Umum'}
                    {item.akreditasi ? ` · Akreditasi ${item.akreditasi}` : ''}
                  </p>

                  <dl className="mt-4 grid grid-cols-3 gap-2 rounded-lg bg-background p-3 text-center">
                    <div>
                      <dt className="text-[11px] text-muted-foreground">Kursi 2026</dt>
                      <dd className="font-heading text-sm font-bold text-foreground">{dt ?? '-'}</dd>
                    </div>
                    <div>
                      <dt className="text-[11px] text-muted-foreground">Peminat 2025</dt>
                      <dd className="font-heading text-sm font-bold text-foreground">{peminat ?? 'Terbatas'}</dd>
                    </div>
                    <div>
                      <dt className="text-[11px] text-muted-foreground">Rasio</dt>
                      <dd className="font-heading text-sm font-bold text-foreground">
                        {keketatan.rasio !== null ? `${keketatan.rasio}%` : '-'}
                      </dd>
                    </div>
                  </dl>

                  {item.wajib_smbjm_cbt && (
                    <p className="mt-3 inline-flex items-center gap-1.5 rounded-md bg-warning px-2.5 py-1 text-xs font-medium text-warning-foreground">
                      <Info className="size-3.5 shrink-0" aria-hidden />
                      Mandiri: wajib tes SMBJM CBT
                    </p>
                  )}

                  {item.ukt_rentang && (
                    <p className="mt-2 text-xs text-muted-foreground">
                      UKT: Rp {item.ukt_rentang}
                    </p>
                  )}
                </div>

                <p className="mt-4 border-t border-border pt-3 text-[11px] text-muted-foreground">
                  Sumber: {item.sumber || 'SNPMB'} · DT 2026, Peminat 2025 · perkiraan
                </p>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
