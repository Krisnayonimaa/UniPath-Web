'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

const PTN_LIST = ['Semua', 'UNUD', 'Undiksha', 'PNB'];
const JENJANG_LIST = ['Semua', 'S1', 'D4', 'D3'];
const JALUR_LIST = ['SNBP', 'SNBT'];

export default function ProdiExplorer() {
  const [prodiList, setProdiList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  const [ptn, setPtn] = useState('Semua');
  const [jenjang, setJenjang] = useState('Semua');
  const [jalur, setJalur] = useState('SNBP');
  const [query, setQuery] = useState('');

  useEffect(() => {
    let active = true;
    fetch('/api/prodi')
      .then(async (res) => {
        const json = await res.json().catch(() => ({}));
        if (!res.ok) {
          throw new Error(json?.error || 'Gagal memuat data prodi.');
        }
        return Array.isArray(json.data) ? json.data : [];
      })
      .then((list) => {
        if (active) setProdiList(list);
      })
      .catch((err) => {
        if (active) {
          setError(
            err?.message || 'Koneksi terganggu saat memuat data prodi. Coba lagi.'
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [reloadKey]);

  function handleRetry() {
    setLoading(true);
    setError('');
    setReloadKey((k) => k + 1);
  }

  const hasilFilter = useMemo(() => {
    const q = query.trim().toLowerCase();
    return prodiList.filter((item) => {
      if (ptn !== 'Semua' && item.ptn !== ptn) return false;
      if (jenjang !== 'Semua' && item.jenjang !== jenjang) return false;
      if (!q) return true;
      return (
        item.nama_prodi?.toLowerCase().includes(q) ||
        item.ptn?.toLowerCase().includes(q) ||
        item.fakultas?.toLowerCase().includes(q) ||
        item.rumpun?.toLowerCase().includes(q)
      );
    });
  }, [prodiList, ptn, jenjang, query]);

  if (loading) {
    return (
      <div className="space-y-4" aria-busy="true">
        <div className="h-12 animate-pulse rounded-[10px] border border-[#D5DEE9] bg-white" />
        <div className="h-72 animate-pulse rounded-[12px] border border-[#D5DEE9] bg-white" />
      </div>
    );
  }

  if (error) {
    return (
      <div
        role="alert"
        className="rounded-[10px] border border-danger-foreground/25 bg-danger p-6 text-danger-foreground"
      >
        <p className="font-heading font-semibold">Data belum berhasil dimuat</p>
        <p className="mt-1 text-sm">{error}</p>
        <button
          type="button"
          onClick={handleRetry}
          className="mt-4 inline-flex cursor-pointer items-center justify-center rounded-[10px] border-[1.5px] border-[#028DEE] bg-white px-4 py-2 font-heading text-sm font-semibold text-[#0277CF] hover:bg-[#E8F4FF]"
        >
          Coba lagi
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Baris pencarian & 3 dropdown sesuai Figma */}
      <div className="flex flex-col gap-3 md:flex-row md:items-end">
        <div className="flex flex-1 flex-col gap-1.5">
          <label
            htmlFor="cari-prodi"
            className="text-[13px] leading-[18px] font-medium text-[#123B70]"
          >
            Cari prodi
          </label>
          <input
            id="cari-prodi"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Contoh: Informatika"
            className="h-[48px] w-full rounded-[10px] border border-[#8E8E8E] bg-white px-3.5 text-[15px] text-[#123B70] placeholder:text-[#6B6B6B] focus:border-[#028DEE] focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label className="sr-only" htmlFor="filter-ptn">
            Filter PTN
          </label>
          <select
            id="filter-ptn"
            value={ptn}
            onChange={(e) => setPtn(e.target.value)}
            aria-label="Filter PTN"
            className="h-[48px] cursor-pointer rounded-[10px] border border-[#8E8E8E] bg-white px-3.5 text-[13px] font-medium text-[#123B70] focus:border-[#028DEE] focus:outline-none"
          >
            {PTN_LIST.map((p) => (
              <option key={p} value={p}>
                {p === 'Semua' ? 'PTN: Semua' : p}
              </option>
            ))}
          </select>

          <label className="sr-only" htmlFor="filter-jenjang">
            Filter Jenjang
          </label>
          <select
            id="filter-jenjang"
            value={jenjang}
            onChange={(e) => setJenjang(e.target.value)}
            aria-label="Filter Jenjang"
            className="h-[48px] cursor-pointer rounded-[10px] border border-[#8E8E8E] bg-white px-3.5 text-[13px] font-medium text-[#123B70] focus:border-[#028DEE] focus:outline-none"
          >
            {JENJANG_LIST.map((j) => (
              <option key={j} value={j}>
                {j === 'Semua' ? 'Jenjang: Semua' : j}
              </option>
            ))}
          </select>

          <label className="sr-only" htmlFor="filter-jalur">
            Pilih Jalur
          </label>
          <select
            id="filter-jalur"
            value={jalur}
            onChange={(e) => setJalur(e.target.value)}
            aria-label="Pilih Jalur"
            className="h-[48px] cursor-pointer rounded-[10px] border border-[#8E8E8E] bg-white px-3.5 text-[13px] font-medium text-[#123B70] focus:border-[#028DEE] focus:outline-none"
          >
            {JALUR_LIST.map((j) => (
              <option key={j} value={j}>
                Jalur: {j}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Ringkasan & CTA cek peluang */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-[13px] text-[#6B6B6B]">
        <p>
          Menampilkan <strong className="text-[#123B70]">{hasilFilter.length}</strong> dari {prodiList.length} prodi (jalur {jalur}).
        </p>
        <Link
          href="/daftar"
          className="inline-flex items-center gap-1 font-medium text-[#0277CF] underline-offset-4 hover:underline"
        >
          <span>Cek zona pribadimu</span>
          <ArrowRight className="size-4" aria-hidden />
        </Link>
      </div>

      {/* Tabel Data Prodi */}
      {hasilFilter.length === 0 ? (
        <div className="rounded-[12px] border border-[#D5DEE9] bg-white p-8 text-center">
          <p className="font-heading font-semibold text-[#123B70]">
            Tidak ada prodi yang cocok dengan pencarianmu.
          </p>
          <p className="mt-1 text-[13px] text-[#6B6B6B]">
            Coba hapus kata kunci atau ubah filter PTN dan jenjang.
          </p>
          <button
            type="button"
            onClick={() => {
              setPtn('Semua');
              setJenjang('Semua');
              setQuery('');
            }}
            className="mt-4 inline-flex cursor-pointer items-center justify-center rounded-[10px] border-[1.5px] border-[#028DEE] bg-white px-4 py-2 font-heading text-sm font-semibold text-[#0277CF] hover:bg-[#E8F4FF]"
          >
            Reset filter
          </button>
        </div>
      ) : (
        <>
        {/* Layar sempit: kartu per prodi (sesuai Figma) */}
        <ul className="flex flex-col gap-4 md:hidden">
          {hasilFilter.map((item) => {
            const dt = jalur === 'SNBP' ? item.daya_tampung_snbp_2026 : item.daya_tampung_snbt_2026;
            const peminat = jalur === 'SNBP' ? item.peminat_snbp_2025 : item.peminat_snbt_2025;
            return (
              <li
                key={item._id || item.kode_prodi}
                className="rounded-[10px] border border-[#D5DEE9] bg-white p-4"
              >
                <h2 className="text-[17px] leading-[24px] font-bold text-[#123B70]">
                  {item.nama_prodi} · {item.ptn}
                </h2>
                <p className="mt-2 text-[14px] leading-[21px] text-[#123B70]">
                  {item.jenjang} · Daya tampung {dt ?? '—'} · Peminat {peminat ?? '—'}
                </p>
                {item.wajib_smbjm_cbt && (
                  <span className="mt-1 inline-block rounded bg-[#FFF0CF] px-1.5 py-0.5 text-[11px] font-medium text-[#85520F]">
                    SMBJM CBT
                  </span>
                )}
                <p className="mt-1 text-[13px] leading-[18px] text-[#6B6B6B]">
                  Sumber: {item.sumber || 'SNPMB'} 2025 / 2026
                </p>
              </li>
            );
          })}
        </ul>
        <div className="hidden overflow-hidden rounded-[12px] border border-[#D5DEE9] bg-white md:block">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] border-collapse text-left text-[13px] leading-[18px] text-[#123B70]">
              <thead>
                <tr className="border-b border-[#D5DEE9] bg-[#F5F5F5] font-medium text-[#123B70]">
                  <th className="px-3 py-2.5">Prodi</th>
                  <th className="px-3 py-2.5">PTN</th>
                  <th className="px-3 py-2.5">Jenjang</th>
                  <th className="px-3 py-2.5">Daya tampung</th>
                  <th className="px-3 py-2.5">Peminat</th>
                  <th className="px-3 py-2.5">Tahun</th>
                  <th className="px-3 py-2.5">Sumber</th>
                </tr>
              </thead>
              <tbody>
                {hasilFilter.map((item) => {
                  const dt =
                    jalur === 'SNBP'
                      ? item.daya_tampung_snbp_2026
                      : item.daya_tampung_snbt_2026;
                  const peminat =
                    jalur === 'SNBP'
                      ? item.peminat_snbp_2025
                      : item.peminat_snbt_2025;
                  return (
                    <tr
                      key={item._id || item.kode_prodi}
                      className="border-b border-[#D5DEE9] transition-colors last:border-b-0 hover:bg-[#F7FAFD]"
                    >
                      <td className="px-3 py-2.5 font-medium text-[#123B70]">
                        {item.nama_prodi}
                        {item.wajib_smbjm_cbt && (
                          <span className="ml-2 inline-block rounded bg-[#FFF0CF] px-1.5 py-0.5 text-[10px] font-medium text-[#85520F]">
                            SMBJM CBT
                          </span>
                        )}
                      </td>
                      <td className="px-3 py-2.5 whitespace-nowrap">{item.ptn}</td>
                      <td className="px-3 py-2.5 whitespace-nowrap">{item.jenjang}</td>
                      <td className="px-3 py-2.5 whitespace-nowrap">{dt ?? '—'}</td>
                      <td className="px-3 py-2.5 whitespace-nowrap">{peminat ?? '—'}</td>
                      <td className="px-3 py-2.5 whitespace-nowrap">2025 / 2026</td>
                      <td className="px-3 py-2.5 whitespace-nowrap">
                        {item.sumber || 'SNPMB'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
        </>
      )}

      {/* Tentang data callout */}
      <div className="rounded-[10px] border border-[#D5DEE9] bg-[#E8F4FF] p-5 text-[#123B70]">
        <h2 className="text-[17px] leading-[24px] font-bold">Tentang data</h2>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-[14px] leading-[21px]">
          <li>Angka peminat adalah data seleksi 2025, daya tampung 2026 dipakai sebagai referensi seleksi 2026.</li>
          <li>&quot;—&quot; atau &quot;Data terbatas&quot; berarti peminat atau daya tampung belum tersedia, sehingga zona tidak dihitung.</li>
          <li>Sumber resmi berasal dari portal SNPMB 2026 dan laman penerimaan UNUD, Undiksha, serta PNB.</li>
        </ul>
      </div>
    </div>
  );
}
