'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { ArrowRight, ExternalLink, Info } from 'lucide-react';
import ZoneBadge, { getZoneAccentClass } from '@/components/siswa/ZoneBadge';
import GlassBoxBreakdown from '@/components/siswa/GlassBoxBreakdown';
import RadarSubtesUtbk from '@/components/siswa/RadarSubtesUtbk';
import WhatIfSlider from '@/components/siswa/WhatIfSlider';
import { cn } from '@/lib/utils';

const TABS = [
  { id: 'snbp', label: 'SNBP', aturanJudul: 'Aturan SNBP', aturanIsi: 'Maks. 2 prodi. Lulus SNBP berarti tidak bisa ikut SNBT dan Mandiri.' },
  { id: 'snbt', label: 'SNBT', aturanJudul: 'Aturan SNBT', aturanIsi: 'Maks. 4 pilihan sesuai ketentuan SNPMB 2026. Jika lulus & daftar ulang di UNUD/Undiksha, Mandiri tertutup.' },
  { id: 'mandiri', label: 'Mandiri', aturanJudul: 'Aturan Mandiri', aturanIsi: 'Mengikuti skema tiap PTN (UNUD & Undiksha). Tidak bisa diikuti jika sudah lulus SNBP.' },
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
  const portfolio = dataProfil?.portfolio || null;
  const profile = dataProfil?.profile || null;
  const isEstimasiTryout = profile?.utbk_snbt?.is_estimasi_tryout ?? true;
  const tabMeta = TABS.find((t) => t.id === tabAktif) || TABS[0];

  if (loading) {
    return (
      <section className="mx-auto w-full max-w-[1120px] space-y-4 px-4 py-10 md:px-8 xl:px-0" aria-busy="true">
        <div className="h-10 w-64 animate-pulse rounded-[10px] bg-white" />
        <div className="h-44 animate-pulse rounded-[10px] border border-[#D5DEE9] bg-white" />
        <div className="h-44 animate-pulse rounded-[10px] border border-[#D5DEE9] bg-white" />
      </section>
    );
  }

  const daftarSnbp = hasilZona?.hasil?.snbp || [];
  const daftarSnbt = hasilZona?.hasil?.snbt || [];
  const daftarMandiri = hasilZona?.hasil?.mandiri || [];
  const portofolioAktif =
    tabAktif === 'snbp'
      ? portfolio?.pilihan_snbp || []
      : tabAktif === 'snbt'
        ? portfolio?.pilihan_snbt || []
        : portfolio?.pilihan_mandiri || [];

  return (
    <section className="ux-fade-up mx-auto flex w-full max-w-[1120px] flex-col gap-6 px-4 pt-10 pb-12 md:px-8 xl:px-0">
      {pesanError && (
        <p role="alert" className="rounded-[10px] bg-danger px-4 py-3 text-sm text-danger-foreground">
          {pesanError}
        </p>
      )}

      {!hasilZona ? (
        <div className="space-y-6">
          <h1 className="font-heading text-[32px] leading-tight text-[#123B70] md:text-[36px]">
            Perkiraan <span className="text-[#028DEE]">peluangmu</span>
          </h1>
          <div className="ux-scale-in rounded-[10px] border border-[#D5DEE9] bg-white p-6">
            <h2 className="text-[17px] font-bold text-[#123B70]">
              Belum ada hasil zona tersimpan
            </h2>
            <p className="mt-1 text-[14px] leading-[21px] text-[#6B6B6B]">
              Lengkapi nilai rapor/TKA/UTBK lalu pilih hingga 6 prodi incaran untuk melihat hasil zona SNBP, SNBT, dan skema Mandiri.
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              <Link
                href="/pilih-prodi"
                className="inline-flex items-center gap-2 rounded-[10px] bg-[#0277CF] px-5 py-3 font-heading text-[15px] font-semibold text-white hover:bg-[#0266B0]"
              >
                <span>Pilih target prodi</span>
                <ArrowRight className="size-4" aria-hidden />
              </Link>
              <Link
                href="/profil"
                className="inline-flex items-center rounded-[10px] border-[1.5px] border-[#028DEE] bg-white px-5 py-3 font-heading text-[15px] font-semibold text-[#0277CF] hover:bg-[#E8F4FF]"
              >
                Isi profil nilai
              </Link>
            </div>
          </div>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 items-start gap-8 xl:grid-cols-[1fr_320px]">
            {/* Utama */}
            <div className="flex flex-col gap-6">
              <h1 className="font-heading text-[32px] leading-tight text-[#123B70] md:text-[36px]">
                Perkiraan <span className="text-[#028DEE]">peluangmu</span>
              </h1>

            <div className="flex items-center gap-4 xl:hidden rounded-[16px] border border-[#9CCBF2] bg-[#E8F4FF] px-4 py-3">
              <Image
                src="/images/maskot-burung.svg"
                alt="Maskot Pathy UniPath"
                width={51}
                height={56}
                unoptimized
                className="h-14 w-auto shrink-0"
              />
              <div className="min-w-0">
                <p className="text-[12px] font-semibold text-[#0266B0]">Tips dari Pathy</p>
                <p className="mt-0.5 text-[14px] leading-[1.5] text-[#123B70]">
                  Pathy menghitung peluangmu dari data keketatan dan kuota seleksi resmi SNPMB 2026.
                </p>
              </div>
            </div>

              {/* Tab Jalur underline */}
              <div className="flex w-full" role="tablist" aria-label="Pilih jalur hasil zona">
                {TABS.map((t) => {
                  const aktif = tabAktif === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      role="tab"
                      aria-selected={aktif}
                      onClick={() => setTabAktif(t.id)}
                      className={cn(
                        'flex-1 cursor-pointer px-2 py-3 text-center text-[15px] transition-colors',
                        aktif
                          ? 'border-b-[3px] border-[#0277CF] font-semibold text-[#0266B0]'
                          : 'border-b border-[#D5DEE9] font-normal text-[#6B6B6B] hover:text-[#123B70]'
                      )}
                    >
                      {t.label}
                    </button>
                  );
                })}
              </div>

              {/* Slate Catatan Banner */}
              <div className="flex items-start gap-3 rounded-[10px] bg-[#D5DEE9] px-3 py-2 text-[13px] leading-[18px] text-[#123B70]">
                <Info className="mt-0.5 size-4 shrink-0 text-[#0277CF]" aria-hidden />
                <span>
                  Ini perkiraan kasar dari data tahun lalu, bukan kepastian. Gunakan untuk menyusun strategi.
                </span>
              </div>

              {/* Konten SNBP / SNBT */}
              {(tabAktif === 'snbp' || tabAktif === 'snbt') && (
                <div key={tabAktif} className="ux-fade-up space-y-4">
                  <div className="grid gap-4 xl:grid-cols-2">
                    {(tabAktif === 'snbp' ? daftarSnbp : daftarSnbt).length === 0 ? (
                      <div className="rounded-[10px] border border-[#D5DEE9] bg-white p-5 text-[14px] text-[#6B6B6B] md:col-span-2">
                        Belum ada prodi dipilih untuk jalur {tabAktif.toUpperCase()}.{' '}
                        <Link href="/pilih-prodi" className="font-medium text-[#0277CF] underline">
                          Pilih prodi sekarang
                        </Link>
                        .
                      </div>
                    ) : (
                      (tabAktif === 'snbp' ? daftarSnbp : daftarSnbt).map((item, idx) => {
                        const labelZona = item.zona || item.status_jalur;
                        const accentCls = getZoneAccentClass(labelZona);
                        const estLabel = tabAktif === 'snbt' && isEstimasiTryout ? ' · memakai estimasi' : '';

                        return (
                          <article
                            key={`${tabAktif}-${item.nama_prodi}-${idx}`}
                            className="ux-hover-lift relative flex flex-col gap-2 overflow-hidden rounded-[10px] border border-[#D5DEE9] bg-white p-5 pl-6"
                          >
                            <div aria-hidden className={cn('absolute inset-y-0 left-0 w-1', accentCls)} />

                            <h2 className="text-[17px] leading-[24px] font-bold text-[#123B70]">
                              {item.nama_prodi} · {item.ptn}
                            </h2>

                            <ZoneBadge zona={labelZona} label={item.label} />

                            <p className="text-[13px] leading-[18px] text-[#6B6B6B] tabular-nums">
                              {item.keketatan?.rasio != null
                                ? `Daya tampung ${item.keketatan.daya_tampung_2026} · peminat ${item.keketatan.peminat_2025}${estLabel}`
                                : `Data peminat belum tersedia, zona tidak dihitung`}
                            </p>

                            {item.alasan_tertutup && (
                              <p className="rounded-[8px] bg-danger px-2.5 py-1.5 text-[12px] font-medium text-danger-foreground">
                                {item.alasan_tertutup}
                              </p>
                            )}

                            {item.catatan?.length > 0 && (
                              <ul className="list-disc space-y-0.5 pl-4 text-[12px] leading-[17px] text-[#123B70]">
                                {item.catatan.map((c, i) => (
                                  <li key={i}>{c}</li>
                                ))}
                              </ul>
                            )}

                            <GlassBoxBreakdown
                              item={item}
                              jalur={tabAktif}
                              pitaInfo={hasilZona?.pita?.[tabAktif]}
                            />

                            <p className="mt-auto pt-1 text-[13px] leading-[18px] text-[#6B6B6B]">
                              Perkiraan kasar · Sumber: {item.sumber || 'SNPMB 2025'} · referensi seleksi {item.tahun_data || 2026}
                            </p>
                          </article>
                        );
                      })
                    )}
                  </div>

                  <WhatIfSlider
                    jalur={tabAktif}
                    profile={profile}
                    daftarProdiHasil={tabAktif === 'snbp' ? daftarSnbp : daftarSnbt}
                    pilihanAktif={portofolioAktif}
                  />

                  {tabAktif === 'snbt' && (
                    <RadarSubtesUtbk subtes7={profile?.utbk_snbt?.subtes_7} />
                  )}
                </div>
              )}

              {/* Konten Tab Mandiri */}
              {tabAktif === 'mandiri' && (
                <div className="ux-fade-up space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-[10px] border border-[#D5DEE9] bg-[#E8F4FF] p-4">
                    <p className="text-[13px] leading-[18px] text-[#123B70]">
                      Jalur Mandiri tidak memakai zona SNBP/SNBT. Pilih skema resmi tiap PTN sesuai nilai yang kamu miliki.
                    </p>
                    <Link
                      href="/hasil/mandiri"
                      className="inline-flex items-center gap-1.5 rounded-[10px] bg-[#0277CF] px-4 py-2 font-heading text-[13px] font-semibold text-white hover:bg-[#0266B0]"
                    >
                      <span>Pilih skema Mandiri</span>
                      <ArrowRight className="size-3.5" aria-hidden />
                    </Link>
                  </div>

                  {daftarMandiri.length === 0 ? (
                    <div className="rounded-[10px] border border-[#D5DEE9] bg-white p-5 text-[14px] text-[#6B6B6B]">
                      Belum ada prodi dipilih untuk simulasi Mandiri.
                    </div>
                  ) : (
                    <div className="grid gap-4 md:grid-cols-2">
                      {daftarMandiri.map((m, idx) => (
                        <article
                          key={`mandiri-${idx}`}
                          className="relative flex flex-col gap-2 overflow-hidden rounded-[10px] border border-[#D5DEE9] bg-white p-5 pl-6"
                        >
                          <div aria-hidden className="absolute inset-y-0 left-0 w-1 bg-[#555D6B]" />
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <h2 className="text-[17px] leading-[24px] font-bold text-[#123B70]">
                              {m.nama_prodi} · {m.ptn}
                            </h2>
                            {m.banner && (
                              <span className="rounded-full bg-[#FFF0CF] px-2.5 py-0.5 text-[11px] font-medium text-[#85520F]">
                                {m.banner}
                              </span>
                            )}
                          </div>

                          {m.alasan_tertutup ? (
                            <p className="rounded-[8px] bg-danger px-2.5 py-1.5 text-[12px] text-danger-foreground">
                              {m.alasan_tertutup}
                            </p>
                          ) : (
                            <ul className="space-y-1.5 text-[13px] text-[#6B6B6B]">
                              {(m.skema || []).map((s) => (
                                <li key={s.nama} className="flex flex-wrap items-center justify-between gap-2">
                                  <span>
                                    • <strong className="text-[#123B70]">{s.nama}</strong> —{' '}
                                    {s.aktif ? 'Tersedia' : `Nonaktif (${s.alasan_nonaktif})`}
                                  </span>
                                  {s.tautan_resmi && (
                                    <a
                                      href={s.tautan_resmi}
                                      target="_blank"
                                      rel="noreferrer"
                                      className="inline-flex items-center gap-1 font-medium text-[#0277CF] hover:underline"
                                    >
                                      <span>Portal PTN</span>
                                      <ExternalLink className="size-3" aria-hidden />
                                    </a>
                                  )}
                                </li>
                              ))}
                            </ul>
                          )}
                        </article>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Samping */}
            <aside className="flex flex-col gap-4">
              <div className="rounded-[10px] border border-[#D5DEE9] bg-[#E8F4FF] p-5 text-[#123B70]">
                <h2 className="text-[17px] leading-[24px] font-bold">
                  {tabMeta.aturanJudul}
                </h2>
                <p className="mt-2 text-[15px] leading-[22px]">{tabMeta.aturanIsi}</p>
                <p className="mt-2 text-[13px] leading-[18px] text-[#6B6B6B]">
                  referensi seleksi 2026
                </p>
              </div>

              <div className="rounded-[10px] border border-[#D5DEE9] bg-white p-5 text-[#123B70]">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-[17px] leading-[24px] font-bold">
                    Portofolio pilihan
                  </h2>
                  <Link href="/portofolio" className="text-[12px] font-medium text-[#0277CF] hover:underline">
                    Atur
                  </Link>
                </div>
                {portofolioAktif.length === 0 ? (
                  <p className="mt-2 text-[13px] text-[#6B6B6B]">Belum ada pilihan.</p>
                ) : (
                  <ol className="mt-2 space-y-1 text-[15px] leading-[22px]">
                    {portofolioAktif.map((p, idx) => (
                      <li key={`${p.ptn}-${p.nama_prodi}-${idx}`}>
                        {idx + 1}. {p.nama_prodi} · {p.ptn}
                      </li>
                    ))}
                  </ol>
                )}
              </div>

              <div className="flex items-start gap-3 rounded-[10px] bg-[#D5DEE9] px-3 py-2 text-[13px] leading-[18px] text-[#123B70]">
                <Info className="mt-0.5 size-4 shrink-0 text-[#0277CF]" aria-hidden />
                <span>
                  Tab Mandiri: pilih skema tiap PTN dulu. PNB: &quot;data belum tersedia&quot;.
                </span>
              </div>

              <Link
                href={`/roadmap`}
                className="flex w-full items-center justify-center gap-2 rounded-[10px] bg-[#0277CF] px-5 py-3 font-heading text-[15px] font-semibold text-white transition-colors hover:bg-[#0266B0]"
              >
                <span>Lihat roadmap {tabMeta.label}</span>
                <ArrowRight className="size-4 stroke-[2.2]" aria-hidden />
              </Link>

              <Link
                href="/simulasi"
                className="flex w-full items-center justify-center rounded-[10px] border-[1.5px] border-[#028DEE] bg-white px-5 py-3 font-heading text-[15px] font-semibold text-[#0277CF] transition-colors hover:bg-[#E8F4FF]"
              >
                Simulasi strategi jalur
              </Link>
            </aside>
          </div>

          {/* Tip Pathy */}
          <div className="hidden items-center gap-4 xl:flex rounded-[16px] border border-[#9CCBF2] bg-[#E8F4FF] px-4 py-3">
            <Image
              src="/images/maskot-burung.svg"
              alt="Maskot Pathy UniPath"
              width={51}
              height={56}
              unoptimized
              className="h-14 w-auto shrink-0"
            />
            <div className="min-w-0">
              <p className="text-[12px] font-semibold text-[#0266B0]">Tips dari Pathy</p>
              <p className="mt-0.5 text-[14px] leading-[1.5] text-[#123B70]">
                Pathy menghitung peluangmu dari data keketatan dan kuota seleksi resmi SNPMB 2026.
              </p>
            </div>
          </div>
        </>
      )}
    </section>
  );
}
