'use client';

import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatKeketatan } from '@/lib/zona/keketatan';

const KEKETATAN_ROWS = ['Longgar', 'Moderat', 'Ketat'];
const PITA_COLS = ['Kuat', 'Sedang', 'Kurang'];

const ZONA_MINI_CLS = {
  Aman: 'bg-[#E4F3EA] text-[#1D7347]',
  Realistis: 'bg-[#EAF0FD] text-[#2456D3]',
  Menantang: 'bg-[#FCEDE2] text-[#A84B14]',
};

export default function GlassBoxBreakdown({ item, jalur, pitaInfo, aturanZona }) {
  const [terbuka, setTerbuka] = useState(false);

  const pitaSiswa = item?.pita || pitaInfo?.pita || null;
  const kategoriKeketatan = item?.keketatan?.kategori || 'Data terbatas';
  const matriks = aturanZona?.matriks_zona;
  const ambang = jalur === 'snbp' ? aturanZona?.pita_rapor : aturanZona?.pita_utbk;
  const jenisNilai = jalur === 'snbp' ? 'rapor' : 'UTBK';

  return (
    <div className="mt-1 border-t border-[#EDF0F3] pt-2">
      <button
        type="button"
        aria-expanded={terbuka}
        onClick={() => setTerbuka((v) => !v)}
        className="inline-flex cursor-pointer items-center gap-1.5 text-[12px] font-semibold text-[#0277CF] hover:underline"
      >
        <span>Kenapa zona ini muncul?</span>
        <ChevronDown
          className={cn('size-3.5 transition-transform', terbuka && 'rotate-180')}
          aria-hidden
        />
      </button>

      {terbuka && (
        <div className="mt-2.5 space-y-3 rounded-[12px] border border-[#DCE6F2] bg-[#F7FAFD] p-3.5 text-[12px] leading-[18px] text-[#123B70]">
          {/* 2 Sumbu */}
          <div className="grid gap-2 sm:grid-cols-2">
            <div className="rounded-[10px] border border-[#DCE6F2] bg-white p-2.5">
              <p className="font-semibold text-[#0266B0]">1. Posisi nilaimu</p>
              <p className="mt-0.5 font-medium">
                {pitaSiswa ? `Kelompok ${pitaSiswa}` : 'Belum diisi'}
                {pitaInfo?.rata != null ? ` (rata-rata ${pitaInfo.rata})` : ''}
              </p>
              {ambang && (
                <p className="mt-0.5 text-[11px] text-[#6B6B6B]">
                  Patokan {jenisNilai}: Kuat mulai {ambang.kuat_min}, Sedang mulai {ambang.sedang_min}.
                </p>
              )}
            </div>
            <div className="rounded-[10px] border border-[#DCE6F2] bg-white p-2.5">
              <p className="font-semibold text-[#0266B0]">2. Tingkat persaingan prodi</p>
              <p className="mt-0.5 font-medium">{kategoriKeketatan}</p>
              <p className="mt-0.5 text-[11px] text-[#6B6B6B] tabular-nums">
                {item?.keketatan?.rasio != null
                  ? `${item.keketatan.rasio > 100 ? formatKeketatan(item.keketatan.rasio) : `Sekitar ${item.keketatan.rasio}% diterima`} (${item.keketatan.daya_tampung_2026} kursi dari ${item.keketatan.peminat_2025} peminat 2025)`
                  : 'Data peminat 2025 belum tersedia'}
              </p>
            </div>
          </div>

          {matriks ? (
            <div>
              <p className="mb-1.5 font-semibold text-[#0266B0]">
                Cara sistem membaca posisimu
              </p>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-center text-[11px]">
                  <thead>
                    <tr className="text-[#6B6B6B]">
                      <th className="border border-[#DCE6F2] bg-white px-2 py-1 text-left font-medium">
                        Persaingan \ Nilai
                      </th>
                      {PITA_COLS.map((col) => (
                        <th
                          key={col}
                          className="border border-[#DCE6F2] bg-white px-2 py-1 font-medium"
                        >
                          {col}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {KEKETATAN_ROWS.map((row) => (
                      <tr key={row}>
                        <th className="border border-[#DCE6F2] bg-white px-2 py-1 text-left font-medium text-[#123B70]">
                          {row}
                        </th>
                        {PITA_COLS.map((col) => {
                          const cellZona = matriks?.[row]?.[col] || 'Data terbatas';
                          const isActive =
                            row === kategoriKeketatan && col === pitaSiswa;
                          return (
                            <td
                              key={col}
                              className={cn(
                                'border border-[#DCE6F2] px-2 py-1 transition-all',
                                isActive
                                  ? 'border-2 border-[#0277CF] bg-[#E8F4FF] font-bold text-[#123B70] ring-1 ring-[#0277CF]'
                                  : cn(
                                      'opacity-75',
                                      ZONA_MINI_CLS[cellZona] || 'bg-white text-[#6B6B6B]'
                                    )
                              )}
                            >
                              {cellZona}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <p>Hitung ulang zona untuk melihat aturan yang digunakan.</p>
          )}

          {/* Status TKA */}
          <div className="rounded-[10px] border border-[#DCE6F2] bg-white p-2.5">
            <p className="font-semibold text-[#0266B0]">
              Kesesuaian mapel TKA (acuan Kepmendikdasmen 102/M/2025):{' '}
              <span className="text-[#123B70]">
                {item?.tka?.label || 'Data terbatas'}
              </span>
            </p>
            {item?.tka?.pesan && (
              <p className="mt-0.5 text-[11px] text-[#6B6B6B]">{item.tka.pesan}</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
