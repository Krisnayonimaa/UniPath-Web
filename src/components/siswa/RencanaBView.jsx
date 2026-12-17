'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, Bookmark, Check, Info, Lightbulb, Search, Target } from 'lucide-react';
import AlurLanjutBar from '@/components/siswa/AlurLanjutBar';
import { useSiswaData } from '@/components/siswa/SiswaDataProvider';
import ZoneBadge, { getZoneAccentClass } from '@/components/siswa/ZoneBadge';
import { cn } from '@/lib/utils';
import { formatKeketatan } from '@/lib/zona/keketatan';
import { pesanBlokirSnbt, validasiPilihanSnbt } from '@/lib/zona/validator';

const keyProdi = (p) => p.kode_prodi || `${p.ptn}-${p.nama_prodi}`;

// prodiList null berarti daftar prodi gagal dimuat; saran cadangan tetap bisa dipakai.
export default function RencanaBView({ prodiList }) {
  const router = useRouter();
  const {
    loading,
    unauthorized,
    error: dataError,
    portfolio,
    setPortfolio,
  } = useSiswaData();
  const [savingKode, setSavingKode] = useState('');
  // Pesan hasil simpan ditampilkan di kartu yang diklik, bukan di atas halaman.
  const [pesanKartu, setPesanKartu] = useState(null);
  const [cari, setCari] = useState('');

  const hasilCari = useMemo(() => {
    const q = cari.trim().toLowerCase();
    if (!prodiList || q.length < 2) return [];
    return prodiList
      .filter(
        (p) =>
          p.nama_prodi?.toLowerCase().includes(q) ||
          p.ptn?.toLowerCase().includes(q) ||
          p.fakultas?.toLowerCase().includes(q)
      )
      .slice(0, 6);
  }, [prodiList, cari]);

  useEffect(() => {
    if (unauthorized) {
      router.push('/masuk?next=/rencana-b');
    }
  }, [unauthorized, router]);

  async function simpanKePortofolio(item) {
    const key = keyProdi(item);
    const tampilkan = (tipe, teks) => setPesanKartu({ key, tipe, teks });
    setPesanKartu(null);
    const snbtNow = [...(portfolio?.pilihan_snbt || [])];
    const sudahAda = snbtNow.some(
      (p) =>
        (item.kode_prodi && p.kode_prodi === item.kode_prodi) ||
        (p.ptn === item.ptn && p.nama_prodi === item.nama_prodi)
    );
    if (sudahAda) {
      tampilkan('info', 'Prodi ini sudah ada di portofolio SNBT kamu.');
      return;
    }
    if (snbtNow.length >= 4) {
      tampilkan('penuh', 'Slot SNBT sudah penuh (4 dari 4). Hapus satu pilihan di Portofolio dulu, lalu simpan lagi.');
      return;
    }

    const toItem = (p) => ({
      kode_prodi: p.kode_prodi || undefined,
      ptn: p.ptn,
      nama_prodi: p.nama_prodi,
      jenjang: p.jenjang || 'S1',
    });

    const nextSnbt = [...snbtNow, item].map(toItem);
    const nextSnbp = (portfolio?.pilihan_snbp || []).map(toItem);
    const nextMandiri = (portfolio?.pilihan_mandiri || []).map(toItem);

    const blokir = pesanBlokirSnbt(validasiPilihanSnbt(nextSnbt));
    if (blokir) {
      tampilkan('aturan', blokir);
      return;
    }

    setSavingKode(key);
    try {
      const res = await fetch('/api/zone/calculate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pilihan_snbp: nextSnbp,
          pilihan_snbt: nextSnbt,
          pilihan_mandiri: nextMandiri,
        }),
      });
      const hasil = await res.json().catch(() => ({}));
      if (!res.ok) {
        tampilkan('error', hasil?.error || 'Gagal menyimpan Rencana B ke portofolio.');
        return;
      }
      setPortfolio({
        pilihan_snbp: nextSnbp,
        pilihan_snbt: nextSnbt,
        pilihan_mandiri: nextMandiri,
        hasil_zona: hasil,
        hasil_validasi: hasil.validasi,
        skenario_f3: hasil.skenario_f3,
      });
      tampilkan('info', 'Tersimpan ke portofolio SNBT.');
    } catch {
      tampilkan('error', 'Koneksi gagal saat menyimpan ke portofolio. Coba lagi.');
    } finally {
      setSavingKode('');
    }
  }

  const snbtSaved = portfolio?.pilihan_snbt || [];
  const sudahDiSnbt = (r) =>
    snbtSaved.some(
      (s) =>
        (r.kode_prodi && s.kode_prodi === r.kode_prodi) ||
        (s.ptn === r.ptn && s.nama_prodi === r.nama_prodi)
    );

  // Tombol simpan + pesannya, dipakai kartu saran sistem dan kartu hasil cari.
  function aksiSimpan(r) {
    const key = keyProdi(r);
    const pesan = pesanKartu?.key === key ? pesanKartu : null;
    const sudahTersimpan = sudahDiSnbt(r);
    return (
      <>
        <button
          type="button"
          disabled={sudahTersimpan || savingKode === key}
          onClick={() => simpanKePortofolio(r)}
          className={cn(
            'mt-auto flex w-full cursor-pointer items-center justify-center gap-2 rounded-[10px] px-4 py-2.5 font-sans text-[14px] font-semibold tracking-[-0.01em] transition-colors disabled:cursor-default',
            sudahTersimpan
              ? 'border border-[#D5DEE9] bg-[#E8F4FF] text-[#0266B0]'
              : 'border-[1.5px] border-[#028DEE] bg-white text-[#0277CF] hover:bg-[#E8F4FF]'
          )}
        >
          {sudahTersimpan ? (
            <>
              <Check className="size-4" aria-hidden />
              <span>Sudah di portofolio</span>
            </>
          ) : (
            <>
              <Bookmark className="size-4" aria-hidden />
              <span>{savingKode === key ? 'Menyimpan…' : 'Simpan ke portofolio'}</span>
            </>
          )}
        </button>

        {pesan && (
          <p
            role={pesan.tipe === 'info' ? 'status' : 'alert'}
            className={cn(
              'rounded-[8px] px-3 py-2 text-[13px] leading-[18px]',
              pesan.tipe === 'info'
                ? 'bg-success text-success-foreground'
                : 'bg-danger text-danger-foreground'
            )}
          >
            {pesan.teks}
            {(pesan.tipe === 'penuh' || pesan.tipe === 'aturan') && (
              <>
                {' '}
                <Link href="/portofolio" className="font-semibold underline">
                  Buka Portofolio
                </Link>
              </>
            )}
          </p>
        )}
      </>
    );
  }

  if (loading) {
    return (
      <section className="mx-auto w-full max-w-[1120px] space-y-4 px-4 py-10 md:px-8 xl:px-0" aria-busy="true">
        <div className="h-32 animate-pulse rounded-[10px] border border-[#D5DEE9] bg-white" />
        <div className="h-48 animate-pulse rounded-[10px] border border-[#D5DEE9] bg-white" />
      </section>
    );
  }

  const pilihanUtama = [
    ...(portfolio?.hasil_zona?.hasil?.snbp || []),
    ...(portfolio?.hasil_zona?.hasil?.snbt || []),
  ];
  const saranCadangan = portfolio?.hasil_zona?.rencana_b || [];

  return (
    <section className="ux-fade-up mx-auto flex w-full max-w-[1120px] flex-col gap-6 px-4 pt-10 pb-12 md:px-8 xl:px-0">
      <div className="space-y-6">
        <h1 className="font-heading text-[32px] leading-tight text-[#123B70] md:text-[36px]">
          Rencana <span className="text-[#028DEE]">B</span>
        </h1>
        <p className="text-[15px] leading-[22px] text-[#6B6B6B]">
          Pilihan prodi alternatif dengan tingkat persaingan lebih longgar sebagai pengaman jika pilihan utama belum tembus.
        </p>
      </div>

      {dataError && (
        <p role="alert" className="rounded-[10px] bg-danger px-4 py-3 text-sm text-danger-foreground">
          {dataError}
        </p>
      )}

      {!portfolio?.hasil_zona ? (
        <div className="rounded-[10px] border border-[#D5DEE9] bg-white p-6">
          <p className="text-[14px] text-[#6B6B6B]">
            Pilih prodi target dulu. Setelah itu, sistem mencarikan prodi cadangan serumpun di Bali.
          </p>
          <Link
            href="/pilih-prodi"
            className="mt-4 inline-flex items-center gap-2 rounded-[10px] bg-[#0277CF] px-5 py-3 font-sans text-[15px] font-semibold tracking-[-0.01em] text-white hover:bg-[#0266B0]"
          >
            <span>Pilih target prodi</span>
            <ArrowRight className="size-4" aria-hidden />
          </Link>
        </div>
      ) : (
        <div className="flex flex-col gap-6">
          {/* Pilihan Utama Card (Soft Blue sesuai Figma) */}
          <div className="rounded-[10px] border border-[#D5DEE9] bg-[#E8F4FF] p-5">
            <div className="flex items-center gap-2 text-[13px] font-medium text-[#6B6B6B]">
              <Target className="size-4 text-[#0277CF]" aria-hidden />
              <span>Pilihan utama</span>
            </div>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {pilihanUtama.slice(0, 4).map((p, idx) => (
                <div
                  key={`utama-${idx}`}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-[8px] border border-[#D5DEE9] bg-white px-4 py-3"
                >
                  <div className="min-w-0">
                    <p className="truncate text-[16px] font-bold text-[#123B70]">
                      {p.nama_prodi} · {p.ptn}
                    </p>
                    <p className="text-[12px] text-[#6B6B6B]">
                      {p.jalur} · {p.jenjang}
                    </p>
                  </div>
                  <ZoneBadge zona={p.zona || p.status_jalur} label={p.label} />
                </div>
              ))}
            </div>
          </div>

          {/* Saran Cadangan */}
          <div className="space-y-4">
            <h2 className="flex items-center gap-2 text-[17px] leading-[24px] font-bold text-[#123B70]">
              <Lightbulb className="size-4 text-[#0277CF]" aria-hidden />
              <span>Saran cadangan</span>
            </h2>

            {saranCadangan.length === 0 ? (
              <div className="rounded-[10px] border border-[#D5DEE9] bg-white p-5 text-[14px] text-[#6B6B6B]">
                Belum ada saran cadangan yang lebih longgar di rumpun yang sama. Kamu bisa mencari cadangan sendiri di bawah.
              </div>
            ) : (
              <div className="ux-stagger grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {saranCadangan.map((r) => {
                  const key = keyProdi(r);
                  return (
                    <article
                      key={key}
                      className="ux-hover-lift relative flex flex-col gap-3 overflow-hidden rounded-[10px] border border-[#D5DEE9] bg-white p-5 pl-6"
                    >
                      <div
                        aria-hidden
                        className={cn(
                          'absolute inset-y-0 left-0 w-1',
                          getZoneAccentClass(r.zona)
                        )}
                      />

                      <div className="space-y-2">
                        <h3 className="text-[17px] leading-[24px] font-bold text-[#123B70]">
                          {r.nama_prodi} · {r.ptn}
                        </h3>
                        <ZoneBadge zona={r.zona} label={r.label} />
                        <p className="text-[13px] leading-[18px] text-[#6B6B6B]">
                          Rumpun ilmu sama · {r.jenjang} ·{' '}
                          {r.keketatan?.rasio != null
                            ? `keketatan: ${formatKeketatan(r.keketatan.rasio)}`
                            : 'data terbatas'}
                        </p>
                      </div>

                      {aksiSimpan(r)}
                    </article>
                  );
                })}
              </div>
            )}
          </div>

          {/* Cadangan pilihan sendiri */}
          <div className="space-y-4">
            <h2 className="flex items-center gap-2 text-[17px] leading-[24px] font-bold text-[#123B70]">
              <Search className="size-4 text-[#0277CF]" aria-hidden />
              <span>Pilih cadanganmu sendiri</span>
            </h2>
            <label className="flex flex-col gap-1.5">
              <span className="text-[13px] leading-[18px] font-medium text-[#123B70]">
                Cari prodi atau kampus
              </span>
              <input
                id="cari-cadangan"
                type="search"
                value={cari}
                onChange={(e) => setCari(e.target.value)}
                placeholder="Contoh: Akuntansi"
                className="rounded-[10px] border border-[#8E8E8E] bg-white px-3.5 py-3 text-[15px] text-[#123B70] placeholder:text-[#6B6B6B] focus:border-[#028DEE] focus:outline-none"
              />
            </label>

            {cari.trim().length >= 2 &&
              (!prodiList ? (
                <p role="alert" className="text-[14px] text-[#6B6B6B]">
                  Daftar prodi belum bisa dimuat. Muat ulang halaman untuk mencoba lagi.
                </p>
              ) : hasilCari.length === 0 ? (
                <p className="text-[14px] text-[#6B6B6B]">
                  Tidak ada prodi yang cocok dengan kata kunci tersebut.
                </p>
              ) : (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {hasilCari.map((p) => (
                    <article
                      key={keyProdi(p)}
                      className="flex flex-col gap-3 rounded-[10px] border border-[#D5DEE9] bg-white p-5"
                    >
                      <div className="space-y-1">
                        <h3 className="text-[17px] leading-[24px] font-bold text-[#123B70]">
                          {p.nama_prodi} · {p.ptn}
                        </h3>
                        <p className="text-[13px] leading-[18px] text-[#6B6B6B]">
                          {p.jenjang} · zona dihitung setelah disimpan
                        </p>
                      </div>
                      {aksiSimpan(p)}
                    </article>
                  ))}
                </div>
              ))}
          </div>

          <div className="flex items-start gap-3 rounded-[10px] bg-[#D5DEE9] px-3 py-2 text-[13px] leading-[18px] text-[#123B70]">
            <Info className="mt-0.5 size-4 shrink-0 text-[#0277CF]" aria-hidden />
            <span>
              Saran diambil dari prodi serumpun dengan zona lebih longgar di jalur yang sama. Ini perkiraan kasar.
            </span>
          </div>

          <p className="text-[13px] leading-[18px] text-[#6B6B6B]">
            Perkiraan kasar · Sumber: SNPMB · peminat 2025, daya tampung 2026
          </p>
        </div>
      )}

      <AlurLanjutBar langkah={2} />
    </section>
  );
}
