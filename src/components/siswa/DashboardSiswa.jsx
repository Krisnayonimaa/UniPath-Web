'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  Compass,
  Settings,
  Share2,
  ShieldCheck,
} from 'lucide-react';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';

const SKALA = [1, 2, 3, 4, 5];

export default function DashboardSiswa() {
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [portfolio, setPortfolio] = useState(null);
  const [checkins, setCheckins] = useState([]);

  // Check-in SESUDAH cepat
  const [arah, setArah] = useState(4);
  const [tekanan, setTekanan] = useState(2);
  const [kesiapan, setKesiapan] = useState(4);
  const [savingCi, setSavingCi] = useState(false);
  const [ciMsg, setCiMsg] = useState('');

  // Tautan orang tua cepat
  const [shareUrl, setShareUrl] = useState('');
  const [shareLoading, setShareLoading] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch('/api/profile').then((r) => (r.ok ? r.json() : null)),
      fetch('/api/checkin').then((r) => (r.ok ? r.json() : null)),
    ])
      .then(([profRes, ciRes]) => {
        if (!active) return;
        if (profRes?.user) setUser(profRes.user);
        if (profRes?.profile) setProfile(profRes.profile);
        if (profRes?.portfolio) setPortfolio(profRes.portfolio);
        if (Array.isArray(ciRes?.data)) setCheckins(ciRes.data);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function simpanCheckinSesudah(e) {
    e.preventDefault();
    setSavingCi(true);
    setCiMsg('');
    try {
      const res = await fetch('/api/checkin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tahap: 'SESUDAH',
          kejelasan_arah: arah,
          tekanan_lingkungan: tekanan,
          kesiapan_memutuskan: kesiapan,
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok && json.checkin) {
        setCheckins((prev) => [json.checkin, ...prev]);
        setCiMsg('Check-in sesudah berhasil dicatat.');
      } else {
        setCiMsg(json?.error || 'Gagal menyimpan check-in.');
      }
    } finally {
      setSavingCi(false);
    }
  }

  async function buatTautanOrtu() {
    setShareLoading(true);
    try {
      const res = await fetch('/api/share-parent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bagian_dibagikan: ['zona', 'portofolio', 'skenario_f3', 'rencana_b', 'checkin'],
          masa_aktif_hari: 14,
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok && json.url) {
        setShareUrl(json.url);
      }
    } finally {
      setShareLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="space-y-4" aria-busy="true">
        <div className="h-28 animate-pulse rounded-xl border border-border bg-card" />
        <div className="h-56 animate-pulse rounded-xl border border-border bg-card" />
      </div>
    );
  }

  const hasilZona = portfolio?.hasil_zona || null;
  const semuaPilihan = [
    ...(hasilZona?.hasil?.snbp || []),
    ...(hasilZona?.hasil?.snbt || []),
  ];
  const ciSebelum = checkins.find((c) => c.tahap === 'SEBELUM');
  const ciSesudah = checkins.find((c) => c.tahap === 'SESUDAH');

  return (
    <div className="ux-fade-up space-y-6">
      {/* Header sambutan & pintasan */}
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-border bg-card p-5">
        <div>
          <p className="text-xs font-medium text-muted-foreground">Ringkasan akun siswa</p>
          <h2 className="font-heading text-xl font-bold text-foreground">
            Halo, {user?.username || 'Siswa'}
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Status SNBP: <strong>{profile?.sekolah?.status_eligible || 'Belum diisi'}</strong> · Tahun lulus:{' '}
            <strong>{profile?.sekolah?.tahun_lulus || 2026}</strong>
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/profil" className={cn(buttonVariants(), 'h-10 gap-1.5 px-4 hover:bg-primary-hover')}>
            <Compass className="size-4" aria-hidden />
            {hasilZona ? 'Perbarui Profil & Zona' : 'Isi Profil & Hitung Zona'}
          </Link>
          {user?.role === 'admin' && (
            <Link href="/admin" className={cn(buttonVariants({ variant: 'outline' }), 'h-10 gap-1.5 px-4')}>
              <ShieldCheck className="size-4" aria-hidden />
              Admin
            </Link>
          )}
        </div>
      </section>

      {/* Tabel perbandingan pilihan prodi (Layar 10 & 12) */}
      <section className="rounded-xl border border-border bg-card p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-heading text-lg font-semibold">Perbandingan target prodi &amp; zona tersimpan</h2>
            <p className="text-xs text-muted-foreground">
              Perkiraan berdasarkan data resmi SNPMB 2026, bukan penentu kelulusan.
            </p>
          </div>
          <Link href="/prodi" className="text-xs font-medium text-primary hover:underline">
            Lihat 133 prodi →
          </Link>
        </div>

        {semuaPilihan.length === 0 ? (
          <div className="mt-4 rounded-lg border border-border bg-background p-5 text-sm text-muted-foreground">
            Belum ada hasil simulasi zona tersimpan.{' '}
            <Link href="/profil" className="font-medium text-primary underline">
              Isi nilai dan pilih prodi di halaman Profil &amp; Zona
            </Link>
            .
          </div>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[540px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-border text-xs text-muted-foreground">
                  <th className="py-2 pr-3 font-medium">Jalur</th>
                  <th className="py-2 pr-3 font-medium">PTN &amp; Prodi</th>
                  <th className="py-2 pr-3 font-medium">Kursi 2026</th>
                  <th className="py-2 pr-3 font-medium">Peminat 2025</th>
                  <th className="py-2 pr-3 font-medium">Keketatan</th>
                  <th className="py-2 font-medium">Zona (Perkiraan)</th>
                </tr>
              </thead>
              <tbody>
                {semuaPilihan.map((item, i) => (
                  <tr key={`${item.jalur}-${item.nama_prodi}-${i}`} className="border-b border-border/60 last:border-0">
                    <td className="py-2.5 pr-3 font-semibold text-primary">{item.jalur}</td>
                    <td className="py-2.5 pr-3">
                      <span className="font-medium text-foreground">{item.ptn}</span> · {item.nama_prodi} ({item.jenjang})
                    </td>
                    <td className="py-2.5 pr-3">{item.keketatan?.daya_tampung_2026 ?? '-'}</td>
                    <td className="py-2.5 pr-3">{item.keketatan?.peminat_2025 ?? 'Terbatas'}</td>
                    <td className="py-2.5 pr-3">
                      {item.keketatan?.rasio != null ? `${item.keketatan.rasio}%` : '-'}
                    </td>
                    <td className="py-2.5 font-semibold">{item.zona || item.status_jalur}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Check-in Sebelum vs Sesudah & Tautan Orang Tua */}
      <div className="grid gap-6 md:grid-cols-2">
        <section className="rounded-xl border border-border bg-card p-5">
          <h2 className="font-heading text-lg font-semibold">Check-in kebingungan (F6)</h2>
          <p className="mt-0.5 text-xs text-muted-foreground">Bukan alat diagnosis.</p>

          <div className="mt-3 grid grid-cols-2 gap-3 text-xs">
            <div className="rounded-lg bg-background p-3">
              <p className="font-semibold text-foreground">Sebelum</p>
              {ciSebelum ? (
                <p className="mt-1 text-muted-foreground">
                  Arah {ciSebelum.kejelasan_arah}/5 · Tekanan {ciSebelum.tekanan_lingkungan}/5 · Siap {ciSebelum.kesiapan_memutuskan}/5
                </p>
              ) : (
                <p className="mt-1 text-muted-foreground">Belum diisi</p>
              )}
            </div>
            <div className="rounded-lg bg-background p-3">
              <p className="font-semibold text-foreground">Sesudah</p>
              {ciSesudah ? (
                <p className="mt-1 text-muted-foreground">
                  Arah {ciSesudah.kejelasan_arah}/5 · Tekanan {ciSesudah.tekanan_lingkungan}/5 · Siap {ciSesudah.kesiapan_memutuskan}/5
                </p>
              ) : (
                <p className="mt-1 text-muted-foreground">Belum diisi</p>
              )}
            </div>
          </div>

          <form onSubmit={simpanCheckinSesudah} className="mt-4 space-y-3 border-t border-border pt-4 text-xs">
            <p className="font-medium text-foreground">Catat Check-in Sesudah memakai UniPath:</p>
            <div className="grid grid-cols-3 gap-2">
              <label className="space-y-1">
                <span>Arah (1–5)</span>
                <select value={arah} onChange={(e) => setArah(Number(e.target.value))} className="h-9 w-full rounded-md border border-input bg-background px-2">
                  {SKALA.map((n) => <option key={n} value={n}>{n}</option>)}
                </select>
              </label>
              <label className="space-y-1">
                <span>Tekanan (1–5)</span>
                <select value={tekanan} onChange={(e) => setTekanan(Number(e.target.value))} className="h-9 w-full rounded-md border border-input bg-background px-2">
                  {SKALA.map((n) => <option key={n} value={n}>{n}</option>)}
                </select>
              </label>
              <label className="space-y-1">
                <span>Kesiapan (1–5)</span>
                <select value={kesiapan} onChange={(e) => setKesiapan(Number(e.target.value))} className="h-9 w-full rounded-md border border-input bg-background px-2">
                  {SKALA.map((n) => <option key={n} value={n}>{n}</option>)}
                </select>
              </label>
            </div>
            {ciMsg && <p className="text-success-foreground">{ciMsg}</p>}
            <button type="submit" disabled={savingCi} className={cn(buttonVariants({ variant: 'outline' }), 'h-9 px-3 text-xs')}>
              {savingCi ? 'Menyimpan...' : 'Simpan Check-in Sesudah'}
            </button>
          </form>
        </section>

        <section className="flex flex-col justify-between rounded-xl border border-border bg-card p-5">
          <div>
            <h2 className="font-heading text-lg font-semibold">Bagikan ke orang tua (hanya-baca)</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Orang tua atau guru BK bisa melihat ringkasan rencana jalurmu tanpa perlu membuat akun. Tautan dapat dicabut kapan saja.
            </p>
            {shareUrl && (
              <div className="mt-3 rounded-lg border border-border bg-secondary p-3 text-xs">
                <p className="flex items-center gap-1 font-semibold text-foreground">
                  <CheckCircle2 className="size-4 text-success-foreground" aria-hidden /> Tautan aktif siap dibuka:
                </p>
                <Link href={shareUrl} className="mt-1 block break-all font-mono text-primary underline">
                  {shareUrl}
                </Link>
              </div>
            )}
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={buatTautanOrtu}
              disabled={shareLoading}
              className={cn(buttonVariants(), 'h-10 gap-1.5 px-4 hover:bg-primary-hover')}
            >
              <Share2 className="size-4" aria-hidden />
              {shareLoading ? 'Membuat...' : 'Buat Tautan Orang Tua'}
            </button>
            <Link href="/hasil" className={cn(buttonVariants({ variant: 'outline' }), 'h-10 gap-1.5 px-4')}>
              Hasil Zona
            </Link>
            <Link href="/simulasi" className={cn(buttonVariants({ variant: 'outline' }), 'h-10 gap-1.5 px-4')}>
              Simulasi F3
            </Link>
            <Link href="/roadmap" className={cn(buttonVariants({ variant: 'outline' }), 'h-10 gap-1.5 px-4')}>
              <ClipboardList className="size-4" aria-hidden />
              Roadmap 71 Langkah
            </Link>
            <Link href="/pengaturan" className={cn(buttonVariants({ variant: 'outline' }), 'h-10 gap-1.5 px-4')}>
              <Settings className="size-4" aria-hidden />
              Pengaturan <ArrowRight className="size-3.5" aria-hidden />
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
