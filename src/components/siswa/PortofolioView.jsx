'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AlertTriangle, ArrowDown, ArrowUp, Info, Pencil, Plus, Trash2 } from 'lucide-react';
import AlurLanjutBar from '@/components/siswa/AlurLanjutBar';
import { useSiswaData } from '@/components/siswa/SiswaDataProvider';
import ZoneBadge from '@/components/siswa/ZoneBadge';
import { pesanBlokirSnbt, validasiPilihanSnbt } from '@/lib/zona/validator';

// Hasil zona diurutkan menurut zona, jadi dicocokkan per prodi, bukan per nomor urut.
const cariHasil = (hasil, item) =>
  hasil.find((h) =>
    item.kode_prodi
      ? h.kode_prodi === item.kode_prodi
      : h.ptn === item.ptn && h.nama_prodi === item.nama_prodi
  );

export default function PortofolioView() {
  const router = useRouter();
  const {
    loading,
    unauthorized,
    error: dataError,
    portfolio,
    setPortfolio,
  } = useSiswaData();
  const [saving, setSaving] = useState(false);
  const [pesanError, setPesanError] = useState('');

  useEffect(() => {
    if (unauthorized) {
      router.push('/masuk?next=/portofolio');
    }
  }, [unauthorized, router]);

  async function simpanPerubahan(nextSnbp, nextSnbt, nextMandiri) {
    setPesanError('');
    const blokir = pesanBlokirSnbt(validasiPilihanSnbt(nextSnbt));
    if (blokir) {
      setPesanError(`Perubahan belum disimpan. ${blokir} Hapus salah satu pilihan SNBT dulu, lalu ganti dengan jenjang yang sesuai.`);
      return;
    }
    setSaving(true);
    try {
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
          pilihan_snbp: nextSnbp.map(toItem),
          pilihan_snbt: nextSnbt.map(toItem),
          pilihan_mandiri: nextMandiri.map(toItem),
        }),
      });
      if (res.status === 401) {
        router.push('/masuk?next=/portofolio');
        return;
      }
      const hasil = await res.json().catch(() => ({}));
      if (!res.ok) {
        setPesanError(hasil?.error || 'Gagal memperbarui portofolio.');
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
    } catch {
      setPesanError('Koneksi gagal saat menyimpan perubahan portofolio.');
    } finally {
      setSaving(false);
    }
  }

  function ubahUrutan(jalurKey, idx, arah) {
    const snbp = [...(portfolio?.pilihan_snbp || [])];
    const snbt = [...(portfolio?.pilihan_snbt || [])];
    const mandiri = [...(portfolio?.pilihan_mandiri || [])];
    const map = { snbp, snbt, mandiri };
    const arr = map[jalurKey];
    const targetIdx = idx + arah;
    if (!arr || targetIdx < 0 || targetIdx >= arr.length) return;
    const temp = arr[idx];
    arr[idx] = arr[targetIdx];
    arr[targetIdx] = temp;
    simpanPerubahan(snbp, snbt, mandiri);
  }

  function hapusItem(jalurKey, idx) {
    const snbp = [...(portfolio?.pilihan_snbp || [])];
    const snbt = [...(portfolio?.pilihan_snbt || [])];
    const mandiri = [...(portfolio?.pilihan_mandiri || [])];
    const map = { snbp, snbt, mandiri };
    map[jalurKey].splice(idx, 1);
    simpanPerubahan(snbp, snbt, mandiri);
  }

  if (loading) {
    return (
      <section className="mx-auto w-full max-w-[1120px] space-y-4 px-4 py-10 md:px-8 xl:px-0" aria-busy="true">
        <div className="h-32 animate-pulse rounded-[10px] border border-[#D5DEE9] bg-white" />
        <div className="h-48 animate-pulse rounded-[10px] border border-[#D5DEE9] bg-white" />
      </section>
    );
  }

  const snbpList = portfolio?.pilihan_snbp || [];
  const snbtList = portfolio?.pilihan_snbt || [];
  const mandiriList = portfolio?.pilihan_mandiri || [];
  const hasilSnbp = portfolio?.hasil_zona?.hasil?.snbp || [];
  const hasilSnbt = portfolio?.hasil_zona?.hasil?.snbt || [];
  const validasi = portfolio?.hasil_zona?.validasi || portfolio?.hasil_validasi || {};
  const peringatan = [
    ...(validasi?.snbp?.peringatan || []),
    ...(validasi?.snbt?.peringatan || []),
  ];

  const kelompok = [
    {
      key: 'snbp',
      judul: `SNBP · ${snbpList.length} dari 2 pilihan`,
      items: snbpList,
      hasil: hasilSnbp,
    },
    {
      key: 'snbt',
      judul: `SNBT · ${snbtList.length} dari 4 pilihan`,
      items: snbtList,
      hasil: hasilSnbt,
    },
    {
      key: 'mandiri',
      judul: `Mandiri · ${mandiriList.length} pilihan`,
      items: mandiriList,
      hasil: [],
    },
  ];

  return (
    <section className="ux-fade-up mx-auto flex w-full max-w-[1120px] flex-col gap-6 px-4 pt-10 pb-12 md:px-8 xl:px-0">
      <div className="space-y-6">
        <h1 className="font-heading text-[32px] leading-tight text-[#123B70] md:text-[36px]">
          Portofolio <span className="text-[#028DEE]">pilihan prodi</span>
        </h1>
        <p className="text-[15px] leading-[22px] text-[#6B6B6B]">
          Simpan prodi, tulis alasanmu, lalu urutkan. Zona dihitung sistem sebagai perkiraan kasar.
        </p>
      </div>

      {(pesanError || dataError) && (
        <p role="alert" className="rounded-[10px] bg-danger px-4 py-3 text-sm text-danger-foreground">
          {pesanError || dataError}
        </p>
      )}

      {peringatan.length > 0 && (
        <div className="space-y-2">
          {peringatan.map((w) => (
            <div
              key={w.kode}
              className="flex items-start gap-2 rounded-[10px] bg-warning px-4 py-3 text-[13px] font-medium text-warning-foreground"
            >
              <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden />
              <span>{w.pesan}</span>
            </div>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 items-start gap-8 xl:grid-cols-[1fr_320px]">
        <div className="ux-stagger flex flex-col gap-6">
          {kelompok.map((grp) => (
            <section key={grp.key} className="flex flex-col gap-4">
              <h2 className="text-[18px] leading-[24px] font-bold text-[#123B70]">{grp.judul}</h2>
              {grp.items.length === 0 ? (
                <p className="rounded-[10px] border border-[#D5DEE9] bg-white p-5 text-[14px] text-[#6B6B6B]">
                  Belum ada pilihan di jalur ini.
                </p>
              ) : (
                <ol className="flex flex-col gap-5">
                  {grp.items.map((item, idx) => {
                    const zonaObj = cariHasil(grp.hasil, item);
                    const zonaLabel = zonaObj?.zona || zonaObj?.status_jalur;
                    return (
                      <li
                        key={`${grp.key}-${item.ptn}-${item.nama_prodi}-${idx}`}
                        className="flex gap-3 rounded-[10px] border border-[#D5DEE9] bg-white p-5"
                      >
                        <div className="flex shrink-0 flex-col items-center justify-center gap-1 text-[#8E8E8E]">
                          <button
                            type="button"
                            disabled={saving || idx === 0}
                            aria-label="Naikkan urutan"
                            onClick={() => ubahUrutan(grp.key, idx, -1)}
                            className="cursor-pointer rounded p-0.5 hover:text-[#0277CF] disabled:cursor-not-allowed disabled:opacity-30"
                          >
                            <ArrowUp className="size-4" aria-hidden />
                          </button>
                          <button
                            type="button"
                            disabled={saving || idx === grp.items.length - 1}
                            aria-label="Turunkan urutan"
                            onClick={() => ubahUrutan(grp.key, idx, 1)}
                            className="cursor-pointer rounded p-0.5 hover:text-[#0277CF] disabled:cursor-not-allowed disabled:opacity-30"
                          >
                            <ArrowDown className="size-4" aria-hidden />
                          </button>
                        </div>
                        <div className="flex min-w-0 flex-1 flex-col gap-2">
                          <div>
                            <p className="text-[15px] leading-[22px] font-semibold text-[#123B70]">
                              {idx + 1}. {item.nama_prodi} · {item.ptn}
                            </p>
                            <p className="text-[13px] leading-[18px] text-[#6B6B6B]">
                              {item.alasan ? `Alasan: ${item.alasan}` : `Jenjang ${item.jenjang || 'S1'}`}
                            </p>
                          </div>
                          {zonaLabel && (
                            <ZoneBadge zona={zonaLabel} label={zonaObj?.label} />
                          )}
                          <div className="flex items-center gap-6 pt-2">
                            <Link
                              href="/pilih-prodi"
                              className="inline-flex items-center gap-2 font-sans text-[14px] font-semibold text-[#0277CF] underline underline-offset-2 hover:text-[#0266B0]"
                            >
                              <Pencil className="size-4" aria-hidden />
                              Ubah
                            </Link>
                            <button
                              type="button"
                              disabled={saving}
                              onClick={() => hapusItem(grp.key, idx)}
                              className="inline-flex cursor-pointer items-center gap-2 font-sans text-[14px] font-semibold text-[#0277CF] underline underline-offset-2 hover:text-[#0266B0] disabled:opacity-40"
                            >
                              <Trash2 className="size-4" aria-hidden />
                              Hapus
                            </button>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ol>
              )}
            </section>
          ))}

          <div className="flex items-start gap-3 rounded-[10px] bg-[#D5DEE9] px-3 py-2 text-[13px] leading-[18px] text-[#123B70]">
            <Info className="mt-0.5 size-4 shrink-0 text-[#0277CF]" aria-hidden />
            <span>Peringatan: lulus SNBP berarti tidak bisa ikut SNBT dan Mandiri tahun itu.</span>
          </div>
          <p className="text-[13px] leading-[18px] text-[#6B6B6B]">
            Perkiraan kasar · Sumber: SNPMB · peminat 2025, daya tampung 2026
          </p>
        </div>

        {/* Panel Ringkasan */}
        <aside className="flex flex-col gap-3 rounded-[10px] border border-[#D5DEE9] bg-white p-5 xl:sticky xl:top-6">
          <div>
            <h2 className="text-[17px] leading-[24px] font-bold text-[#123B70]">Ringkasan</h2>
            <p className="mt-2 text-[15px] leading-[22px] text-[#123B70] tabular-nums">
              SNBP {snbpList.length}/2 · SNBT {snbtList.length}/4 · Mandiri {mandiriList.length}
            </p>
          </div>
          <Link
            href="/pilih-prodi"
            className="flex w-full items-center justify-center gap-2 rounded-[10px] border-[1.5px] border-[#028DEE] bg-white px-4 py-3 font-sans text-[15px] font-semibold tracking-[-0.01em] text-[#0277CF] transition-colors hover:bg-[#E8F4FF]"
          >
            <Plus className="size-4" aria-hidden />
            <span>Tambah prodi</span>
          </Link>
          <Link
            href="/simulasi"
            className="flex w-full items-center justify-center gap-2 rounded-[10px] bg-[#0277CF] px-4 py-3 font-sans text-[15px] font-semibold tracking-[-0.01em] text-white transition-colors hover:bg-[#0266B0]"
          >
            <span>Simulasi strategi jalur</span>
          </Link>
        </aside>
      </div>

      <AlurLanjutBar langkah={3} />
    </section>
  );
}
