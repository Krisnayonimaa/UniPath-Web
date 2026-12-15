'use client';

import { useEffect, useMemo, useState } from 'react';
import { RotateCcw, SlidersHorizontal } from 'lucide-react';
import ZoneBadge from '@/components/siswa/ZoneBadge';
import { Slider } from '@/components/ui/slider';

const SUBTES_KEYS = ['pu', 'ppu', 'pbm', 'pk', 'lbi', 'lbe', 'pm'];

function clamp(val, min, max) {
  return Math.min(max, Math.max(min, val));
}

function hitungRataSubtes(subtes7) {
  if (!subtes7 || typeof subtes7 !== 'object') return null;
  const vals = SUBTES_KEYS.map((k) => subtes7[k]).filter(
    (v) => typeof v === 'number' && !Number.isNaN(v)
  );
  if (vals.length === 0) return null;
  return Number((vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(1));
}

export default function WhatIfSlider({
  jalur,
  profile,
  daftarProdiHasil = [],
  pilihanAktif = [],
}) {
  const [delta, setDelta] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [simulasiHasil, setSimulasiHasil] = useState(null);

  const baseVal = useMemo(() => {
    if (jalur === 'snbp') {
      const r = profile?.rapor_snbp?.rata_sem_1_5;
      return typeof r === 'number' && !Number.isNaN(r) ? r : null;
    }
    if (jalur === 'snbt') {
      return hitungRataSubtes(profile?.utbk_snbt?.subtes_7);
    }
    return null;
  }, [jalur, profile]);

  const cfg =
    jalur === 'snbp'
      ? { min: -3, max: 5, step: 0.5, minClamp: 0, maxClamp: 100, label: 'Ubah rata-rata rapor' }
      : { min: -30, max: 100, step: 5, minClamp: 200, maxClamp: 1000, label: 'Ubah perkiraan skor UTBK' };

  const nilaiSimulasi =
    baseVal !== null ? Number(clamp(baseVal + delta, cfg.minClamp, cfg.maxClamp).toFixed(1)) : null;

  function handleDeltaChange(nextDelta) {
    setDelta(nextDelta);
    setError('');
    if (nextDelta === 0) {
      setSimulasiHasil(null);
      setLoading(false);
    }
  }

  useEffect(() => {
    if (delta === 0 || baseVal === null || pilihanAktif.length === 0) {
      return undefined;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true);
      setError('');
      try {
        const mapelTka = (profile?.tka_kemendikdasmen?.mapel_pilihan || [])
          .map((m) => m?.nama_mapel)
          .filter(Boolean)
          .slice(0, 2);

        const pilihanClean = pilihanAktif.map((p) => ({
          kode_prodi: p.kode_prodi || undefined,
          ptn: p.ptn,
          nama_prodi: p.nama_prodi,
          jenjang: p.jenjang,
        }));

        const payload = {
          status_eligible: profile?.sekolah?.status_eligible || 'ELIGIBLE',
          provinsi_kode: profile?.sekolah?.provinsi_kode || '501',
          mapel_tka_pilihan: mapelTka,
          ...(jalur === 'snbp'
            ? {
                rata_rapor: nilaiSimulasi,
                pilihan_snbp: pilihanClean.slice(0, 2),
              }
            : {
                rata_utbk: nilaiSimulasi,
                pilihan_snbt: pilihanClean.slice(0, 4),
              }),
        };

        if (jalur === 'snbt' && profile?.utbk_snbt?.subtes_7) {
          const shifted = {};
          let ada = false;
          for (const k of SUBTES_KEYS) {
            const v = profile.utbk_snbt.subtes_7[k];
            if (typeof v === 'number' && !Number.isNaN(v)) {
              shifted[k] = Number(clamp(v + delta, 0, 1000).toFixed(1));
              ada = true;
            }
          }
          if (ada) payload.subtes_7 = shifted;
        }

        const res = await fetch('/api/zone/preview', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
          signal: controller.signal,
        });
        const json = await res.json().catch(() => ({}));
        if (!res.ok) {
          throw new Error(json?.error || 'Gagal menjalankan simulasi server.');
        }
        setSimulasiHasil(json?.hasil?.[jalur] || []);
      } catch (err) {
        if (err?.name !== 'AbortError') {
          setError(err?.message || 'Simulasi sementara gagal.');
        }
      } finally {
        setLoading(false);
      }
    }, 250);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [delta, baseVal, jalur, nilaiSimulasi, pilihanAktif, profile]);

  if ((jalur !== 'snbp' && jalur !== 'snbt') || pilihanAktif.length === 0) {
    return null;
  }

  if (baseVal === null) {
    return (
      <div className="rounded-[16px] border border-[#DCE6F2] bg-white p-4 text-[13px] text-[#6B6B6B]">
        <strong className="text-[#123B70]">Coba ubah nilaimu:</strong>{' '}
        {jalur === 'snbp'
          ? 'Isi rata-rata rapor di halaman Profil dulu supaya kamu bisa cek dampak perubahan nilai.'
          : 'Isi perkiraan skor UTBK di halaman Profil dulu supaya kamu bisa cek dampak perubahan skor.'}
      </div>
    );
  }

  const deltaLabel = delta > 0 ? `+${delta}` : `${delta}`;

  return (
    <section className="rounded-[16px] border border-[#9CCBF2] bg-[#F3F8FE] p-5 text-[#123B70]">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="size-4 text-[#0277CF]" aria-hidden />
          <h2 className="text-[16px] font-bold">
            Coba ubah nilaimu
          </h2>
        </div>
        {delta !== 0 && (
          <button
            type="button"
            onClick={() => handleDeltaChange(0)}
            className="inline-flex cursor-pointer items-center gap-1 rounded-[8px] border border-[#028DEE] bg-white px-3 py-1 text-[12px] font-semibold text-[#0277CF] hover:bg-[#E8F4FF]"
          >
            <RotateCcw className="size-3" aria-hidden />
            <span>Kembalikan asal</span>
          </button>
        )}
      </div>

      <div className="mt-3 space-y-2.5 rounded-[12px] border border-[#DCE6F2] bg-white p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 text-[13px]">
          <label htmlFor={`whatif-${jalur}`} className="font-medium text-[#123B70]">
            {cfg.label}
          </label>
          <div className="flex items-center gap-2 tabular-nums">
            <span className="font-semibold text-[#0266B0]">
              {baseVal} → {nilaiSimulasi}
            </span>
            <span className="rounded-full bg-[#E8F4FF] px-2.5 py-0.5 text-[11px] font-semibold text-[#0266B0]">
              {deltaLabel}
            </span>
          </div>
        </div>

        <Slider
          id={`whatif-${jalur}`}
          min={cfg.min}
          max={cfg.max}
          step={cfg.step}
          value={delta}
          onChange={handleDeltaChange}
          ariaLabel={cfg.label}
          ariaValueText={`${baseVal} menjadi ${nilaiSimulasi} (${deltaLabel})`}
        />

        {loading && (
          <p className="text-[12px] text-[#6B6B6B]">Sedang menghitung ulang…</p>
        )}
        {error && (
          <p role="alert" className="text-[12px] text-danger-foreground">
            {error}
          </p>
        )}

        {delta !== 0 && !loading && Array.isArray(simulasiHasil) && simulasiHasil.length > 0 && (
          <ul className="mt-2 space-y-2 border-t border-[#EDF0F3] pt-3 text-[13px]">
            {simulasiHasil.map((simItem, idx) => {
              const lama =
                daftarProdiHasil.find(
                  (d) =>
                    (simItem.kode_prodi && d.kode_prodi === simItem.kode_prodi) ||
                    (d.ptn === simItem.ptn && d.nama_prodi === simItem.nama_prodi)
                ) || daftarProdiHasil[idx];
              const zonaLama = lama?.zona || lama?.status_jalur || 'Data terbatas';
              const zonaBaru = simItem.zona || simItem.status_jalur || 'Data terbatas';
              const berubah = zonaLama !== zonaBaru;

              return (
                <li
                  key={`${simItem.nama_prodi}-${idx}`}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-[10px] bg-[#F7FAFD] px-3 py-2"
                >
                  <span className="font-medium">
                    {simItem.nama_prodi} · {simItem.ptn}
                  </span>
                  <div className="flex flex-wrap items-center gap-2">
                    <ZoneBadge zona={zonaLama} label={null} />
                    <span className="text-[#6B6B6B]" aria-hidden>
                      →
                    </span>
                    <ZoneBadge zona={zonaBaru} label={simItem.label} />
                    {berubah && (
                      <span className="rounded-full bg-[#FFF0CF] px-2 py-0.5 text-[11px] font-semibold text-[#85520F]">
                        Berubah
                      </span>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <p className="mt-2 text-[12px] text-[#6B6B6B]">
        Hanya untuk latihan hitung — nilai aslimu di profil tidak berubah.
      </p>
    </section>
  );
}
