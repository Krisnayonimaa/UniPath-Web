'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, CheckCircle2, Lock } from 'lucide-react';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export default function SimulasiStrategiView() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [portfolio, setPortfolio] = useState(null);
  const [simulasiLolosSnbp, setSimulasiLolosSnbp] = useState(false);

  useEffect(() => {
    let aktif = true;
    fetch('/api/profile')
      .then(async (r) => {
        if (r.status === 401) {
          router.push('/masuk?next=/simulasi');
          return null;
        }
        return r.json().catch(() => null);
      })
      .then((json) => {
        if (aktif && json?.portfolio) {
          setPortfolio(json.portfolio);
        }
      })
      .finally(() => {
        if (aktif) setLoading(false);
      });
    return () => {
      aktif = false;
    };
  }, [router]);

  async function toggleSimulasi(nilaiBaru) {
    setSimulasiLolosSnbp(nilaiBaru);
    if (!portfolio) return;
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
        pilihan_snbp: (portfolio.pilihan_snbp || []).map(toItem),
        pilihan_snbt: (portfolio.pilihan_snbt || []).map(toItem),
        pilihan_mandiri: (portfolio.pilihan_mandiri || []).map(toItem),
        simulasi_lolos_snbp: nilaiBaru,
      }),
    }).catch(() => null);

    if (res?.ok) {
      const hasil = await res.json().catch(() => null);
      if (hasil) {
        setPortfolio((prev) => ({
          ...prev,
          hasil_zona: hasil,
          skenario_f3: hasil.skenario_f3,
        }));
      }
    }
  }

  if (loading) {
    return (
      <section className="mx-auto w-full max-w-5xl space-y-4 px-4 py-8 md:px-8" aria-busy="true">
        <div className="h-32 animate-pulse rounded-xl border border-border bg-card" />
        <div className="h-48 animate-pulse rounded-xl border border-border bg-card" />
      </section>
    );
  }

  const snbpUtama = portfolio?.pilihan_snbp?.[0];
  const snbtUtama = portfolio?.pilihan_snbt?.[0];
  const mandiriUtama = portfolio?.pilihan_mandiri?.[0];

  const langkahKeputusan = [
    {
      no: 1,
      judul: 'Jika lolos SNBP',
      isi: `Selesai di ${snbpUtama ? `${snbpUtama.nama_prodi} · ${snbpUtama.ptn}` : 'prodi pilihan SNBP'}. SNBT dan Mandiri tertutup tahun ini.`,
      badge: '✕ SNBT · ✕ Mandiri',
      terkunci: true,
    },
    {
      no: 2,
      judul: 'Jika tidak lolos SNBP',
      isi: `Lanjut UTBK-SNBT: ${snbtUtama ? `${snbtUtama.nama_prodi} · ${snbtUtama.ptn}` : 'pilihan SNBT kamu'}.`,
      badge: 'Jalur berikut terbuka',
      terkunci: false,
    },
    {
      no: 3,
      judul: 'Jika lolos SNBT dan registrasi ulang',
      isi: 'Di UNUD dan Undiksha, peserta yang sudah registrasi ulang SNBT tidak bisa mendaftar Seleksi Mandiri.',
      badge: '✕ Mandiri (UNUD/Undiksha)',
      terkunci: true,
    },
    {
      no: 4,
      judul: 'Jika belum lolos SNBP maupun SNBT',
      isi: `Lanjut Seleksi Mandiri sesuai skema PTN (${mandiriUtama ? `${mandiriUtama.nama_prodi} · ${mandiriUtama.ptn}` : 'UNUD / Undiksha / PNB'}).`,
      badge: 'Jalur Mandiri terbuka',
      terkunci: false,
    },
  ];

  return (
    <section className="ux-fade-up mx-auto w-full max-w-5xl px-4 py-8 md:px-8 md:py-10">
      <h1 className="font-heading text-3xl font-bold tracking-tight text-foreground md:text-4xl">
        Simulasi strategi <span className="text-primary">jalur</span>
      </h1>
      <p className="mt-2 text-sm text-muted-foreground sm:text-base">
        Lihat apa yang terjadi bila kamu lolos atau tidak lolos di tiap jalur. Diambil dari portofolio pilihanmu.
      </p>

      <div className="mt-5 flex items-center gap-4 rounded-2xl border border-primary/25 bg-secondary px-4 py-3.5">
        <Image
          src="/images/maskot-burung.svg"
          alt="Maskot Pathy UniPath"
          width={48}
          height={52}
          unoptimized
          className="h-12 w-auto shrink-0"
        />
        <div>
          <p className="text-xs font-semibold text-primary">Tips dari Pathy</p>
          <p className="mt-0.5 text-xs leading-relaxed text-foreground sm:text-sm">
            Simulasi memakai data publik SNPMB dan PTN. Hasilnya perkiraan, bukan jaminan.
          </p>
        </div>
      </div>

      {/* Toggle Simulasi Lockout */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card p-4">
        <div>
          <p className="font-heading text-sm font-bold text-foreground">Pilih kondisi simulasi SNBP</p>
          <p className="text-xs text-muted-foreground">
            Aturan diambil dari tabel aturan jalur (referensi seleksi 2026). Zona tetap perkiraan kasar.
          </p>
        </div>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Kondisi simulasi SNBP">
          <button
            type="button"
            onClick={() => toggleSimulasi(false)}
            className={cn(
              'cursor-pointer rounded-full border px-4 py-1.5 text-xs font-semibold transition-colors',
              !simulasiLolosSnbp
                ? 'border-primary bg-primary text-primary-foreground'
                : 'border-border bg-background text-foreground hover:bg-secondary'
            )}
          >
            Jika belum lolos SNBP
          </button>
          <button
            type="button"
            onClick={() => toggleSimulasi(true)}
            className={cn(
              'cursor-pointer rounded-full border px-4 py-1.5 text-xs font-semibold transition-colors',
              simulasiLolosSnbp
                ? 'border-primary bg-primary text-primary-foreground'
                : 'border-border bg-background text-foreground hover:bg-secondary'
            )}
          >
            Simulasikan lolos SNBP
          </button>
        </div>
      </div>

      {/* 3 Kolom Skenario */}
      <div className="ux-stagger mt-6 grid gap-4 md:grid-cols-3">
        {/* Skenario 1: SNBP */}
        <article className="ux-hover-lift rounded-2xl border border-[#BAE6FD] bg-card p-5">
          <p className="text-xs font-bold uppercase tracking-wide text-[#0369A1]">Skenario 1 · SNBP</p>
          <h2 className="mt-2 font-heading text-base font-bold text-foreground">
            {snbpUtama ? `${snbpUtama.nama_prodi} · ${snbpUtama.ptn}` : 'Belum ada pilihan SNBP'}
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">Batas 2 pilihan</p>
          <p className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-secondary px-2.5 py-1 text-xs font-semibold text-primary">
            <CheckCircle2 className="size-3.5" aria-hidden />
            {simulasiLolosSnbp ? 'Diterima (simulasi selesai)' : 'Jalur pertama dicoba'}
          </p>
        </article>

        {/* Skenario 2: SNBT */}
        <article
          className={cn(
            'ux-hover-lift rounded-2xl border p-5 transition-opacity',
            simulasiLolosSnbp
              ? 'border-border bg-neutral/70 opacity-85'
              : 'border-[#DDD6FE] bg-card'
          )}
        >
          <p className="text-xs font-bold uppercase tracking-wide text-[#6D28D9]">Skenario 2 · SNBT</p>
          <h2 className="mt-2 font-heading text-base font-bold text-foreground">
            {snbtUtama ? `${snbtUtama.nama_prodi} · ${snbtUtama.ptn}` : 'Belum ada pilihan SNBT'}
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">Batas 4 pilihan</p>
          {simulasiLolosSnbp ? (
            <p className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-danger px-2.5 py-1 text-xs font-semibold text-danger-foreground">
              <Lock className="size-3.5" aria-hidden />
              Tertutup bila lolos SNBP
            </p>
          ) : (
            <p className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-success px-2.5 py-1 text-xs font-semibold text-success-foreground">
              <CheckCircle2 className="size-3.5" aria-hidden />
              Jalur terbuka
            </p>
          )}
        </article>

        {/* Skenario 3: Mandiri */}
        <article
          className={cn(
            'ux-hover-lift rounded-2xl border p-5 transition-opacity',
            simulasiLolosSnbp
              ? 'border-border bg-neutral/70 opacity-85'
              : 'border-[#FDE68A] bg-card'
          )}
        >
          <p className="text-xs font-bold uppercase tracking-wide text-[#B45309]">Skenario 3 · Mandiri</p>
          <h2 className="mt-2 font-heading text-base font-bold text-foreground">
            {mandiriUtama ? `${mandiriUtama.nama_prodi} · ${mandiriUtama.ptn}` : 'Belum ada pilihan Mandiri'}
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">Batas sesuai skema PTN</p>
          {simulasiLolosSnbp ? (
            <p className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-danger px-2.5 py-1 text-xs font-semibold text-danger-foreground">
              <Lock className="size-3.5" aria-hidden />
              Tertutup bila lolos SNBP
            </p>
          ) : (
            <p className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-success px-2.5 py-1 text-xs font-semibold text-success-foreground">
              <CheckCircle2 className="size-3.5" aria-hidden />
              Cadangan terbuka
            </p>
          )}
        </article>
      </div>

      {/* Urutan Keputusan */}
      <div className="mt-8 rounded-2xl border border-border bg-card p-5">
        <h2 className="font-heading text-lg font-bold text-foreground">Urutan keputusan</h2>
        <ol className="mt-4 grid gap-3 sm:grid-cols-2">
          {langkahKeputusan.map((step) => (
            <li key={step.no} className="rounded-xl border border-border bg-background p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex size-6 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
                  {step.no}
                </span>
                <span
                  className={cn(
                    'rounded-full px-2.5 py-0.5 text-[11px] font-semibold',
                    step.terkunci
                      ? 'bg-danger text-danger-foreground'
                      : 'bg-success text-success-foreground'
                  )}
                >
                  {step.badge}
                </span>
              </div>
              <h3 className="mt-2 font-heading text-sm font-bold text-foreground">{step.judul}</h3>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{step.isi}</p>
            </li>
          ))}
        </ol>

        <div className="mt-5 flex flex-wrap gap-3">
          <Link href="/portofolio" className={cn(buttonVariants({ variant: 'outline' }), 'h-10 px-4 text-xs')}>
            Atur ulang portofolio
          </Link>
          <Link href="/rencana-b" className={cn(buttonVariants(), 'h-10 gap-1.5 px-4 text-xs hover:bg-primary-hover')}>
            Cek saran Rencana B <ArrowRight className="size-3.5" aria-hidden />
          </Link>
        </div>
      </div>
    </section>
  );
}
