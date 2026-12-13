'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, Check, LifeBuoy, Plus } from 'lucide-react';
import { buttonVariants } from '@/components/ui/button';
import ZoneBadge from '@/components/siswa/ZoneBadge';
import { cn } from '@/lib/utils';

export default function RencanaBView() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [savingKode, setSavingKode] = useState('');
  const [portfolio, setPortfolio] = useState(null);
  const [pesanInfo, setPesanInfo] = useState('');
  const [pesanError, setPesanError] = useState('');

  useEffect(() => {
    let aktif = true;
    fetch('/api/profile')
      .then(async (r) => {
        if (r.status === 401) {
          router.push('/masuk?next=/rencana-b');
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
        if (aktif) setPesanError('Gagal memuat saran Rencana B.');
      })
      .finally(() => {
        if (aktif) setLoading(false);
      });
    return () => {
      aktif = false;
    };
  }, [router]);

  async function simpanKePortofolio(item) {
    setPesanError('');
    setPesanInfo('');
    const snbtNow = [...(portfolio?.pilihan_snbt || [])];
    const sudahAda = snbtNow.some(
      (p) =>
        (item.kode_prodi && p.kode_prodi === item.kode_prodi) ||
        (p.ptn === item.ptn && p.nama_prodi === item.nama_prodi)
    );
    if (sudahAda) {
      setPesanInfo(`${item.nama_prodi} · ${item.ptn} sudah ada di portofolio SNBT kamu.`);
      return;
    }
    if (snbtNow.length >= 4) {
      setPesanError('Slot SNBT sudah penuh (4 dari 4). Hapus satu pilihan di Portofolio terlebih dahulu.');
      return;
    }

    const toItem = (p) => ({
      kode_prodi: p.kode_prodi || undefined,
      ptn: p.ptn,
      nama_prodi: p.nama_prodi,
      jenjang: p.jenjang || 'S1',
    });

    const nextSnbt = [...snbtNow, item].map(toItem);
    const nextSnbp = (portfolio?.pilihan_snbp || []).map(toItem);
    const nextMandiri = (portfolio?.pilihan_mandiri || []).map(toItem);

    setSavingKode(item.kode_prodi || item.nama_prodi);
    try {
      const res = await fetch('/api/zone/calculate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pilihan_snbp: nextSnbp,
          pilihan_snbt: nextSnbt,
          pilihan_mandiri: nextMandiri,
        }),
      });
      const hasil = await res.json().catch(() => ({}));
      if (!res.ok) {
        setPesanError(hasil?.error || 'Gagal menyimpan Rencana B ke portofolio.');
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
      setPesanInfo(`${item.nama_prodi} · ${item.ptn} berhasil disimpan ke portofolio SNBT.`);
    } catch {
      setPesanError('Koneksi gagal saat menyimpan ke portofolio.');
    } finally {
      setSavingKode('');
    }
  }

  if (loading) {
    return (
      <section className="mx-auto w-full max-w-4xl space-y-4 px-4 py-8 md:px-8" aria-busy="true">
        <div className="h-32 animate-pulse rounded-xl border border-border bg-card" />
        <div className="h-48 animate-pulse rounded-xl border border-border bg-card" />
      </section>
    );
  }

  const pilihanUtama = [
    ...(portfolio?.hasil_zona?.hasil?.snbp || []),
    ...(portfolio?.hasil_zona?.hasil?.snbt || []),
  ];
  const saranCadangan = portfolio?.hasil_zona?.rencana_b || [];
  const snbtSaved = portfolio?.pilihan_snbt || [];

  return (
    <section className="ux-fade-up mx-auto w-full max-w-4xl px-4 py-8 md:px-8 md:py-10">
      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-primary">
        <LifeBuoy className="size-4" aria-hidden />
        Strategi cadangan
      </div>
      <h1 className="mt-1 font-heading text-3xl font-bold tracking-tight text-foreground md:text-4xl">
        Rencana <span className="text-primary">B</span>
      </h1>
      <p className="mt-2 text-sm text-muted-foreground sm:text-base">
        Prodi cadangan kalau pilihan utama terasa berat. Punya cadangan itu strategi, bukan tanda menyerah.
      </p>

      {pesanError && (
        <p role="alert" className="mt-4 rounded-xl bg-danger px-4 py-3 text-sm text-danger-foreground">
          {pesanError}
        </p>
      )}
      {pesanInfo && (
        <p role="status" className="mt-4 rounded-xl bg-success px-4 py-3 text-sm text-success-foreground">
          {pesanInfo}
        </p>
      )}

      {!portfolio?.hasil_zona ? (
        <div className="mt-6 rounded-2xl border border-border bg-card p-6">
          <p className="text-sm text-muted-foreground">
            Pilih prodi targetmu terlebih dahulu agar sistem bisa mencarikan prodi cadangan serumpun di Bali.
          </p>
          <Link href="/pilih-prodi" className={cn(buttonVariants(), 'mt-4 h-10 px-5 hover:bg-primary-hover')}>
            Pilih target prodi <ArrowRight className="size-4" aria-hidden />
          </Link>
        </div>
      ) : (
        <div className="mt-6 space-y-6">
          {/* Pilihan Utama */}
          <div className="rounded-2xl border border-border bg-card p-5">
            <h2 className="font-heading text-sm font-bold uppercase tracking-wide text-muted-foreground">
              Pilihan utama saat ini
            </h2>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {pilihanUtama.slice(0, 4).map((p, idx) => (
                <div key={`utama-${idx}`} className="flex items-center justify-between gap-2 rounded-xl border border-border bg-background px-4 py-3">
                  <div className="min-w-0">
                    <p className="truncate font-heading text-sm font-semibold text-foreground">
                      {p.nama_prodi} · {p.ptn}
                    </p>
                    <p className="text-xs text-muted-foreground">{p.jalur} ({p.jenjang})</p>
                  </div>
                  <ZoneBadge zona={p.zona || p.status_jalur} label={p.label} />
                </div>
              ))}
            </div>
          </div>

          {/* Saran Cadangan */}
          <div>
            <h2 className="font-heading text-lg font-bold text-foreground">
              Saran cadangan serumpun
            </h2>
            {saranCadangan.length === 0 ? (
              <p className="mt-2 rounded-xl border border-border bg-card p-5 text-sm text-muted-foreground">
                Belum ada prodi cadangan tambahan yang lebih longgar untuk profil dan rumpun saat ini. Coba cek di <Link href="/prodi" className="font-medium text-primary underline">133 Prodi</Link>.
              </p>
            ) : (
              <div className="ux-stagger mt-3 grid gap-3 sm:grid-cols-2">
                {saranCadangan.map((r) => {
                  const key = r.kode_prodi || `${r.ptn}-${r.nama_prodi}`;
                  const sudahTersimpan = snbtSaved.some(
                    (s) =>
                      (r.kode_prodi && s.kode_prodi === r.kode_prodi) ||
                      (s.ptn === r.ptn && s.nama_prodi === r.nama_prodi)
                  );
                  return (
                    <article key={key} className="ux-hover-lift flex flex-col justify-between rounded-xl border border-border bg-card p-4">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h3 className="font-heading text-sm font-bold text-foreground">
                              {r.nama_prodi} · {r.ptn}
                            </h3>
                            <p className="mt-0.5 text-xs text-muted-foreground">
                              {r.jenjang} · Rumpun sama · Keketatan {r.keketatan_rasio != null ? `${r.keketatan_rasio}%` : 'Data terbatas'}
                            </p>
                          </div>
                          <ZoneBadge zona={r.zona} label={r.label} />
                        </div>
                      </div>

                      <button
                        type="button"
                        disabled={sudahTersimpan || savingKode === key}
                        onClick={() => simpanKePortofolio(r)}
                        className={cn(
                          buttonVariants({ variant: sudahTersimpan ? 'secondary' : 'outline' }),
                          'mt-4 h-9 w-full cursor-pointer gap-1.5 text-xs disabled:cursor-default'
                        )}
                      >
                        {sudahTersimpan ? (
                          <>
                            <Check className="size-3.5" aria-hidden /> Sudah di portofolio SNBT
                          </>
                        ) : (
                          <>
                            <Plus className="size-3.5" aria-hidden />
                            {savingKode === key ? 'Menyimpan…' : 'Simpan ke portofolio'}
                          </>
                        )}
                      </button>
                    </article>
                  );
                })}
              </div>
            )}
          </div>

          <p className="text-xs text-muted-foreground">
            Saran diambil dari prodi serumpun dengan zona lebih longgar di jalur yang sama. Ini perkiraan kasar · Sumber: SNPMB 2026 · referensi seleksi 2026.
          </p>
        </div>
      )}
    </section>
  );
}
