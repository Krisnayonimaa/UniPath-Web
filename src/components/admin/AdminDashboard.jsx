'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ShieldAlert, Sliders } from 'lucide-react';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export default function AdminDashboard() {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  // Form update ambang aturan_jalur
  const [raporKuat, setRaporKuat] = useState(90);
  const [raporSedang, setRaporSedang] = useState(85);
  const [utbkKuat, setUtbkKuat] = useState(650);
  const [utbkSedang, setUtbkSedang] = useState(550);
  const [savingRule, setSavingRule] = useState(false);
  const [ruleMsg, setRuleMsg] = useState('');

  useEffect(() => {
    let active = true;
    fetch('/api/admin/aggregates')
      .then(async (res) => {
        const json = await res.json().catch(() => ({}));
        if (!res.ok) {
          throw new Error(json?.error || 'Akses khusus admin.');
        }
        return json;
      })
      .then((json) => {
        if (active) setData(json);
      })
      .catch((err) => {
        if (active) setError(err?.message || 'Halaman ini hanya dapat diakses oleh admin.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function simpanAturan(e) {
    e.preventDefault();
    setSavingRule(true);
    setRuleMsg('');
    try {
      const res = await fetch('/api/admin/public-data', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tipe: 'aturan_jalur',
          data: {
            kode: 'default_2026',
            pita_rapor: { kuat_min: Number(raporKuat), sedang_min: Number(raporSedang) },
            pita_utbk: { kuat_min: Number(utbkKuat), sedang_min: Number(utbkSedang) },
          },
        }),
      });
      const json = await res.json().catch(() => ({}));
      setRuleMsg(
        res.ok
          ? 'Aturan ambang jalur diperbarui di database (tanpa ubah kode).'
          : json?.error || 'Gagal memperbarui aturan.'
      );
    } finally {
      setSavingRule(false);
    }
  }

  if (loading) {
    return <div className="h-56 animate-pulse rounded-xl border border-border bg-card" aria-busy="true" />;
  }

  if (error || !data) {
    return (
      <div role="alert" className="rounded-xl border border-danger-foreground/25 bg-danger p-6 text-danger-foreground">
        <div className="flex items-center gap-2 font-heading font-semibold">
          <ShieldAlert className="size-5" aria-hidden />
          Akses Admin Diperlukan
        </div>
        <p className="mt-1 text-sm">{error}</p>
        <Link href="/masuk" className={cn(buttonVariants({ variant: 'outline' }), 'mt-4 bg-card text-foreground')}>
          Masuk dengan akun admin
        </Link>
      </div>
    );
  }

  const u = data.pengguna || {};
  const ci = data.checkin_agregat || {};
  const ai = data.pemakaian_ai_dan_fitur || {};

  return (
    <div className="ux-fade-up space-y-6">
      <p className="rounded-lg bg-secondary px-3.5 py-2 text-xs font-medium text-foreground">
        {data.privasi}
      </p>

      {/* 4 Kartu metrik agregat */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          ['Total siswa', u.total_siswa ?? 0],
          ['Persetujuan F7', u.total_consent_f7 ?? 0],
          ['Portofolio tersimpan', u.total_portofolio ?? 0],
          ['Tautan ortu aktif', u.tautan_orang_tua_aktif ?? 0],
        ].map(([label, val]) => (
          <div key={label} className="rounded-xl border border-border bg-card p-4">
            <p className="text-xs text-muted-foreground">{label}</p>
            <p className="mt-1 font-heading text-2xl font-bold">{val}</p>
          </div>
        ))}
      </div>

      {/* Delta check-in & Pemakaian AI */}
      <div className="grid gap-6 md:grid-cols-2">
        <section className="rounded-xl border border-border bg-card p-5">
          <h2 className="font-heading text-base font-semibold">Delta Check-in Kebingungan (Sebelum vs Sesudah)</h2>
          <div className="mt-3 space-y-2 text-sm">
            <p className="text-xs text-muted-foreground">
              Sebelum ({ci.sebelum?.jumlah ?? 0} entri): Arah {ci.sebelum?.avg_kejelasan_arah ?? '-'} · Tekanan{' '}
              {ci.sebelum?.avg_tekanan_lingkungan ?? '-'} · Siap {ci.sebelum?.avg_kesiapan_memutuskan ?? '-'}
            </p>
            <p className="text-xs text-muted-foreground">
              Sesudah ({ci.sesudah?.jumlah ?? 0} entri): Arah {ci.sesudah?.avg_kejelasan_arah ?? '-'} · Tekanan{' '}
              {ci.sesudah?.avg_tekanan_lingkungan ?? '-'} · Siap {ci.sesudah?.avg_kesiapan_memutuskan ?? '-'}
            </p>
            {ci.delta ? (
              <div className="mt-2 rounded-lg bg-success p-3 text-xs font-semibold text-success-foreground">
                Delta: Kejelasan arah {ci.delta.kejelasan_arah >= 0 ? `+${ci.delta.kejelasan_arah}` : ci.delta.kejelasan_arah} · Tekanan{' '}
                {ci.delta.tekanan_lingkungan >= 0 ? `+${ci.delta.tekanan_lingkungan}` : ci.delta.tekanan_lingkungan} · Kesiapan{' '}
                {ci.delta.kesiapan_memutuskan >= 0 ? `+${ci.delta.kesiapan_memutuskan}` : ci.delta.kesiapan_memutuskan}
              </div>
            ) : (
              <p className="text-xs text-muted-foreground">Menunggu minimal 1 entri Sebelum &amp; Sesudah.</p>
            )}
          </div>
        </section>

        <section className="rounded-xl border border-border bg-card p-5">
          <h2 className="font-heading text-base font-semibold">Pemakaian AI &amp; Simulasi (Agregat)</h2>
          <dl className="mt-3 grid grid-cols-2 gap-2 text-xs">
            <div className="rounded-lg bg-background p-2.5">
              <dt className="text-muted-foreground">Panggilan AI / Fallback</dt>
              <dd className="font-semibold text-foreground">{ai.panggilan_ai ?? 0} / {ai.fallback_count ?? 0}</dd>
            </div>
            <div className="rounded-lg bg-background p-2.5">
              <dt className="text-muted-foreground">Rata latensi</dt>
              <dd className="font-semibold text-foreground">{ai.rata_latensi_ms ?? 0} ms</dd>
            </div>
            <div className="rounded-lg bg-background p-2.5">
              <dt className="text-muted-foreground">Simulasi SNBP / SNBT</dt>
              <dd className="font-semibold text-foreground">{ai.simulasi_snbp ?? 0} / {ai.simulasi_snbt ?? 0}</dd>
            </div>
            <div className="rounded-lg bg-background p-2.5">
              <dt className="text-muted-foreground">Simulasi F3 / Share Ortu</dt>
              <dd className="font-semibold text-foreground">{ai.simulasi_f3 ?? 0} / {ai.share_parent_created ?? 0}</dd>
            </div>
          </dl>
        </section>
      </div>

      {/* Kelola ambang aturan_jalur */}
      <section className="rounded-xl border border-border bg-card p-5">
        <h2 className="flex items-center gap-2 font-heading text-base font-semibold">
          <Sliders className="size-4 text-primary" aria-hidden />
          Kelola ambang aturan jalur (`default_2026`)
        </h2>
        <form onSubmit={simpanAturan} className="mt-4 grid gap-3 sm:grid-cols-4">
          <label className="space-y-1 text-xs">
            <span>Rapor pita Kuat ≥</span>
            <input type="number" value={raporKuat} onChange={(e) => setRaporKuat(e.target.value)} className="h-9 w-full rounded-md border border-input bg-background px-2" />
          </label>
          <label className="space-y-1 text-xs">
            <span>Rapor pita Sedang ≥</span>
            <input type="number" value={raporSedang} onChange={(e) => setRaporSedang(e.target.value)} className="h-9 w-full rounded-md border border-input bg-background px-2" />
          </label>
          <label className="space-y-1 text-xs">
            <span>UTBK pita Kuat ≥</span>
            <input type="number" value={utbkKuat} onChange={(e) => setUtbkKuat(e.target.value)} className="h-9 w-full rounded-md border border-input bg-background px-2" />
          </label>
          <label className="space-y-1 text-xs">
            <span>UTBK pita Sedang ≥</span>
            <input type="number" value={utbkSedang} onChange={(e) => setUtbkSedang(e.target.value)} className="h-9 w-full rounded-md border border-input bg-background px-2" />
          </label>
          <div className="sm:col-span-4">
            {ruleMsg && <p className="mb-2 text-xs font-medium text-primary">{ruleMsg}</p>}
            <button type="submit" disabled={savingRule} className={cn(buttonVariants(), 'h-9 px-4 text-xs hover:bg-primary-hover')}>
              {savingRule ? 'Menyimpan...' : 'Simpan Aturan Jalur'}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
