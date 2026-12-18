'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowRight,
  CheckCircle2,
  Lock,
  Pencil,
  RotateCcw,
  ShieldAlert,
  Unlock,
} from 'lucide-react';
import AlurLanjutBar from '@/components/siswa/AlurLanjutBar';
import { useSiswaData } from '@/components/siswa/SiswaDataProvider';
import ZoneBadge from '@/components/siswa/ZoneBadge';
import { cn } from '@/lib/utils';

export default function SimulasiStrategiView() {
  const router = useRouter();
  const { loading, unauthorized, portfolio } = useSiswaData();
  const hasilZona = portfolio?.hasil_zona;
  const snbpTerbuka = hasilZona?.gerbang?.snbp?.terbuka !== false;
  const [pilihLolosSnbp, setPilihLolosSnbp] = useState(true);
  // Jalur SNBP yang tertutup tidak bisa disimulasikan lolos.
  const simulasiLolosSnbp = snbpTerbuka && pilihLolosSnbp;
  const [pilihLolosSnbt, setSimulasiLolosSnbt] = useState(false);
  const gerbang = hasilZona?.gerbang;
  const snbtTerkunci = gerbang?.snbt?.terbuka === false || simulasiLolosSnbp;
  const simulasiLolosSnbt = !snbtTerkunci && pilihLolosSnbt;
  const mandiriTerkunci = gerbang?.mandiri?.terbuka === false || simulasiLolosSnbp || simulasiLolosSnbt;

  useEffect(() => {
    if (unauthorized) {
      router.push('/masuk?next=/simulasi');
    }
  }, [unauthorized, router]);

  async function toggleSimulasi(nilaiBaru) {
    setPilihLolosSnbp(nilaiBaru);
    if (nilaiBaru) {
      setSimulasiLolosSnbt(false);
    }
    // Zona yang tampil selalu dari portofolio tersimpan; panggilan ini hanya mencatat pemakaian simulasi.
    if (!portfolio || !nilaiBaru || !snbpTerbuka) return;
    const toItem = (p) => ({
      kode_prodi: p.kode_prodi || undefined,
      ptn: p.ptn,
      nama_prodi: p.nama_prodi,
      jenjang: p.jenjang || 'S1',
    });
    await fetch('/api/zone/calculate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        pilihan_snbp: (portfolio.pilihan_snbp || []).map(toItem),
        pilihan_snbt: (portfolio.pilihan_snbt || []).map(toItem),
        pilihan_mandiri: (portfolio.pilihan_mandiri || []).map(toItem),
        simulasi_lolos_snbp: true,
      }),
    }).catch(() => null);
  }

  function resetSkenario() {
    setSimulasiLolosSnbt(false);
    toggleSimulasi(true);
  }

  if (loading) {
    return (
      <section className="mx-auto w-full max-w-[1120px] space-y-4 px-4 py-10 md:px-8 xl:px-0" aria-busy="true">
        <div className="h-28 animate-pulse rounded-[16px] border border-[#DCE6F2] bg-white" />
        <div className="grid gap-4 lg:grid-cols-12">
          <div className="h-48 animate-pulse rounded-[16px] border border-[#DCE6F2] bg-white lg:col-span-4" />
          <div className="h-48 animate-pulse rounded-[16px] border border-[#DCE6F2] bg-white lg:col-span-4" />
          <div className="h-48 animate-pulse rounded-[16px] border border-[#DCE6F2] bg-white lg:col-span-4" />
        </div>
      </section>
    );
  }

  // Urutan sama dengan Dashboard dan Hasil Zona: hasil zona dulu, pilihan mentah sebagai cadangan.
  const snbpUtama = hasilZona?.hasil?.snbp?.[0] || portfolio?.pilihan_snbp?.[0];
  const snbtHasil = hasilZona?.hasil?.snbt || [];
  const snbtPilihan = snbtHasil.length > 0 ? snbtHasil : portfolio?.pilihan_snbt || [];
  const snbtNama = snbtPilihan.map((p) => `${p.nama_prodi} · ${p.ptn}`).join(', ');
  const mandiriUtama = hasilZona?.hasil?.mandiri?.[0] || portfolio?.pilihan_mandiri?.[0];
  const snbpZona = snbpTerbuka
    ? snbpUtama?.zona || snbpUtama?.status_jalur || 'Data terbatas'
    : 'Tertutup';

  const outcome = simulasiLolosSnbp || gerbang?.mandiri?.terbuka === false
    ? {
        judul: 'Fokus amankan kursi SNBP',
        jalurTujuan: snbpUtama ? `${snbpUtama.nama_prodi} · ${snbpUtama.ptn}` : 'Target utama SNBP',
        jalurTerkunci: 'UTBK-SNBT dan Mandiri PTN tertutup otomatis',
        saranLabel: 'Buka roadmap daftar ulang SNBP',
        saranHref: '/roadmap',
        rekomendasi: 'Pastikan pilihan SNBP benar-benar prodi yang siap kamu ambil karena kesempatan jalur lain otomatis tertutup setelah lulus.',
      }
    : simulasiLolosSnbt
      ? {
          judul: 'Lolos & registrasi UTBK-SNBT',
          jalurTujuan: snbtNama
            ? `${snbtPilihan.length > 1 ? 'Salah satu dari: ' : ''}${snbtNama}`
            : 'Target utama SNBT',
          jalurTerkunci: 'Mandiri UNUD & Undiksha tertutup setelah daftar ulang SNBT',
          saranLabel: 'Cek berkas registrasi SNBT',
          saranHref: '/roadmap',
          rekomendasi: 'Siapkan berkas verifikasi tepat waktu agar status kelulusan SNBT di kampus tujuan berjalan lancar.',
        }
      : {
          judul: 'Babak 3: Jalur Mandiri terbuka',
          jalurTujuan: mandiriUtama
            ? `${mandiriUtama.nama_prodi} · ${mandiriUtama.ptn}`
            : 'UNUD / Undiksha / PNB Mandiri',
          jalurTerkunci: 'Tidak ada — semua skema Mandiri bisa diikuti',
          saranLabel: 'Pilih Rencana B cadangan',
          saranHref: '/rencana-b',
          rekomendasi: 'Gunakan nilai skor UTBK atau jalur tulis masing-masing PTN serta siapkan prodi Rencana B agar tetap tenang.',
        };

  const aturanMain = [
    {
      no: 1,
      aktif: simulasiLolosSnbp,
      judul: 'Jika lolos SNBP',
      isi: `Perjalanan selesai di ${snbpUtama ? `${snbpUtama.nama_prodi} · ${snbpUtama.ptn}` : 'prodi pilihan SNBP'}. SNBT dan Mandiri otomatis tertutup tahun ini.`,
      badge: 'SNBT & Mandiri terkunci',
      tone: 'danger',
    },
    {
      no: 2,
      aktif: !snbtTerkunci,
      judul: 'Jika belum lolos SNBP',
      isi: gerbang?.snbt?.alasan || `Kamu lanjut ke Babak 2 (UTBK-SNBT): ${snbtNama || 'pilihan SNBT kamu'}.`,
      badge: snbtTerkunci ? 'Babak 2 tertutup' : 'Babak 2 terbuka',
      tone: 'success',
    },
    {
      no: 3,
      aktif: !simulasiLolosSnbp && simulasiLolosSnbt,
      judul: 'Jika lolos SNBT & daftar ulang',
      isi: 'Di UNUD dan Undiksha, peserta yang sudah registrasi ulang SNBT tidak bisa ikut seleksi Mandiri.',
      badge: 'Mandiri PTN terkunci',
      tone: 'danger',
    },
    {
      no: 4,
      aktif: !mandiriTerkunci,
      judul: 'Jika belum lolos SNBT',
      isi: `Masuk ke Babak 3 (Mandiri): ${mandiriUtama ? `${mandiriUtama.nama_prodi} · ${mandiriUtama.ptn}` : 'UNUD / Undiksha / PNB'} (data terbatas).`,
      badge: mandiriTerkunci ? 'Jalur terakhir tertutup' : 'Jalur terakhir terbuka',
      tone: 'neutral',
    },
  ];

  return (
    <section className="ux-fade-up mx-auto flex w-full max-w-[1120px] flex-col gap-5 px-4 pt-8 pb-12 md:px-8 xl:px-0">
      {/* Header + Reset */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-[30px] leading-tight text-[#123B70] md:text-[34px]">
            Simulasi strategi <span className="text-[#028DEE]">jalur</span>
          </h1>
          <p className="mt-1.5 max-w-[760px] text-[15px] leading-[22px] text-[#475569]">
            Uji skenario kelulusanmu dari Babak 1 sampai Babak 3 untuk melihat jalur mana yang langsung terbuka atau terkunci otomatis sesuai aturan SNPMB 2027.
          </p>
        </div>

        <button
          type="button"
          onClick={resetSkenario}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-[10px] border border-[#DCE6F2] bg-white px-3.5 py-2 font-sans text-[13px] font-semibold text-[#123B70] transition-colors hover:border-[#028DEE] hover:bg-[#E8F4FF]"
        >
          <RotateCcw className="size-3.5 text-[#0277CF]" aria-hidden />
          <span>Reset skenario</span>
        </button>
      </div>

      {/* Pathy Briefing */}
      <div className="flex items-center gap-4 rounded-[16px] border border-[#9CCBF2] bg-[#E8F4FF] px-4 py-3">
        <Image
          src="/images/pathy/ikon-bawa-peta.svg"
          alt="Maskot Pathy UniPath"
          width={186}
          height={228}
          unoptimized
          className="h-12 w-auto shrink-0"
        />
        <div className="min-w-0">
          <p className="text-[12px] font-semibold text-[#0266B0]">Panduan Pathy</p>
          <p className="mt-0.5 text-[13.5px] leading-[20px] text-[#123B70]">
            Klik tombol di tiap babak untuk melihat dampaknya ke jalur berikutnya. Semua hasil tetap perkiraan dari data publik SNPMB &amp; PTN.
          </p>
        </div>
      </div>

      {/* Papan Keputusan 3 Babak */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Babak 1: SNBP */}
        <article className="flex flex-col justify-between gap-4 rounded-[16px] border-2 border-[#0277CF] bg-white p-5 lg:col-span-4">
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[12px] font-bold tracking-wide text-[#0266B0] uppercase">
                Babak 1 · SNBP
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#E8F4FF] px-2.5 py-0.5 text-[11px] font-semibold text-[#0266B0]">
                {snbpTerbuka ? (
                  <Unlock className="size-3" aria-hidden />
                ) : (
                  <Lock className="size-3" aria-hidden />
                )}
                <span>{snbpTerbuka ? 'Mulai di sini' : 'Tertutup'}</span>
              </span>
            </div>

            <h2 className="text-[17px] leading-[24px] font-bold text-[#123B70]">
              {snbpUtama ? `${snbpUtama.nama_prodi} · ${snbpUtama.ptn}` : 'Belum ada pilihan SNBP'}
            </h2>
            <div className="flex flex-wrap items-center gap-2">
              <ZoneBadge zona={snbpZona} />
              <span className="text-[12px] text-[#64748B]">Maks. 2 pilihan</span>
            </div>
            {!snbpTerbuka && (
              <p className="text-[12.5px] leading-[18px] text-[#475569]">
                {hasilZona.gerbang.snbp.alasan} Simulasi dimulai dari SNBT.
              </p>
            )}
          </div>

          <div className="space-y-2 border-t border-[#EDF0F3] pt-3">
            <p className="text-[12px] font-medium text-[#475569]">Pilih hasil Babak 1:</p>
            <div className="grid grid-cols-2 gap-2" role="group" aria-label="Pilihan hasil Babak 1 SNBP">
              <button
                type="button"
                aria-pressed={simulasiLolosSnbp}
                disabled={!snbpTerbuka}
                onClick={() => toggleSimulasi(true)}
                className={cn(
                  'cursor-pointer rounded-[10px] border px-3 py-2 text-[12.5px] font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50',
                  simulasiLolosSnbp
                    ? 'border-[#0277CF] bg-[#0277CF] text-white'
                    : 'border-[#DCE6F2] bg-[#F7FAFD] text-[#123B70] hover:border-[#028DEE]'
                )}
              >
                Lolos SNBP
              </button>
              <button
                type="button"
                aria-pressed={!simulasiLolosSnbp}
                onClick={() => toggleSimulasi(false)}
                className={cn(
                  'cursor-pointer rounded-[10px] border px-3 py-2 text-[12.5px] font-semibold transition-colors',
                  !simulasiLolosSnbp
                    ? 'border-[#0277CF] bg-[#0277CF] text-white'
                    : 'border-[#DCE6F2] bg-[#F7FAFD] text-[#123B70] hover:border-[#028DEE]'
                )}
              >
                Belum lolos
              </button>
            </div>
          </div>
        </article>

        {/* Babak 2: UTBK-SNBT */}
        <article
          className={cn(
            'flex flex-col justify-between gap-4 rounded-[16px] p-5 transition-colors lg:col-span-4',
            snbtTerkunci
              ? 'border border-dashed border-[#CBD5E1] bg-[#F8FAFC] dark:border-[#355172] dark:bg-[#0b192e]'
              : 'border-2 border-[#0277CF] bg-white'
          )}
        >
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[12px] font-bold tracking-wide text-[#475569] uppercase">
                Babak 2 · UTBK-SNBT
              </span>
              {snbtTerkunci ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#F8E9E6] px-2.5 py-0.5 text-[11px] font-semibold text-[#934B3C]">
                  <Lock className="size-3" aria-hidden />
                  <span>Terkunci otomatis</span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#E4F3EA] px-2.5 py-0.5 text-[11px] font-semibold text-[#1D7347]">
                  <CheckCircle2 className="size-3" aria-hidden />
                  <span>Babak aktif</span>
                </span>
              )}
            </div>

            {snbtPilihan.length === 0 ? (
              <h2 className="text-[17px] leading-[24px] font-bold text-[#123B70]">Belum ada pilihan SNBT</h2>
            ) : (
              <ul className="space-y-2.5">
                {snbtPilihan.map((p) => (
                  <li key={p.kode_prodi || `${p.ptn}-${p.nama_prodi}`} className="space-y-1">
                    <h2 className="text-[17px] leading-[24px] font-bold text-[#123B70]">
                      {p.nama_prodi} · {p.ptn}
                    </h2>
                    <ZoneBadge zona={p.zona || p.status_jalur || 'Data terbatas'} />
                  </li>
                ))}
              </ul>
            )}
            <p className="text-[12px] text-[#64748B]">{snbtPilihan.length} dari maks. 4 pilihan</p>
          </div>

          {snbtTerkunci ? (
            <div className="flex items-start gap-2 rounded-[10px] bg-[#F1F5F9] p-3 text-[12.5px] leading-[18px] text-[#475569] dark:bg-[#173659] dark:text-[#c9d8ea]">
              <ShieldAlert className="mt-0.5 size-4 shrink-0 text-[#934B3C]" aria-hidden />
              <span>{gerbang?.snbt?.alasan || 'Simulasi lolos SNBP menutup jalur UTBK-SNBT.'}</span>
            </div>
          ) : (
            <div className="space-y-2 border-t border-[#EDF0F3] pt-3">
              <p className="text-[12px] font-medium text-[#475569]">Pilih hasil Babak 2:</p>
              <div className="grid grid-cols-2 gap-2" role="group" aria-label="Pilihan hasil Babak 2 SNBT">
                <button
                  type="button"
                  aria-pressed={simulasiLolosSnbt}
                  onClick={() => setSimulasiLolosSnbt(true)}
                  className={cn(
                    'cursor-pointer rounded-[10px] border px-2.5 py-2 text-[12px] font-semibold transition-colors',
                    simulasiLolosSnbt
                      ? 'border-[#0277CF] bg-[#0277CF] text-white'
                      : 'border-[#DCE6F2] bg-[#F7FAFD] text-[#123B70] hover:border-[#028DEE]'
                  )}
                >
                  Lolos &amp; daftar ulang
                </button>
                <button
                  type="button"
                  aria-pressed={!simulasiLolosSnbt}
                  onClick={() => setSimulasiLolosSnbt(false)}
                  className={cn(
                    'cursor-pointer rounded-[10px] border px-2.5 py-2 text-[12px] font-semibold transition-colors',
                    !simulasiLolosSnbt
                      ? 'border-[#0277CF] bg-[#0277CF] text-white'
                      : 'border-[#DCE6F2] bg-[#F7FAFD] text-[#123B70] hover:border-[#028DEE]'
                  )}
                >
                  Belum lolos
                </button>
              </div>
            </div>
          )}
        </article>

        {/* Babak 3: Mandiri */}
        <article
          className={cn(
            'flex flex-col justify-between gap-4 rounded-[16px] p-5 transition-colors lg:col-span-4',
            mandiriTerkunci
              ? 'border border-dashed border-[#CBD5E1] bg-[#F8FAFC] dark:border-[#355172] dark:bg-[#0b192e]'
              : 'border-2 border-[#0277CF] bg-white'
          )}
        >
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[12px] font-bold tracking-wide text-[#475569] uppercase">
                Babak 3 · Mandiri
              </span>
              {mandiriTerkunci ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#F8E9E6] px-2.5 py-0.5 text-[11px] font-semibold text-[#934B3C]">
                  <Lock className="size-3" aria-hidden />
                  <span>Terkunci</span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#E4F3EA] px-2.5 py-0.5 text-[11px] font-semibold text-[#1D7347]">
                  <CheckCircle2 className="size-3" aria-hidden />
                  <span>Jalur terakhir</span>
                </span>
              )}
            </div>

            <h2 className="text-[17px] leading-[24px] font-bold text-[#123B70]">
              {mandiriUtama ? `${mandiriUtama.nama_prodi} · ${mandiriUtama.ptn}` : 'Belum ada pilihan Mandiri'}
            </h2>
            <div className="flex flex-wrap items-center gap-2">
              <ZoneBadge zona="Data terbatas" />
              <span className="text-[12px] text-[#64748B]">Sesuai skema PTN</span>
            </div>
          </div>

          {mandiriTerkunci ? (
            <div className="flex items-start gap-2 rounded-[10px] bg-[#F1F5F9] p-3 text-[12.5px] leading-[18px] text-[#475569] dark:bg-[#173659] dark:text-[#c9d8ea]">
              <ShieldAlert className="mt-0.5 size-4 shrink-0 text-[#934B3C]" aria-hidden />
              <span>
                {gerbang?.mandiri?.alasan || (simulasiLolosSnbp
                  ? 'Tertutup otomatis karena kamu sudah lolos di Babak 1 (SNBP).'
                  : 'Mandiri UNUD & Undiksha tertutup bila kamu sudah registrasi ulang SNBT.')}
              </span>
            </div>
          ) : (
            <div className="border-t border-[#EDF0F3] pt-3">
              <Link
                href="/hasil/mandiri"
                className="flex w-full items-center justify-center gap-1.5 rounded-[10px] bg-[#0277CF] px-4 py-2 text-[13px] font-semibold text-white transition-colors hover:bg-[#0266B0]"
              >
                <span>Cek skema Mandiri</span>
                <ArrowRight className="size-3.5" aria-hidden />
              </Link>
            </div>
          )}
        </article>
      </div>

      {/* Live Outcome Bento Card */}
      <div className="rounded-[16px] border border-[#9CCBF2] bg-[#F3F8FE] p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <span className="inline-block rounded-full bg-white px-2.5 py-0.5 text-[11px] font-semibold text-[#0266B0]">
              Hasil skenario pilihanmu
            </span>
            <h2 className="text-[19px] font-bold text-[#123B70]">{outcome.judul}</h2>
            <p className="max-w-[740px] text-[13.5px] leading-[20px] text-[#475569]">
              {outcome.rekomendasi}
            </p>
          </div>
          <Link
            href={outcome.saranHref}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-[10px] bg-[#0277CF] px-4 py-2.5 font-sans text-[13.5px] font-semibold text-white transition-colors hover:bg-[#0266B0]"
          >
            <span>{outcome.saranLabel}</span>
            <ArrowRight className="size-4" aria-hidden />
          </Link>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div className="rounded-[12px] border border-[#DCE6F2] bg-white p-3.5">
            <p className="text-[11.5px] font-semibold text-[#64748B]">Jalur aktif / tujuan</p>
            <p className="mt-0.5 text-[14px] font-bold text-[#123B70]">{outcome.jalurTujuan}</p>
          </div>
          <div className="rounded-[12px] border border-[#DCE6F2] bg-white p-3.5">
            <p className="text-[11.5px] font-semibold text-[#64748B]">Status jalur lain</p>
            <p className="mt-0.5 text-[14px] font-semibold text-[#123B70]">{outcome.jalurTerkunci}</p>
          </div>
        </div>
      </div>

      {/* Ringkasan Aturan Main */}
      <div className="space-y-3">
        <h2 className="text-[16px] font-semibold text-[#123B70]">Ringkasan aturan main</h2>

        <ol className="grid gap-3 xl:grid-cols-2">
          {aturanMain.map((step) => (
            <li
              key={step.no}
              className={cn(
                'flex flex-col gap-2 rounded-[16px] border p-4 transition-colors',
                step.aktif
                  ? 'border-[#0277CF] bg-[#F3F8FE]'
                  : 'border-[#DCE6F2] bg-white'
              )}
            >
              <div className="flex items-center justify-between gap-2 text-[#123B70]">
                <div className="flex items-center gap-2">
                  <span className="grid size-6 place-items-center rounded-full bg-[#E8F4FF] text-[12px] font-bold text-[#0266B0]">
                    {step.no}
                  </span>
                  <h3 className="text-[15px] font-bold">{step.judul}</h3>
                </div>
                <span
                  className={cn(
                    'rounded-full px-2.5 py-0.5 text-[11px] font-semibold',
                    step.tone === 'danger'
                      ? 'bg-[#F8E9E6] text-[#934B3C]'
                      : step.tone === 'success'
                        ? 'bg-[#E4F3EA] text-[#1D7347]'
                        : 'bg-[#ECEEF2] text-[#555D6B]'
                  )}
                >
                  {step.badge}
                </span>
              </div>
              <p className="text-[13.5px] leading-[20px] text-[#475569]">{step.isi}</p>
            </li>
          ))}
        </ol>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <p className="text-[12.5px] text-[#6B6B6B]">
            Perkiraan · Sumber: SNPMB · peminat 2025, daya tampung 2026
          </p>
          <div className="flex flex-wrap gap-2.5">
            <Link
              href="/portofolio"
              className="inline-flex items-center gap-1.5 rounded-[10px] border-[1.5px] border-[#028DEE] bg-white px-4 py-2 font-sans text-[13.5px] font-semibold text-[#0277CF] transition-colors hover:bg-[#E8F4FF]"
            >
              <Pencil className="size-3.5" aria-hidden />
              <span>Ubah pilihan di portofolio</span>
            </Link>
            <Link
              href="/roadmap"
              className="inline-flex items-center gap-1.5 rounded-[10px] bg-[#0277CF] px-4 py-2 font-sans text-[13.5px] font-semibold text-white transition-colors hover:bg-[#0266B0]"
            >
              <span>Lihat roadmap</span>
              <ArrowRight className="size-3.5 stroke-[2.2]" aria-hidden />
            </Link>
          </div>
        </div>
      </div>

      <AlurLanjutBar langkah={4} />
    </section>
  );
}
