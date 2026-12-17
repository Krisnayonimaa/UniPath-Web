'use client';

import { useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { ArrowRight, ChevronDown, Info } from 'lucide-react';
import { useSiswaData } from '@/components/siswa/SiswaDataProvider';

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

const SUBTES_FIELDS = [
  { key: 'pu', label: 'PU (Penalaran Umum)' },
  { key: 'ppu', label: 'PPU (Pengetahuan & Pemahaman Umum)' },
  { key: 'pbm', label: 'PBM (Bacaan & Menulis)' },
  { key: 'pk', label: 'PK (Pengetahuan Kuantitatif)' },
  { key: 'lbi', label: 'LBI (Literasi Ilmu Pengetahuan)' },
  { key: 'lbe', label: 'LBE (Literasi Bahasa Inggris)' },
  { key: 'pm', label: 'PM (Penalaran Matematika)' },
];

const EMPTY_SUBTES = {
  pu: '',
  ppu: '',
  pbm: '',
  pk: '',
  lbi: '',
  lbe: '',
  pm: '',
};

function JalurTag({ text }) {
  return (
    <span className="inline-flex items-center rounded-[4px] border border-[#D5DEE9] px-1.5 py-[1px] text-[12px] leading-[18px] font-normal text-[#6B6B6B]">
      {text}
    </span>
  );
}

function buildInitialFormState(p) {
  const mPil = p?.tka_kemendikdasmen?.mapel_pilihan || [];
  const avgTka =
    mPil.length > 0
      ? String(Math.round(mPil.reduce((s, x) => s + (Number(x.skor) || 0), 0) / mPil.length))
      : '';
  const sub = p?.utbk_snbt?.subtes_7;
  const subtes = sub
    ? {
        pu: typeof sub.pu === 'number' ? String(sub.pu) : '',
        ppu: typeof sub.ppu === 'number' ? String(sub.ppu) : '',
        pbm: typeof sub.pbm === 'number' ? String(sub.pbm) : '',
        pk: typeof sub.pk === 'number' ? String(sub.pk) : '',
        lbi: typeof sub.lbi === 'number' ? String(sub.lbi) : '',
        lbe: typeof sub.lbe === 'number' ? String(sub.lbe) : '',
        pm: typeof sub.pm === 'number' ? String(sub.pm) : '',
      }
    : EMPTY_SUBTES;
  const subVals = sub ? Object.values(sub).filter((v) => typeof v === 'number') : [];
  const utbkRata =
    subVals.length > 0
      ? String(Math.round(subVals.reduce((a, b) => a + b, 0) / subVals.length))
      : '';

  return {
    asalSekolah: p?.sekolah?.nama || '',
    jurusan: p?.sekolah?.jurusan || 'IPA',
    rataRapor: p?.rapor_snbp?.rata_sem_1_5 != null ? String(p.rapor_snbp.rata_sem_1_5) : '',
    peringkatParalel:
      p?.rapor_snbp?.peringkat_paralel != null ? String(p.rapor_snbp.peringkat_paralel) : '',
    nilaiTkaUmum: avgTka,
    utbkRata,
    statusEligible: p?.sekolah?.status_eligible || 'ELIGIBLE',
    tahunLulus: p?.sekolah?.tahun_lulus || 2027,
    riwayatSnbp: p?.sekolah?.riwayat_lulus_snbp ? String(p.sekolah.riwayat_lulus_snbp) : '',
    provinsiKode: p?.sekolah?.provinsi_kode || '501',
    tkaMapel1: mPil[0]?.nama_mapel || 'Matematika Lanjut',
    tkaSkor1: mPil[0] ? String(mPil[0].skor) : '',
    tkaMapel2: mPil[1]?.nama_mapel || 'Fisika',
    tkaSkor2: mPil[1] ? String(mPil[1].skor) : '',
    isEstimasiTryout:
      typeof p?.utbk_snbt?.is_estimasi_tryout === 'boolean'
        ? p.utbk_snbt.is_estimasi_tryout
        : true,
    ptnMinat: p?.minat?.ptn_diutamakan?.length ? p.minat.ptn_diutamakan : ['UNUD', 'Undiksha'],
    subtes,
  };
}

export default function ProfilWireframe() {
  const { loading: loadingInit, profile, setProfile } = useSiswaData();

  if (loadingInit) {
    return (
      <div className="mx-auto w-full max-w-[1020px] px-4 py-10 md:px-8 xl:px-0">
        <div className="h-72 animate-pulse rounded-[10px] border border-[#D5DEE9] bg-white" />
      </div>
    );
  }

  return (
    <ProfilForm
      key={profile?.updatedAt || (profile ? 'loaded' : 'empty')}
      initialProfile={profile}
      setProfile={setProfile}
    />
  );
}

function ProfilForm({ initialProfile, setProfile }) {
  const router = useRouter();
  const init = buildInitialFormState(initialProfile);

  const [asalSekolah, setAsalSekolah] = useState(init.asalSekolah);
  const [jurusan, setJurusan] = useState(init.jurusan);
  const [rataRapor, setRataRapor] = useState(init.rataRapor);
  const [peringkatParalel, setPeringkatParalel] = useState(init.peringkatParalel);
  const [nilaiTkaUmum, setNilaiTkaUmum] = useState(init.nilaiTkaUmum);
  const [utbkRata, setUtbkRata] = useState(init.utbkRata);

  // Detail parameter opsional untuk kompatibilitas backend penuh
  const [detailTerbuka, setDetailTerbuka] = useState(false);
  const [statusEligible, setStatusEligible] = useState(init.statusEligible);
  const [tahunLulus, setTahunLulus] = useState(init.tahunLulus);
  const [riwayatSnbp, setRiwayatSnbp] = useState(init.riwayatSnbp);
  const [provinsiKode, setProvinsiKode] = useState(init.provinsiKode);
  const [tkaMapel1, setTkaMapel1] = useState(init.tkaMapel1);
  const [tkaSkor1, setTkaSkor1] = useState(init.tkaSkor1);
  const [tkaMapel2, setTkaMapel2] = useState(init.tkaMapel2);
  const [tkaSkor2, setTkaSkor2] = useState(init.tkaSkor2);
  const [isEstimasiTryout, setIsEstimasiTryout] = useState(init.isEstimasiTryout);
  const [ptnMinat, setPtnMinat] = useState(init.ptnMinat);
  const [subtesTerbuka, setSubtesTerbuka] = useState(false);
  const [subtes, setSubtes] = useState(init.subtes);

  const [profileErr, setProfileErr] = useState('');
  const [profileMsg, setProfileMsg] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  async function simpanProfil(e) {
    e.preventDefault();
    setProfileErr('');
    setProfileMsg('');

    const raporClean = rataRapor.replace(',', '.').trim();
    const raporNum = raporClean === '' ? null : Number(raporClean);
    if (raporNum !== null && (Number.isNaN(raporNum) || raporNum < 0 || raporNum > 100)) {
      setProfileErr('Nilai rapor harus antara 0 dan 100.');
      return;
    }

    const utbkNum = utbkRata.trim() === '' ? null : Number(utbkRata);
    if (utbkNum !== null && (Number.isNaN(utbkNum) || utbkNum < 0 || utbkNum > 1000)) {
      setProfileErr('Skor UTBK harus antara 0 dan 1000.');
      return;
    }

    const subtesPayload = {};
    let adaSubtesTerisi = false;
    for (const { key, label } of SUBTES_FIELDS) {
      const raw = String(subtes[key] ?? '').trim();
      if (raw !== '') {
        const n = Number(raw);
        if (Number.isNaN(n) || n < 0 || n > 1000) {
          setProfileErr(`Skor ${label} harus antara 0 dan 1000.`);
          return;
        }
        subtesPayload[key] = n;
        adaSubtesTerisi = true;
      } else {
        subtesPayload[key] = null;
      }
    }

    const finalSubtes7 = adaSubtesTerisi
      ? Object.fromEntries(
          SUBTES_FIELDS.map(({ key }) => [
            key,
            subtesPayload[key] !== null ? subtesPayload[key] : utbkNum,
          ])
        )
      : {
          pu: utbkNum,
          ppu: utbkNum,
          pbm: utbkNum,
          pk: utbkNum,
          lbi: utbkNum,
          lbe: utbkNum,
          pm: utbkNum,
        };

    const tkaFallback = nilaiTkaUmum.trim() === '' ? null : Number(nilaiTkaUmum);

    const mapelPilihan = [];
    const s1 = tkaSkor1.trim() !== '' ? Number(tkaSkor1) : tkaFallback;
    const s2 = tkaSkor2.trim() !== '' ? Number(tkaSkor2) : tkaFallback;
    if ([tkaFallback, s1, s2].some((n) => n !== null && !(n >= 200 && n <= 800))) {
      setProfileErr('Nilai TKA harus antara 200 dan 800.');
      return;
    }
    if (tkaMapel1 && s1 !== null && !Number.isNaN(s1)) {
      mapelPilihan.push({ nama_mapel: tkaMapel1, skor: s1 });
    }
    if (tkaMapel2 && s2 !== null && !Number.isNaN(s2)) {
      mapelPilihan.push({ nama_mapel: tkaMapel2, skor: s2 });
    }

    setSavingProfile(true);
    try {
      const res = await fetch('/api/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          consent_f7: true,
          sekolah: {
            nama: asalSekolah.trim() || undefined,
            jurusan: jurusan.trim() || 'IPA',
            provinsi_kode: provinsiKode.trim() || '501',
            jenis: 'SMA',
            akreditasi: 'A',
            pakai_erapor: true,
            status_eligible: statusEligible,
            tahun_lulus: Number(tahunLulus) || 2027,
            riwayat_lulus_snbp: riwayatSnbp ? Number(riwayatSnbp) : null,
          },
          rapor_snbp: {
            rata_sem_1_5: raporNum,
            peringkat_paralel: peringkatParalel.trim() || undefined,
          },
          tka_kemendikdasmen: {
            memiliki_nilai_tka: mapelPilihan.length > 0,
            is_estimasi: true,
            mapel_pilihan: mapelPilihan,
          },
          utbk_snbt: {
            is_estimasi_tryout: isEstimasiTryout,
            subtes_7: finalSubtes7,
          },
          minat: {
            ptn_diutamakan: ptnMinat,
          },
        }),
      });

      if (res.status === 401) {
        router.push('/masuk?next=/profil');
        return;
      }

      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setProfileErr(json?.error || 'Gagal menyimpan profil.');
        return;
      }

      if (json?.profile) {
        setProfile(json.profile);
      }
      setProfileMsg('Profil tersimpan. Lanjut pilih prodi…');
      router.push('/pilih-prodi');
    } catch {
      setProfileErr('Koneksi terganggu saat menyimpan profil.');
    } finally {
      setSavingProfile(false);
    }
  }

  return (
    <section className="ux-fade-up mx-auto w-full max-w-[1020px] px-4 py-10 md:px-8 xl:px-0">
      <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-[1fr_320px]">
        {/* Main Form Column */}
        <form onSubmit={simpanProfil} className="flex flex-col gap-6">
          <div className="space-y-6">
            <h1 className="font-heading text-[32px] leading-tight text-[#123B70] md:text-[36px]">
              Isi <span className="text-[#028DEE]">nilaimu</span>
            </h1>
            <p className="text-[15px] leading-[22px] text-[#6B6B6B]">
              Cukup isi nilai yang sudah ada. Label di tiap kolom menunjukkan jalur yang memakainya.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {/* Asal sekolah */}
            <label className="flex flex-col gap-1.5">
              <span className="flex items-center gap-1.5 text-[13px] leading-[18px] font-medium text-[#123B70]">
                <span>Asal sekolah</span>
                <JalurTag text="Semua" />
              </span>
              <input
                type="text"
                value={asalSekolah}
                onChange={(e) => setAsalSekolah(e.target.value)}
                placeholder="Cari nama sekolah"
                className="rounded-[10px] border border-[#8E8E8E] bg-white px-3.5 py-3 text-[15px] text-[#123B70] placeholder:text-[#6B6B6B] focus:border-[#028DEE] focus:outline-none"
              />
            </label>

            {/* Jurusan */}
            <label className="flex flex-col gap-1.5">
              <span className="flex items-center gap-1.5 text-[13px] leading-[18px] font-medium text-[#123B70]">
                <span>Jurusan</span>
                <JalurTag text="Semua" />
              </span>
              <input
                type="text"
                value={jurusan}
                onChange={(e) => setJurusan(e.target.value)}
                placeholder="IPA / IPS / SMK ..."
                className="rounded-[10px] border border-[#8E8E8E] bg-white px-3.5 py-3 text-[15px] text-[#123B70] placeholder:text-[#6B6B6B] focus:border-[#028DEE] focus:outline-none"
              />
            </label>

            {/* Rata-rata rapor sem. 1-5 */}
            <label className="flex flex-col gap-1.5">
              <span className="flex items-center gap-1.5 text-[13px] leading-[18px] font-medium text-[#123B70]">
                <span>Rata-rata rapor sem. 1–5</span>
                <JalurTag text="SNBP" />
              </span>
              <input
                type="text"
                inputMode="decimal"
                value={rataRapor}
                onChange={(e) => setRataRapor(e.target.value)}
                placeholder="Contoh: 86,5"
                className="rounded-[10px] border border-[#8E8E8E] bg-white px-3.5 py-3 text-[15px] text-[#123B70] placeholder:text-[#6B6B6B] focus:border-[#028DEE] focus:outline-none"
              />
            </label>

            {/* Peringkat paralel */}
            <label className="flex flex-col gap-1.5">
              <span className="flex items-center gap-1.5 text-[13px] leading-[18px] font-medium text-[#123B70]">
                <span>Peringkat paralel</span>
                <JalurTag text="SNBP" />
              </span>
              <input
                type="text"
                value={peringkatParalel}
                onChange={(e) => setPeringkatParalel(e.target.value)}
                placeholder="Contoh: 12 dari 320"
                className="rounded-[10px] border border-[#8E8E8E] bg-white px-3.5 py-3 text-[15px] text-[#123B70] placeholder:text-[#6B6B6B] focus:border-[#028DEE] focus:outline-none"
              />
            </label>

            {/* Nilai TKA */}
            <label className="flex flex-col gap-1.5">
              <span className="flex items-center gap-1.5 text-[13px] leading-[18px] font-medium text-[#123B70]">
                <span>Nilai TKA</span>
                <JalurTag text="SNBP · SNBT" />
              </span>
              <input
                type="number"
                value={nilaiTkaUmum}
                onChange={(e) => setNilaiTkaUmum(e.target.value)}
                placeholder="Contoh: 680"
                className="rounded-[10px] border border-[#8E8E8E] bg-white px-3.5 py-3 text-[15px] text-[#123B70] placeholder:text-[#6B6B6B] focus:border-[#028DEE] focus:outline-none"
              />
              <span className="text-[12px] leading-[17px] text-[#6B6B6B]">
                Pakai skala 200–800.
              </span>
            </label>

            {/* Skor UTBK / estimasi tryout */}
            <label className="flex flex-col gap-1.5">
              <span className="flex items-center gap-1.5 text-[13px] leading-[18px] font-medium text-[#123B70]">
                <span>Skor UTBK / estimasi tryout</span>
                <JalurTag text="SNBT" />
              </span>
              <input
                type="number"
                value={utbkRata}
                onChange={(e) => setUtbkRata(e.target.value)}
                placeholder="Contoh: 620"
                className="rounded-[10px] border border-[#8E8E8E] bg-white px-3.5 py-3 text-[15px] text-[#123B70] placeholder:text-[#6B6B6B] focus:border-[#028DEE] focus:outline-none"
              />
            </label>
          </div>

          {/* Detail lanjutan (opsional) agar field TKA per mapel & eligibilitas tetap tersimpan */}
          <div className="rounded-[10px] border border-[#D5DEE9] bg-white">
            <button
              type="button"
              onClick={() => setDetailTerbuka((v) => !v)}
              aria-expanded={detailTerbuka}
              className="flex w-full cursor-pointer items-center justify-between px-4 py-3 text-left text-[13px] font-medium text-[#123B70] hover:bg-[#F7FAFD]"
            >
              <span>Pengaturan lanjutan (status eligible, tahun lulus &amp; mapel pilihan TKA)</span>
              <ChevronDown
                className={`size-4 transition-transform ${detailTerbuka ? 'rotate-180' : ''}`}
                aria-hidden
              />
            </button>
            {detailTerbuka && (
              <div className="grid grid-cols-1 gap-4 border-t border-[#D5DEE9] p-4 sm:grid-cols-2">
                <label className="flex flex-col gap-1 text-[13px]">
                  <span className="font-medium text-[#123B70]">Status eligible SNBP</span>
                  <select
                    value={statusEligible}
                    onChange={(e) => setStatusEligible(e.target.value)}
                    className="rounded-[10px] border border-[#8E8E8E] bg-white px-3 py-2.5 text-[14px] text-[#123B70]"
                  >
                    <option value="ELIGIBLE">Eligible</option>
                    <option value="TIDAK_ELIGIBLE">Tidak eligible</option>
                    <option value="BELUM_TAHU">Belum tahu</option>
                  </select>
                </label>

                <label className="flex flex-col gap-1 text-[13px]">
                  <span className="font-medium text-[#123B70]">Tahun lulus sekolah</span>
                  <select
                    value={tahunLulus}
                    onChange={(e) => setTahunLulus(Number(e.target.value))}
                    className="rounded-[10px] border border-[#8E8E8E] bg-white px-3 py-2.5 text-[14px] text-[#123B70]"
                  >
                    <option value={2027}>2027 (kelas XII sekarang)</option>
                    <option value={2026}>2026</option>
                    <option value={2025}>2025</option>
                  </select>
                </label>

                <label className="flex flex-col gap-1 text-[13px]">
                  <span className="font-medium text-[#123B70]">Pernah lulus SNBP?</span>
                  <select
                    value={riwayatSnbp}
                    onChange={(e) => setRiwayatSnbp(e.target.value)}
                    className="rounded-[10px] border border-[#8E8E8E] bg-white px-3 py-2.5 text-[14px] text-[#123B70]"
                  >
                    <option value="">Belum pernah</option>
                    <option value="2025">Lulus SNBP 2025</option>
                    <option value="2026">Lulus SNBP 2026</option>
                    <option value="2027">Lulus SNBP 2027</option>
                  </select>
                </label>

                <label className="flex flex-col gap-1 text-[13px]">
                  <span className="font-medium text-[#123B70]">Kode provinsi (501 = Bali)</span>
                  <input
                    type="text"
                    value={provinsiKode}
                    onChange={(e) => setProvinsiKode(e.target.value)}
                    className="rounded-[10px] border border-[#8E8E8E] bg-white px-3 py-2.5 text-[14px] text-[#123B70]"
                  />
                </label>

                <div className="grid grid-cols-[1fr_5.5rem] gap-2 text-[13px]">
                  <label className="flex flex-col gap-1">
                    <span className="font-medium text-[#123B70]">Mapel TKA 1</span>
                    <select
                      value={tkaMapel1}
                      onChange={(e) => setTkaMapel1(e.target.value)}
                      className="rounded-[10px] border border-[#8E8E8E] bg-white px-2.5 py-2.5 text-[13px] text-[#123B70]"
                    >
                      {MAPEL_TKA_OPSI.map((m) => (
                        <option key={m} value={m}>{m}</option>
                      ))}
                    </select>
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="font-medium text-[#123B70]">Skor</span>
                    <input
                      type="number"
                      value={tkaSkor1}
                      onChange={(e) => setTkaSkor1(e.target.value)}
                      placeholder="680"
                      className="rounded-[10px] border border-[#8E8E8E] bg-white px-2.5 py-2.5 text-[13px] text-[#123B70]"
                    />
                  </label>
                </div>

                <div className="grid grid-cols-[1fr_5.5rem] gap-2 text-[13px]">
                  <label className="flex flex-col gap-1">
                    <span className="font-medium text-[#123B70]">Mapel TKA 2</span>
                    <select
                      value={tkaMapel2}
                      onChange={(e) => setTkaMapel2(e.target.value)}
                      className="rounded-[10px] border border-[#8E8E8E] bg-white px-2.5 py-2.5 text-[13px] text-[#123B70]"
                    >
                      {MAPEL_TKA_OPSI.map((m) => (
                        <option key={m} value={m}>{m}</option>
                      ))}
                    </select>
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="font-medium text-[#123B70]">Skor</span>
                    <input
                      type="number"
                      value={tkaSkor2}
                      onChange={(e) => setTkaSkor2(e.target.value)}
                      placeholder="660"
                      className="rounded-[10px] border border-[#8E8E8E] bg-white px-2.5 py-2.5 text-[13px] text-[#123B70]"
                    />
                  </label>
                </div>

                <label className="flex items-center gap-2 text-[13px] text-[#123B70] sm:col-span-2">
                  <input
                    type="checkbox"
                    checked={isEstimasiTryout}
                    onChange={(e) => setIsEstimasiTryout(e.target.checked)}
                    className="size-4 accent-[#0277CF]"
                  />
                  <span>Skor UTBK berasal dari estimasi tryout</span>
                </label>

                <div className="rounded-[10px] border border-[#D5DEE9] bg-[#F7FAFD] sm:col-span-2">
                  <button
                    type="button"
                    aria-expanded={subtesTerbuka}
                    onClick={() => setSubtesTerbuka((v) => !v)}
                    className="flex w-full cursor-pointer items-center justify-between px-3.5 py-2.5 text-left text-[13px] font-medium text-[#123B70]"
                  >
                    <span>Skor 7 subtes UTBK (opsional, tampil di grafik dashboard)</span>
                    <ChevronDown
                      className={`size-4 transition-transform ${subtesTerbuka ? 'rotate-180' : ''}`}
                      aria-hidden
                    />
                  </button>
                  {subtesTerbuka && (
                    <div className="grid grid-cols-1 gap-2.5 border-t border-[#D5DEE9] p-3.5 sm:grid-cols-2">
                      {SUBTES_FIELDS.map(({ key, label }) => (
                        <label key={key} className="flex flex-col gap-1 text-[12px]">
                          <span className="font-medium text-[#123B70]">{label}</span>
                          <input
                            type="number"
                            min={0}
                            max={1000}
                            value={subtes[key]}
                            onChange={(e) => {
                              const next = { ...subtes, [key]: e.target.value };
                              setSubtes(next);
                              const nums = Object.values(next)
                                .map((v) => String(v).trim())
                                .filter((v) => v !== '')
                                .map(Number)
                                .filter((n) => !Number.isNaN(n) && n >= 0 && n <= 1000);
                              if (nums.length > 0) {
                                const avg = nums.reduce((a, b) => a + b, 0) / nums.length;
                                setUtbkRata(String(Math.round(avg)));
                              }
                            }}
                            placeholder="0–1000"
                            className="rounded-[8px] border border-[#8E8E8E] bg-white px-2.5 py-2 text-[13px] text-[#123B70]"
                          />
                        </label>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Slate info notes */}
          <div className="flex items-start gap-3 rounded-[10px] bg-[#D5DEE9] px-3 py-2 text-[13px] leading-[18px] text-[#123B70]">
            <Info className="mt-0.5 size-4 shrink-0 text-[#0277CF]" aria-hidden />
            <span>
              Belum punya nilai TKA? Isi perkiraanmu dulu, nanti bisa diganti.
            </span>
          </div>

          <div className="flex items-center gap-3 rounded-[10px] bg-[#D5DEE9] px-3 py-2 text-[13px] leading-[18px] text-[#123B70]">
            <Image
              src="/images/pathy/ikon-fokus.svg"
              alt="Maskot Pathy"
              width={220}
              height={228}
              unoptimized
              className="h-10 w-auto shrink-0"
            />
            <span>
              Rapor 0–100, TKA 200–800, UTBK 0–1000. Yang belum ada boleh dikosongkan.
            </span>
          </div>

          {profileErr && (
            <p
              role="alert"
              className="rounded-[10px] border border-danger-foreground/30 bg-danger px-4 py-2.5 text-sm text-danger-foreground"
            >
              {profileErr}
            </p>
          )}
          {profileMsg && (
            <p className="text-sm font-medium text-[#1D7347]">{profileMsg}</p>
          )}

          <button
            type="submit"
            disabled={savingProfile}
            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-[10px] bg-[#0277CF] px-5 py-3 font-sans text-[15px] font-semibold tracking-[-0.01em] text-white transition-colors hover:bg-[#0266B0] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <span>{savingProfile ? 'Menyimpan…' : 'Simpan dan pilih prodi'}</span>
            <ArrowRight className="size-4 stroke-[2.2]" aria-hidden />
          </button>
        </form>

        {/* Side Info Panel */}
        <aside className="rounded-[10px] border border-[#D5DEE9] bg-[#E8F4FF] p-5 text-[#123B70]">
          <h2 className="text-[17px] leading-[24px] font-bold">
            Kenapa ada label jalur?
          </h2>
          <div className="mt-2 space-y-0 text-[15px] leading-[22px]">
            <p>SNBP memakai rapor dan peringkat, plus wajib punya nilai TKA lengkap.</p>
            <p>SNBT memakai TKA dan skor UTBK.</p>
            <p>Mandiri mengikuti skema tiap PTN.</p>
          </div>
        </aside>
      </div>
    </section>
  );
}
