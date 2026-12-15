'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight, Check, Plus, Search, Trash2 } from 'lucide-react';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';

const PTN_FILTERS = ['Semua', 'UNUD', 'Undiksha', 'PNB'];
const MAKS_PILIHAN = 6;

export default function PilihTargetProdi() {
  const router = useRouter();
  const [prodiList, setProdiList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterPtn, setFilterPtn] = useState('Semua');
  const [cari, setCari] = useState('');
  const [terpilih, setTerpilih] = useState([]);
  // Pilihan per jalur yang sudah tersimpan, supaya tidak tertimpa saat disimpan ulang.
  const [asal, setAsal] = useState({ snbp: [], snbt: [], mandiri: [] });
  const [menghitung, setMenghitung] = useState(false);
  const [pesanError, setPesanError] = useState('');

  useEffect(() => {
    let aktif = true;
    async function muatData() {
      try {
        const [prodiRes, profRes] = await Promise.all([
          fetch('/api/prodi'),
          fetch('/api/profile'),
        ]);
        const prodiJson = await prodiRes.json().catch(() => ({}));
        const list = prodiJson?.data || [];
        if (!aktif) return;
        setProdiList(list);

        if (profRes.ok) {
          const profJson = await profRes.json().catch(() => ({}));
          const pf = profJson?.portfolio;
          const cocokkan = (item) =>
            list.find(
              (p) =>
                (item.kode_prodi && p.kode_prodi === item.kode_prodi) ||
                (p.ptn === item.ptn && p.nama_prodi === item.nama_prodi)
            ) || item;
          const jalur = {
            snbp: (pf?.pilihan_snbp || []).map(cocokkan),
            snbt: (pf?.pilihan_snbt || []).map(cocokkan),
            mandiri: (pf?.pilihan_mandiri || []).map(cocokkan),
          };
          const unik = [];
          const seen = new Set();
          for (const target of [...jalur.snbp, ...jalur.snbt, ...jalur.mandiri]) {
            const key = getKey(target);
            if (!seen.has(key)) {
              seen.add(key);
              unik.push(target);
            }
          }
          setAsal(jalur);
          setTerpilih(unik);
        }
      } catch {
        if (aktif) setPesanError('Gagal memuat daftar 133 prodi.');
      } finally {
        if (aktif) setLoading(false);
      }
    }
    muatData();
    return () => {
      aktif = false;
    };
  }, []);

  const hasilFilter = useMemo(() => {
    const q = cari.trim().toLowerCase();
    return prodiList.filter((p) => {
      if (filterPtn !== 'Semua' && p.ptn !== filterPtn) return false;
      if (!q) return true;
      return (
        p.nama_prodi?.toLowerCase().includes(q) ||
        p.ptn?.toLowerCase().includes(q) ||
        p.fakultas?.toLowerCase().includes(q)
      );
    });
  }, [prodiList, filterPtn, cari]);

  function getKey(p) {
    return p.kode_prodi || `${p.ptn}-${p.nama_prodi}`;
  }

  function togglePilihan(prodi) {
    setPesanError('');
    const key = getKey(prodi);
    setTerpilih((prev) => {
      const sudah = prev.some((x) => getKey(x) === key);
      if (sudah) {
        return prev.filter((x) => getKey(x) !== key);
      }
      if (prev.length >= MAKS_PILIHAN) {
        setPesanError(`Maksimal ${MAKS_PILIHAN} prodi incaran. Hapus salah satu dulu jika ingin mengganti.`);
        return prev;
      }
      return [...prev, prodi];
    });
  }

  async function handleLihatHasil() {
    setPesanError('');
    if (terpilih.length === 0) {
      setPesanError('Pilih minimal 1 prodi incaran sebelum melihat hasil zona.');
      return;
    }

    const keItem = (p) => ({
      kode_prodi: p.kode_prodi,
      ptn: p.ptn,
      nama_prodi: p.nama_prodi,
      jenjang: p.jenjang || 'S1',
    });

    // Pilihan lama yang masih dicentang tetap di jalurnya; prodi baru mengisi slot yang masih kosong.
    const dipilih = new Set(terpilih.map(getKey));
    const jalur = {
      snbp: asal.snbp.filter((p) => dipilih.has(getKey(p))),
      snbt: asal.snbt.filter((p) => dipilih.has(getKey(p))),
      mandiri: asal.mandiri.filter((p) => dipilih.has(getKey(p))),
    };
    const sudahAda = new Set([...jalur.snbp, ...jalur.snbt, ...jalur.mandiri].map(getKey));
    for (const p of terpilih) {
      if (sudahAda.has(getKey(p))) continue;
      if (jalur.snbp.length < 2) jalur.snbp.push(p);
      if (jalur.snbt.length < 4) jalur.snbt.push(p);
      if (jalur.mandiri.length < 2) jalur.mandiri.push(p);
    }

    setMenghitung(true);
    try {
      const res = await fetch('/api/zone/calculate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pilihan_snbp: jalur.snbp.map(keItem),
          pilihan_snbt: jalur.snbt.map(keItem),
          pilihan_mandiri: jalur.mandiri.map(keItem),
        }),
      });

      if (res.status === 401) {
        router.push('/masuk?next=/pilih-prodi');
        return;
      }

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setPesanError(data?.error || 'Gagal menghitung zona peluang.');
        return;
      }

      router.push('/hasil');
    } catch {
      setPesanError('Gagal terhubung ke server saat menghitung zona.');
    } finally {
      setMenghitung(false);
    }
  }

  return (
    <section className="ux-fade-up mx-auto w-full max-w-5xl px-4 py-8 md:px-8 md:py-10">
      <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        Langkah 3 dari 3
      </p>
      <h1 className="mt-2 font-heading text-3xl font-bold tracking-tight text-foreground md:text-4xl">
        Pilih prodi <span className="text-primary">incaranmu</span>
      </h1>
      <p className="mt-2 text-sm text-muted-foreground sm:text-base">
        Maksimal 6 prodi. Bisa diubah kapan saja dari dashboard.
      </p>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start">
        <div className="space-y-4">
          {/* Pencarian & filter PTN */}
          <div className="rounded-xl border border-border bg-card p-4">
            <label htmlFor="cari-target-prodi" className="text-xs font-semibold text-foreground">
              Cari prodi atau kampus
            </label>
            <div className="relative mt-2">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
              <input
                id="cari-target-prodi"
                type="search"
                value={cari}
                onChange={(e) => setCari(e.target.value)}
                placeholder="Contoh: Informatika"
                className="h-10 w-full rounded-lg border border-input bg-background pr-3 pl-9 text-sm focus-visible:border-ring focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/30"
              />
            </div>
            <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Filter PTN">
              {PTN_FILTERS.map((ptn) => (
                <button
                  key={ptn}
                  type="button"
                  onClick={() => setFilterPtn(ptn)}
                  className={cn(
                    'cursor-pointer rounded-full border px-3 py-1 text-xs font-semibold transition-colors',
                    filterPtn === ptn
                      ? 'border-primary bg-primary text-primary-foreground'
                      : 'border-border bg-background text-foreground hover:bg-secondary'
                  )}
                >
                  {ptn}
                </button>
              ))}
            </div>
          </div>

          {/* Daftar Prodi */}
          {loading ? (
            <div className="space-y-3" aria-busy="true">
              <div className="h-20 animate-pulse rounded-xl border border-border bg-card" />
              <div className="h-20 animate-pulse rounded-xl border border-border bg-card" />
              <div className="h-20 animate-pulse rounded-xl border border-border bg-card" />
            </div>
          ) : hasilFilter.length === 0 ? (
            <div className="rounded-xl border border-border bg-card p-6 text-center text-sm text-muted-foreground">
              Tidak ada prodi yang cocok dengan kata kunci tersebut.
            </div>
          ) : (
            <ul className="ux-stagger grid gap-3 sm:grid-cols-2">
              {hasilFilter.map((p) => {
                const key = getKey(p);
                const dipilih = terpilih.some((x) => getKey(x) === key);
                const tidakAdaPeminat = !p.peminat_snbp_2025 && !p.peminat_snbt_2025;

                return (
                  <li key={key}>
                    <button
                      type="button"
                      onClick={() => togglePilihan(p)}
                      aria-pressed={dipilih}
                      className={cn(
                        'ux-hover-lift flex h-full w-full cursor-pointer flex-col justify-between rounded-xl border p-4 text-left transition-colors',
                        dipilih
                          ? 'border-primary bg-secondary/70'
                          : 'border-border bg-card hover:border-primary/40'
                      )}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="font-heading text-sm font-bold text-foreground">
                            {p.nama_prodi}
                          </p>
                          <p className="mt-0.5 text-xs font-medium text-muted-foreground">
                            {p.ptn} · {p.jenjang}
                          </p>
                        </div>
                        <span
                          className={cn(
                            'grid size-7 shrink-0 place-items-center rounded-full border',
                            dipilih
                              ? 'border-primary bg-primary text-primary-foreground'
                              : 'border-border bg-background text-muted-foreground'
                          )}
                        >
                          {dipilih ? <Check className="size-4" aria-hidden /> : <Plus className="size-4" aria-hidden />}
                        </span>
                      </div>

                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-muted-foreground">
                        <span className="tabular-nums">
                          Kursi 2026: SNBP {p.daya_tampung_snbp_2026 ?? '-'} · SNBT {p.daya_tampung_snbt_2026 ?? '-'}
                        </span>
                        {tidakAdaPeminat && (
                          <span className="rounded-full bg-neutral px-2 py-0.5 text-[10px] font-medium text-neutral-foreground">
                            Data terbatas
                          </span>
                        )}
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Panel Pilihanmu */}
        <aside className="rounded-xl border border-border bg-card p-5 lg:sticky lg:top-20">
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-base font-bold text-foreground">
              Pilihanmu ({terpilih.length} dari {MAKS_PILIHAN})
            </h2>
            {terpilih.length > 0 && (
              <button
                type="button"
                onClick={() => setTerpilih([])}
                className="cursor-pointer text-xs font-medium text-muted-foreground underline-offset-2 hover:text-foreground hover:underline"
              >
                Reset
              </button>
            )}
          </div>

          {terpilih.length === 0 ? (
            <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
              Klik prodi di sebelah kiri untuk memasukkannya ke daftar perhitungan zona.
            </p>
          ) : (
            <ol className="mt-3 space-y-2">
              {terpilih.map((p, idx) => {
                const key = getKey(p);
                return (
                  <li
                    key={key}
                    className="flex items-center justify-between gap-2 rounded-lg border border-border bg-background px-3 py-2 text-xs"
                  >
                    <span className="min-w-0 truncate font-medium text-foreground">
                      {idx + 1}. {p.nama_prodi} · {p.ptn}
                    </span>
                    <button
                      type="button"
                      aria-label={`Hapus ${p.nama_prodi}`}
                      onClick={() => togglePilihan(p)}
                      className="shrink-0 cursor-pointer text-muted-foreground hover:text-danger-foreground"
                    >
                      <Trash2 className="size-3.5" aria-hidden />
                    </button>
                  </li>
                );
              })}
            </ol>
          )}

          {pesanError && (
            <p role="alert" className="mt-3 rounded-lg bg-danger px-3 py-2 text-xs text-danger-foreground">
              {pesanError}
            </p>
          )}

          <button
            type="button"
            onClick={handleLihatHasil}
            disabled={menghitung || terpilih.length === 0}
            className={cn(
              buttonVariants(),
              'mt-4 h-11 w-full cursor-pointer text-sm hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60'
            )}
          >
            {menghitung ? 'Menghitung zona…' : 'Lihat hasil zona'}
            <ArrowRight className="size-4" aria-hidden />
          </button>

          <p className="mt-3 text-[11px] leading-relaxed text-muted-foreground">
            Pilihan 1–2 otomatis disimulasikan ke SNBP &amp; Mandiri, dan maksimal 4 pilihan ke SNBT (dapat diatur terpisah di Portofolio).
          </p>
        </aside>
      </div>
    </section>
  );
}
