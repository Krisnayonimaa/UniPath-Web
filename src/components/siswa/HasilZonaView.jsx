'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  AlertTriangle,
  ArrowRight,
  Award,
  Building2,
  ExternalLink,
  FileCheck2,
  Map,
  SlidersHorizontal,
} from 'lucide-react';
import { buttonVariants } from '@/components/ui/button';
import ZoneBadge from '@/components/siswa/ZoneBadge';
import { cn } from '@/lib/utils';

const TABS = [
  {
    id: 'snbp',
    label: 'SNBP',
    pita: 'SNBP · Rapor Sem 1–5 + Validasi TKA (Referensi 2026)',
    pitaCls: 'border-[#BAE6FD] bg-[#E0F2FE] text-[#0369A1]',
    Icon: Award,
  },
  {
    id: 'snbt',
    label: 'SNBT',
    pita: 'UTBK-SNBT · 7 Subtes UTBK (Referensi 2026)',
    pitaCls: 'border-[#DDD6FE] bg-[#EDE9FE] text-[#6D28D9]',
    Icon: FileCheck2,
  },
  {
    id: 'mandiri',
    label: 'Mandiri',
    pita: 'Mandiri · Mengikuti Skema & Juknis Masing-Masing PTN',
    pitaCls: 'border-[#FDE68A] bg-[#FEF3C7] text-[#B45309]',
    Icon: Building2,
  },
];

export default function HasilZonaView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialTab = searchParams.get('tab');
  const [tabAktif, setTabAktif] = useState(
    initialTab === 'snbt' || initialTab === 'mandiri' ? initialTab : 'snbp'
  );
  const [loading, setLoading] = useState(true);
  const [dataProfil, setDataProfil] = useState(null);
  const [pesanError, setPesanError] = useState('');

  useEffect(() => {
    let aktif = true;
    async function muatHasil() {
      try {
        const res = await fetch('/api/profile');
        if (res.status === 401) {
          router.push('/masuk?next=/hasil');
          return;
        }
        const json = await res.json().catch(() => ({}));
        if (!res.ok) {
          if (aktif) setPesanError(json?.error || 'Gagal memuat hasil zona.');
          return;
        }
        if (aktif) setDataProfil(json);
      } catch {
        if (aktif) setPesanError('Koneksi bermasalah saat memuat hasil zona.');
      } finally {
        if (aktif) setLoading(false);
      }
    }
    muatHasil();
    return () => {
      aktif = false;
    };
  }, [router]);

  const hasilZona = dataProfil?.portfolio?.hasil_zona || null;
  const profile = dataProfil?.profile || null;
  const isEstimasiTryout = profile?.utbk_snbt?.is_estimasi_tryout ?? true;
  const tabMeta = TABS.find((t) => t.id === tabAktif) || TABS[0];
  const TabIcon = tabMeta.Icon;

  if (loading) {
    return (
      <section className="mx-auto w-full max-w-5xl space-y-4 px-4 py-8 md:px-8" aria-busy="true">
        <div className="h-12 w-64 animate-pulse rounded-xl bg-card" />
        <div className="h-40 animate-pulse rounded-xl border border-border bg-card" />
        <div className="h-40 animate-pulse rounded-xl border border-border bg-card" />
      </section>
    );
  }

  const daftarSnbp = hasilZona?.hasil?.snbp || [];
  const daftarSnbt = hasilZona?.hasil?.snbt || [];
  const daftarMandiri = hasilZona?.hasil?.mandiri || [];

  return (
    <section className="ux-fade-up mx-auto w-full max-w-5xl px-4 py-8 md:px-8 md:py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Hasil analisis deterministik
          </p>
          <h1 className="mt-1 font-heading text-3xl font-bold tracking-tight text-foreground md:text-4xl">
            Hasil zona <span className="text-primary">peluangmu</span>
          </h1>
        </div>
        <Link
          href="/pilih-prodi"
          className={cn(buttonVariants({ variant: 'outline' }), 'h-10 gap-1.5 px-4 text-sm')}
        >
          <SlidersHorizontal className="size-4" aria-hidden />
          Ubah target prodi
        </Link>
      </div>

      {pesanError && (
        <p role="alert" className="mt-4 rounded-xl bg-danger px-4 py-3 text-sm text-danger-foreground">
          {pesanError}
        </p>
      )}

      {!hasilZona ? (
        <div className="ux-scale-in mt-6 rounded-2xl border border-border bg-card p-6">
          <h2 className="font-heading text-lg font-semibold text-foreground">
            Belum ada hasil zona tersimpan
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Lengkapi nilai rapor/TKA/UTBK lalu pilih hingga 6 prodi incaran untuk melihat hasil zona SNBP, SNBT, dan skema Mandiri.
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <Link href="/pilih-prodi" className={cn(buttonVariants(), 'h-10 px-5 hover:bg-primary-hover')}>
              Pilih target prodi <ArrowRight className="size-4" aria-hidden />
            </Link>
            <Link href="/profil" className={cn(buttonVariants({ variant: 'outline' }), 'h-10 px-4')}>
              Isi profil nilai
            </Link>
          </div>
        </div>
      ) : (
        <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_19rem] lg:items-start">
          <div className="space-y-4">
            {/* Tab 3 Jalur */}
            <div className="flex flex-wrap gap-2" role="tablist" aria-label="Pilih jalur hasil zona">
              {TABS.map((t) => {
                const aktif = tabAktif === t.id;
                const Icon = t.Icon;
                return (
                  <button
                    key={t.id}
                    type="button"
                    role="tab"
                    aria-selected={aktif}
                    onClick={() => setTabAktif(t.id)}
                    className={cn(
                      'inline-flex cursor-pointer items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition-all duration-150',
                      aktif
                        ? 'border-primary bg-primary text-primary-foreground shadow-sm'
                        : 'border-border bg-card text-foreground hover:bg-secondary'
                    )}
                  >
                    <Icon className="size-4" aria-hidden />
                    {t.label}
                  </button>
                );
              })}
            </div>

            {/* Pita Identitas Jalur */}
            <div className={cn('flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-semibold', tabMeta.pitaCls)}>
              <TabIcon className="size-4 shrink-0" aria-hidden />
              <span>{tabMeta.pita}</span>
            </div>

            {/* Disclaimer jujur */}
            <p className="rounded-xl border border-border bg-card px-4 py-3 text-xs leading-relaxed text-muted-foreground">
              Ini perkiraan kasar dari data tahun lalu, bukan kepastian. Gunakan untuk menyusun strategi bersama guru BK dan orang tua.
            </p>

            {/* Konten Tab SNBP / SNBT */}
            {(tabAktif === 'snbp' || tabAktif === 'snbt') && (
              <div key={tabAktif} className="ux-fade-up space-y-3">
                {(tabAktif === 'snbp' ? daftarSnbp : daftarSnbt).length === 0 ? (
                  <div className="rounded-xl border border-border bg-card p-5 text-sm text-muted-foreground">
                    Belum ada prodi dipilih untuk jalur {tabAktif.toUpperCase()}.{' '}
                    <Link href="/pilih-prodi" className="font-medium text-primary underline">
                      Pilih prodi sekarang
                    </Link>
                    .
                  </div>
                ) : (
                  (tabAktif === 'snbp' ? daftarSnbp : daftarSnbt).map((item, idx) => {
                    const labelZona = item.zona || item.status_jalur;
                    return (
                      <article
                        key={`${tabAktif}-${item.nama_prodi}-${idx}`}
                        className="ux-hover-lift rounded-xl border border-border bg-card p-5"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div>
                            <h2 className="font-heading text-base font-bold text-foreground">
                              {item.nama_prodi} · {item.ptn}
                            </h2>
                            <p className="mt-0.5 text-xs text-muted-foreground tabular-nums">
                              {item.keketatan?.rasio != null
                                ? `Daya tampung ${item.keketatan.daya_tampung_2026} · peminat ${item.keketatan.peminat_2025} · keketatan ${item.keketatan.rasio}%`
                                : `Daya tampung ${item.keketatan?.daya_tampung_2026 ?? '-'} · Data peminat belum tersedia, zona tidak dihitung`}
                            </p>
                          </div>
                          <div className="flex flex-wrap items-center gap-1.5">
                            <ZoneBadge zona={labelZona} label={item.label} />
                            {tabAktif === 'snbt' && isEstimasiTryout && (
                              <span className="rounded-full bg-secondary px-2.5 py-0.5 text-[11px] font-medium text-primary">
                                Memakai estimasi
                              </span>
                            )}
                          </div>
                        </div>

                        {item.alasan_tertutup && (
                          <p className="mt-3 rounded-lg bg-danger px-3 py-2 text-xs font-medium text-danger-foreground">
                            {item.alasan_tertutup}
                          </p>
                        )}

                        {item.catatan?.length > 0 && (
                          <ul className="mt-3 list-disc space-y-1 pl-4 text-xs leading-relaxed text-foreground">
                            {item.catatan.map((c, i) => (
                              <li key={i}>{c}</li>
                            ))}
                          </ul>
                        )}

                        <p className="mt-3 text-[11px] text-muted-foreground">
                          Perkiraan kasar · Sumber: {item.sumber || 'SNPMB 2026'} · referensi seleksi {item.tahun_data || 2026}
                        </p>
                      </article>
                    );
                  })
                )}
              </div>
            )}

            {/* Konten Tab Mandiri */}
            {tabAktif === 'mandiri' && (
              <div className="ux-fade-up space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-secondary p-4">
                  <p className="text-xs leading-relaxed text-foreground">
                    Jalur Mandiri tidak memakai zona SNBP/SNBT. Pilih skema resmi tiap PTN sesuai nilai yang kamu miliki.
                  </p>
                  <Link
                    href="/hasil/mandiri"
                    className={cn(buttonVariants(), 'h-9 gap-1.5 px-4 text-xs hover:bg-primary-hover')}
                  >
                    Pilih skema Mandiri (07b)
                    <ArrowRight className="size-3.5" aria-hidden />
                  </Link>
                </div>

                {daftarMandiri.length === 0 ? (
                  <div className="rounded-xl border border-border bg-card p-5 text-sm text-muted-foreground">
                    Belum ada prodi dipilih untuk simulasi Mandiri.
                  </div>
                ) : (
                  daftarMandiri.map((m, idx) => (
                    <article
                      key={`mandiri-${idx}`}
                      className="ux-hover-lift rounded-xl border border-border bg-card p-5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h2 className="font-heading text-base font-bold text-foreground">
                          {m.ptn} · {m.nama_prodi}
                        </h2>
                        {m.banner && (
                          <span className="rounded-full bg-warning px-2.5 py-0.5 text-xs font-semibold text-warning-foreground">
                            {m.banner}
                          </span>
                        )}
                      </div>

                      {m.alasan_tertutup ? (
                        <p className="mt-2 rounded-lg bg-danger px-3 py-2 text-xs text-danger-foreground">
                          {m.alasan_tertutup}
                        </p>
                      ) : (
                        <ul className="mt-3 space-y-1.5 text-xs text-muted-foreground">
                          {(m.skema || []).map((s) => (
                            <li key={s.nama} className="flex flex-wrap items-center justify-between gap-2">
                              <span>
                                • <strong className="text-foreground">{s.nama}</strong> —{' '}
                                {s.aktif ? 'Tersedia' : `Nonaktif (${s.alasan_nonaktif})`}
                              </span>
                              {s.tautan_resmi && (
                                <a
                                  href={s.tautan_resmi}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="inline-flex items-center gap-1 font-medium text-primary hover:underline"
                                >
                                  Portal PTN <ExternalLink className="size-3" aria-hidden />
                                </a>
                              )}
                            </li>
                          ))}
                        </ul>
                      )}
                    </article>
                  ))
                )}
              </div>
            )}
          </div>

          {/* Panel Kanan */}
          <aside className="space-y-4">
            <div className="rounded-xl border border-border bg-card p-4">
              <div className="flex items-center gap-2 font-heading text-sm font-bold text-foreground">
                <AlertTriangle className="size-4 text-warning-foreground" aria-hidden />
                <h2>Aturan SNBP</h2>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                Maks. 2 prodi. Lulus SNBP berarti tidak bisa ikut UTBK-SNBT dan Mandiri di PTN mana pun pada tahun yang sama.
              </p>
              <p className="mt-2 text-[11px] font-medium text-muted-foreground">
                referensi seleksi 2026
              </p>
            </div>

            <div className="rounded-xl border border-primary/25 bg-secondary p-4">
              <div className="flex items-center gap-3">
                <Image
                  src="/images/maskot-burung.svg"
                  alt="Maskot Pathy UniPath"
                  width={44}
                  height={48}
                  unoptimized
                  className="h-12 w-auto shrink-0"
                />
                <div>
                  <p className="text-xs font-semibold text-primary">Tips dari Pathy</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-foreground">
                    Zona bukan penentu kelulusan. Cek juga kuota SNBT yang lebih besar atau siapkan Rencana B serumpun.
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-2 rounded-xl border border-border bg-card p-4">
              <Link
                href="/roadmap"
                className={cn(buttonVariants({ variant: 'outline' }), 'h-10 w-full justify-between px-3 text-xs')}
              >
                <span className="inline-flex items-center gap-2">
                  <Map className="size-4 text-primary" aria-hidden />
                  Lihat roadmap 71 langkah
                </span>
                <ArrowRight className="size-3.5" aria-hidden />
              </Link>
              <Link
                href="/hasil/mandiri"
                className={cn(buttonVariants({ variant: 'outline' }), 'h-10 w-full justify-between px-3 text-xs')}
              >
                <span>Pilih skema Mandiri (07b)</span>
                <ArrowRight className="size-3.5" aria-hidden />
              </Link>
            </div>
          </aside>
        </div>
      )}
    </section>
  );
}
