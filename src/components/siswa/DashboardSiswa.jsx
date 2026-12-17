'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  AlertTriangle,
  CalendarClock,
  ChevronRight,
  GitCompareArrows,
  Info,
  Lightbulb,
  Pencil,
  RotateCcw,
  Route as RouteIcon,
  ShieldCheck,
  Sparkles,
  Split,
  TrendingUp,
  Users,
} from 'lucide-react';
import { ALUR_LANGKAH } from '@/components/siswa/AlurLanjutBar';
import CheckinTrendChart from '@/components/siswa/CheckinTrendChart';
import KartuIntiHasil, { ringkasHasil } from '@/components/siswa/KartuIntiHasil';
import RadarSubtesUtbk from '@/components/siswa/RadarSubtesUtbk';
import { useSiswaData } from '@/components/siswa/SiswaDataProvider';
import ZoneBadge, { getZoneAccentClass } from '@/components/siswa/ZoneBadge';
import { Slider } from '@/components/ui/slider';
import { cariLangkahBerikutnya, idLangkah } from './roadmap-progress';
import { cn } from '@/lib/utils';

const LABEL_ARAH = {
  1: 'Masih sangat bingung',
  2: 'Belum yakin',
  3: 'Cukup terarah',
  4: 'Sudah jelas',
  5: 'Sangat jelas',
};

const LABEL_TEKANAN = {
  1: 'Santai',
  2: 'Ringan',
  3: 'Sedang',
  4: 'Cukup berat',
  5: 'Sangat berat',
};

const LABEL_KESIAPAN = {
  1: 'Belum siap',
  2: 'Mulai siap',
  3: 'Cukup siap',
  4: 'Siap',
  5: 'Sangat siap',
};

export default function DashboardSiswa() {
  return (
    <div className="w-full flex-1 bg-[#F4F7FB]">
      <IsiDashboard />
    </div>
  );
}

function IsiDashboard() {
  const {
    loading, user, profile, portfolio, checkins, addCheckin,
    ensureRoadmap, roadmapSteps, roadmapLoading, roadmapSelesai,
  } = useSiswaData();

  useEffect(() => {
    ensureRoadmap();
  }, [ensureRoadmap]);

  const [bukaCheckin, setBukaCheckin] = useState(false);
  const [arah, setArah] = useState(4);
  const [tekanan, setTekanan] = useState(2);
  const [kesiapan, setKesiapan] = useState(4);
  const [savingCi, setSavingCi] = useState(false);
  const [ciMsg, setCiMsg] = useState('');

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
        addCheckin(json.checkin);
        setCiMsg('Refleksi barumu sudah tersimpan.');
      } else {
        setCiMsg(json?.error || 'Belum berhasil menyimpan refleksi. Coba lagi ya.');
      }
    } finally {
      setSavingCi(false);
    }
  }

  if (loading) {
    return (
      <section className="mx-auto w-full max-w-[1184px] space-y-4 px-4 py-10 md:px-8" aria-busy="true">
        <div className="h-20 animate-pulse rounded-[16px] bg-white" />
        <div className="grid gap-4 lg:grid-cols-12">
          <div className="h-56 animate-pulse rounded-[16px] border border-[#CBD5E1] bg-white lg:col-span-5" />
          <div className="h-56 animate-pulse rounded-[16px] border border-[#CBD5E1] bg-white lg:col-span-7" />
        </div>
      </section>
    );
  }

  const namaSiswa = user?.username || 'Siswa';
  const hasilZona = portfolio?.hasil_zona || null;
  const snbpHasil = hasilZona?.hasil?.snbp || [];
  const snbtHasil = hasilZona?.hasil?.snbt || [];
  const mandiriHasil = hasilZona?.hasil?.mandiri || [];

  const profilLengkap = Boolean(
    profile?.rapor_snbp?.rata_sem_1_5 != null || profile?.utbk_snbt?.subtes_7?.pu != null
  );
  const targetCount = new Set([
    ...(portfolio?.pilihan_snbp || []).map((p) => p.kode_prodi || p.nama_prodi),
    ...(portfolio?.pilihan_snbt || []).map((p) => p.kode_prodi || p.nama_prodi),
    ...(portfolio?.pilihan_mandiri || []).map((p) => p.kode_prodi || p.nama_prodi),
  ]).size;
  const snbtSah = hasilZona?.validasi?.snbt?.sah !== false;
  const portofolioSiap = Boolean(hasilZona) && snbtSah;
  const ciSesudah = checkins.find((c) => c.tahap === 'SESUDAH');

  const persenProgres =
    (profilLengkap ? 25 : 0) +
    (targetCount > 0 ? 25 : 0) +
    (portofolioSiap ? 25 : 0) +
    (checkins.length > 0 ? 25 : 0);
  const ringRadius = 46;
  const ringCirc = 2 * Math.PI * ringRadius;
  const ringOffset = ringCirc * (1 - persenProgres / 100);

  const targetUtama =
    snbpHasil[0] || snbtHasil[0] || mandiriHasil[0] ||
    portfolio?.pilihan_snbp?.[0] || portfolio?.pilihan_snbt?.[0] || portfolio?.pilihan_mandiri?.[0];

  const progresItems = [
    {
      label: 'Profil & nilai',
      selesai: profilLengkap,
      status: profilLengkap ? 'Lengkap' : 'Isi dulu',
      href: '/profil',
    },
    {
      label: 'Target prodi',
      selesai: targetCount > 0,
      status: targetCount > 0 ? `${targetCount} prodi` : 'Pilih dulu',
      href: '/pilih-prodi',
    },
    {
      label: 'Portofolio pilihan',
      selesai: portofolioSiap,
      status: portofolioSiap ? 'Tersimpan' : snbtSah ? 'Belum dihitung' : 'Perbaiki SNBT',
      href: '/portofolio',
    },
    {
      label: 'Refleksi kesiapan',
      selesai: checkins.length > 0,
      status: checkins.length > 0 ? `${checkins.length}x` : 'Belum diisi',
      href: '/check-in',
    },
  ];

  const jumlahRoadmapSelesai = roadmapSteps.filter((item) => roadmapSelesai.includes(idLangkah(item))).length;
  const roadmapTuntas = roadmapSteps.length > 0 && jumlahRoadmapSelesai === roadmapSteps.length;
  const pilihanPerJalur = [
    ['SNBP', portfolio?.pilihan_snbp || []],
    ['SNBT', portfolio?.pilihan_snbt || []],
    ['Mandiri', portfolio?.pilihan_mandiri || []],
  ].filter(
    ([jalur, pilihan]) =>
      pilihan.length > 0 && !(jalur === 'SNBP' && hasilZona?.gerbang?.snbp?.terbuka === false)
  );
  const langkahRoadmap = cariLangkahBerikutnya(
    roadmapSteps,
    roadmapSelesai,
    pilihanPerJalur.map(([jalur]) => jalur),
    pilihanPerJalur.flatMap(([, pilihan]) => pilihan.map((p) => p.ptn))
  );
  const inti = ringkasHasil(hasilZona);
  const langkahAktif = !profilLengkap
    ? {
        href: '/profil',
        label: 'Lengkapi profil',
        judul: 'Isi nilai rapor atau skor tryout',
        detail: 'Nilai ini dipakai untuk menghitung perkiraan zonamu.',
      }
    : targetCount === 0
      ? {
          href: '/pilih-prodi',
          label: 'Pilih prodi',
          judul: 'Pilih prodi incaranmu',
          detail: 'Pilih sampai 6 prodi untuk melihat perkiraan zonanya.',
        }
      : !hasilZona
        ? {
            href: '/pilih-prodi',
            label: 'Tinjau target',
            judul: 'Hitung zona dari target prodimu',
            detail: 'Targetmu sudah ada, tetapi zonanya belum dihitung.',
          }
        : !snbtSah
          ? {
              href: '/portofolio',
              label: 'Perbaiki pilihan SNBT',
              judul: 'Susunan pilihan SNBT belum sesuai aturan',
              detail: 'Sesuaikan jenjang prodi agar pilihanmu bisa dipakai mendaftar.',
            }
          : inti.perluCadangan
            ? {
                href: '/rencana-b',
                label: 'Cari prodi cadangan',
                judul: 'Tambah 1 prodi zona Aman atau Realistis',
                detail: 'Pilihan utamamu tidak perlu dihapus.',
              }
          : roadmapTuntas
            ? {
                href: '/portofolio',
                label: 'Tinjau pilihan',
                judul: 'Semua langkah roadmap sudah selesai',
                detail: 'Tinjau sekali lagi susunan pilihanmu.',
              }
            : {
                href: '/roadmap',
                label: 'Buka roadmap',
                judul:
                  langkahRoadmap?.judul ||
                  (roadmapLoading ? 'Memuat langkah roadmap…' : 'Lihat langkah tiap jalur'),
                detail: langkahRoadmap
                  ? [
                      langkahRoadmap.jalur,
                      langkahRoadmap.ptn,
                      langkahRoadmap.jadwal_referensi_2026 || 'Jadwal menyusul',
                    ]
                      .filter(Boolean)
                      .join(' · ')
                  : '',
              };

  const sliderRefleksi = [
    {
      id: 'dash-ci-arah',
      label: 'Kejelasan arah',
      value: arah,
      onChange: setArah,
      teks: LABEL_ARAH[arah],
    },
    {
      id: 'dash-ci-tekanan',
      label: 'Tekanan pilihan',
      value: tekanan,
      onChange: setTekanan,
      teks: LABEL_TEKANAN[tekanan],
    },
    {
      id: 'dash-ci-siap',
      label: 'Kesiapan melangkah',
      value: kesiapan,
      onChange: setKesiapan,
      teks: LABEL_KESIAPAN[kesiapan],
    },
  ];

  const langkahBerikutnya = [
    {
      href: '/roadmap',
      judul: 'Roadmap per jalur',
      desc: 'Langkah dan berkas tiap jalur',
      Icon: RouteIcon,
    },
    {
      href: '/simulasi',
      judul: 'Simulasi strategi jalur',
      desc: '3 skenario SNBP, SNBT, Mandiri',
      Icon: Split,
    },
    {
      href: '/bandingkan',
      judul: 'Bandingkan prodi',
      desc: '2–3 prodi berdampingan',
      Icon: GitCompareArrows,
    },
    {
      href: '/rencana-b',
      judul: 'Rencana B',
      desc: 'Prodi cadangan',
      Icon: Lightbulb,
    },
    {
      href: '/halaman-orang-tua',
      judul: 'Halaman orang tua',
      desc: 'Bagikan tautan hanya-baca, bisa dicabut',
      Icon: Users,
    },
  ];

  const adaAnalitik =
    Object.values(profile?.utbk_snbt?.subtes_7 || {}).some((v) => typeof v === 'number') ||
    checkins.length > 0;

  return (
    <section className="ux-fade-up mx-auto flex w-full max-w-[1184px] flex-col gap-6 px-4 pt-8 pb-12 md:px-8">
      {/* Header Bar + Aksi Cepat */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-[30px] leading-tight text-[#123B70] md:text-[34px]">
            Halo, {namaSiswa}
          </h1>
          <p className="mt-1 text-[15px] leading-[22px] text-[#475569]">
            Ini rangkuman persiapanmu hari ini.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/profil"
            className="inline-flex items-center gap-1.5 rounded-[10px] border border-[#CBD5E1] bg-white px-3.5 py-2 font-sans text-[13px] font-semibold text-[#123B70] transition-all duration-200 ease-out active:scale-[0.99] hover:border-[#028DEE] hover:bg-[#E8F4FF]"
          >
            <Pencil className="size-3.5 text-[#0277CF]" aria-hidden />
            <span>Ubah profil</span>
          </Link>
          <Link
            href="/pilih-prodi"
            className="inline-flex items-center gap-1.5 rounded-[10px] border-[1.5px] border-[#028DEE] bg-white px-3.5 py-2 font-sans text-[13px] font-semibold text-[#0277CF] transition-all duration-200 ease-out active:scale-[0.99] hover:bg-[#E8F4FF]"
          >
            <Pencil className="size-3.5" aria-hidden />
            <span>Ubah target prodi</span>
          </Link>
          {user?.role === 'admin' && (
            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 rounded-[10px] bg-[#123B70] px-3.5 py-2 font-sans text-[13px] font-semibold text-white transition-all duration-200 ease-out active:scale-[0.99] hover:bg-[#0D2E59]"
            >
              <ShieldCheck className="size-3.5" aria-hidden />
              <span>Dashboard Admin</span>
            </Link>
          )}
        </div>
      </div>

      <KartuIntiHasil
        kalimat={hasilZona ? inti.kalimat : 'Zona peluangmu belum dihitung.'}
        judulAksi={langkahAktif.judul}
        detail={langkahAktif.detail}
        href={langkahAktif.href}
        label={langkahAktif.label}
        adaHasil={Boolean(hasilZona)}
      />

      {/* Alur 5 langkah */}
      <nav
        aria-labelledby="judul-alur"
        className="rounded-[16px] border border-[#CBD5E1] bg-white p-5 shadow-[0_1px_3px_rgba(18,59,112,0.06)] md:p-6"
      >
        <h2 id="judul-alur" className="text-[17px] leading-[24px] font-bold text-[#123B70]">
          Alur 5 Langkah UniPath
        </h2>
        <p className="mt-0.5 text-[13px] leading-[19px] text-[#475569]">
          Ikuti berurutan. Setiap habis tryout, perbarui nilaimu lalu mulai lagi dari langkah 1.
        </p>
        <ol className="mt-3 flex flex-wrap items-center gap-2">
          {ALUR_LANGKAH.map((item, i) => (
            <li key={item.href} className="flex items-center gap-2">
              <Link
                href={item.href}
                className="inline-flex items-center gap-2 rounded-[10px] border border-[#D5DEE9] bg-[#F7FAFD] py-2 pr-3 pl-2 text-[13px] font-semibold text-[#123B70] transition-all duration-200 ease-out active:scale-[0.99] hover:border-[#028DEE] hover:bg-[#E8F4FF]"
              >
                <span className="grid size-5 shrink-0 place-items-center rounded-full bg-[#0277CF] text-[11px] text-white tabular-nums">
                  {i + 1}
                </span>
                {item.nama}
              </Link>
              <ChevronRight className="size-4 shrink-0 text-[#8E8E8E]" aria-hidden />
            </li>
          ))}
          <li>
            <Link
              href="/profil"
              className="inline-flex items-center gap-2 rounded-[10px] border border-dashed border-[#028DEE] bg-white px-3 py-2 text-[13px] font-semibold text-[#0277CF] transition-all duration-200 ease-out active:scale-[0.99] hover:bg-[#E8F4FF]"
            >
              <RotateCcw className="size-4 shrink-0" aria-hidden />
              Update Nilai
            </Link>
          </li>
        </ol>
      </nav>

      {/* Perkiraan Peluang Terakhir */}
      <article className="flex flex-col justify-between gap-4 rounded-[16px] border border-[#CBD5E1] bg-white p-5 shadow-[0_1px_3px_rgba(18,59,112,0.06)] md:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-[17px] leading-[24px] font-bold text-[#123B70]">
              Perkiraan peluang terakhir
            </h2>
            <p className="mt-1 text-[13px] font-medium text-[#475569]">
              {targetUtama
                ? `Target utama · ${targetUtama.nama_prodi} · ${targetUtama.ptn}`
                : 'Belum ada target prodi'}
            </p>
            <p className="text-[12px] text-[#475569]">
              Perkiraan · Sumber: SNPMB, peminat 2025 dan daya tampung 2026
            </p>
          </div>
          <Link
            href="/hasil"
            className="inline-flex items-center gap-1 text-[13px] font-semibold text-[#0277CF] hover:underline"
          >
            <span>Lihat hasil zona</span>
            <ChevronRight className="size-4" aria-hidden />
          </Link>
        </div>

        {!hasilZona ? (
          <div className="rounded-[12px] border border-dashed border-[#D5DEE9] bg-[#F7FAFD] p-5 text-[14px] text-[#475569]">
            Belum ada perkiraan tersimpan.{' '}
            <Link href="/pilih-prodi" className="font-semibold text-[#0277CF] underline">
              Pilih prodi incaran sekarang
            </Link>
            .
          </div>
        ) : (
          <div className="grid gap-3 md:grid-cols-3">
            {/* SNBP */}
            <div className="relative flex flex-col gap-2 overflow-hidden rounded-[12px] border border-[#D5DEE9] bg-[#F7FAFD] p-4 pl-5">
              <div
                aria-hidden
                className={cn(
                  'absolute inset-y-0 left-0 w-1',
                  getZoneAccentClass(snbpHasil[0]?.zona || 'Data terbatas')
                )}
              />
              <h3 className="text-[15px] font-bold text-[#123B70]">SNBP</h3>
              {snbpHasil.length === 0 ? (
                <p className="text-[13px] text-[#475569]">Belum ada pilihan.</p>
              ) : (
                snbpHasil.slice(0, 2).map((item, i) => (
                  <div key={i} className="space-y-1">
                    <p className="line-clamp-1 text-[13px] text-[#123B70]">
                      {item.nama_prodi} · {item.ptn}
                    </p>
                    <ZoneBadge zona={item.zona || item.status_jalur} />
                  </div>
                ))
              )}
            </div>

            {/* SNBT */}
            <div className="relative flex flex-col gap-2 overflow-hidden rounded-[12px] border border-[#D5DEE9] bg-[#F7FAFD] p-4 pl-5">
              <div
                aria-hidden
                className={cn(
                  'absolute inset-y-0 left-0 w-1',
                  getZoneAccentClass(snbtHasil[0]?.zona || 'Data terbatas')
                )}
              />
              <h3 className="text-[15px] font-bold text-[#123B70]">SNBT</h3>
              {snbtHasil.length === 0 ? (
                <p className="text-[13px] text-[#475569]">Belum ada pilihan.</p>
              ) : (
                snbtHasil.map((item, i) => (
                  <div key={i} className="space-y-1">
                    <p className="line-clamp-1 text-[13px] text-[#123B70]">
                      {item.nama_prodi} · {item.ptn}
                    </p>
                    <ZoneBadge zona={item.zona || item.status_jalur} />
                  </div>
                ))
              )}
            </div>

            {/* Mandiri */}
            <div className="relative flex flex-col gap-2 overflow-hidden rounded-[12px] border border-[#D5DEE9] bg-[#F7FAFD] p-4 pl-5">
              <div aria-hidden className="absolute inset-y-0 left-0 w-1 bg-[#555D6B]" />
              <h3 className="text-[15px] font-bold text-[#123B70]">Mandiri</h3>
              {mandiriHasil.length === 0 ? (
                <p className="text-[13px] text-[#475569]">Belum ada pilihan.</p>
              ) : (
                mandiriHasil.slice(0, 2).map((m, i) => (
                  <div key={i} className="space-y-1">
                    <p className="line-clamp-1 text-[13px] text-[#123B70]">
                      {m.nama_prodi} · {m.ptn}
                    </p>
                    <ZoneBadge zona="Data terbatas" />
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        <div className="flex items-start gap-2.5 rounded-[10px] bg-[#E8F1FA] px-3.5 py-2 text-[12.5px] leading-[18px] text-[#123B70]">
          <Info className="mt-0.5 size-4 shrink-0 text-[#0277CF]" aria-hidden />
          <span>
            Kalau lolos SNBP, kamu tidak bisa ikut SNBT dan Mandiri PTN.
          </span>
        </div>
      </article>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Kartu Progres Target PTN */}
        <article className="flex flex-col justify-between gap-4 rounded-[16px] border border-[#CBD5E1] bg-white p-5 shadow-[0_1px_3px_rgba(18,59,112,0.06)] md:p-6">
          <h2 className="text-[17px] leading-[24px] font-bold text-[#123B70]">
            Progres persiapan
          </h2>

          <div className="flex items-center gap-5">
            <div className="relative size-[108px] shrink-0">
              <svg className="size-full -rotate-90" viewBox="0 0 112 112" aria-hidden>
                <circle
                  cx="56"
                  cy="56"
                  r={ringRadius}
                  fill="none"
                  stroke="#D5DEE9"
                  strokeWidth="10"
                />
                <circle
                  cx="56"
                  cy="56"
                  r={ringRadius}
                  fill="none"
                  stroke="#0277CF"
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={ringCirc}
                  strokeDashoffset={ringOffset}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center leading-tight">
                <span className="text-[22px] font-bold text-[#123B70] tabular-nums">
                  {persenProgres}%
                </span>
                <span className="text-[11px] font-medium text-[#475569]">
                  langkah dasar
                </span>
              </div>
            </div>

            <ul className="flex-1 space-y-2.5 text-[13px]">
              {progresItems.map((item) => (
                <li key={item.label} className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-2 text-[#123B70]">
                    <span
                      className={cn(
                        'size-2 shrink-0 rounded-full',
                        item.selesai ? 'bg-[#0277CF]' : 'bg-[#8E8E8E]'
                      )}
                    />
                    {item.label}
                  </span>
                  {item.selesai ? (
                    <span className="font-semibold text-[#0266B0]">{item.status}</span>
                  ) : (
                    <Link
                      href={item.href}
                      className="font-semibold text-[#475569] underline decoration-[#8E8E8E] underline-offset-2 hover:text-[#0277CF]"
                    >
                      {item.status}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </div>

          <div className="border-t border-[#D5DEE9] pt-3">
            <Link href="/roadmap" className="font-semibold text-[#0277CF] hover:underline">
              Progres roadmap
            </Link>
            <p className="mt-1 text-sm text-[#475569]">
              {roadmapSteps.length > 0
                ? `${jumlahRoadmapSelesai} dari ${roadmapSteps.length} langkah ditandai selesai.`
                : roadmapLoading ? 'Memuat langkah roadmap…' : 'Data langkah roadmap terbatas.'}
            </p>
          </div>
        </article>

        {/* Refleksi Singkat (Check-in Sesudah dengan Slider) */}
        <article className="flex flex-col gap-4 rounded-[16px] border border-[#CBD5E1] bg-white p-5 shadow-[0_1px_3px_rgba(18,59,112,0.06)] md:p-6">
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-[17px] leading-[24px] font-bold text-[#123B70]">
                Refleksi singkat
              </h2>
              <span className="rounded-full bg-[#E8F4FF] px-2.5 py-0.5 text-[12px] font-semibold text-[#0266B0]">
                Sesudah
              </span>
            </div>
            <p className="text-[13px] leading-[19px] text-[#475569]">
              {ciSesudah
                ? 'Catatan terakhirmu setelah melihat peta zona:'
                : 'Setelah melihat peta zonamu, seberapa tenang kamu melangkah sekarang?'}
            </p>
          </div>

          {ciSesudah && !bukaCheckin && (
            <dl className="space-y-2.5 text-[13px]">
              {[
                ['Kejelasan arah', ciSesudah.kejelasan_arah, LABEL_ARAH],
                ['Tekanan pilihan', ciSesudah.tekanan_lingkungan, LABEL_TEKANAN],
                ['Kesiapan melangkah', ciSesudah.kesiapan_memutuskan, LABEL_KESIAPAN],
              ].map(([label, nilai, teks]) => (
                <div key={label} className="flex items-center justify-between gap-2">
                  <dt className="text-[#123B70]">{label}</dt>
                  <dd className="font-semibold text-[#0266B0] tabular-nums">
                    {nilai}/5 · {teks[nilai]}
                  </dd>
                </div>
              ))}
            </dl>
          )}

          {bukaCheckin ? (
            <form onSubmit={simpanCheckinSesudah} className="space-y-3 border-t border-[#D5DEE9] pt-3">
              {sliderRefleksi.map((item) => (
                <div key={item.id} className="space-y-1">
                  <div className="flex items-center justify-between gap-2 text-[12px]">
                    <label htmlFor={item.id} className="font-medium text-[#123B70]">
                      {item.label}
                    </label>
                    <span className="font-semibold text-[#0266B0]">
                      {item.value}/5 · {item.teks}
                    </span>
                  </div>
                  <Slider
                    id={item.id}
                    min={1}
                    max={5}
                    step={1}
                    value={item.value}
                    onChange={item.onChange}
                    ariaLabel={item.label}
                    ariaValueText={`${item.value} dari 5: ${item.teks}`}
                  />
                </div>
              ))}
              {ciMsg && <p className="text-[12px] font-medium text-[#1D7347]">{ciMsg}</p>}
              <div className="flex items-center gap-2 pt-1">
                <button
                  type="submit"
                  disabled={savingCi}
                  className="flex-1 cursor-pointer rounded-[10px] bg-[#0277CF] px-4 py-2 font-sans text-[13px] font-semibold text-white transition-all duration-200 ease-out active:scale-[0.99] hover:bg-[#0266B0] disabled:opacity-60"
                >
                  {savingCi ? 'Menyimpan…' : 'Simpan refleksi'}
                </button>
                <button
                  type="button"
                  onClick={() => setBukaCheckin(false)}
                  className="cursor-pointer rounded-[10px] border border-[#CBD5E1] bg-white px-3 py-2 text-[13px] font-medium text-[#475569] transition-all duration-200 ease-out active:scale-[0.99] hover:text-[#123B70]"
                >
                  Tutup
                </button>
              </div>
            </form>
          ) : (
            <button
              type="button"
              onClick={() => setBukaCheckin(true)}
              className="w-full cursor-pointer rounded-[10px] border-[1.5px] border-[#028DEE] bg-white px-4 py-2.5 font-sans text-[14px] font-semibold text-[#0277CF] transition-all duration-200 ease-out active:scale-[0.99] hover:bg-[#E8F4FF]"
            >
              {ciSesudah ? 'Perbarui refleksi' : 'Isi refleksi sekarang'}
            </button>
          )}
        </article>
      </div>

      {/* Bento Baris 3: Radar 7 Subtes (7) & Tren Check-in (5) */}
      {adaAnalitik && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <p className="text-[14px] leading-[21px] text-[#475569] lg:col-span-12">
            Cek subtes yang perlu kamu latih dan perubahan perasaanmu sejauh ini.
          </p>
          <div className="lg:col-span-7">
            <RadarSubtesUtbk subtes7={profile?.utbk_snbt?.subtes_7} />
          </div>
          <div className="lg:col-span-5">
            <CheckinTrendChart checkins={checkins} />
          </div>
        </div>
      )}

      {/* Kartu Arahan Pathy & Insight */}
      <article className="flex flex-col justify-between gap-4 rounded-[16px] border border-[#CBD5E1] bg-white p-5 shadow-[0_1px_3px_rgba(18,59,112,0.06)] md:p-6">
        <div className="flex flex-col items-start gap-3 rounded-[12px] border border-[#F5B731]/70 bg-[#FFF7DF] px-4 py-3">
          <div className="flex min-w-0 items-center gap-3">
            <Image
              src="/images/pathy/ikon-semangat.svg"
              alt="Maskot Pathy UniPath"
              width={253}
              height={232}
              unoptimized
              className="h-12 w-auto shrink-0"
            />
            <div className="min-w-0">
              <p className="text-[14px] font-bold text-[#123B70] dark:text-[#123B70]">
                Semangat, {namaSiswa}!
              </p>
              <p className="text-[13px] leading-[19px] text-[#475569] dark:text-[#475569]">
                {hasilZona
                  ? 'Perkiraan zonamu sudah tersimpan. Lanjut ke roadmap atau coba simulasi.'
                  : 'Isi nilai dan pilih sampai 6 prodi untuk melihat perkiraan zonamu.'}
              </p>
            </div>
          </div>
          <Link
            href="/konsul"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-[10px] border-[1.5px] border-[#028DEE] bg-white px-3.5 py-2 font-sans text-[13px] font-semibold text-[#0277CF] transition-all duration-200 ease-out active:scale-[0.99] hover:bg-[#E8F4FF]"
          >
            <Sparkles className="size-3.5" aria-hidden />
            <span>Tanya Bot Konsul</span>
          </Link>
        </div>

        <ul className="space-y-2.5 text-[13.5px] leading-[20px] text-[#123B70]">
          <li className="flex items-start gap-2.5">
            <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-[8px] bg-[#E6F4EC] text-[#1D7347]">
              <TrendingUp className="size-3.5" aria-hidden />
            </span>
            <span>
              {targetUtama
                ? `Target utamamu: ${targetUtama.nama_prodi} · ${targetUtama.ptn}. Habis tryout? Perbarui skormu.`
                : 'Pilih sampai 6 prodi incaran untuk melihat perkiraan zonanya.'}
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-[8px] bg-[#FDEEE4] text-[#A84B14]">
              <AlertTriangle className="size-3.5" aria-hidden />
            </span>
            <span>
              Simpan minimal 1 prodi zona Aman atau Realistis di Rencana B sebagai cadangan.
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-[8px] bg-[#E8F4FF] text-[#0277CF]">
              <CalendarClock className="size-3.5" aria-hidden />
            </span>
            <span>
              Cek jadwal dan berkas tiap jalur di Roadmap.
            </span>
          </li>
        </ul>
      </article>
      {/* Pintasan siswa */}
      <div className="space-y-3">
        <h2 className="text-[17px] leading-[24px] font-bold text-[#123B70]">
          Strategi dan berbagi
        </h2>
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {langkahBerikutnya.map((item) => {
            const { Icon } = item;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="ux-hover-lift flex items-center gap-3 rounded-[16px] border border-[#CBD5E1] bg-white p-4 shadow-[0_1px_3px_rgba(18,59,112,0.06)] active:scale-[0.99] hover:border-[#028DEE]"
              >
                <span className="grid size-10 shrink-0 place-items-center rounded-[10px] bg-[#E8F4FF] text-[#0277CF]">
                  <Icon className="size-5" aria-hidden />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[14.5px] leading-[20px] font-semibold text-[#123B70]">
                    {item.judul}
                  </p>
                  <p className="mt-0.5 text-[13px] leading-[18px] text-[#475569]">
                    {item.desc}
                  </p>
                </div>
                <ChevronRight className="size-[18px] shrink-0 text-[#475569]" aria-hidden />
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
