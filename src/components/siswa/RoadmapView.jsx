'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Calendar,
  CheckSquare,
  ChevronDown,
  ExternalLink,
  FileText,
  Info,
} from 'lucide-react';
import { cn } from '@/lib/utils';

const JALUR_OPSI = ['Semua', 'SNBP', 'SNBT', 'Mandiri'];
const PTN_OPSI = ['Semua', 'Nasional', 'UNUD', 'Undiksha', 'PNB'];

const BERKAS_UMUM = [
  ['NISN', 'SNBP, SNBT, Undiksha'],
  ['NIK & tanggal lahir sesuai Pusdatin', 'SNBP, SNBT'],
  ['Surel aktif & nomor WhatsApp aktif', 'Semua jalur'],
  ['Nilai rapor semester 1–5', 'SNBP (PDSS) & Mandiri'],
  ['Nilai TKA', 'SNBP (syarat eligible), UNUD Perangkingan TKA'],
  ['Skor UTBK', 'SNBT, UNUD UTBK-SNBT, Undiksha Skor UTBK'],
  ['KTP / KK / paspor', 'UNUD (semua skema)'],
  ['Pas foto .jpg maksimal 300 KB', 'UNUD'],
  ['Ijazah / SKL / surat keterangan kelas XII', 'UNUD, Undiksha (maks. 1 MB), UTBK'],
  ['Sertifikat prestasi (terkurasi Puspresnas)', 'UNUD & Undiksha Rapor/Talent Scouting'],
  ['Portofolio (khusus Seni & Olahraga)', 'SNBP, SNBT, beberapa jalur Undiksha'],
  ['Nomor KIP Kuliah', 'SNBP & SNBT bila berminat KIP Kuliah'],
];

export default function RoadmapView() {
  const [steps, setSteps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [jalur, setJalur] = useState('Semua');
  const [ptn, setPtn] = useState('Semua');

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
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    return steps.filter((s) => {
      if (
        jalur !== 'Semua' &&
        !String(s.jalur || '').toLowerCase().includes(jalur.toLowerCase())
      ) {
        return false;
      }
      if (ptn !== 'Semua' && String(s.ptn || '').toLowerCase() !== ptn.toLowerCase()) {
        return false;
      }
      return true;
    });
  }, [steps, jalur, ptn]);

  const tampilPnbKosong = ptn === 'PNB' && (jalur === 'Semua' || jalur === 'Mandiri');

  return (
    <section className="ux-fade-up mx-auto flex w-full max-w-[1120px] flex-col gap-6 px-4 pt-10 pb-12 md:px-10">
      <div className="space-y-2">
        <h1 className="font-heading text-[32px] leading-tight text-[#123B70] md:text-[36px]">
          Roadmap per <span className="text-[#028DEE]">jalur</span>
        </h1>
        <p className="text-[15px] leading-[22px] text-[#6B6B6B]">
          Urutan langkah dan berkas berdasarkan juknis referensi SNPMB 2026 serta penerimaan Mandiri UNUD, Undiksha, dan PNB.
        </p>
      </div>

      {/* Tab Jalur underline sesuai Figma */}
      <div className="flex w-full" role="tablist" aria-label="Filter jalur roadmap">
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

      {/* Filter PTN pills */}
      <div className="flex flex-wrap items-center justify-between gap-3">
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
        {!loading && !tampilPnbKosong && (
          <p className="text-[13px] text-[#6B6B6B]">
            Menampilkan <strong className="text-[#123B70]">{filtered.length}</strong> dari {steps.length} langkah
          </p>
        )}
      </div>

      {/* Checklist Berkas Umum */}
      <details className="group rounded-[10px] border border-[#D5DEE9] bg-white p-4">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-[15px] font-semibold text-[#123B70] [&::-webkit-details-marker]:hidden">
          <span className="inline-flex items-center gap-2">
            <CheckSquare className="size-4 text-[#0277CF]" aria-hidden />
            <span>Berkas yang hampir selalu dibutuhkan (checklist umum)</span>
          </span>
          <ChevronDown
            className="size-4 text-[#6B6B6B] transition-transform group-open:rotate-180"
            aria-hidden
          />
        </summary>
        <ul className="mt-3 grid gap-2 border-t border-[#D5DEE9] pt-3 text-[13px] sm:grid-cols-2">
          {BERKAS_UMUM.map(([berkas, pakai]) => (
            <li key={berkas} className="rounded-[8px] bg-[#F7FAFD] px-3 py-2">
              <strong className="text-[#123B70]">{berkas}</strong>
              <span className="block text-[#6B6B6B]">Dipakai di: {pakai}</span>
            </li>
          ))}
        </ul>
      </details>

      {/* Peringatan Lockout Jalur */}
      {jalur === 'SNBP' && (
        <div className="ux-scale-in flex items-start gap-2.5 rounded-[10px] bg-warning px-4 py-3 text-[13px] leading-[18px] text-warning-foreground">
          <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden />
          <span>
            <strong>Penting (SNBP):</strong> Lulus SNBP berarti tidak bisa mendaftar UTBK-SNBT dan tidak bisa mendaftar Mandiri di PTN mana pun pada tahun itu.
          </span>
        </div>
      )}
      {jalur === 'SNBT' && (
        <div className="ux-scale-in flex items-start gap-2.5 rounded-[10px] bg-[#D5DEE9] px-4 py-2.5 text-[13px] leading-[18px] text-[#123B70]">
          <Info className="mt-0.5 size-4 shrink-0 text-[#0277CF]" aria-hidden />
          <span>
            Yang sudah lulus SNBP tidak bisa ikut SNBT. Di UNUD dan Undiksha, peserta yang lulus SNBT dan registrasi ulang tidak boleh ikut Mandiri.
          </span>
        </div>
      )}

      {loading ? (
        <div className="h-48 animate-pulse rounded-[10px] border border-[#D5DEE9] bg-white" aria-busy="true" />
      ) : tampilPnbKosong ? (
        <div className="ux-scale-in rounded-[10px] border border-[#D5DEE9] bg-[#ECEEF2] p-5 text-[#123B70]">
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
        <ol className="ux-stagger space-y-3">
          {filtered.map((item) => (
            <li
              key={item._id || item.kode_langkah}
              className="ux-hover-lift rounded-[10px] border border-[#D5DEE9] bg-white p-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="rounded-full bg-[#E8F4FF] px-3 py-0.5 text-[12px] font-semibold text-[#0266B0]">
                  {item.jalur} · {item.ptn}
                  {item.skema && item.skema !== item.jalur ? ` · ${item.skema}` : ''}
                </span>
                {item.jadwal_referensi_2026 && (
                  <span className="inline-flex items-center gap-1 text-[12px] text-[#6B6B6B]">
                    <Calendar className="size-3.5" aria-hidden />
                    {item.jadwal_referensi_2026} (referensi 2026)
                  </span>
                )}
              </div>
              <h2 className="mt-2 text-[17px] leading-[24px] font-bold text-[#123B70]">
                Langkah {item.urutan}: {item.judul}
              </h2>
              {item.pelaku && (
                <p className="mt-0.5 text-[13px] text-[#6B6B6B]">Pelaku: {item.pelaku}</p>
              )}
              {item.deskripsi && (
                <p className="mt-2 text-[14px] leading-[21px] text-[#6B6B6B]">{item.deskripsi}</p>
              )}
              {item.berkas?.length > 0 && (
                <p className="mt-2 flex items-start gap-1.5 text-[13px] text-[#123B70]">
                  <FileText className="mt-0.5 size-4 shrink-0 text-[#0277CF]" aria-hidden />
                  <span>Berkas: {item.berkas.join(', ')}</span>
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
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
