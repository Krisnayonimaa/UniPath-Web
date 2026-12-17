'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Calendar,
  Check,
  Download,
  ExternalLink,
  Info,
  ListFilter,
} from 'lucide-react';
import AlurLanjutBar from '@/components/siswa/AlurLanjutBar';
import { useSiswaData } from '@/components/siswa/SiswaDataProvider';
import { bacaLocalArray, idLangkah } from './roadmap-progress';
import { cn } from '@/lib/utils';

const JALUR_OPSI = ['SNBP', 'SNBT', 'Mandiri'];
const PTN_OPSI = ['Semua', 'Nasional', 'UNUD', 'Undiksha', 'PNB'];
const KUNCI_BERKAS = 'unipath:roadmap-berkas';

const BERKAS_UMUM = [
  'NISN',
  'NIK & tanggal lahir sesuai Pusdatin',
  'Surel aktif & nomor WhatsApp aktif',
  'Nilai rapor semester 1–5',
  'Pas foto',
];

function simpanLocalArray(kunci, nilai) {
  try {
    window.localStorage.setItem(kunci, JSON.stringify(nilai));
  } catch {
    // penyimpanan lokal opsional; tampilan tetap berjalan normal tanpa ini
  }
}

export default function RoadmapView() {
  const {
    roadmapSteps: steps,
    roadmapLoading: loading,
    roadmapSelesai: selesai,
    roadmapError,
    toggleRoadmapSelesai,
    ensureRoadmap,
  } = useSiswaData();
  const [jalur, setJalur] = useState('SNBP');
  const [ptn, setPtn] = useState('Semua');
  const [hanyaBelum, setHanyaBelum] = useState(false);
  const [berkasSiap, setBerkasSiap] = useState([]);

  useEffect(() => {
    ensureRoadmap().finally(() => {
      setBerkasSiap(bacaLocalArray(KUNCI_BERKAS));
    });
  }, [ensureRoadmap]);

  const filtered = useMemo(() => {
    return steps.filter((s) => {
      if (!String(s.jalur || '').toLowerCase().includes(jalur.toLowerCase())) return false;
      if (ptn !== 'Semua' && String(s.ptn || '').toLowerCase() !== ptn.toLowerCase()) {
        return false;
      }
      return true;
    });
  }, [steps, jalur, ptn]);

  const daftarBerkas = useMemo(() => {
    const unik = [...new Set(filtered.flatMap((s) => s.berkas || []))];
    return unik.length > 0 ? unik : BERKAS_UMUM;
  }, [filtered]);

  const tampilPnbKosong = ptn === 'PNB' && jalur === 'Mandiri';

  const jumlahSelesai = useMemo(
    () => filtered.filter((s) => selesai.includes(idLangkah(s))).length,
    [filtered, selesai]
  );
  const totalLangkah = filtered.length;
  const persenLangkah = totalLangkah > 0 ? Math.round((jumlahSelesai / totalLangkah) * 100) : 0;

  const langkahAktif = filtered.find((s) => !selesai.includes(idLangkah(s)));
  const tampilSteps = useMemo(
    () => (hanyaBelum ? filtered.filter((s) => !selesai.includes(idLangkah(s))) : filtered),
    [filtered, hanyaBelum, selesai]
  );

  const jumlahBerkasSiap = daftarBerkas.filter((b) => berkasSiap.includes(b)).length;
  const persenBerkas =
    daftarBerkas.length > 0 ? Math.round((jumlahBerkasSiap / daftarBerkas.length) * 100) : 0;

  function toggleBerkas(namaBerkas) {
    const next = berkasSiap.includes(namaBerkas)
      ? berkasSiap.filter((x) => x !== namaBerkas)
      : [...berkasSiap, namaBerkas];
    setBerkasSiap(next);
    simpanLocalArray(KUNCI_BERKAS, next);
  }

  function unduhDaftarBerkas() {
    const isi = [
      `Daftar berkas jalur ${jalur}`,
      '',
      ...daftarBerkas.map((b) => `[${berkasSiap.includes(b) ? 'x' : ' '}] ${b}`),
    ].join('\n');
    const url = URL.createObjectURL(new Blob([isi], { type: 'text/plain;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `daftar-berkas-${jalur.toLowerCase()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <section className="ux-fade-up mx-auto flex w-full max-w-[1120px] flex-col gap-6 px-4 pt-8 pb-12 md:px-8 xl:px-0">
      <div>
        <h1 className="font-heading text-[30px] leading-tight text-[#123B70] md:text-[34px]">
          Roadmap jalur <span className="text-[#028DEE]">{jalur}</span>
        </h1>
        <p className="mt-1.5 max-w-[760px] text-[15px] leading-[22px] text-[#475569]">
          Panduan langkah demi langkah pendaftaran SNBP dan SNBT 2027. Jalur Mandiri masih memakai referensi 2026 sampai juknis 2027 tiap PTN terbit. Centang tiap tahap yang sudah selesai agar tidak ada jadwal atau berkas yang terlewat.
        </p>
      </div>

      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[1fr_320px]">
        <div className="flex min-w-0 flex-col gap-5">
          {/* Segmented Pill Tabs */}
          <div
            className="flex w-full gap-1 rounded-[12px] bg-[#E8F1FA] p-1"
            role="tablist"
            aria-label="Pilih jalur roadmap"
          >
            {JALUR_OPSI.map((j) => {
              const aktif = jalur === j;
              return (
                <button
                  key={j}
                  type="button"
                  role="tab"
                  aria-selected={aktif}
                  onClick={() => setJalur(j)}
                  className={cn(
                    'flex-1 cursor-pointer rounded-[9px] px-3 py-2 text-center text-[14px] transition-all',
                    aktif
                      ? 'bg-white font-semibold text-[#123B70] shadow-xs'
                      : 'font-medium text-[#475569] hover:text-[#123B70]'
                  )}
                >
                  {j}
                </button>
              );
            })}
          </div>

          {/* Filter PTN */}
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter PTN roadmap">
            {PTN_OPSI.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPtn(p)}
                className={cn(
                  'cursor-pointer rounded-full border px-3.5 py-1 text-[13px] font-medium transition-colors',
                  ptn === p
                    ? 'border-[#0277CF] bg-[#E8F4FF] text-[#0266B0]'
                    : 'border-[#DCE6F2] bg-white text-[#123B70] hover:border-[#028DEE] hover:bg-[#F3F8FE]'
                )}
              >
                {p}
              </button>
            ))}
          </div>

          {/* Bento Kartu Progres */}
          {!tampilPnbKosong && (
            <div className="rounded-[16px] border border-[#DCE6F2] bg-white p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-[14px] font-semibold text-[#123B70]">
                    Progres {jalur} {ptn !== 'Semua' ? `· ${ptn}` : ''}
                  </p>
                  <p className="text-[13px] text-[#475569] tabular-nums">
                    {jumlahSelesai} dari {totalLangkah} langkah selesai ({persenLangkah}%)
                  </p>
                </div>
                <button
                  type="button"
                  aria-pressed={hanyaBelum}
                  onClick={() => setHanyaBelum((v) => !v)}
                  className={cn(
                    'inline-flex cursor-pointer items-center gap-1.5 rounded-[10px] border px-3 py-1.5 text-[12.5px] font-semibold transition-colors',
                    hanyaBelum
                      ? 'border-[#0277CF] bg-[#E8F4FF] text-[#0266B0]'
                      : 'border-[#DCE6F2] bg-[#F7FAFD] text-[#475569] hover:text-[#123B70]'
                  )}
                >
                  <ListFilter className="size-3.5" aria-hidden />
                  <span>Hanya yang belum selesai</span>
                </button>
              </div>
              <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[#DCE6F2]">
                <div
                  className="h-full rounded-full bg-[#0277CF] transition-[width] duration-200"
                  style={{ width: `${persenLangkah}%` }}
                />
              </div>
            </div>
          )}

          {roadmapError && (
            <p role="alert" className="rounded-[10px] bg-danger px-3.5 py-2.5 text-[13px] text-danger-foreground">
              {roadmapError}
            </p>
          )}

          {jalur === 'SNBP' && (
            <div className="flex items-start gap-2.5 rounded-[12px] bg-warning px-4 py-3 text-[13px] leading-[18px] text-warning-foreground">
              <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden />
              <span>
                <strong>Penting (SNBP):</strong> lulus SNBP 2027 berarti tidak bisa mendaftar UTBK-SNBT dan Mandiri di PTN mana pun.
              </span>
            </div>
          )}
          {jalur === 'SNBT' && (
            <div className="flex items-start gap-2.5 rounded-[12px] bg-[#E8F1FA] px-4 py-2.5 text-[13px] leading-[18px] text-[#123B70]">
              <Info className="mt-0.5 size-4 shrink-0 text-[#0277CF]" aria-hidden />
              <span>
                Yang sudah lulus SNBP tidak bisa ikut SNBT. Di UNUD dan Undiksha, peserta yang lulus SNBT dan registrasi ulang tidak boleh ikut Mandiri.
              </span>
            </div>
          )}

          {loading ? (
            <div className="h-48 animate-pulse rounded-[16px] border border-[#DCE6F2] bg-white" aria-busy="true" />
          ) : tampilPnbKosong ? (
            <div className="rounded-[16px] border border-[#DCE6F2] bg-[#ECEEF2] p-5 text-[#123B70] dark:bg-[#173659]">
              <p className="text-[17px] font-bold">Mandiri PNB — Data belum tersedia</p>
              <p className="mt-1 text-[14px] leading-[21px] text-[#555D6B] dark:text-[#c9d8ea]">
                Yang terkonfirmasi resmi hanya nama jalur <strong>UMPN Mandiri dan UMPN Domisili Tahun 2026</strong>. Rincian langkah, berkas, jadwal, dan biaya belum tersedia dan tidak diperkirakan.
              </p>
              <a
                href="https://info-camaba.pnb.ac.id/"
                target="_blank"
                rel="noreferrer"
                className="mt-3 inline-flex items-center gap-1 text-[13px] font-semibold text-[#0277CF] hover:underline"
              >
                <span>Buka info-camaba.pnb.ac.id</span>
                <ExternalLink className="size-3.5" aria-hidden />
              </a>
            </div>
          ) : tampilSteps.length === 0 ? (
            <div className="rounded-[16px] border border-[#DCE6F2] bg-white p-5 text-[14px] text-[#475569]">
              {hanyaBelum && totalLangkah > 0
                ? 'Semua langkah di filter ini sudah ditandai selesai. Mantap!'
                : 'Belum ada data langkah untuk filter ini.'}
            </div>
          ) : (
            <ol className="relative ml-2.5 flex flex-col gap-3.5 border-l-2 border-[#DCE6F2] pl-5">
              {tampilSteps.map((item) => {
                const idxAsli = filtered.findIndex((x) => idLangkah(x) === idLangkah(item));
                const done = selesai.includes(idLangkah(item));
                const aktif = !done && langkahAktif && idLangkah(langkahAktif) === idLangkah(item);

                return (
                  <li key={idLangkah(item)} className="relative">
                    {/* Node stepper menempel di garis timeline kiri */}
                    <button
                      type="button"
                      onClick={() => toggleRoadmapSelesai(idLangkah(item))}
                      aria-pressed={done}
                      aria-label={`${done ? 'Batalkan' : 'Tandai selesai'}: ${item.judul}`}
                      className={cn(
                        'absolute -left-[31px] top-4 grid size-5 cursor-pointer place-items-center rounded-full border-2 transition-colors',
                        done
                          ? 'border-[#0277CF] bg-[#0277CF] text-white'
                          : aktif
                            ? 'border-[#0277CF] bg-white ring-4 ring-[#E8F4FF] hover:bg-[#E8F4FF]'
                            : 'border-[#CBD5E1] bg-white hover:border-[#028DEE]'
                      )}
                    >
                      {done && <Check className="size-3 stroke-[3]" aria-hidden />}
                      {aktif && <span className="size-2 rounded-full bg-[#0277CF]" aria-hidden />}
                    </button>

                    <div
                      className={cn(
                        'rounded-[14px] border bg-white p-4 transition-colors',
                        aktif
                          ? 'border-[#0277CF] ring-1 ring-[#0277CF]/15'
                          : done
                            ? 'border-[#DCE6F2] bg-[#F7FAFD]/70 dark:border-[#24405f] dark:bg-[#0b192e]'
                            : 'border-[#DCE6F2]'
                      )}
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[11.5px] font-semibold text-[#64748B] tabular-nums">
                          Langkah {idxAsli + 1}
                        </span>
                        {ptn === 'Semua' && item.ptn && (
                          <span className="rounded-full bg-[#E8F4FF] px-2 py-0.5 text-[11px] font-semibold text-[#0266B0]">
                            {item.ptn}
                          </span>
                        )}
                        {done && (
                          <span className="rounded-full bg-[#E4F3EA] px-2 py-0.5 text-[11px] font-semibold text-[#1D7347]">
                            Selesai
                          </span>
                        )}
                        {aktif && (
                          <span className="rounded-full bg-[#0277CF] px-2 py-0.5 text-[11px] font-semibold text-white">
                            Langkah berikutnya
                          </span>
                        )}
                        <span className="ml-auto inline-flex items-center gap-1 rounded-full bg-[#F1F5F9] px-2.5 py-0.5 text-[11.5px] font-medium text-[#475569]">
                          <Calendar className="size-3 text-[#0277CF]" aria-hidden />
                          <span>{item.jadwal_referensi_2026 || 'Jadwal menyusul'}</span>
                        </span>
                      </div>

                      <p
                        className={cn(
                          'mt-2 text-[15px] leading-[22px] font-semibold',
                          done
                            ? 'text-[#64748B] line-through decoration-[#CBD5E1] dark:text-[#9fb3cc] dark:decoration-[#5b7391]'
                            : 'text-[#123B70]'
                        )}
                      >
                        {item.judul}
                      </p>

                      {item.deskripsi && (
                        <p className="mt-1 text-[13px] leading-[19px] text-[#475569]">
                          {item.deskripsi}
                        </p>
                      )}

                      {item.tautan_resmi && (
                        <a
                          href={item.tautan_resmi}
                          target="_blank"
                          rel="noreferrer"
                          className="mt-2 inline-flex items-center gap-1 text-[13px] font-medium text-[#0277CF] hover:underline"
                        >
                          <span>Panduan resmi</span>
                          <ExternalLink className="size-3" aria-hidden />
                        </a>
                      )}
                    </div>
                  </li>
                );
              })}
            </ol>
          )}

          <p className="text-[12.5px] leading-[18px] text-[#6B6B6B]">
            Sumber: snpmb.id · jadwal nasional SNPMB 2027 · Mandiri referensi 2026 · roadmap statis, tanpa pengingat otomatis
          </p>
        </div>

        <aside className="flex flex-col gap-3.5 rounded-[16px] border border-[#DCE6F2] bg-white p-5 xl:sticky xl:top-6">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-[17px] leading-[24px] font-bold text-[#123B70]">Daftar berkas</h2>
            <span className="rounded-full bg-[#E8F4FF] px-2.5 py-0.5 text-[11.5px] font-semibold text-[#0266B0] tabular-nums">
              {jumlahBerkasSiap}/{daftarBerkas.length} siap
            </span>
          </div>

          <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#DCE6F2]">
            <div
              className="h-full rounded-full bg-[#1D7347] transition-[width] duration-200"
              style={{ width: `${persenBerkas}%` }}
            />
          </div>

          <ul className="flex flex-col gap-2 text-[14px] leading-[20px] text-[#123B70]">
            {daftarBerkas.map((b) => {
              const checked = berkasSiap.includes(b);
              return (
                <li key={b}>
                  <label className="flex cursor-pointer items-start gap-2.5 rounded-[8px] px-1.5 py-1 transition-colors hover:bg-[#F7FAFD] dark:hover:bg-[#173659]">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleBerkas(b)}
                      className="mt-1 size-4 shrink-0 accent-[#0277CF]"
                    />
                    <span className={checked ? 'text-[#64748B] line-through dark:text-[#9fb3cc]' : undefined}>{b}</span>
                  </label>
                </li>
              );
            })}
          </ul>

          <button
            type="button"
            onClick={unduhDaftarBerkas}
            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-[10px] border-[1.5px] border-[#028DEE] bg-white px-4 py-2.5 font-sans text-[14px] font-semibold tracking-[-0.01em] text-[#0277CF] transition-colors hover:bg-[#E8F4FF]"
          >
            <Download className="size-4" aria-hidden />
            <span>Unduh daftar berkas</span>
          </button>
        </aside>
      </div>

      <AlurLanjutBar langkah={5} />
    </section>
  );
}
