'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, Info, Pencil, X } from 'lucide-react';
import ZoneBadge from '@/components/siswa/ZoneBadge';
import { cn } from '@/lib/utils';

export default function SimulasiStrategiView() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [portfolio, setPortfolio] = useState(null);
  const [simulasiLolosSnbp, setSimulasiLolosSnbp] = useState(true);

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
      <section className="mx-auto w-full max-w-[1120px] space-y-4 px-4 py-10 md:px-8 xl:px-0" aria-busy="true">
        <div className="h-32 animate-pulse rounded-[10px] border border-[#D5DEE9] bg-white" />
        <div className="h-48 animate-pulse rounded-[10px] border border-[#D5DEE9] bg-white" />
      </section>
    );
  }

  const snbpUtama = portfolio?.pilihan_snbp?.[0];
  const snbtUtama = portfolio?.pilihan_snbt?.[0];
  const mandiriUtama = portfolio?.pilihan_mandiri?.[0];
  const snbpZona = portfolio?.hasil_zona?.hasil?.snbp?.[0]?.zona || 'Aman';
  const snbtZona = portfolio?.hasil_zona?.hasil?.snbt?.[0]?.zona || 'Menantang';

  const langkahKeputusan = [
    {
      no: 1,
      judul: 'Jika lolos SNBP',
      isi: `Selesai di ${snbpUtama ? `${snbpUtama.nama_prodi} · ${snbpUtama.ptn}` : 'prodi pilihan SNBP'}. SNBT dan Mandiri tertutup tahun ini.`,
      badge: '✕ SNBT · ✕ Mandiri',
      tone: 'danger',
    },
    {
      no: 2,
      judul: 'Jika tidak lolos SNBP',
      isi: `Lanjut UTBK-SNBT: ${snbtUtama ? `${snbtUtama.nama_prodi} · ${snbtUtama.ptn}` : 'pilihan SNBT kamu'}.`,
      badge: 'Jalur berikut terbuka',
      tone: 'success',
    },
    {
      no: 3,
      judul: 'Jika lolos SNBT dan registrasi',
      isi: 'Mandiri UNUD dan Undiksha tertutup.',
      badge: '✕ Mandiri',
      tone: 'danger',
    },
    {
      no: 4,
      judul: 'Jika tidak lolos SNBT',
      isi: `Lanjut Mandiri: ${mandiriUtama ? `${mandiriUtama.nama_prodi} · ${mandiriUtama.ptn}` : 'UNUD / Undiksha / PNB'} (data terbatas).`,
      badge: 'Jalur terakhir',
      tone: 'neutral',
    },
  ];

  return (
    <section className="ux-fade-up mx-auto flex w-full max-w-[1120px] flex-col gap-6 px-4 pt-10 pb-12 md:px-8 xl:px-0">
      <h1 className="font-heading text-[32px] leading-tight text-[#123B70] md:text-[36px]">
        Simulasi strategi <span className="text-[#028DEE]">jalur</span>
      </h1>

      {/* Tips dari Pathy */}
      <div className="flex items-center gap-4 rounded-[16px] border border-[#9CCBF2] bg-[#E8F4FF] px-4 py-3">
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
            Simulasi memakai data publik SNPMB dan PTN. Hasilnya perkiraan, bukan jaminan.
          </p>
        </div>
      </div>

      <p className="text-[15px] leading-[22px] text-[#6B6B6B]">
        Lihat apa yang terjadi bila kamu lolos atau tidak lolos di tiap jalur. Diambil dari portofolio pilihanmu.
      </p>

      {/* Slate note + interactive simulation switch */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[10px] bg-[#D5DEE9] px-3.5 py-2.5 text-[13px] leading-[18px] text-[#123B70]">
        <div className="flex items-center gap-2.5">
          <Info className="size-4 shrink-0 text-[#0277CF]" aria-hidden />
          <span>Aturan diambil dari tabel aturan jalur (referensi seleksi 2026). Zona tetap perkiraan kasar.</span>
        </div>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Kondisi simulasi SNBP">
          <button
            type="button"
            onClick={() => toggleSimulasi(true)}
            className={cn(
              'cursor-pointer rounded-full border px-3 py-1 text-[12px] font-semibold transition-colors',
              simulasiLolosSnbp
                ? 'border-[#0277CF] bg-[#0277CF] text-white'
                : 'border-[#8E8E8E] bg-white text-[#123B70]'
            )}
          >
            Simulasi lolos SNBP
          </button>
          <button
            type="button"
            onClick={() => toggleSimulasi(false)}
            className={cn(
              'cursor-pointer rounded-full border px-3 py-1 text-[12px] font-semibold transition-colors',
              !simulasiLolosSnbp
                ? 'border-[#0277CF] bg-[#0277CF] text-white'
                : 'border-[#8E8E8E] bg-white text-[#123B70]'
            )}
          >
            Belum lolos SNBP
          </button>
        </div>
      </div>

      {/* 3 Kolom Skenario */}
      <div className="ux-stagger grid gap-4 md:grid-cols-3">
        {/* Skenario 1: SNBP */}
        <article className="flex flex-col gap-2 rounded-[10px] border border-[#D5DEE9] bg-white p-5">
          <p className="text-[13px] font-medium text-[#6B6B6B]">Skenario 1 · SNBP</p>
          <h2 className="text-[17px] leading-[24px] font-bold text-[#123B70]">
            {snbpUtama ? `${snbpUtama.nama_prodi} · ${snbpUtama.ptn}` : 'Belum ada pilihan SNBP'}
          </h2>
          <ZoneBadge zona={snbpZona} />
          <p className="text-[13px] text-[#6B6B6B]">Batas 2 pilihan</p>
        </article>

        {/* Skenario 2: SNBT */}
        <article
          className={cn(
            'flex flex-col gap-2 rounded-[10px] bg-white p-5',
            simulasiLolosSnbp
              ? 'border border-dashed border-[#8E8E8E]'
              : 'border border-[#D5DEE9]'
          )}
        >
          <p className="text-[13px] font-medium text-[#6B6B6B]">Skenario 2 · SNBT</p>
          <h2 className="text-[17px] leading-[24px] font-bold text-[#123B70]">
            {snbtUtama ? `${snbtUtama.nama_prodi} · ${snbtUtama.ptn}` : 'Belum ada pilihan SNBT'}
          </h2>
          <ZoneBadge zona={snbtZona} />
          <p className="text-[13px] text-[#6B6B6B]">Batas 4 pilihan</p>
          {simulasiLolosSnbp && (
            <div className="mt-1 flex items-center gap-2 rounded-[10px] bg-[#D5DEE9] px-3 py-2 text-[13px] text-[#123B70]">
              <Info className="size-4 shrink-0 text-[#0277CF]" aria-hidden />
              <span className="inline-flex items-center gap-1">
                <X className="size-3.5" aria-hidden />
                Tertutup bila lolos SNBP
              </span>
            </div>
          )}
        </article>

        {/* Skenario 3: Mandiri */}
        <article
          className={cn(
            'flex flex-col gap-2 rounded-[10px] bg-white p-5',
            simulasiLolosSnbp
              ? 'border border-dashed border-[#8E8E8E]'
              : 'border border-[#D5DEE9]'
          )}
        >
          <p className="text-[13px] font-medium text-[#6B6B6B]">Skenario 3 · Mandiri</p>
          <h2 className="text-[17px] leading-[24px] font-bold text-[#123B70]">
            {mandiriUtama ? `${mandiriUtama.nama_prodi} · ${mandiriUtama.ptn}` : 'Belum ada pilihan Mandiri'}
          </h2>
          <ZoneBadge zona="Data terbatas" />
          <p className="text-[13px] text-[#6B6B6B]">Batas sesuai skema PTN</p>
          {simulasiLolosSnbp && (
            <div className="mt-1 flex items-center gap-2 rounded-[10px] bg-[#D5DEE9] px-3 py-2 text-[13px] text-[#123B70]">
              <Info className="size-4 shrink-0 text-[#0277CF]" aria-hidden />
              <span className="inline-flex items-center gap-1">
                <X className="size-3.5" aria-hidden />
                Tertutup bila lolos SNBP
              </span>
            </div>
          )}
        </article>
      </div>

      {/* Urutan Keputusan */}
      <div className="space-y-4">
        <h2 className="text-[17px] leading-[24px] font-bold text-[#123B70]">
          Urutan keputusan
        </h2>

        <ol className="grid gap-4 xl:grid-cols-2">
          {langkahKeputusan.map((step) => (
            <li
              key={step.no}
              className="flex flex-col gap-2 rounded-[10px] border border-[#D5DEE9] bg-white p-5"
            >
              <div className="flex items-center gap-2 text-[#123B70]">
                <span className="font-heading text-[22px] leading-none">{step.no}</span>
                <h3 className="text-[17px] font-bold">{step.judul}</h3>
              </div>
              <p className="text-[15px] leading-[22px] text-[#123B70]">{step.isi}</p>
              <span
                className={cn(
                  'mt-1 w-fit rounded-full px-2.5 py-0.5 text-[12px] font-medium',
                  step.tone === 'danger'
                    ? 'bg-[#F8E9E6] text-[#934B3C]'
                    : step.tone === 'success'
                      ? 'bg-[#E4F3EA] text-[#1D7347]'
                      : 'bg-[#ECEEF2] text-[#555D6B]'
                )}
              >
                {step.badge}
              </span>
            </li>
          ))}
        </ol>

        <p className="text-[13px] text-[#6B6B6B]">
          Perkiraan kasar · Sumber: SNPMB 2025 · referensi seleksi 2026
        </p>

        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <Link
            href="/portofolio"
            className="inline-flex w-full items-center justify-center gap-2 rounded-[10px] border-[1.5px] border-[#028DEE] bg-white px-5 py-3 font-heading text-[15px] font-semibold text-[#0277CF] sm:w-auto transition-colors hover:bg-[#E8F4FF]"
          >
            <Pencil className="size-4" aria-hidden />
            <span>Ubah pilihan di portofolio</span>
          </Link>
          <Link
            href="/roadmap"
            className="inline-flex w-full items-center justify-center gap-2 rounded-[10px] bg-[#0277CF] px-5 py-3 font-heading text-[15px] font-semibold text-white sm:w-auto transition-colors hover:bg-[#0266B0]"
          >
            <span>Lihat roadmap</span>
            <ArrowRight className="size-4 stroke-[2.2]" aria-hidden />
          </Link>
        </div>
      </div>
    </section>
  );
}
