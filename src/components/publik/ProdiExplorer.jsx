'use client';

import { Fragment, memo, useCallback, useDeferredValue, useEffect, useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { ArrowRight, ChevronDown, ChevronUp, ExternalLink, RotateCcw } from 'lucide-react';
import { KerangkaProdi } from '@/components/publik/ProdiStatusMuat';
import { cn } from '@/lib/utils';
import { formatAkreditasi, formatFakultas, formatTahunData } from '@/lib/prodi-label';
import { formatKeketatan, hitungKeketatan, labelKeketatan } from '@/lib/zona/keketatan';

// Hanya dipakai di tab "Cek zona cepat": jangan ikut bundle awal tab daftar.
const CekZonaCepat = dynamic(() => import('@/components/publik/CekZonaCepat'));

const JUMLAH_PER_TAHAP = 20;
const PTN_LIST = ['Semua', 'UNUD', 'Undiksha', 'PNB'];
const JENJANG_LIST = ['Semua', 'S1', 'D4', 'D3'];
const JALUR_LIST = ['SNBP', 'SNBT'];
const SORT_LIST = [
  { id: 'nama-asc', label: 'Urutkan: Nama A–Z' },
  { id: 'longgar', label: 'Urutkan: Keketatan paling longgar' },
  { id: 'ketat', label: 'Urutkan: Keketatan paling ketat' },
  { id: 'kuota-desc', label: 'Urutkan: Daya tampung terbanyak' },
];

const PTN_PORTAL_URL = {
  UNUD: 'https://e-registrasi.unud.ac.id/',
  Undiksha: 'https://penerimaan.undiksha.ac.id/',
  PNB: 'https://penerimaan.pnb.ac.id/',
};

const KEKETATAN_PILL = {
  Longgar: 'bg-[#E2F3E9] text-[#216947]',
  Moderat: 'bg-[#E8F4FF] text-[#0266B0]',
  Ketat: 'bg-[#F8E9E6] text-[#934B3C]',
  'Data terbatas': 'bg-[#EDF0F3] text-[#4A5A6B]',
};

function formatUkt(val) {
  if (!val) return 'Data terbatas';
  const trimmed = String(val).trim();
  if (!trimmed || trimmed.toUpperCase() === 'TD') return 'Data terbatas';
  return /^rp/i.test(trimmed) ? trimmed : `Rp ${trimmed}`;
}

function getRowId(item) {
  return item._id || item.kode_prodi || `${item.ptn}-${item.jenjang}-${item.nama_prodi}`;
}

/** Nilai yang tampil bergantung jalur aktif; keketatan sudah dihitung sekali di siapkanProdi. */
function nilaiJalur(item, jalur) {
  return jalur === 'SNBP'
    ? { dt: item.daya_tampung_snbp_2026, peminat: item.peminat_snbp_2025, kek: item._kekSnbp }
    : { dt: item.daya_tampung_snbt_2026, peminat: item.peminat_snbt_2025, kek: item._kekSnbt };
}

/** Format dan hitung semua nilai tampilan sekali per data, bukan tiap render atau ketikan. */
function siapkanProdi(item) {
  return {
    ...item,
    _kekSnbp: hitungKeketatan(item.daya_tampung_snbp_2026, item.peminat_snbp_2025),
    _kekSnbt: hitungKeketatan(item.daya_tampung_snbt_2026, item.peminat_snbt_2025),
    _rumpun: formatFakultas(item.rumpun || item.fakultas),
    _tahunData: formatTahunData(item.keterangan_tahun_data),
    _tahunMandiri: /DT_mandiri2025/.test(item.keterangan_tahun_data || '') ? 2025 : 2026,
    _ukt: formatUkt(item.ukt_rentang),
    _akreditasi: formatAkreditasi(item.akreditasi),
    _cari: [item.nama_prodi, item.ptn, item.fakultas, formatFakultas(item.rumpun || item.fakultas)]
      .filter(Boolean)
      .join(' ')
      .toLowerCase(),
  };
}

function bandingkanRasio(a, b, jalur, arah) {
  const ra = nilaiJalur(a, jalur).kek.rasio;
  const rb = nilaiJalur(b, jalur).kek.rasio;
  if (ra === null && rb === null) return a.nama_prodi.localeCompare(b.nama_prodi, 'id');
  if (ra === null) return 1;
  if (rb === null) return -1;
  return arah === 'longgar' ? rb - ra : ra - rb;
}

/** Ambil JSON dengan batas waktu dan satu kali coba ulang singkat. */
async function ambilDenganUlang(url) {
  const ambil = async () => {
    const res = await fetch(url, { signal: AbortSignal.timeout(10000) });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return res.json();
  };
  try {
    return await ambil();
  } catch {
    await new Promise((lanjut) => setTimeout(lanjut, 800));
    return ambil();
  }
}

export default function ProdiExplorer({ initialData }) {
  // Data biasanya sudah dikirim server; bila kosong, ambil sendiri dari /api/prodi.
  const adaDataServer = initialData?.length > 0;
  const [dataKlien, setDataKlien] = useState([]);
  const [statusMuat, setStatusMuat] = useState(adaDataServer ? 'siap' : 'memuat');
  const prodiList = adaDataServer ? initialData : dataKlien;

  useEffect(() => {
    if (statusMuat !== 'memuat') return undefined;
    let aktif = true;
    ambilDenganUlang('/api/prodi')
      .then((json) => {
        if (!json?.data?.length) throw new Error('Data prodi kosong');
        if (!aktif) return;
        setDataKlien(json.data);
        setStatusMuat('siap');
      })
      .catch(() => {
        if (aktif) setStatusMuat('gagal');
      });
    return () => {
      aktif = false;
    };
  }, [statusMuat]);

  const prodiSiap = useMemo(() => prodiList.map(siapkanProdi), [prodiList]);

  const [batasTampil, setBatasTampil] = useState(JUMLAH_PER_TAHAP);
  const [tabAktif, setTabAktif] = useState('daftar');
  const [ptn, setPtn] = useState('Semua');
  const [jenjang, setJenjang] = useState('Semua');
  const [rumpun, setRumpun] = useState('Semua');
  const [jalur, setJalur] = useState('SNBP');
  const [sortBy, setSortBy] = useState('nama-asc');
  const [query, setQuery] = useState('');
  // Input tetap responsif; filter berat menyusul saat browser senggang.
  const queryTunda = useDeferredValue(query);
  const [expandedId, setExpandedId] = useState(null);

  const toggleDetail = useCallback(
    (rowId) => setExpandedId((prev) => (prev === rowId ? null : rowId)),
    []
  );

  const rumpunList = useMemo(() => {
    const set = new Set();
    for (const item of prodiSiap) {
      set.add(item._rumpun);
    }
    return ['Semua', ...Array.from(set).sort((a, b) => a.localeCompare(b, 'id'))];
  }, [prodiSiap]);

  const hasilFilter = useMemo(() => {
    const q = queryTunda.trim().toLowerCase();
    const filtered = prodiSiap.filter((item) => {
      if (ptn !== 'Semua' && item.ptn !== ptn) return false;
      if (jenjang !== 'Semua' && item.jenjang !== jenjang) return false;
      if (rumpun !== 'Semua' && item._rumpun !== rumpun) return false;
      return !q || item._cari.includes(q);
    });

    filtered.sort((a, b) => {
      if (sortBy === 'longgar' || sortBy === 'ketat') return bandingkanRasio(a, b, jalur, sortBy);
      if (sortBy === 'kuota-desc') {
        return (nilaiJalur(b, jalur).dt ?? -1) - (nilaiJalur(a, jalur).dt ?? -1);
      }
      return a.nama_prodi.localeCompare(b.nama_prodi, 'id');
    });

    return filtered;
  }, [prodiSiap, ptn, jenjang, rumpun, jalur, sortBy, queryTunda]);

  const prodiTampil = hasilFilter.slice(0, batasTampil);

  if (!adaDataServer && statusMuat === 'memuat') return <KerangkaProdi />;
  if (!adaDataServer && statusMuat === 'gagal') {
    return (
      <div role="alert" className="rounded-[12px] border border-[#D5DEE9] bg-white p-8 text-center">
        <p className="font-heading font-semibold text-[#123B70]">Data prodi belum berhasil dimuat</p>
        <p className="mt-1 text-[13px] text-[#6B6B6B]">Koneksi sedang terganggu. Coba lagi sebentar ya.</p>
        <button
          type="button"
          onClick={() => setStatusMuat('memuat')}
          className="mt-4 inline-flex cursor-pointer items-center gap-2 rounded-[10px] bg-[#0277CF] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#0266B0]"
        >
          <RotateCcw className="size-4" aria-hidden />
          Muat ulang data
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Tab switcher: Daftar prodi vs Cek zona cepat */}
      <div className="flex w-full" role="tablist" aria-label="Mode eksplorasi prodi">
        <button
          type="button"
          role="tab"
          aria-selected={tabAktif === 'daftar'}
          onClick={() => setTabAktif('daftar')}
          className={cn(
            'flex-1 cursor-pointer px-3 py-3 text-center text-[15px] transition-colors',
            tabAktif === 'daftar'
              ? 'border-b-[3px] border-[#0277CF] font-semibold text-[#0266B0]'
              : 'border-b border-[#D5DEE9] font-normal text-[#6B6B6B] hover:text-[#123B70]'
          )}
        >
          Daftar prodi ({prodiList.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tabAktif === 'coba'}
          onClick={() => setTabAktif('coba')}
          className={cn(
            'flex-1 cursor-pointer px-3 py-3 text-center text-[15px] transition-colors',
            tabAktif === 'coba'
              ? 'border-b-[3px] border-[#0277CF] font-semibold text-[#0266B0]'
              : 'border-b border-[#D5DEE9] font-normal text-[#6B6B6B] hover:text-[#123B70]'
          )}
        >
          Cek zona cepat (tanpa daftar)
        </button>
      </div>

      {tabAktif === 'coba' ? (
        <CekZonaCepat prodiList={prodiList} />
      ) : (
        <>
          {/* Baris pencarian & filter */}
          <div className="flex flex-col gap-3">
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

            <div className="flex flex-wrap items-center gap-2">
              <label className="sr-only" htmlFor="filter-rumpun">
                Filter Rumpun atau Fakultas
              </label>
              <select
                id="filter-rumpun"
                value={rumpun}
                onChange={(e) => setRumpun(e.target.value)}
                aria-label="Filter Rumpun"
                className="h-[44px] max-w-full cursor-pointer rounded-[10px] border border-[#8E8E8E] bg-white px-3.5 text-[13px] font-medium text-[#123B70] focus:border-[#028DEE] focus:outline-none sm:max-w-[280px]"
              >
                {rumpunList.map((r) => (
                  <option key={r} value={r}>
                    {r === 'Semua' ? 'Rumpun / Fakultas: Semua' : r}
                  </option>
                ))}
              </select>

              <label className="sr-only" htmlFor="sort-prodi">
                Urutkan prodi
              </label>
              <select
                id="sort-prodi"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                aria-label="Urutkan prodi"
                className="h-[44px] max-w-full cursor-pointer rounded-[10px] border border-[#8E8E8E] bg-white px-3.5 text-[13px] font-medium text-[#123B70] focus:border-[#028DEE] focus:outline-none"
              >
                {SORT_LIST.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Ringkasan & CTA */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-[13px] text-[#6B6B6B]">
            <p>
              Menampilkan <strong className="text-[#123B70]">{prodiTampil.length}</strong> dari {hasilFilter.length} prodi yang cocok (jalur {jalur}).
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => setTabAktif('coba')}
                className="cursor-pointer font-medium text-[#0277CF] underline-offset-4 hover:underline"
              >
                Coba cek zona tanpa daftar
              </button>
              <Link
                href="/daftar"
                className="inline-flex items-center gap-1 font-medium text-[#0277CF] underline-offset-4 hover:underline"
              >
                <span>Cek zona pribadimu</span>
                <ArrowRight className="size-4" aria-hidden />
              </Link>
            </div>
          </div>

          {/* Tabel Data Prodi */}
          {hasilFilter.length === 0 ? (
            <div className="rounded-[12px] border border-[#D5DEE9] bg-white p-8 text-center">
              <p className="font-heading font-semibold text-[#123B70]">
                Tidak ada prodi yang cocok dengan pencarianmu.
              </p>
              <p className="mt-1 text-[13px] text-[#6B6B6B]">
                Coba hapus kata kunci atau ubah filter PTN, jenjang, dan rumpun.
              </p>
              <button
                type="button"
                onClick={() => {
                  setPtn('Semua');
                  setJenjang('Semua');
                  setRumpun('Semua');
                  setSortBy('nama-asc');
                  setQuery('');
                }}
                className="mt-4 inline-flex cursor-pointer items-center justify-center rounded-[10px] border-[1.5px] border-[#028DEE] bg-white px-4 py-2 font-sans text-sm font-semibold tracking-[-0.01em] text-[#0277CF] hover:bg-[#E8F4FF]"
              >
                Reset filter
              </button>
            </div>
          ) : (
            <>
              {/* Layar sempit: kartu per prodi (390px) */}
              <ul className="flex flex-col gap-4 md:hidden">
                {prodiTampil.map((item) => (
                  <KartuProdi
                    key={getRowId(item)}
                    item={item}
                    jalur={jalur}
                    isOpen={expandedId === getRowId(item)}
                    onToggle={toggleDetail}
                  />
                ))}
              </ul>

              {/* Layar desktop/tablet */}
              <div className="hidden overflow-hidden rounded-[12px] border border-[#D5DEE9] bg-white md:block">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[780px] border-collapse text-left text-[13px] leading-[18px] text-[#123B70]">
                    <thead>
                      <tr className="border-b border-[#D5DEE9] bg-[#F5F5F5] font-medium text-[#123B70]">
                        <th className="px-3 py-2.5">Prodi</th>
                        <th className="px-3 py-2.5">PTN</th>
                        <th className="px-3 py-2.5">Kuota / Peminat</th>
                        <th className="px-3 py-2.5">Keketatan</th>
                        <th className="px-3 py-2.5">Akreditasi</th>
                        <th className="px-3 py-2.5">Rentang UKT/smt</th>
                        <th className="px-3 py-2.5 text-right">Detail</th>
                      </tr>
                    </thead>
                    <tbody>
                      {prodiTampil.map((item) => (
                        <BarisProdi
                          key={getRowId(item)}
                          item={item}
                          jalur={jalur}
                          isOpen={expandedId === getRowId(item)}
                          onToggle={toggleDetail}
                        />
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
              {prodiTampil.length < hasilFilter.length && (
                <button
                  type="button"
                  onClick={() => setBatasTampil((jumlah) => jumlah + JUMLAH_PER_TAHAP)}
                  className="mx-auto cursor-pointer rounded-[10px] border-[1.5px] border-[#028DEE] bg-white px-4 py-2 font-sans text-sm font-semibold text-[#0277CF] hover:bg-[#E8F4FF]"
                >
                  Tampilkan {Math.min(JUMLAH_PER_TAHAP, hasilFilter.length - prodiTampil.length)} prodi lagi
                </button>
              )}
            </>
          )}

          {/* Tentang data callout */}
          <div className="rounded-[10px] border border-[#D5DEE9] bg-[#E8F4FF] p-5 text-[#123B70]">
            <h2 className="text-[17px] leading-[24px] font-bold">Tentang data</h2>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-[14px] leading-[21px]">
              <li>Keketatan memakai peminat 2025 dan daya tampung 2026.</li>
              <li>Rasio keketatan = daya tampung 2026 ÷ peminat 2025 × 100% (Ketat ≤ 5%, Moderat-ketat 5–15%, Moderat 15–30%, Longgar ≥ 30%).</li>
              <li>&quot;Kuota &gt; peminat&quot; berarti kursi lebih banyak daripada peminat tahun lalu.</li>
              <li>Akreditasi memakai skala Unggul, Baik Sekali, dan Baik. Huruf dalam kurung adalah nilai asli dari skala lama.</li>
              <li>&quot;—&quot; atau &quot;Data terbatas&quot; berarti peminat atau daya tampung belum tersedia, sehingga zona tidak dihitung.</li>
              <li>Sumber resmi berasal dari portal SNPMB dan laman penerimaan UNUD, Undiksha, serta PNB.</li>
            </ul>
          </div>
        </>
      )}
    </div>
  );
}

// memo: buka/tutup Detail atau mengetik hanya me-render ulang baris yang props-nya berubah.
const KartuProdi = memo(function KartuProdi({ item, jalur, isOpen, onToggle }) {
  const rowId = getRowId(item);
  const { dt, peminat, kek } = nilaiJalur(item, jalur);
  const pillCls = KEKETATAN_PILL[kek.kategori] || KEKETATAN_PILL['Data terbatas'];
  const portalUrl = item.tautan_resmi || PTN_PORTAL_URL[item.ptn];
  const kekSnbp = item._kekSnbp;
  const kekSnbt = item._kekSnbt;

  return (
    <li
      key={rowId}
      className="rounded-[10px] border border-[#D5DEE9] bg-white p-4"
    >
      <div className="flex items-start justify-between gap-2">
        <h2 className="text-[17px] leading-[24px] font-bold text-[#123B70]">
          {item.nama_prodi} · {item.ptn}
        </h2>
        <span className={cn('shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-medium whitespace-nowrap', pillCls)}>
          {labelKeketatan(kek)}
        </span>
      </div>

      <p className="mt-1.5 text-[13px] leading-[19px] text-[#123B70]">
        {item.jenjang} · Akreditasi {item._akreditasi} · Kuota {dt ?? '—'} · Peminat {peminat ?? '—'}
      </p>
      <p className="mt-1 text-[13px] leading-[19px] text-[#6B6B6B]">
        UKT/smt: {item._ukt}
      </p>

      {(item.wajib_smbjm_cbt || item.butuh_portofolio) && (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {item.wajib_smbjm_cbt && (
            <span className="rounded bg-[#FFF0CF] px-1.5 py-0.5 text-[11px] font-medium text-[#85520F]">
              SMBJM CBT
            </span>
          )}
          {item.butuh_portofolio && (
            <span className="rounded bg-[#E8F4FF] px-1.5 py-0.5 text-[11px] font-medium text-[#0266B0]">
              Portofolio seni/olahraga
            </span>
          )}
        </div>
      )}

      <div className="mt-3 flex items-center justify-between gap-2 border-t border-[#EDF0F3] pt-2.5">
        <span className="text-[12px] text-[#6B6B6B]">
          {item.sumber || 'SNPMB'} · 2025/2026
        </span>
        <button
          type="button"
          aria-expanded={isOpen}
          onClick={() => onToggle(rowId)}
          className="inline-flex cursor-pointer items-center gap-1 text-[13px] font-semibold text-[#0277CF]"
        >
          <span>{isOpen ? 'Tutup detail' : 'Detail'}</span>
          {isOpen ? <ChevronUp className="size-4" aria-hidden /> : <ChevronDown className="size-4" aria-hidden />}
        </button>
      </div>

      {isOpen && (
        <div className="mt-3 space-y-2 rounded-[8px] bg-[#F7FAFD] p-3 text-[12px] leading-[18px] text-[#123B70]">
          <p>
            <strong>Rumpun/Fakultas:</strong> {item._rumpun}
          </p>
          <p>
            <strong>SNBP 2026/2025:</strong> Kuota {item.daya_tampung_snbp_2026 ?? '—'} · Peminat {item.peminat_snbp_2025 ?? '—'}{' '}
            {kekSnbp.rasio !== null ? `(${formatKeketatan(kekSnbp.rasio)})` : ''}
          </p>
          <p>
            <strong>SNBT 2026/2025:</strong> Kuota {item.daya_tampung_snbt_2026 ?? '—'} · Peminat {item.peminat_snbt_2025 ?? '—'}{' '}
            {kekSnbt.rasio !== null ? `(${formatKeketatan(kekSnbt.rasio)})` : ''}
          </p>
          <p>
            <strong>Mandiri {item._tahunMandiri}:</strong> {item.daya_tampung_mandiri_2026 ?? 'Data terbatas'}
          </p>
          {portalUrl && (
            <a
              href={portalUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 font-semibold text-[#0277CF] hover:underline"
            >
              <span>Buka laman resmi {item.ptn}</span>
              <ExternalLink className="size-3.5" aria-hidden />
            </a>
          )}
        </div>
      )}
    </li>
  );
});

const BarisProdi = memo(function BarisProdi({ item, jalur, isOpen, onToggle }) {
  const rowId = getRowId(item);
  const { dt, peminat, kek } = nilaiJalur(item, jalur);
  const pillCls = KEKETATAN_PILL[kek.kategori] || KEKETATAN_PILL['Data terbatas'];
  const portalUrl = item.tautan_resmi || PTN_PORTAL_URL[item.ptn];
  const kekSnbp = item._kekSnbp;
  const kekSnbt = item._kekSnbt;

  return (
    <Fragment>
      <tr className="border-b border-[#D5DEE9] transition-colors last:border-b-0 hover:bg-[#F7FAFD]">
        <td className="px-3 py-2.5 font-medium text-[#123B70]">
          <div>{item.nama_prodi}</div>
          <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px] font-normal text-[#6B6B6B]">
            <span>{item.jenjang}</span>
            <span>· {item._rumpun}</span>
            {item.wajib_smbjm_cbt && (
              <span className="rounded bg-[#FFF0CF] px-1.5 py-0.5 text-[10px] font-medium text-[#85520F]">
                SMBJM CBT
              </span>
            )}
            {item.butuh_portofolio && (
              <span className="rounded bg-[#E8F4FF] px-1.5 py-0.5 text-[10px] font-medium text-[#0266B0]">
                Portofolio
              </span>
            )}
          </div>
        </td>
        <td className="px-3 py-2.5 whitespace-nowrap">{item.ptn}</td>
        <td className="px-3 py-2.5 whitespace-nowrap tabular-nums">
          {dt ?? '—'} / {peminat ?? '—'}
        </td>
        <td className="px-3 py-2.5 whitespace-nowrap">
          <span className={cn('inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-medium', pillCls)}>
            {labelKeketatan(kek)}
          </span>
        </td>
        <td className="px-3 py-2.5 whitespace-nowrap">
          {item._akreditasi}
        </td>
        <td className="px-3 py-2.5 whitespace-nowrap tabular-nums">
          {item._ukt}
        </td>
        <td className="px-3 py-2.5 text-right whitespace-nowrap">
          <button
            type="button"
            aria-expanded={isOpen}
            onClick={() => onToggle(rowId)}
            className="inline-flex cursor-pointer items-center gap-1 rounded-[8px] border border-[#D5DEE9] bg-white px-2.5 py-1 text-[12px] font-semibold text-[#0277CF] hover:bg-[#E8F4FF]"
          >
            <span>{isOpen ? 'Tutup' : 'Detail'}</span>
            {isOpen ? <ChevronUp className="size-3.5" aria-hidden /> : <ChevronDown className="size-3.5" aria-hidden />}
          </button>
        </td>
      </tr>
      {isOpen && (
        <tr className="border-b border-[#D5DEE9] bg-[#F7FAFD]">
          <td colSpan={7} className="px-4 py-3 text-[12px] leading-[18px] text-[#123B70]">
            <div className="grid gap-3 md:grid-cols-3">
              <div>
                <p className="font-semibold text-[#0266B0]">Perbandingan Kuota &amp; Peminat</p>
                <p className="mt-1">
                  • SNBP: {item.daya_tampung_snbp_2026 ?? '—'} kursi / {item.peminat_snbp_2025 ?? '—'} peminat
                  {kekSnbp.rasio !== null ? ` (${formatKeketatan(kekSnbp.rasio)})` : ''}
                </p>
                <p>
                  • SNBT: {item.daya_tampung_snbt_2026 ?? '—'} kursi / {item.peminat_snbt_2025 ?? '—'} peminat
                  {kekSnbt.rasio !== null ? ` (${formatKeketatan(kekSnbt.rasio)})` : ''}
                </p>
                <p>
                  • Mandiri {item._tahunMandiri}: {item.daya_tampung_mandiri_2026 ?? 'Data terbatas'}
                </p>
              </div>
              <div>
                <p className="font-semibold text-[#0266B0]">Keterangan &amp; Syarat Khusus</p>
                <p className="mt-1">• Rumpun/Fakultas: {item._rumpun}</p>
                <p>• Sumber: {item.sumber || 'SNPMB'} ({item._tahunData})</p>
                <p>
                  • Syarat tambahan:{' '}
                  {item.wajib_smbjm_cbt
                    ? 'Wajib tes SMBJM CBT Undiksha'
                    : item.butuh_portofolio
                      ? 'Wajib portofolio bidang seni/olahraga'
                      : 'Tidak ada syarat khusus'}
                </p>
              </div>
              <div className="flex flex-col items-start justify-between gap-2">
                <div>
                  <p className="font-semibold text-[#0266B0]">Tautan Resmi PTN</p>
                  <p className="mt-1 text-[#6B6B6B]">
                    Cek jadwal dan syarat terbaru langsung di portal {item.ptn}.
                  </p>
                </div>
                {portalUrl && (
                  <a
                    href={portalUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-[8px] border border-[#028DEE] bg-white px-3 py-1.5 font-semibold text-[#0277CF] hover:bg-[#E8F4FF]"
                  >
                    <span>Portal {item.ptn}</span>
                    <ExternalLink className="size-3.5" aria-hidden />
                  </a>
                )}
              </div>
            </div>
          </td>
        </tr>
      )}
    </Fragment>
  );
});
