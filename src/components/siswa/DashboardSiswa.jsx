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
  Route as RouteIcon,
  ShieldCheck,
  Sparkles,
  Split,
  TrendingUp,
  Users,
} from 'lucide-react';
import ZoneBadge, { getZoneAccentClass } from '@/components/siswa/ZoneBadge';
import CheckinTrendChart from '@/components/siswa/CheckinTrendChart';
import RadarSubtesUtbk from '@/components/siswa/RadarSubtesUtbk';
import { cn } from '@/lib/utils';

const SKALA = [1, 2, 3, 4, 5];

export default function DashboardSiswa() {
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [portfolio, setPortfolio] = useState(null);
  const [checkins, setCheckins] = useState([]);

  const [bukaCheckin, setBukaCheckin] = useState(false);
  const [arah, setArah] = useState(4);
  const [tekanan, setTekanan] = useState(2);
  const [kesiapan, setKesiapan] = useState(4);
  const [savingCi, setSavingCi] = useState(false);
  const [ciMsg, setCiMsg] = useState('');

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

  if (loading) {
    return (
      <section className="mx-auto w-full max-w-[1120px] space-y-4 px-4 py-10 md:px-8 xl:px-0" aria-busy="true">
        <div className="h-24 animate-pulse rounded-[16px] bg-white" />
        <div className="h-56 animate-pulse rounded-[12px] border border-[#D5DEE9] bg-white" />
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
  const portofolioSiap = Boolean(hasilZona);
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
    snbpHasil[0] || snbtHasil[0] || portfolio?.pilihan_snbp?.[0] || portfolio?.pilihan_snbt?.[0];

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
      href: '/pengaturan#orang-tua',
      judul: 'Halaman orang tua',
      desc: 'Bagikan tautan hanya-baca, bisa dicabut',
      Icon: Users,
    },
  ];

  return (
    <section className="ux-fade-up mx-auto flex w-full max-w-[1120px] flex-col gap-6 px-4 pt-10 pb-12 md:px-8 xl:px-0">
      {/* Greeting Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-6">
          <h1 className="font-heading text-[32px] leading-tight text-[#123B70] md:text-[36px]">
            Halo, {namaSiswa}
          </h1>
          <p className="text-[15px] leading-[22px] text-[#6B6B6B]">
            Ini hasil terakhirmu. Pelan-pelan saja.
          </p>
        </div>
        {user?.role === 'admin' && (
          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 rounded-[10px] border-[1.5px] border-[#028DEE] bg-white px-4 py-2 font-heading text-[14px] font-semibold text-[#0277CF] hover:bg-[#E8F4FF]"
          >
            <ShieldCheck className="size-4" aria-hidden />
            <span>Dashboard Admin</span>
          </Link>
        )}
      </div>

      {/* Warm Pathy Banner */}
      <div className="flex items-center gap-4 rounded-[16px] border border-[#F5B731] bg-[#FFF4D6] px-4 py-3">
        <Image
          src="/images/maskot-burung.svg"
          alt="Maskot Pathy UniPath"
          width={76}
          height={84}
          unoptimized
          className="h-20 w-auto shrink-0"
        />
        <div className="min-w-0 space-y-0.5 text-[#123B70]">
          <p className="text-[18px] leading-snug font-semibold">
            Semangat, {namaSiswa}!
          </p>
          <p className="text-[14px] leading-[1.5]">
            {hasilZona
              ? 'Semua perkiraanmu tersimpan rapi. Cek roadmap dan simulasi untuk mematangkan langkahmu.'
              : 'Lengkapi profil nilai dan pilih prodi incaranmu untuk melihat perkiraan zona SNBP, SNBT, dan Mandiri.'}
          </p>
        </div>
      </div>

      {/* Progres & Insight AI Row */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[400px_1fr]">
        {/* Kartu progres target */}
        <div className="flex flex-col gap-4 rounded-[12px] border border-[#D9E3EF] bg-white p-5">
          <div>
            <h2 className="text-[16px] font-semibold text-[#123B70]">
              Progres target PTN
            </h2>
            <p className="text-[13px] text-[#475569]">
              {targetUtama
                ? `${targetUtama.nama_prodi} · ${targetUtama.ptn}`
                : 'Belum ada target prodi'}
            </p>
          </div>

          <div className="flex items-center gap-5">
            <div className="relative size-[112px] shrink-0">
              <svg className="size-full -rotate-90" viewBox="0 0 112 112" aria-hidden>
                <circle
                  cx="56"
                  cy="56"
                  r={ringRadius}
                  fill="none"
                  stroke="#E8F4FF"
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
                <span className="text-[24px] font-bold text-[#123B70] tabular-nums">
                  {persenProgres}%
                </span>
                <span className="text-[11px] font-medium text-[#475569]">
                  siap daftar
                </span>
              </div>
            </div>

            <ul className="flex-1 space-y-2.5 text-[13px]">
              <li className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-2 text-[#123B70]">
                  <span
                    className={cn(
                      'size-2 shrink-0 rounded-full',
                      profilLengkap ? 'bg-[#0277CF]' : 'bg-[#CBD5E1]'
                    )}
                  />
                  Profil &amp; nilai
                </span>
                <span className={cn('font-semibold', profilLengkap ? 'text-[#0266B0]' : 'text-[#6B6B6B]')}>
                  {profilLengkap ? 'Lengkap' : 'Belum'}
                </span>
              </li>
              <li className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-2 text-[#123B70]">
                  <span
                    className={cn(
                      'size-2 shrink-0 rounded-full',
                      targetCount > 0 ? 'bg-[#0277CF]' : 'bg-[#CBD5E1]'
                    )}
                  />
                  Target prodi
                </span>
                <span className={cn('font-semibold', targetCount > 0 ? 'text-[#0266B0]' : 'text-[#6B6B6B]')}>
                  {targetCount} prodi
                </span>
              </li>
              <li className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-2 text-[#123B70]">
                  <span
                    className={cn(
                      'size-2 shrink-0 rounded-full',
                      portofolioSiap ? 'bg-[#0277CF]' : 'bg-[#CBD5E1]'
                    )}
                  />
                  Portofolio pilihan
                </span>
                <span className="font-semibold text-[#123B70]">
                  {portofolioSiap ? 'Tersimpan' : '0/1'}
                </span>
              </li>
              <li className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-2 text-[#123B70]">
                  <span
                    className={cn(
                      'size-2 shrink-0 rounded-full',
                      checkins.length > 0 ? 'bg-[#0277CF]' : 'bg-[#CBD5E1]'
                    )}
                  />
                  Check-in refleksi
                </span>
                <span className="font-semibold text-[#123B70]">
                  {checkins.length > 0 ? `${checkins.length}x` : '0/1'}
                </span>
              </li>
            </ul>
          </div>
        </div>

        {/* Kartu Insight AI */}
        <div className="flex flex-col gap-4 rounded-[12px] border border-[#D9E3EF] bg-white p-5">
          <div className="flex items-center gap-2.5">
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-[#E8F4FF] text-[#0277CF]">
              <Sparkles className="size-[18px]" aria-hidden />
            </span>
            <div>
              <h2 className="text-[16px] font-semibold text-[#123B70]">
                Insight AI
              </h2>
              <p className="text-[12px] text-[#475569]">
                Perkiraan dari profil &amp; aturan resmi SNPMB 2026
              </p>
            </div>
          </div>

          <ul className="space-y-3 text-[14px] leading-[1.5] text-[#123B70]">
            <li className="flex items-start gap-2.5">
              <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-[8px] bg-[#E6F4EC] text-[#1D7347]">
                <TrendingUp className="size-4" aria-hidden />
              </span>
              <span>
                {targetUtama
                  ? `Fokus target utamamu: ${targetUtama.nama_prodi} · ${targetUtama.ptn}. Perbarui nilai bila ada skor tryout baru.`
                  : 'Pilih hingga 6 prodi incaran agar sistem menghitung zonamu di SNBP, SNBT, dan Mandiri.'}
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-[8px] bg-[#FDEEE4] text-[#A84B14]">
                <AlertTriangle className="size-4" aria-hidden />
              </span>
              <span>
                Siapkan minimal 1 pilihan berzona Realistis/Aman di Rencana B agar strategimu tetap tenang.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-[8px] bg-[#E8F4FF] text-[#0277CF]">
                <CalendarClock className="size-4" aria-hidden />
              </span>
              <span>
                Cek daftar berkas wajib dan jadwal SNBP/SNBT/Mandiri di halaman Roadmap 71 langkah.
              </span>
            </li>
          </ul>

          <Link
            href="/konsul"
            className="mt-auto inline-flex w-full items-center justify-center gap-2 rounded-[10px] sm:w-fit border-[1.5px] border-[#028DEE] bg-white px-5 py-2.5 font-heading text-[15px] font-semibold text-[#0277CF] transition-colors hover:bg-[#E8F4FF]"
          >
            <Sparkles className="size-4" aria-hidden />
            <span>Tanya Bot Konsul</span>
          </Link>
        </div>
      </div>

      {/* Check-in sesudah card */}
      <div className="rounded-[10px] border border-[#D5DEE9] bg-[#E8F4FF] p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-[17px] leading-[24px] font-bold text-[#123B70]">
              Gimana perasaanmu sekarang?
            </h2>
            <p className="text-[13px] leading-[18px] text-[#6B6B6B]">
              {ciSesudah
                ? `Check-in sesudah tercatat: Arah ${ciSesudah.kejelasan_arah}/5 · Tekanan ${ciSesudah.tekanan_lingkungan}/5 · Siap ${ciSesudah.kesiapan_memutuskan}/5.`
                : 'Check-in sesudah: 3 pertanyaan, sekali, boleh diulang.'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setBukaCheckin((v) => !v)}
            className="w-full cursor-pointer rounded-[10px] border-[1.5px] border-[#028DEE] bg-white px-5 py-2.5 font-heading text-[15px] font-semibold text-[#0277CF] transition-colors hover:bg-[#F7FAFD] sm:w-auto"
          >
            {bukaCheckin ? 'Tutup form' : 'Isi check-in'}
          </button>
        </div>

        {bukaCheckin && (
          <form onSubmit={simpanCheckinSesudah} className="mt-4 space-y-3 border-t border-[#D5DEE9] pt-4 text-[13px]">
            <div className="grid gap-3 sm:grid-cols-3">
              <label className="flex flex-col gap-1 font-medium text-[#123B70]">
                <span>Kejelasan arah (1–5)</span>
                <select
                  value={arah}
                  onChange={(e) => setArah(Number(e.target.value))}
                  className="h-10 rounded-[10px] border border-[#8E8E8E] bg-white px-3 text-[#123B70]"
                >
                  {SKALA.map((n) => (
                    <option key={n} value={n}>{n}</option>
                  ))}
                </select>
              </label>
              <label className="flex flex-col gap-1 font-medium text-[#123B70]">
                <span>Tekanan pilihan (1–5)</span>
                <select
                  value={tekanan}
                  onChange={(e) => setTekanan(Number(e.target.value))}
                  className="h-10 rounded-[10px] border border-[#8E8E8E] bg-white px-3 text-[#123B70]"
                >
                  {SKALA.map((n) => (
                    <option key={n} value={n}>{n}</option>
                  ))}
                </select>
              </label>
              <label className="flex flex-col gap-1 font-medium text-[#123B70]">
                <span>Kesiapan melangkah (1–5)</span>
                <select
                  value={kesiapan}
                  onChange={(e) => setKesiapan(Number(e.target.value))}
                  className="h-10 rounded-[10px] border border-[#8E8E8E] bg-white px-3 text-[#123B70]"
                >
                  {SKALA.map((n) => (
                    <option key={n} value={n}>{n}</option>
                  ))}
                </select>
              </label>
            </div>
            {ciMsg && <p className="font-medium text-[#1D7347]">{ciMsg}</p>}
            <button
              type="submit"
              disabled={savingCi}
              className="cursor-pointer rounded-[10px] bg-[#0277CF] px-5 py-2.5 font-heading text-[14px] font-semibold text-white hover:bg-[#0266B0] disabled:opacity-60"
            >
              {savingCi ? 'Menyimpan…' : 'Simpan check-in sesudah'}
            </button>
          </form>
        )}
      </div>

      {/* Visualisasi Analitik Nyata (Radar 7 Subtes & Tren Check-in) */}
      {(Object.values(profile?.utbk_snbt?.subtes_7 || {}).some((v) => typeof v === 'number') ||
        checkins.length > 0) && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <RadarSubtesUtbk subtes7={profile?.utbk_snbt?.subtes_7} />
          <CheckinTrendChart checkins={checkins} />
        </div>
      )}

      {/* Hasil terakhir 3 kolom */}
      <div className="space-y-4">
        <h2 className="text-[17px] leading-[24px] font-bold text-[#123B70]">
          Hasil terakhir
        </h2>

        {!hasilZona ? (
          <div className="rounded-[10px] border border-[#D5DEE9] bg-white p-5 text-[14px] text-[#6B6B6B]">
            Belum ada hasil simulasi tersimpan.{' '}
            <Link href="/pilih-prodi" className="font-semibold text-[#0277CF] underline">
              Pilih prodi sekarang
            </Link>
            .
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-3">
            {/* SNBP */}
            <article className="relative flex flex-col gap-2 overflow-hidden rounded-[10px] border border-[#D5DEE9] bg-white p-5 pl-6">
              <div
                aria-hidden
                className={cn(
                  'absolute inset-y-0 left-0 w-1',
                  getZoneAccentClass(snbpHasil[0]?.zona || 'Data terbatas')
                )}
              />
              <h3 className="text-[17px] font-bold text-[#123B70]">SNBP</h3>
              {snbpHasil.length === 0 ? (
                <p className="text-[13px] text-[#6B6B6B]">Belum ada pilihan SNBP.</p>
              ) : (
                snbpHasil.slice(0, 2).map((item, i) => (
                  <div key={i} className="space-y-1">
                    <p className="text-[13px] text-[#123B70]">
                      {item.nama_prodi} · {item.ptn}
                    </p>
                    <ZoneBadge zona={item.zona || item.status_jalur} />
                  </div>
                ))
              )}
            </article>

            {/* SNBT */}
            <article className="relative flex flex-col gap-2 overflow-hidden rounded-[10px] border border-[#D5DEE9] bg-white p-5 pl-6">
              <div
                aria-hidden
                className={cn(
                  'absolute inset-y-0 left-0 w-1',
                  getZoneAccentClass(snbtHasil[0]?.zona || 'Data terbatas')
                )}
              />
              <h3 className="text-[17px] font-bold text-[#123B70]">SNBT</h3>
              {snbtHasil.length === 0 ? (
                <p className="text-[13px] text-[#6B6B6B]">Belum ada pilihan SNBT.</p>
              ) : (
                snbtHasil.slice(0, 2).map((item, i) => (
                  <div key={i} className="space-y-1">
                    <p className="text-[13px] text-[#123B70]">
                      {item.nama_prodi} · {item.ptn}
                    </p>
                    <ZoneBadge zona={item.zona || item.status_jalur} />
                  </div>
                ))
              )}
            </article>

            {/* Mandiri */}
            <article className="relative flex flex-col gap-2 overflow-hidden rounded-[10px] border border-[#D5DEE9] bg-white p-5 pl-6">
              <div aria-hidden className="absolute inset-y-0 left-0 w-1 bg-[#555D6B]" />
              <h3 className="text-[17px] font-bold text-[#123B70]">Mandiri</h3>
              {mandiriHasil.length === 0 ? (
                <p className="text-[13px] text-[#6B6B6B]">Belum ada pilihan Mandiri.</p>
              ) : (
                mandiriHasil.slice(0, 2).map((m, i) => (
                  <div key={i} className="space-y-1">
                    <p className="text-[13px] text-[#123B70]">
                      {m.nama_prodi} · {m.ptn}
                    </p>
                    <ZoneBadge zona="Data terbatas" />
                  </div>
                ))
              )}
            </article>
          </div>
        )}

        <div className="flex items-start gap-3 rounded-[10px] bg-[#D5DEE9] px-3 py-2 text-[13px] leading-[18px] text-[#123B70]">
          <Info className="mt-0.5 size-4 shrink-0 text-[#0277CF]" aria-hidden />
          <span>
            Peringatan aturan: lulus SNBP berarti tidak bisa ikut SNBT dan Mandiri.
          </span>
        </div>

        <p className="text-[13px] leading-[18px] text-[#6B6B6B]">
          Perkiraan kasar · Sumber: SNPMB 2025 · referensi seleksi 2026
        </p>
      </div>

      {/* Langkah berikutnya */}
      <div className="space-y-4">
        <h2 className="text-[17px] leading-[24px] font-bold text-[#123B70]">
          Langkah berikutnya
        </h2>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {langkahBerikutnya.map((item) => {
            const { Icon } = item;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="ux-hover-lift flex items-center gap-3 rounded-[10px] border border-[#D5DEE9] bg-white p-5 transition-colors hover:border-[#028DEE]"
              >
                <span className="grid size-10 shrink-0 place-items-center rounded-[10px] bg-[#E8F4FF] text-[#0277CF]">
                  <Icon className="size-5" aria-hidden />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[15px] leading-[20px] font-semibold text-[#123B70]">
                    {item.judul}
                  </p>
                  <p className="mt-0.5 text-[13px] leading-[18px] text-[#6B6B6B]">
                    {item.desc}
                  </p>
                </div>
                <ChevronRight className="size-[18px] shrink-0 text-[#6B6B6B]" aria-hidden />
              </Link>
            );
          })}
        </div>
      </div>

      {/* Tombol Edit bawah */}
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
        <Link
          href="/pilih-prodi"
          className="inline-flex w-full items-center justify-center gap-2 rounded-[10px] border-[1.5px] border-[#028DEE] bg-white px-5 py-3 font-heading text-[15px] font-semibold text-[#0277CF] transition-colors hover:bg-[#E8F4FF] sm:w-auto"
        >
          <Pencil className="size-4" aria-hidden />
          <span>Ubah target prodi</span>
        </Link>
        <Link
          href="/profil"
          className="inline-flex w-full items-center justify-center gap-2 rounded-[10px] border-[1.5px] border-[#028DEE] bg-white px-5 py-3 font-heading text-[15px] font-semibold text-[#0277CF] transition-colors hover:bg-[#E8F4FF] sm:w-auto"
        >
          <Pencil className="size-4" aria-hidden />
          <span>Ubah profil</span>
        </Link>
      </div>
    </section>
  );
}
