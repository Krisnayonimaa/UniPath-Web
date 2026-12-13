'use client';

import { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, Check, Download, ExternalLink, Info } from 'lucide-react';
import { cn } from '@/lib/utils';

const JALUR_OPSI = ['SNBP', 'SNBT', 'Mandiri'];
const PTN_OPSI = ['Semua', 'Nasional', 'UNUD', 'Undiksha', 'PNB'];
const KUNCI_SELESAI = 'unipath:roadmap-selesai';

const BERKAS_UMUM = [
  'NISN',
  'NIK & tanggal lahir sesuai Pusdatin',
  'Surel aktif & nomor WhatsApp aktif',
  'Nilai rapor semester 1–5',
  'Pas foto',
];

function bacaSelesai() {
  try {
    return JSON.parse(window.localStorage.getItem(KUNCI_SELESAI) || '[]');
  } catch {
    return [];
  }
}

export default function RoadmapView() {
  const [steps, setSteps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [jalur, setJalur] = useState('SNBP');
  const [ptn, setPtn] = useState('Semua');
  const [selesai, setSelesai] = useState([]);

  useEffect(() => {
    let active = true;
    fetch('/api/prodi?roadmap=1')
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        if (active && Array.isArray(json?.roadmap)) {
          setSteps(json.roadmap);
        }
      })
      .finally(() => {
        if (active) {
          setSelesai(bacaSelesai());
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, []);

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
  const idLangkah = (item) => String(item._id || item.kode_langkah);
  const langkahAktif = filtered.find((s) => !selesai.includes(idLangkah(s)));

  function toggleSelesai(item) {
    const id = idLangkah(item);
    const next = selesai.includes(id) ? selesai.filter((x) => x !== id) : [...selesai, id];
    setSelesai(next);
    try {
      window.localStorage.setItem(KUNCI_SELESAI, JSON.stringify(next));
    } catch {
      // penyimpanan lokal opsional; tampilan tetap jalan tanpa ini
    }
  }

  function unduhDaftarBerkas() {
    const isi = [`Daftar berkas jalur ${jalur}`, '', ...daftarBerkas.map((b) => `[ ] ${b}`)].join('\n');
    const url = URL.createObjectURL(new Blob([isi], { type: 'text/plain;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `daftar-berkas-${jalur.toLowerCase()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <section className="ux-fade-up mx-auto flex w-full max-w-[1120px] flex-col gap-6 px-4 pt-10 pb-12 md:px-8 xl:px-0">
      <h1 className="font-heading text-[32px] leading-tight text-[#123B70] md:text-[36px]">
        Langkah jalur <span className="text-[#028DEE]">{jalur}</span>
      </h1>

      <div className="grid grid-cols-1 items-start gap-8 xl:grid-cols-[1fr_320px]">
        <div className="flex min-w-0 flex-col gap-6">
          <div className="flex w-full" role="tablist" aria-label="Pilih jalur roadmap">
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
                    'flex-1 cursor-pointer px-2 py-3 text-center text-[15px] transition-colors',
                    aktif
                      ? 'border-b-[3px] border-[#0277CF] font-semibold text-[#0266B0]'
                      : 'border-b border-[#D5DEE9] font-normal text-[#6B6B6B] hover:text-[#123B70]'
                  )}
                >
                  {j}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter PTN roadmap">
            {PTN_OPSI.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPtn(p)}
                className={cn(
                  'cursor-pointer rounded-full border px-3.5 py-1 text-[13px] font-medium transition-colors',
                  ptn === p
                    ? 'border-[#0277CF] bg-[#E8F4FF] text-[#0266B0]'
                    : 'border-[#8E8E8E] bg-white text-[#123B70] hover:bg-[#E8F4FF]'
                )}
              >
                {p}
              </button>
            ))}
          </div>

          {jalur === 'SNBP' && (
            <div className="flex items-start gap-2.5 rounded-[10px] bg-warning px-4 py-3 text-[13px] leading-[18px] text-warning-foreground">
              <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden />
              <span>
                <strong>Penting (SNBP):</strong> lulus SNBP berarti tidak bisa mendaftar UTBK-SNBT dan Mandiri di PTN mana pun pada tahun itu.
              </span>
            </div>
          )}
          {jalur === 'SNBT' && (
            <div className="flex items-start gap-2.5 rounded-[10px] bg-[#D5DEE9] px-4 py-2.5 text-[13px] leading-[18px] text-[#123B70]">
              <Info className="mt-0.5 size-4 shrink-0 text-[#0277CF]" aria-hidden />
              <span>
                Yang sudah lulus SNBP tidak bisa ikut SNBT. Di UNUD dan Undiksha, peserta yang lulus SNBT dan registrasi ulang tidak boleh ikut Mandiri.
              </span>
            </div>
          )}

          {loading ? (
            <div className="h-48 animate-pulse rounded-[10px] border border-[#D5DEE9] bg-white" aria-busy="true" />
          ) : tampilPnbKosong ? (
            <div className="rounded-[10px] border border-[#D5DEE9] bg-[#ECEEF2] p-5 text-[#123B70]">
              <p className="text-[17px] font-bold">Mandiri PNB — Data belum tersedia</p>
              <p className="mt-1 text-[14px] leading-[21px] text-[#555D6B]">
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
          ) : (
            <ol className="flex flex-col gap-5">
              {filtered.map((item) => {
                const done = selesai.includes(idLangkah(item));
                const aktif = !done && langkahAktif && idLangkah(langkahAktif) === idLangkah(item);
                return (
                  <li key={idLangkah(item)} className="flex items-start gap-3">
                    <button
                      type="button"
                      onClick={() => toggleSelesai(item)}
                      aria-pressed={done}
                      aria-label={`${done ? 'Batalkan' : 'Tandai selesai'}: ${item.judul}`}
                      className={cn(
                        'mt-0.5 grid size-5 shrink-0 cursor-pointer place-items-center rounded-full border-[1.5px] transition-colors',
                        done
                          ? 'border-[#0277CF] bg-[#0277CF] text-white'
                          : aktif
                            ? 'border-[#0277CF] bg-white'
                            : 'border-[#D5DEE9] bg-white hover:border-[#028DEE]'
                      )}
                    >
                      {done && <Check className="size-3 stroke-[3]" aria-hidden />}
                      {aktif && <span className="size-2 rounded-full bg-[#0277CF]" aria-hidden />}
                    </button>
                    <div className="min-w-0">
                      <p
                        className={cn(
                          'text-[15px] leading-[22px] text-[#123B70]',
                          aktif && 'font-bold'
                        )}
                      >
                        {item.judul}
                        {ptn === 'Semua' && item.ptn ? (
                          <span className="ml-2 rounded-full bg-[#E8F4FF] px-2 py-0.5 text-[11px] font-semibold text-[#0266B0]">
                            {item.ptn}
                          </span>
                        ) : null}
                      </p>
                      <p className="text-[13px] leading-[18px] text-[#6B6B6B]">
                        {item.jadwal_referensi_2026 || 'Tanggal belum tersedia'}
                      </p>
                      {item.deskripsi && (
                        <p className="mt-1 text-[13px] leading-[18px] text-[#6B6B6B]">{item.deskripsi}</p>
                      )}
                      {item.tautan_resmi && (
                        <a
                          href={item.tautan_resmi}
                          target="_blank"
                          rel="noreferrer"
                          className="mt-1 inline-flex items-center gap-1 text-[13px] font-medium text-[#0277CF] hover:underline"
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

          <p className="text-[13px] leading-[18px] text-[#6B6B6B]">
            Sumber: snpmb.id · referensi seleksi 2026 · roadmap statis, tanpa pengingat otomatis
          </p>
        </div>

        <aside className="flex flex-col gap-3 rounded-[10px] border border-[#D5DEE9] bg-white p-5 xl:sticky xl:top-6">
          <h2 className="text-[17px] leading-[24px] font-bold text-[#123B70]">Daftar berkas</h2>
          <ul className="flex flex-col gap-0.5 text-[15px] leading-[22px] text-[#123B70]">
            {daftarBerkas.map((b) => (
              <li key={b}>
                <label className="flex cursor-pointer items-start gap-2">
                  <input type="checkbox" className="mt-1.5 size-4 shrink-0 accent-[#0277CF]" />
                  <span>{b}</span>
                </label>
              </li>
            ))}
          </ul>
          <button
            type="button"
            onClick={unduhDaftarBerkas}
            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-[10px] border-[1.5px] border-[#028DEE] bg-white px-4 py-3 font-heading text-[15px] text-[#0277CF] transition-colors hover:bg-[#E8F4FF]"
          >
            <Download className="size-4" aria-hidden />
            <span>Unduh daftar berkas</span>
          </button>
        </aside>
      </div>
    </section>
  );
}
