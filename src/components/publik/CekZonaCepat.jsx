'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Info, Sparkles, X } from 'lucide-react';
import ZoneBadge, { getZoneAccentClass } from '@/components/siswa/ZoneBadge';
import GlassBoxBreakdown from '@/components/siswa/GlassBoxBreakdown';
import { cn } from '@/lib/utils';
import { formatKeketatan, labelKeketatan } from '@/lib/zona/keketatan';

const MAPEL_TKA_OPSI = [
  'Matematika Lanjut',
  'Fisika',
  'Kimia',
  'Biologi',
  'Ekonomi',
  'Sosiologi',
  'Geografi',
  'Bahasa Inggris Lanjut',
];

function getItemKey(item) {
  return item?.kode_prodi || `${item?.ptn}-${item?.jenjang}-${item?.nama_prodi}`;
}

function KerangkaHasil() {
  return (
    <div className="space-y-5">
      <p role="status" className="text-[14px] font-medium text-[#123B70]">
        Menghitung zona dari data peminat dan daya tampung. Biasanya kurang dari 10 detik.
      </p>
      <div aria-hidden className="grid animate-pulse gap-4 motion-reduce:animate-none md:grid-cols-2">
        {['snbp', 'snbt'].map((id) => (
          <div key={id} className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="h-5 w-28 rounded bg-[#D5DEE9]" />
              <div className="h-5 w-32 rounded-full bg-[#E8F4FF]" />
            </div>
            <div className="space-y-3 rounded-[10px] border border-[#D5DEE9] bg-white p-4 pl-5">
              <div className="h-5 w-3/5 rounded bg-[#D5DEE9]" />
              <div className="h-6 w-28 rounded-full bg-[#E8F4FF]" />
              <div className="h-4 w-4/5 rounded bg-[#EDF0F3]" />
              <div className="h-4 w-2/3 rounded bg-[#EDF0F3]" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function CekZonaCepat({ prodiList = [] }) {
  const [statusEligible, setStatusEligible] = useState('ELIGIBLE');
  const [rataRapor, setRataRapor] = useState('');
  const [rataUtbk, setRataUtbk] = useState('');
  const [mapelTka, setMapelTka] = useState([]);
  const [cariProdi, setCariProdi] = useState('');
  const [pilihanProdi, setPilihanProdi] = useState([]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [hasil, setHasil] = useState(null);

  const saranProdi = useMemo(() => {
    const q = cariProdi.trim().toLowerCase();
    const dipilihSet = new Set(pilihanProdi.map((p) => getItemKey(p)));
    const kandidat = prodiList.filter((item) => !dipilihSet.has(getItemKey(item)));
    if (!q) return kandidat.slice(0, 8);
    return kandidat
      .filter(
        (item) =>
          item.nama_prodi?.toLowerCase().includes(q) ||
          item.ptn?.toLowerCase().includes(q) ||
          item.rumpun?.toLowerCase().includes(q)
      )
      .slice(0, 8);
  }, [prodiList, cariProdi, pilihanProdi]);

  function toggleMapel(nama) {
    setMapelTka((prev) => {
      if (prev.includes(nama)) return prev.filter((m) => m !== nama);
      if (prev.length >= 2) return [prev[1], nama];
      return [...prev, nama];
    });
  }

  function tambahProdi(item) {
    if (pilihanProdi.length >= 2) return;
    const key = getItemKey(item);
    if (pilihanProdi.some((p) => getItemKey(p) === key)) return;
    setPilihanProdi((prev) => [
      ...prev,
      {
        kode_prodi: item.kode_prodi,
        ptn: item.ptn,
        nama_prodi: item.nama_prodi,
        jenjang: item.jenjang,
      },
    ]);
    setCariProdi('');
  }

  function hapusProdi(key) {
    setPilihanProdi((prev) => prev.filter((p) => getItemKey(p) !== key));
  }

  function isiContohBali() {
    setStatusEligible('ELIGIBLE');
    setRataRapor('88.5');
    setRataUtbk('615');
    setMapelTka(['Matematika Lanjut', 'Ekonomi']);
    setError('');

    // Dua prodi ini sudah punya pemetaan mapel pendukung TKA.
    const cariS1 = (ptn, nama) =>
      prodiList.find((p) => p.ptn === ptn && p.jenjang === 'S1' && p.nama_prodi === nama);
    const unudSample = cariS1('UNUD', 'Teknologi Informasi');
    const undikshaSample = cariS1('Undiksha', 'Akuntansi');

    const sampleList = [unudSample, undikshaSample]
      .filter(Boolean)
      .slice(0, 2)
      .map((item) => ({
        kode_prodi: item.kode_prodi,
        ptn: item.ptn,
        nama_prodi: item.nama_prodi,
        jenjang: item.jenjang,
      }));

    if (sampleList.length > 0) {
      setPilihanProdi(sampleList);
    } else if (prodiList.length > 0) {
      setPilihanProdi(
        prodiList.slice(0, 2).map((item) => ({
          kode_prodi: item.kode_prodi,
          ptn: item.ptn,
          nama_prodi: item.nama_prodi,
          jenjang: item.jenjang,
        }))
      );
    }
  }

  async function handleHitung(e) {
    e.preventDefault();
    setError('');

    const raporTrim = rataRapor.replace(',', '.').trim();
    const utbkTrim = rataUtbk.replace(',', '.').trim();
    const raporNum = raporTrim === '' ? null : Number(raporTrim);
    const utbkNum = utbkTrim === '' ? null : Number(utbkTrim);

    if (raporNum !== null && (Number.isNaN(raporNum) || raporNum < 0 || raporNum > 100)) {
      setError('Rata-rata rapor harus di antara 0 dan 100.');
      return;
    }
    if (utbkNum !== null && (Number.isNaN(utbkNum) || utbkNum < 200 || utbkNum > 1000)) {
      setError('Estimasi skor UTBK harus di antara 200 dan 1000.');
      return;
    }
    if (pilihanProdi.length === 0) {
      setError('Pilih minimal 1 prodi target atau klik "Isi contoh siswa Bali".');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/zone/preview', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status_eligible: statusEligible,
          rata_rapor: raporNum,
          rata_utbk: utbkNum,
          mapel_tka_pilihan: mapelTka,
          pilihan_prodi: pilihanProdi,
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(json?.error || 'Gagal menghitung perkiraan zona.');
        return;
      }
      setHasil(json);
    } catch {
      setError('Koneksi terganggu saat menghitung simulasi. Coba lagi.');
    } finally {
      setLoading(false);
    }
  }

  const hasilSnbp = hasil?.hasil?.snbp || [];
  const hasilSnbt = hasil?.hasil?.snbt || [];
  const rencanaB = hasil?.rencana_b || [];

  return (
    <div className="ux-fade-up flex flex-col gap-6">
      {/* Banner Privasi & Isi Contoh */}
      <div className="flex flex-col gap-3 rounded-[12px] border border-[#D5DEE9] bg-[#E8F4FF] p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-2.5 text-[13px] leading-[19px] text-[#123B70]">
          <Info className="mt-0.5 size-4 shrink-0 text-[#0277CF]" aria-hidden />
          <p>
            <strong>Cek zona tanpa daftar.</strong> Isi nilai, pilih 1–2 prodi, lalu lihat perkiraan SNBP dan SNBT. Nilaimu tidak disimpan.
          </p>
        </div>
        <button
          type="button"
          onClick={isiContohBali}
          className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-[10px] border-[1.5px] border-[#028DEE] bg-white px-4 py-2 font-sans text-[13px] font-semibold tracking-[-0.01em] text-[#0277CF] transition-colors hover:bg-[#F7FAFD]"
        >
          <Sparkles className="size-3.5" aria-hidden />
          <span>Isi contoh siswa Bali</span>
        </button>
      </div>

      {/* Form Simulasi */}
      <form
        onSubmit={handleHitung}
        className="flex flex-col gap-5 rounded-[12px] border border-[#D5DEE9] bg-white p-5"
      >
        <div className="grid gap-4 md:grid-cols-3">
          <label className="flex flex-col gap-1.5 text-[13px] font-medium text-[#123B70]">
            <span>Status eligible SNBP</span>
            <select
              value={statusEligible}
              onChange={(e) => setStatusEligible(e.target.value)}
              className="h-[46px] cursor-pointer rounded-[10px] border border-[#8E8E8E] bg-white px-3.5 text-[14px] font-normal text-[#123B70] focus:border-[#028DEE] focus:outline-none"
            >
              <option value="ELIGIBLE">Eligible (masuk kuota sekolah)</option>
              <option value="BELUM_TAHU">Belum tahu / menunggu pengumuman</option>
              <option value="TIDAK_ELIGIBLE">Tidak eligible SNBP</option>
            </select>
          </label>

          <label className="flex flex-col gap-1.5 text-[13px] font-medium text-[#123B70]">
            <span>Rata-rata rapor sem 1–5 (0–100)</span>
            <input
              type="text"
              inputMode="decimal"
              value={rataRapor}
              onChange={(e) => setRataRapor(e.target.value)}
              placeholder="Contoh: 88.5"
              className="h-[46px] rounded-[10px] border border-[#8E8E8E] bg-white px-3.5 text-[14px] font-normal text-[#123B70] placeholder:text-[#6B6B6B] focus:border-[#028DEE] focus:outline-none"
            />
          </label>

          <label className="flex flex-col gap-1.5 text-[13px] font-medium text-[#123B70]">
            <span>Estimasi rata-rata UTBK (200–1000)</span>
            <input
              type="text"
              inputMode="numeric"
              value={rataUtbk}
              onChange={(e) => setRataUtbk(e.target.value)}
              placeholder="Contoh: 615"
              className="h-[46px] rounded-[10px] border border-[#8E8E8E] bg-white px-3.5 text-[14px] font-normal text-[#123B70] placeholder:text-[#6B6B6B] focus:border-[#028DEE] focus:outline-none"
            />
          </label>
        </div>

        {/* Pilihan Mapel TKA */}
        <div className="space-y-2">
          <p className="text-[13px] font-medium text-[#123B70]">
            Mapel pilihan TKA (opsional, maks. 2 · acuan Kepmendikdasmen 102/M/2025)
          </p>
          <div className="flex flex-wrap gap-2">
            {MAPEL_TKA_OPSI.map((nama) => {
              const aktif = mapelTka.includes(nama);
              return (
                <button
                  key={nama}
                  type="button"
                  onClick={() => toggleMapel(nama)}
                  className={cn(
                    'cursor-pointer rounded-full border px-3 py-1.5 text-[12px] font-medium transition-colors',
                    aktif
                      ? 'border-[#0277CF] bg-[#0277CF] text-white'
                      : 'border-[#D5DEE9] bg-[#F7FAFD] text-[#123B70] hover:border-[#028DEE]'
                  )}
                >
                  {nama}
                </button>
              );
            })}
          </div>
        </div>

        {/* Pemilih 1-2 Target Prodi */}
        <div className="space-y-2.5">
          <label
            htmlFor="sandbox-cari-prodi"
            className="block text-[13px] font-medium text-[#123B70]"
          >
            Target prodi (pilih 1–2 prodi di UNUD, Undiksha, atau PNB)
          </label>

          {pilihanProdi.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {pilihanProdi.map((item) => {
                const key = getItemKey(item);
                return (
                  <span
                    key={key}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#9CCBF2] bg-[#E8F4FF] py-1 pr-2 pl-3 text-[13px] font-medium text-[#123B70]"
                  >
                    <span>
                      {item.nama_prodi} · {item.ptn}
                    </span>
                    <button
                      type="button"
                      onClick={() => hapusProdi(key)}
                      aria-label={`Hapus ${item.nama_prodi}`}
                      className="cursor-pointer rounded-full p-0.5 text-[#0266B0] hover:bg-white"
                    >
                      <X className="size-3.5" aria-hidden />
                    </button>
                  </span>
                );
              })}
            </div>
          )}

          {pilihanProdi.length < 2 && (
            <div className="space-y-2">
              <input
                id="sandbox-cari-prodi"
                type="search"
                value={cariProdi}
                onChange={(e) => setCariProdi(e.target.value)}
                placeholder="Ketik nama prodi atau PTN untuk memilih..."
                className="h-[46px] w-full rounded-[10px] border border-[#8E8E8E] bg-white px-3.5 text-[14px] text-[#123B70] placeholder:text-[#6B6B6B] focus:border-[#028DEE] focus:outline-none"
              />
              {saranProdi.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {saranProdi.map((item) => (
                    <button
                      key={getItemKey(item)}
                      type="button"
                      onClick={() => tambahProdi(item)}
                      className="cursor-pointer rounded-[8px] border border-[#D5DEE9] bg-[#F7FAFD] px-2.5 py-1.5 text-left text-[12px] text-[#123B70] transition-colors hover:border-[#028DEE] hover:bg-[#E8F4FF]"
                    >
                      + {item.nama_prodi} · <span className="font-semibold">{item.ptn}</span> ({item.jenjang})
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {error && (
          <p role="alert" className="rounded-[10px] bg-danger px-4 py-2.5 text-[13px] font-medium text-danger-foreground">
            {error}
          </p>
        )}

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="submit"
            disabled={loading}
            className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-[10px] bg-[#0277CF] px-5 py-3 font-sans text-[15px] font-semibold tracking-[-0.01em] text-white transition-colors hover:bg-[#0266B0] disabled:opacity-60 sm:w-auto"
          >
            <span>{loading ? 'Menghitung zona…' : 'Hitung perkiraan zona'}</span>
            <ArrowRight className="size-4" aria-hidden />
          </button>
        </div>
      </form>

      {/* Hasil Simulasi */}
      {loading && <KerangkaHasil />}
      {!loading && hasil && (
        <div className="ux-fade-up space-y-5">
          <div className="flex items-start gap-2.5 rounded-[10px] bg-[#D5DEE9] px-3.5 py-2.5 text-[13px] leading-[18px] text-[#123B70]">
            <Info className="mt-0.5 size-4 shrink-0 text-[#0277CF]" aria-hidden />
            <span>
              Ini perkiraan, bukan penentu kelulusan. Datanya dari SNPMB: peminat 2025, daya tampung 2026.
            </span>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {[
              { id: 'snbp', judul: 'Jalur SNBP', pita: hasil.pita?.snbp, daftar: hasilSnbp },
              { id: 'snbt', judul: 'Jalur SNBT', pita: hasil.pita?.snbt, daftar: hasilSnbt },
            ].map((kolom) => (
              <div key={kolom.judul} className="space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-[17px] font-bold text-[#123B70]">{kolom.judul}</h2>
                  <span className="rounded-full bg-[#E8F4FF] px-2.5 py-0.5 text-[12px] font-medium text-[#0266B0]">
                    Pita nilai: {kolom.pita?.pita || 'Belum diisi'}
                  </span>
                </div>
                {kolom.daftar.map((item, idx) => {
                  const zonaLabel = item.zona || item.status_jalur;
                  return (
                    <article
                      key={`${kolom.judul}-${idx}`}
                      className="relative flex flex-col gap-2 overflow-hidden rounded-[10px] border border-[#D5DEE9] bg-white p-4 pl-5"
                    >
                      <div
                        aria-hidden
                        className={cn('absolute inset-y-0 left-0 w-1', getZoneAccentClass(zonaLabel))}
                      />
                      <h3 className="text-[16px] font-bold text-[#123B70]">
                        {item.nama_prodi} · {item.ptn}
                      </h3>
                      <ZoneBadge zona={zonaLabel} label={item.label} showEstimateText />
                      <p className="text-[13px] text-[#6B6B6B] tabular-nums">
                        {item.keketatan?.rasio != null
                          ? `Keketatan: ${labelKeketatan(item.keketatan)} · Kuota ${item.keketatan.daya_tampung_2026} · Peminat ${item.keketatan.peminat_2025}`
                          : 'Data peminat terbatas, zona tidak dihitung'}
                      </p>
                      {item.alasan_tertutup && (
                        <p className="rounded-[8px] bg-danger px-2.5 py-1.5 text-[12px] font-medium text-danger-foreground">
                          {item.alasan_tertutup}
                        </p>
                      )}
                      {item.catatan?.length > 0 && (
                        <ul className="list-disc space-y-0.5 pl-4 text-[12px] leading-[17px] text-[#123B70]">
                          {item.catatan.map((c, i) => (
                            <li key={i}>{c}</li>
                          ))}
                        </ul>
                      )}
                      <GlassBoxBreakdown
                        item={item}
                        jalur={kolom.id}
                        pitaInfo={kolom.pita}
                        aturanZona={hasil.aturan_zona}
                      />
                      <p className="text-[12px] text-[#6B6B6B]">
                        Sumber: {item.sumber || 'SNPMB'} · peminat 2025, daya tampung 2026
                      </p>
                    </article>
                  );
                })}
              </div>
            ))}
          </div>

          {rencanaB.length > 0 && (
            <div className="rounded-[10px] border border-[#D5DEE9] bg-[#E8F4FF] p-4 text-[#123B70]">
              <h3 className="text-[15px] font-bold">Saran Rencana B serumpun</h3>
              <ul className="mt-2 space-y-1 text-[13px]">
                {rencanaB.slice(0, 3).map((r, i) => (
                  <li key={`${r.kode_prodi || r.nama_prodi}-${i}`}>
                    • <strong>{r.nama_prodi} · {r.ptn}</strong> ({r.jenjang}) · Zona {r.zona}
                    {r.keketatan?.rasio != null ? ` (${formatKeketatan(r.keketatan.rasio)})` : ''}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="flex flex-col gap-3 rounded-[12px] border border-[#9CCBF2] bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-[15px] font-bold text-[#123B70]">
                Mau menyusun rencana lengkapnya?
              </p>
              <p className="text-[13px] text-[#6B6B6B]">
                Dengan akun gratis, kamu bisa menyimpan pilihan, membuka roadmap, dan berbagi dengan orang tua.
              </p>
            </div>
            <Link
              href="/daftar"
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-[10px] bg-[#0277CF] px-5 py-3 font-sans text-[15px] font-semibold tracking-[-0.01em] text-white transition-colors hover:bg-[#0266B0]"
            >
              <span>Buat akun gratis</span>
              <ArrowRight className="size-4" aria-hidden />
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
