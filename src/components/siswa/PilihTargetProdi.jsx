'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight, Check } from 'lucide-react';
import { useSiswaData } from '@/components/siswa/SiswaDataProvider';
import ZoneBadge from '@/components/siswa/ZoneBadge';
import { formatFakultas } from '@/lib/prodi-label';
import { cn } from '@/lib/utils';
import { bagiPilihanJalur, pesanBlokirSnbt, validasiPilihanSnbt } from '@/lib/zona/validator';

const PTN_FILTERS = ['Semua', 'UNUD', 'Undiksha', 'PNB'];
const MAKS_PILIHAN = 6;

function getKey(p) {
  return p.kode_prodi || `${p.ptn}-${p.nama_prodi}`;
}

export default function PilihTargetProdi({ prodiList }) {
  const router = useRouter();
  const {
    loading: dataLoading,
    portfolio,
    setPortfolio,
  } = useSiswaData();
  const sudahInitRef = useRef(false);
  const [filterPtn, setFilterPtn] = useState('Semua');
  const [cari, setCari] = useState('');
  const [terpilih, setTerpilih] = useState([]);
  // Pilihan per jalur yang sudah tersimpan, supaya tidak tertimpa saat disimpan ulang.
  const [asal, setAsal] = useState({ snbp: [], snbt: [], mandiri: [] });
  const [menghitung, setMenghitung] = useState(false);
  const [pesanError, setPesanError] = useState('');

  useEffect(() => {
    if (dataLoading || sudahInitRef.current) return;
    sudahInitRef.current = true;
    const cocokkan = (item) =>
      prodiList.find(
        (p) =>
          (item.kode_prodi && p.kode_prodi === item.kode_prodi) ||
          (p.ptn === item.ptn && p.nama_prodi === item.nama_prodi)
      ) || item;
    const jalur = {
      snbp: (portfolio?.pilihan_snbp || []).map(cocokkan),
      snbt: (portfolio?.pilihan_snbt || []).map(cocokkan),
      mandiri: (portfolio?.pilihan_mandiri || []).map(cocokkan),
    };
    const unik = [];
    const seen = new Set();
    for (const target of [...jalur.snbp, ...jalur.snbt, ...jalur.mandiri]) {
      const key = getKey(target);
      if (!seen.has(key)) {
        seen.add(key);
        unik.push(target);
      }
    }
    setAsal(jalur);
    setTerpilih(unik);
  }, [dataLoading, portfolio, prodiList]);

  const hasilFilter = useMemo(() => {
    const q = cari.trim().toLowerCase();
    return prodiList.filter((p) => {
      if (filterPtn !== 'Semua' && p.ptn !== filterPtn) return false;
      if (!q) return true;
      return (
        p.nama_prodi?.toLowerCase().includes(q) ||
        p.ptn?.toLowerCase().includes(q) ||
        p.fakultas?.toLowerCase().includes(q) ||
        formatFakultas(p.fakultas).toLowerCase().includes(q)
      );
    });
  }, [prodiList, filterPtn, cari]);

  // Penanda SNBT di kartu Pilihanmu memakai pembagian yang sama dengan saat menghitung zona.
  const kunciSnbt = useMemo(
    () => new Set(bagiPilihanJalur(asal, terpilih, getKey).snbt.map(getKey)),
    [asal, terpilih]
  );

  function togglePilihan(prodi) {
    setPesanError('');
    const key = getKey(prodi);
    setTerpilih((prev) => {
      const sudah = prev.some((x) => getKey(x) === key);
      if (sudah) {
        return prev.filter((x) => getKey(x) !== key);
      }
      if (prev.length >= MAKS_PILIHAN) {
        setPesanError(
          `Maksimal ${MAKS_PILIHAN} prodi incaran. Hapus salah satu dulu jika ingin mengganti.`
        );
        return prev;
      }
      return [...prev, prodi];
    });
  }

  async function handleLihatHasil() {
    setPesanError('');
    if (terpilih.length === 0) {
      setPesanError('Pilih minimal 1 prodi incaran sebelum melihat hasil zona.');
      return;
    }

    const keItem = (p) => ({
      kode_prodi: p.kode_prodi,
      ptn: p.ptn,
      nama_prodi: p.nama_prodi,
      jenjang: p.jenjang || 'S1',
    });

    setMenghitung(true);
    try {
      const jalur = bagiPilihanJalur(asal, terpilih, getKey);
      const payloadPilihan = {
        pilihan_snbp: jalur.snbp.map(keItem),
        pilihan_snbt: jalur.snbt.map(keItem),
        pilihan_mandiri: jalur.mandiri.map(keItem),
      };

      const blokir = pesanBlokirSnbt(validasiPilihanSnbt(payloadPilihan.pilihan_snbt));
      if (blokir) {
        const daftar = payloadPilihan.pilihan_snbt
          .map((p) => `• ${p.nama_prodi} · ${p.ptn} (${p.jenjang})`)
          .join('\n');
        setPesanError(
          `${blokir}\n\nYang masuk SNBT sekarang:\n${daftar}\n\nLepas centang salah satu prodi SNBT di atas, lalu coba lagi. Prodi pengganti hanya masuk SNBT bila susunannya sudah sah.`
        );
        return;
      }

      const res = await fetch('/api/zone/calculate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payloadPilihan),
      });

      if (res.status === 401) {
        router.push('/masuk?next=/pilih-prodi');
        return;
      }

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setPesanError(data?.error || 'Gagal menghitung zona peluang.');
        return;
      }

      setPortfolio({
        ...payloadPilihan,
        hasil_zona: data,
        hasil_validasi: data.validasi,
        skenario_f3: data.skenario_f3,
      });
      router.push('/hasil');
    } catch {
      setPesanError('Gagal terhubung ke server saat menghitung zona.');
    } finally {
      setMenghitung(false);
    }
  }

  return (
    <section className="ux-fade-up mx-auto w-full max-w-[1020px] px-4 py-10 md:px-8 xl:px-0">
      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[1fr_320px]">
        {/* Left column: Search + Filter chips + Prodi grid */}
        <div className="flex flex-col gap-5">
          <div className="space-y-6">
            <h1 className="font-heading text-[32px] leading-tight text-[#123B70] md:text-[36px]">
              Pilih prodi <span className="text-[#028DEE]">incaranmu</span>
            </h1>
            <p className="text-[15px] leading-[22px] text-[#6B6B6B]">
              Maksimal 6 prodi. Bisa diubah kapan saja dari dashboard.
            </p>
          </div>

          <label className="flex flex-col gap-1.5">
            <span className="text-[13px] leading-[18px] font-medium text-[#123B70]">
              Cari prodi atau kampus
            </span>
            <input
              id="cari-target-prodi"
              type="search"
              value={cari}
              onChange={(e) => setCari(e.target.value)}
              placeholder="Contoh: Informatika"
              className="rounded-[10px] border border-[#8E8E8E] bg-white px-3.5 py-3 text-[15px] text-[#123B70] placeholder:text-[#6B6B6B] focus:border-[#028DEE] focus:outline-none"
            />
          </label>

          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter PTN">
            {PTN_FILTERS.map((ptn) => (
              <button
                key={ptn}
                type="button"
                onClick={() => setFilterPtn(ptn)}
                className={cn(
                  'cursor-pointer rounded-full border px-3.5 py-1 text-[13px] font-medium transition-colors',
                  filterPtn === ptn
                    ? 'border-[#0277CF] bg-[#E8F4FF] text-[#0266B0]'
                    : 'border-[#8E8E8E] bg-white text-[#123B70] hover:bg-[#E8F4FF]'
                )}
              >
                {ptn}
              </button>
            ))}
          </div>

          {hasilFilter.length === 0 ? (
            <div className="rounded-[10px] border border-[#D5DEE9] bg-white p-6 text-center text-[14px] text-[#6B6B6B]">
              Tidak ada prodi yang cocok dengan kata kunci tersebut.
            </div>
          ) : (
            <ul className="ux-stagger grid gap-4 sm:grid-cols-2">
              {hasilFilter.map((p) => {
                const key = getKey(p);
                const dipilih = terpilih.some((x) => getKey(x) === key);
                const tidakAdaPeminat = !p.peminat_snbp_2025 && !p.peminat_snbt_2025;

                return (
                  <li key={key}>
                    <button
                      type="button"
                      onClick={() => togglePilihan(p)}
                      aria-pressed={dipilih}
                      className={cn(
                        'flex h-full w-full cursor-pointer items-start justify-between gap-3 rounded-[10px] bg-white p-5 text-left transition-colors',
                        dipilih
                          ? 'border-[1.5px] border-[#028DEE]'
                          : 'border border-[#D5DEE9] hover:border-[#028DEE]'
                      )}
                    >
                      <div className="min-w-0 flex-1 space-y-1.5">
                        <p className="text-[17px] leading-[24px] font-bold text-[#123B70]">
                          {p.nama_prodi}
                        </p>
                        <div className="flex flex-wrap items-center gap-2 text-[13px] leading-[18px] text-[#6B6B6B]">
                          <span>
                            {p.ptn} · {p.jenjang}
                          </span>
                          {tidakAdaPeminat && <ZoneBadge zona="Data terbatas" />}
                        </div>
                      </div>
                      <span
                        aria-hidden
                        className={cn(
                          'mt-0.5 grid size-5 shrink-0 place-items-center rounded-[4px] border transition-colors',
                          dipilih
                            ? 'border-[#0277CF] bg-[#0277CF] text-white'
                            : 'border-[#8E8E8E] bg-white'
                        )}
                      >
                        {dipilih && <Check className="size-3.5 stroke-[3]" />}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Right sticky summary card */}
        <aside className="sticky bottom-3 z-10 rounded-[10px] border border-[#D5DEE9] bg-white p-5 shadow-lg lg:top-24 lg:bottom-auto lg:shadow-none">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-[17px] leading-[24px] font-bold text-[#123B70]">
              Pilihanmu ({terpilih.length} dari {MAKS_PILIHAN})
            </h2>
            {terpilih.length > 0 && (
              <button
                type="button"
                onClick={() => setTerpilih([])}
                className="cursor-pointer text-[12px] font-medium text-[#6B6B6B] underline-offset-2 hover:text-[#123B70] hover:underline"
              >
                Reset
              </button>
            )}
          </div>

          <p className="mt-1 text-[12px] leading-[17px] text-[#6B6B6B]">
            SNBT 2027: 3 pilihan maks. 2 S1 (bila ketiganya vokasi, wajib ada D3); 4 pilihan wajib 1–2 S1 dan minimal 1 D3. D4 tidak dihitung sebagai D3.
          </p>

          {terpilih.length === 0 ? (
            <p className="mt-2 text-[14px] leading-[21px] text-[#6B6B6B]">
              Klik prodi di sebelah kiri untuk memasukkannya ke daftar perhitungan zona.
            </p>
          ) : (
            <ol className="mt-2 space-y-1 text-[15px] leading-[22px] text-[#123B70]">
              {terpilih.map((p, idx) => (
                <li key={getKey(p)} className="flex items-center gap-1.5">
                  <span className="min-w-0 truncate">
                    {idx + 1}. {p.nama_prodi} · {p.ptn}
                  </span>
                  <span className="shrink-0 rounded-full bg-[#E8F4FF] px-1.5 py-0.5 text-[11px] leading-none font-semibold text-[#0266B0]">
                    {p.jenjang || 'S1'}
                  </span>
                  {kunciSnbt.has(getKey(p)) && (
                    <span className="shrink-0 rounded-full border border-[#D5DEE9] px-1.5 py-0.5 text-[11px] leading-none font-semibold text-[#123B70]">
                      SNBT
                    </span>
                  )}
                </li>
              ))}
            </ol>
          )}

          {pesanError && (
            <p
              role="alert"
              className="mt-3 max-h-[40vh] overflow-y-auto rounded-[8px] bg-danger px-3 py-2 text-[13px] leading-[18px] whitespace-pre-line text-danger-foreground"
            >
              {pesanError}
            </p>
          )}

          <button
            type="button"
            onClick={handleLihatHasil}
            disabled={menghitung || terpilih.length === 0}
            className="mt-4 flex w-full cursor-pointer items-center justify-center gap-2 rounded-[10px] bg-[#0277CF] px-5 py-3 font-sans text-[15px] font-semibold tracking-[-0.01em] text-white transition-colors hover:bg-[#0266B0] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <span>{menghitung ? 'Menghitung zona…' : 'Lihat hasil zona'}</span>
            <ArrowRight className="size-4 stroke-[2.2]" aria-hidden />
          </button>
        </aside>
      </div>
    </section>
  );
}
