'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AlertTriangle, ArrowDown, ArrowRight, ArrowUp, Plus, Trash2 } from 'lucide-react';
import { buttonVariants } from '@/components/ui/button';
import ZoneBadge from '@/components/siswa/ZoneBadge';
import { cn } from '@/lib/utils';

export default function PortofolioView() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [portfolio, setPortfolio] = useState(null);
  const [pesanError, setPesanError] = useState('');

  useEffect(() => {
    let aktif = true;
    fetch('/api/profile')
      .then(async (r) => {
        if (r.status === 401) {
          router.push('/masuk?next=/portofolio');
          return null;
        }
        return r.json().catch(() => null);
      })
      .then((json) => {
        if (aktif && json) {
          setPortfolio(json.portfolio || null);
        }
      })
      .catch(() => {
        if (aktif) setPesanError('Gagal memuat portofolio pilihan.');
      })
      .finally(() => {
        if (aktif) setLoading(false);
      });
    return () => {
      aktif = false;
    };
  }, [router]);

  async function simpanPerubahan(nextSnbp, nextSnbt, nextMandiri) {
    setPesanError('');
    setSaving(true);
    try {
      const toItem = (p) => ({
        kode_prodi: p.kode_prodi || undefined,
        ptn: p.ptn,
        nama_prodi: p.nama_prodi,
        jenjang: p.jenjang || 'S1',
      });
      const res = await fetch('/api/zone/calculate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pilihan_snbp: nextSnbp.map(toItem),
          pilihan_snbt: nextSnbt.map(toItem),
          pilihan_mandiri: nextMandiri.map(toItem),
        }),
      });
      if (res.status === 401) {
        router.push('/masuk?next=/portofolio');
        return;
      }
      const hasil = await res.json().catch(() => ({}));
      if (!res.ok) {
        setPesanError(hasil?.error || 'Gagal memperbarui portofolio.');
        return;
      }
      setPortfolio({
        pilihan_snbp: nextSnbp,
        pilihan_snbt: nextSnbt,
        pilihan_mandiri: nextMandiri,
        hasil_zona: hasil,
        hasil_validasi: hasil.validasi,
        skenario_f3: hasil.skenario_f3,
      });
    } catch {
      setPesanError('Koneksi gagal saat menyimpan perubahan portofolio.');
    } finally {
      setSaving(false);
    }
  }

  function ubahUrutan(jalurKey, idx, arah) {
    const snbp = [...(portfolio?.pilihan_snbp || [])];
    const snbt = [...(portfolio?.pilihan_snbt || [])];
    const mandiri = [...(portfolio?.pilihan_mandiri || [])];
    const map = { snbp, snbt, mandiri };
    const arr = map[jalurKey];
    const targetIdx = idx + arah;
    if (!arr || targetIdx < 0 || targetIdx >= arr.length) return;
    const temp = arr[idx];
    arr[idx] = arr[targetIdx];
    arr[targetIdx] = temp;
    simpanPerubahan(snbp, snbt, mandiri);
  }

  function hapusItem(jalurKey, idx) {
    const snbp = [...(portfolio?.pilihan_snbp || [])];
    const snbt = [...(portfolio?.pilihan_snbt || [])];
    const mandiri = [...(portfolio?.pilihan_mandiri || [])];
    const map = { snbp, snbt, mandiri };
    map[jalurKey].splice(idx, 1);
    simpanPerubahan(snbp, snbt, mandiri);
  }

  if (loading) {
    return (
      <section className="mx-auto w-full max-w-5xl space-y-4 px-4 py-8 md:px-8" aria-busy="true">
        <div className="h-32 animate-pulse rounded-xl border border-border bg-card" />
        <div className="h-48 animate-pulse rounded-xl border border-border bg-card" />
      </section>
    );
  }

  const snbpList = portfolio?.pilihan_snbp || [];
  const snbtList = portfolio?.pilihan_snbt || [];
  const mandiriList = portfolio?.pilihan_mandiri || [];
  const hasilSnbp = portfolio?.hasil_zona?.hasil?.snbp || [];
  const hasilSnbt = portfolio?.hasil_zona?.hasil?.snbt || [];
  const validasi = portfolio?.hasil_validasi || {};
  const peringatan = [
    ...(validasi?.snbp?.peringatan || []),
    ...(validasi?.snbt?.peringatan || []),
  ];

  const kelompok = [
    {
      key: 'snbp',
      judul: `SNBP · ${snbpList.length} dari 2 pilihan`,
      items: snbpList,
      hasil: hasilSnbp,
    },
    {
      key: 'snbt',
      judul: `SNBT · ${snbtList.length} dari 4 pilihan`,
      items: snbtList,
      hasil: hasilSnbt,
    },
    {
      key: 'mandiri',
      judul: `Mandiri · ${mandiriList.length} pilihan`,
      items: mandiriList,
      hasil: [],
    },
  ];

  return (
    <section className="ux-fade-up mx-auto w-full max-w-5xl px-4 py-8 md:px-8 md:py-10">
      <h1 className="font-heading text-3xl font-bold tracking-tight text-foreground md:text-4xl">
        Portofolio <span className="text-primary">pilihan</span>
      </h1>
      <p className="mt-2 text-sm text-muted-foreground sm:text-base">
        Simpan prodi, atur urutannya per jalur, lalu cek validator aturan resmi. Zona dihitung sistem sebagai perkiraan kasar.
      </p>

      {pesanError && (
        <p role="alert" className="mt-4 rounded-xl bg-danger px-4 py-3 text-sm text-danger-foreground">
          {pesanError}
        </p>
      )}

      {peringatan.length > 0 && (
        <div className="mt-4 space-y-2">
          {peringatan.map((w) => (
            <div key={w.kode} className="flex items-start gap-2 rounded-xl bg-warning px-4 py-3 text-xs font-medium text-warning-foreground">
              <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden />
              <span>{w.pesan}</span>
            </div>
          ))}
        </div>
      )}

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_19rem] lg:items-start">
        <div className="ux-stagger space-y-5">
          {kelompok.map((grp) => (
            <div key={grp.key} className="rounded-2xl border border-border bg-card p-5">
              <h2 className="font-heading text-base font-bold text-foreground">{grp.judul}</h2>
              {grp.items.length === 0 ? (
                <p className="mt-2 text-xs text-muted-foreground">
                  Belum ada pilihan di jalur ini.
                </p>
              ) : (
                <ol className="mt-3 space-y-2.5">
                  {grp.items.map((item, idx) => {
                    const zonaObj = grp.hasil[idx];
                    const zonaLabel = zonaObj?.zona || zonaObj?.status_jalur;
                    return (
                      <li
                        key={`${grp.key}-${item.ptn}-${item.nama_prodi}-${idx}`}
                        className="ux-hover-lift flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-background px-4 py-3"
                      >
                        <div className="min-w-0">
                          <p className="font-heading text-sm font-semibold text-foreground">
                            {idx + 1}. {item.nama_prodi} · {item.ptn}
                          </p>
                          <p className="mt-0.5 text-xs text-muted-foreground">
                            Jenjang {item.jenjang || 'S1'}
                          </p>
                        </div>

                        <div className="flex items-center gap-2">
                          {zonaLabel && <ZoneBadge zona={zonaLabel} label={zonaObj?.label} />}
                          <button
                            type="button"
                            disabled={saving || idx === 0}
                            aria-label="Naikkan urutan"
                            onClick={() => ubahUrutan(grp.key, idx, -1)}
                            className="cursor-pointer rounded-md border border-border bg-card p-1.5 text-foreground hover:bg-secondary disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            <ArrowUp className="size-3.5" aria-hidden />
                          </button>
                          <button
                            type="button"
                            disabled={saving || idx === grp.items.length - 1}
                            aria-label="Turunkan urutan"
                            onClick={() => ubahUrutan(grp.key, idx, 1)}
                            className="cursor-pointer rounded-md border border-border bg-card p-1.5 text-foreground hover:bg-secondary disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            <ArrowDown className="size-3.5" aria-hidden />
                          </button>
                          <button
                            type="button"
                            disabled={saving}
                            aria-label={`Hapus ${item.nama_prodi}`}
                            onClick={() => hapusItem(grp.key, idx)}
                            className="cursor-pointer rounded-md border border-border bg-card p-1.5 text-danger-foreground hover:bg-danger disabled:opacity-40"
                          >
                            <Trash2 className="size-3.5" aria-hidden />
                          </button>
                        </div>
                      </li>
                    );
                  })}
                </ol>
              )}
            </div>
          ))}

          <p className="text-xs text-muted-foreground">
            Peringatan: lulus SNBP berarti tidak bisa ikut UTBK-SNBT dan Mandiri tahun itu. · Perkiraan kasar · Sumber: SNPMB 2026.
          </p>
        </div>

        {/* Panel Ringkasan */}
        <aside className="rounded-2xl border border-border bg-card p-5 lg:sticky lg:top-20">
          <h2 className="font-heading text-base font-bold text-foreground">Ringkasan</h2>
          <p className="mt-2 font-mono text-sm font-semibold text-primary tabular-nums">
            SNBP {snbpList.length}/2 · SNBT {snbtList.length}/4 · Mandiri {mandiriList.length}
          </p>
          <div className="mt-4 space-y-2.5">
            <Link
              href="/pilih-prodi"
              className={cn(buttonVariants({ variant: 'outline' }), 'h-10 w-full gap-1.5 text-xs')}
            >
              <Plus className="size-3.5" aria-hidden />
              Tambah atau ganti prodi
            </Link>
            <Link
              href="/simulasi"
              className={cn(buttonVariants(), 'h-11 w-full gap-1.5 text-sm hover:bg-primary-hover')}
            >
              Simulasi strategi jalur
              <ArrowRight className="size-4" aria-hidden />
            </Link>
          </div>
        </aside>
      </div>
    </section>
  );
}
