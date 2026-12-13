'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Flame,
  HelpCircle,
  Info,
  LogOut,
  MessageSquare,
} from 'lucide-react';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';

const SKALA = [1, 2, 3, 4, 5];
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

function badgeZona(zona) {
  switch (zona) {
    case 'Aman':
      return { cls: 'bg-success text-success-foreground', Icon: CheckCircle2 };
    case 'Realistis':
      return { cls: 'bg-secondary text-primary', Icon: Info };
    case 'Menantang':
      return { cls: 'bg-warning text-warning-foreground', Icon: AlertTriangle };
    case 'Tertutup':
    case 'Jalur tertutup':
      return { cls: 'bg-danger text-danger-foreground', Icon: Flame };
    default:
      return { cls: 'bg-neutral text-neutral-foreground', Icon: HelpCircle };
  }
}

function SkalaPicker({ label, value, onChange }) {
  return (
    <div className="space-y-1.5">
      <p className="text-sm font-medium">{label}</p>
      <div className="flex gap-2" role="group" aria-label={label}>
        {SKALA.map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => onChange(n)}
            aria-pressed={value === n}
            className={cn(
              'h-10 flex-1 rounded-lg border text-sm font-semibold transition-colors',
              value === n
                ? 'border-primary bg-primary text-primary-foreground'
                : 'border-input bg-background text-foreground hover:bg-secondary'
            )}
          >
            {n}
          </button>
        ))}
      </div>
    </div>
  );
}

export default function ProfilWireframe() {
  const router = useRouter();
  const [loadingInit, setLoadingInit] = useState(true);
  const [user, setUser] = useState(null);
  const [prodiList, setProdiList] = useState([]);

  // 1. Check-in skala 1-5
  const [tahapCheckin, setTahapCheckin] = useState('SEBELUM');
  const [kejelasanArah, setKejelasanArah] = useState(3);
  const [tekananLingkungan, setTekananLingkungan] = useState(3);
  const [kesiapanMemutuskan, setKesiapanMemutuskan] = useState(3);
  const [checkinMsg, setCheckinMsg] = useState('');
  const [dukunganTenang, setDukunganTenang] = useState('');
  const [savingCheckin, setSavingCheckin] = useState(false);

  // 2. Profil akademik
  const [statusEligible, setStatusEligible] = useState('ELIGIBLE');
  const [tahunLulus, setTahunLulus] = useState(2026);
  const [provinsiKode, setProvinsiKode] = useState('501');
  const [rataRapor, setRataRapor] = useState('89.5');
  const [tkaMapel1, setTkaMapel1] = useState('Matematika Lanjut');
  const [tkaSkor1, setTkaSkor1] = useState('680');
  const [tkaMapel2, setTkaMapel2] = useState('Fisika');
  const [tkaSkor2, setTkaSkor2] = useState('660');
  const [utbkRata, setUtbkRata] = useState('625');
  const [isEstimasiTryout, setIsEstimasiTryout] = useState(true);
  const [ptnMinat, setPtnMinat] = useState(['UNUD', 'Undiksha']);
  const [profileMsg, setProfileMsg] = useState('');
  const [profileErr, setProfileErr] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  // 3. Target prodi & hitung zona
  const [snbpPick1, setSnbpPick1] = useState('');
  const [snbpPick2, setSnbpPick2] = useState('');
  const [snbtPick1, setSnbtPick1] = useState('');
  const [snbtPick2, setSnbtPick2] = useState('');
  const [mandiriPick1, setMandiriPick1] = useState('');
  const [simulasiLolosSnbp, setSimulasiLolosSnbp] = useState(false);
  const [calculating, setCalculating] = useState(false);
  const [zoneErr, setZoneErr] = useState('');
  const [hasilZona, setHasilZona] = useState(null);

  // 4. Tanya Konsul AI / Penjelasan
  const [pertanyaan, setPertanyaan] = useState('Jelaskan hasil zonaku dengan tenang');
  const [askingAi, setAskingAi] = useState(false);
  const [aiResponse, setAiResponse] = useState(null);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch('/api/profile').then((r) => (r.ok ? r.json() : null)),
      fetch('/api/prodi').then((r) => (r.ok ? r.json() : null)),
      fetch('/api/checkin').then((r) => (r.ok ? r.json() : null)),
    ])
      .then(([profRes, prodiRes, checkinRes]) => {
        if (!active) return;
        if (profRes?.user) setUser(profRes.user);
        const p = profRes?.profile;
        if (p) {
          if (p.sekolah?.status_eligible) setStatusEligible(p.sekolah.status_eligible);
          if (p.sekolah?.tahun_lulus) setTahunLulus(p.sekolah.tahun_lulus);
          if (p.sekolah?.provinsi_kode) setProvinsiKode(p.sekolah.provinsi_kode);
          if (p.rapor_snbp?.rata_sem_1_5 != null) setRataRapor(String(p.rapor_snbp.rata_sem_1_5));
          const mPil = p.tka_kemendikdasmen?.mapel_pilihan || [];
          if (mPil[0]) {
            setTkaMapel1(mPil[0].nama_mapel);
            setTkaSkor1(String(mPil[0].skor));
          }
          if (mPil[1]) {
            setTkaMapel2(mPil[1].nama_mapel);
            setTkaSkor2(String(mPil[1].skor));
          }
          const sub = p.utbk_snbt?.subtes_7;
          if (sub) {
            const vals = Object.values(sub).filter((v) => typeof v === 'number');
            if (vals.length > 0) {
              const avg = vals.reduce((a, b) => a + b, 0) / vals.length;
              setUtbkRata(String(Math.round(avg)));
            }
          }
          if (typeof p.utbk_snbt?.is_estimasi_tryout === 'boolean') {
            setIsEstimasiTryout(p.utbk_snbt.is_estimasi_tryout);
          }
          if (p.minat?.ptn_diutamakan?.length) {
            setPtnMinat(p.minat.ptn_diutamakan);
          }
        }

        const list = Array.isArray(prodiRes?.data) ? prodiRes.data : [];
        setProdiList(list);
        if (list.length > 0) {
          const tiUnud =
            list.find((x) => x.ptn === 'UNUD' && x.nama_prodi === 'Teknologi Informasi') || list[0];
          const kedUndiksha =
            list.find((x) => x.ptn === 'Undiksha' && x.nama_prodi === 'Kedokteran') || list[0];
          setSnbpPick1(tiUnud.kode_prodi);
          setSnbtPick1(tiUnud.kode_prodi);
          setMandiriPick1(kedUndiksha.kode_prodi);
        }

        const latestCi = checkinRes?.data?.[0];
        if (latestCi) {
          setKejelasanArah(latestCi.kejelasan_arah);
          setTekananLingkungan(latestCi.tekanan_lingkungan);
          setKesiapanMemutuskan(latestCi.kesiapan_memutuskan);
          if (checkinRes?.pesan_dukungan) setDukunganTenang(checkinRes.pesan_dukungan);
        }
      })
      .finally(() => {
        if (active) setLoadingInit(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const prodiByKode = useMemo(() => {
    const map = new Map();
    for (const item of prodiList) {
      map.set(item.kode_prodi, item);
    }
    return map;
  }, [prodiList]);

  function toPilihanObj(kode) {
    const item = prodiByKode.get(kode);
    if (!item) return null;
    return {
      kode_prodi: item.kode_prodi,
      ptn: item.ptn,
      nama_prodi: item.nama_prodi,
      jenjang: item.jenjang,
      provinsi_kode: item.provinsi_kode || '501',
    };
  }

  async function simpanCheckin(e) {
    e.preventDefault();
    setSavingCheckin(true);
    setCheckinMsg('');
    setDukunganTenang('');
    try {
      const res = await fetch('/api/checkin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tahap: tahapCheckin,
          kejelasan_arah: kejelasanArah,
          tekanan_lingkungan: tekananLingkungan,
          kesiapan_memutuskan: kesiapanMemutuskan,
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setCheckinMsg(json?.error || 'Gagal menyimpan check-in.');
        return;
      }
      setCheckinMsg(`Check-in (${tahapCheckin}) tersimpan ke database.`);
      if (json.butuh_dukungan_tenang && json.pesan_dukungan) {
        setDukunganTenang(json.pesan_dukungan);
      }
    } finally {
      setSavingCheckin(false);
    }
  }

  async function simpanProfil(e) {
    e.preventDefault();
    setSavingProfile(true);
    setProfileMsg('');
    setProfileErr('');
    const utbkNum = utbkRata.trim() === '' ? null : Number(utbkRata);
    const raporNum = rataRapor.trim() === '' ? null : Number(rataRapor);

    const mapelPilihan = [];
    if (tkaMapel1 && tkaSkor1.trim() !== '') {
      mapelPilihan.push({ nama_mapel: tkaMapel1, skor: Number(tkaSkor1) });
    }
    if (tkaMapel2 && tkaSkor2.trim() !== '') {
      mapelPilihan.push({ nama_mapel: tkaMapel2, skor: Number(tkaSkor2) });
    }

    try {
      const res = await fetch('/api/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          consent_f7: true,
          sekolah: {
            provinsi_kode: provinsiKode.trim() || '501',
            jenis: 'SMA',
            akreditasi: 'A',
            pakai_erapor: true,
            status_eligible: statusEligible,
            tahun_lulus: Number(tahunLulus) || 2026,
          },
          rapor_snbp: {
            rata_sem_1_5: raporNum,
          },
          tka_kemendikdasmen: {
            memiliki_nilai_tka: mapelPilihan.length > 0,
            is_estimasi: false,
            mapel_pilihan: mapelPilihan,
          },
          utbk_snbt: {
            is_estimasi_tryout: isEstimasiTryout,
            subtes_7: {
              pu: utbkNum,
              ppu: utbkNum,
              pbm: utbkNum,
              pk: utbkNum,
              lbi: utbkNum,
              lbe: utbkNum,
              pm: utbkNum,
            },
          },
          minat: {
            ptn_diutamakan: ptnMinat,
          },
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setProfileErr(json?.error || 'Gagal menyimpan profil.');
        return;
      }
      setProfileMsg('Profil dan nilai berhasil disimpan ke database.');
    } catch {
      setProfileErr('Koneksi terganggu saat menyimpan profil.');
    } finally {
      setSavingProfile(false);
    }
  }

  async function hitungZona(e) {
    e.preventDefault();
    setCalculating(true);
    setZoneErr('');
    const pilihan_snbp = [snbpPick1, snbpPick2].map(toPilihanObj).filter(Boolean);
    const pilihan_snbt = [snbtPick1, snbtPick2].map(toPilihanObj).filter(Boolean);
    const pilihan_mandiri = [mandiriPick1].map(toPilihanObj).filter(Boolean);

    try {
      const res = await fetch('/api/zone/calculate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pilihan_snbp,
          pilihan_snbt,
          pilihan_mandiri,
          simulasi_lolos_snbp: simulasiLolosSnbp,
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setZoneErr(json?.error || 'Gagal menghitung zona.');
        return;
      }
      setHasilZona(json);
    } catch {
      setZoneErr('Koneksi terganggu saat menghitung zona.');
    } finally {
      setCalculating(false);
    }
  }

  async function tanyaKonsul(e) {
    e.preventDefault();
    setAskingAi(true);
    try {
      const res = await fetch('/api/ai/konsul', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pertanyaan }),
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok) {
        setAiResponse(json);
      }
    } finally {
      setAskingAi(false);
    }
  }

  async function handleKeluar() {
    await fetch('/api/auth/keluar', { method: 'POST' });
    router.push('/masuk');
    router.refresh();
  }

  if (loadingInit) {
    return (
      <div className="space-y-4" aria-busy="true">
        <div className="h-32 animate-pulse rounded-xl border border-border bg-card" />
        <div className="h-64 animate-pulse rounded-xl border border-border bg-card" />
      </div>
    );
  }

  return (
    <div className="ux-fade-up space-y-6">
      {/* Banner langkah Figma 05 */}
      <div className="rounded-xl border border-border bg-secondary px-4 py-3.5 text-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-primary">
              Langkah 2 dari 3 · Kenapa ada label jalur?
            </p>
            <p className="mt-1 text-xs leading-relaxed text-foreground">
              <strong>SNBP</strong> memakai rapor &amp; TKA · <strong>SNBT</strong> memakai TKA &amp; skor UTBK · <strong>Mandiri</strong> mengikuti skema tiap PTN.
            </p>
          </div>
          <Link
            href="/pilih-prodi"
            className={cn(buttonVariants({ variant: 'outline' }), 'h-9 gap-1.5 bg-card px-3 text-xs')}
          >
            Pilih target prodi (06)
            <ArrowRight className="size-3.5" aria-hidden />
          </Link>
        </div>
      </div>

      {/* Info akun aktif */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card px-4 py-3 text-sm">
        <div>
          Masuk sebagai <strong>{user?.username || 'Siswa'}</strong> ({user?.email || '-'})
        </div>
        <button
          type="button"
          onClick={handleKeluar}
          className={cn(buttonVariants({ variant: 'outline' }), 'h-9 gap-1.5 px-3 text-xs')}
        >
          <LogOut className="size-3.5" aria-hidden />
          Keluar
        </button>
      </div>

      {/* 1. Check-in skala 1-5 */}
      <section className="rounded-xl border border-border bg-card p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-heading text-lg font-semibold">1. Check-in kondisi (skala 1–5)</h2>
          <span className="rounded-full bg-neutral px-2.5 py-0.5 text-xs text-neutral-foreground">
            Bukan alat diagnosis
          </span>
        </div>
        <form onSubmit={simpanCheckin} className="mt-4 space-y-4">
          <div className="flex gap-2">
            {['SEBELUM', 'SESUDAH'].map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTahapCheckin(t)}
                className={cn(
                  'rounded-lg border px-3 py-1.5 text-xs font-semibold',
                  tahapCheckin === t
                    ? 'border-primary bg-secondary text-foreground'
                    : 'border-border text-muted-foreground'
                )}
              >
                Tahap {t}
              </button>
            ))}
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            <SkalaPicker
              label="Kejelasan arah (1 bingung – 5 jelas)"
              value={kejelasanArah}
              onChange={setKejelasanArah}
            />
            <SkalaPicker
              label="Tekanan lingkungan (1 ringan – 5 berat)"
              value={tekananLingkungan}
              onChange={setTekananLingkungan}
            />
            <SkalaPicker
              label="Kesiapan memutuskan (1 belum – 5 siap)"
              value={kesiapanMemutuskan}
              onChange={setKesiapanMemutuskan}
            />
          </div>
          {checkinMsg && <p className="text-sm text-success-foreground">{checkinMsg}</p>}
          {dukunganTenang && (
            <p className="rounded-lg border border-border bg-secondary p-3 text-sm text-foreground">
              {dukunganTenang}
            </p>
          )}
          <button
            type="submit"
            disabled={savingCheckin}
            className={cn(buttonVariants({ variant: 'outline' }), 'h-10 px-4')}
          >
            {savingCheckin ? 'Menyimpan...' : 'Simpan Check-in'}
          </button>
        </form>
      </section>

      {/* 2. Profil & Nilai */}
      <section className="rounded-xl border border-border bg-card p-5">
        <h2 className="font-heading text-lg font-semibold">2. Profil &amp; parameter nilai</h2>
        <form onSubmit={simpanProfil} className="mt-4 space-y-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <label className="space-y-1 text-sm">
              <span className="font-medium">Status eligible SNBP</span>
              <select
                value={statusEligible}
                onChange={(e) => setStatusEligible(e.target.value)}
                className="h-10 w-full rounded-lg border border-input bg-background px-3"
              >
                <option value="ELIGIBLE">ELIGIBLE</option>
                <option value="TIDAK_ELIGIBLE">TIDAK_ELIGIBLE</option>
                <option value="BELUM_TAHU">BELUM_TAHU</option>
              </select>
            </label>
            <label className="space-y-1 text-sm">
              <span className="font-medium">Tahun lulus</span>
              <input
                type="number"
                value={tahunLulus}
                onChange={(e) => setTahunLulus(Number(e.target.value))}
                className="h-10 w-full rounded-lg border border-input bg-background px-3"
              />
            </label>
            <label className="space-y-1 text-sm">
              <span className="font-medium">Kode provinsi sekolah (501 = Bali)</span>
              <input
                type="text"
                value={provinsiKode}
                onChange={(e) => setProvinsiKode(e.target.value)}
                className="h-10 w-full rounded-lg border border-input bg-background px-3"
              />
            </label>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="space-y-1 text-sm">
              <span className="font-medium">Rata-rata rapor sem 1–5 (0–100 · SNBP)</span>
              <input
                type="number"
                step="0.01"
                value={rataRapor}
                onChange={(e) => setRataRapor(e.target.value)}
                className="h-10 w-full rounded-lg border border-input bg-background px-3"
              />
            </label>
            <label className="space-y-1 text-sm">
              <span className="font-medium">Rata-rata 7 subtes UTBK (0–1000 · SNBT)</span>
              <input
                type="number"
                value={utbkRata}
                onChange={(e) => setUtbkRata(e.target.value)}
                className="h-10 w-full rounded-lg border border-input bg-background px-3"
              />
              <span className="flex items-center gap-2 pt-1 text-xs text-muted-foreground">
                <input
                  type="checkbox"
                  checked={isEstimasiTryout}
                  onChange={(e) => setIsEstimasiTryout(e.target.checked)}
                  className="size-4 accent-primary"
                />
                Nilai berasal dari tryout / estimasi
              </span>
            </label>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid grid-cols-[1fr_6rem] gap-2 text-sm">
              <label className="space-y-1">
                <span className="font-medium">Mapel TKA 1</span>
                <select
                  value={tkaMapel1}
                  onChange={(e) => setTkaMapel1(e.target.value)}
                  className="h-10 w-full rounded-lg border border-input bg-background px-2"
                >
                  {MAPEL_TKA_OPSI.map((m) => (
                    <option key={m} value={m}>{m}</option>
                  ))}
                </select>
              </label>
              <label className="space-y-1">
                <span className="font-medium">Skor</span>
                <input
                  type="number"
                  value={tkaSkor1}
                  onChange={(e) => setTkaSkor1(e.target.value)}
                  className="h-10 w-full rounded-lg border border-input bg-background px-2"
                />
              </label>
            </div>
            <div className="grid grid-cols-[1fr_6rem] gap-2 text-sm">
              <label className="space-y-1">
                <span className="font-medium">Mapel TKA 2</span>
                <select
                  value={tkaMapel2}
                  onChange={(e) => setTkaMapel2(e.target.value)}
                  className="h-10 w-full rounded-lg border border-input bg-background px-2"
                >
                  {MAPEL_TKA_OPSI.map((m) => (
                    <option key={m} value={m}>{m}</option>
                  ))}
                </select>
              </label>
              <label className="space-y-1">
                <span className="font-medium">Skor</span>
                <input
                  type="number"
                  value={tkaSkor2}
                  onChange={(e) => setTkaSkor2(e.target.value)}
                  className="h-10 w-full rounded-lg border border-input bg-background px-2"
                />
              </label>
            </div>
          </div>

          {profileErr && (
            <div role="alert" className="flex items-center gap-2 rounded-lg bg-danger px-3 py-2 text-sm text-danger-foreground">
              <AlertCircle className="size-4 shrink-0" aria-hidden />
              <span>{profileErr}</span>
            </div>
          )}
          {profileMsg && <p className="text-sm font-medium text-success-foreground">{profileMsg}</p>}

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="submit"
              disabled={savingProfile}
              className={cn(buttonVariants(), 'h-10 cursor-pointer px-4 hover:bg-primary-hover')}
            >
              {savingProfile ? 'Menyimpan...' : 'Simpan Profil ke Database'}
            </button>
            <Link
              href="/pilih-prodi"
              className={cn(buttonVariants({ variant: 'outline' }), 'h-10 gap-1.5 px-4')}
            >
              Lanjut pilih target prodi
              <ArrowRight className="size-4" aria-hidden />
            </Link>
          </div>
        </form>
      </section>

      {/* 3. Pilih Target Prodi & Hitung Zona */}
      <section className="rounded-xl border border-border bg-card p-5">
        <h2 className="font-heading text-lg font-semibold">3. Pilih target dari 133 prodi &amp; hitung zona</h2>
        <form onSubmit={hitungZona} className="mt-4 space-y-4">
          <div className="grid gap-4 md:grid-cols-3">
            <label className="space-y-1 text-sm">
              <span className="font-medium">SNBP Pilihan 1</span>
              <select
                value={snbpPick1}
                onChange={(e) => setSnbpPick1(e.target.value)}
                className="h-10 w-full rounded-lg border border-input bg-background px-2"
              >
                <option value="">-- Tidak memilih --</option>
                {prodiList.map((p) => (
                  <option key={`snbp1-${p.kode_prodi}`} value={p.kode_prodi}>
                    {p.ptn} · {p.nama_prodi} ({p.jenjang})
                  </option>
                ))}
              </select>
            </label>

            <label className="space-y-1 text-sm">
              <span className="font-medium">SNBP Pilihan 2 (opsional)</span>
              <select
                value={snbpPick2}
                onChange={(e) => setSnbpPick2(e.target.value)}
                className="h-10 w-full rounded-lg border border-input bg-background px-2"
              >
                <option value="">-- Tidak memilih --</option>
                {prodiList.map((p) => (
                  <option key={`snbp2-${p.kode_prodi}`} value={p.kode_prodi}>
                    {p.ptn} · {p.nama_prodi} ({p.jenjang})
                  </option>
                ))}
              </select>
            </label>

            <label className="space-y-1 text-sm">
              <span className="font-medium">SNBT Pilihan 1</span>
              <select
                value={snbtPick1}
                onChange={(e) => setSnbtPick1(e.target.value)}
                className="h-10 w-full rounded-lg border border-input bg-background px-2"
              >
                <option value="">-- Tidak memilih --</option>
                {prodiList.map((p) => (
                  <option key={`snbt1-${p.kode_prodi}`} value={p.kode_prodi}>
                    {p.ptn} · {p.nama_prodi} ({p.jenjang})
                  </option>
                ))}
              </select>
            </label>

            <label className="space-y-1 text-sm">
              <span className="font-medium">SNBT Pilihan 2 (opsional)</span>
              <select
                value={snbtPick2}
                onChange={(e) => setSnbtPick2(e.target.value)}
                className="h-10 w-full rounded-lg border border-input bg-background px-2"
              >
                <option value="">-- Tidak memilih --</option>
                {prodiList.map((p) => (
                  <option key={`snbt2-${p.kode_prodi}`} value={p.kode_prodi}>
                    {p.ptn} · {p.nama_prodi} ({p.jenjang})
                  </option>
                ))}
              </select>
            </label>

            <label className="space-y-1 text-sm md:col-span-2">
              <span className="font-medium">Mandiri (cek skema resmi PTN)</span>
              <select
                value={mandiriPick1}
                onChange={(e) => setMandiriPick1(e.target.value)}
                className="h-10 w-full rounded-lg border border-input bg-background px-2"
              >
                <option value="">-- Tidak memilih --</option>
                {prodiList.map((p) => (
                  <option key={`man1-${p.kode_prodi}`} value={p.kode_prodi}>
                    {p.ptn} · {p.nama_prodi} ({p.jenjang})
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={simulasiLolosSnbp}
              onChange={(e) => setSimulasiLolosSnbp(e.target.checked)}
              className="size-4 accent-primary"
            />
            Simulasikan lolos SNBP (cek dampak lockout F3 ke SNBT &amp; Mandiri)
          </label>

          {zoneErr && (
            <div role="alert" className="rounded-lg bg-danger px-3 py-2 text-sm text-danger-foreground">
              {zoneErr}
            </div>
          )}

          <button
            type="submit"
            disabled={calculating}
            className={cn(buttonVariants(), 'h-11 px-5 hover:bg-primary-hover')}
          >
            {calculating ? 'Menghitung...' : 'Hitung Zona & Penjelasan'}
          </button>
        </form>
      </section>

      {/* 4. Hasil Zona & Jawaban Penjelasan */}
      {hasilZona && (
        <section className="space-y-5 rounded-xl border border-border bg-card p-5">
          <div>
            <h2 className="font-heading text-lg font-semibold">4. Hasil analisis zona &amp; strategi</h2>
            <p className="text-xs text-muted-foreground">{hasilZona.label_umum}</p>
          </div>

          {/* Validator peringatan jika ada */}
          {[...(hasilZona.validasi?.snbp?.peringatan || []), ...(hasilZona.validasi?.snbt?.peringatan || [])].map(
            (w) => (
              <div key={w.kode} className="rounded-lg bg-warning px-3.5 py-2.5 text-sm text-warning-foreground">
                {w.pesan}
              </div>
            )
          )}

          {/* Kartu hasil SNBP & SNBT */}
          <div className="grid gap-4 md:grid-cols-2">
            {[...(hasilZona.hasil?.snbp || []), ...(hasilZona.hasil?.snbt || [])].map((item, idx) => {
              const labelStatus = item.zona || item.status_jalur;
              const { cls, Icon } = badgeZona(labelStatus);
              return (
                <article key={`${item.jalur}-${item.nama_prodi}-${idx}`} className="rounded-xl border border-border bg-background p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-primary">
                      {item.jalur} · {item.ptn} ({item.jenjang})
                    </span>
                    <span className={cn('inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium', cls)}>
                      <Icon className="size-3.5" aria-hidden />
                      {labelStatus} ({item.label})
                    </span>
                  </div>
                  <h3 className="mt-2 font-heading font-semibold">{item.nama_prodi}</h3>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {item.keketatan?.rasio != null
                      ? `Keketatan ${item.keketatan.rasio}% (${item.keketatan.kategori}) · Kursi 2026: ${item.keketatan.daya_tampung_2026} · Peminat 2025: ${item.keketatan.peminat_2025}`
                      : `Data terbatas · Kursi 2026: ${item.keketatan?.daya_tampung_2026 ?? '-'}`}
                  </p>
                  {item.alasan_tertutup && (
                    <p className="mt-2 text-xs font-medium text-danger-foreground">{item.alasan_tertutup}</p>
                  )}
                  <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-muted-foreground">
                    {(item.catatan || []).map((c, i) => (
                      <li key={i}>{c}</li>
                    ))}
                  </ul>
                  <p className="mt-2 text-[11px] text-muted-foreground">
                    Sumber: {item.sumber} ({item.tahun_data})
                  </p>
                </article>
              );
            })}
          </div>

          {/* Mandiri */}
          {(hasilZona.hasil?.mandiri || []).map((m, idx) => (
            <div key={`mandiri-${idx}`} className="rounded-xl border border-border bg-background p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <strong className="font-heading text-sm">
                  Mandiri · {m.ptn} {m.nama_prodi} ({m.label})
                </strong>
                {m.banner && (
                  <span className="rounded-full bg-warning px-2.5 py-0.5 text-xs font-medium text-warning-foreground">
                    {m.banner}
                  </span>
                )}
              </div>
              {m.alasan_tertutup ? (
                <p className="mt-2 text-xs text-danger-foreground">{m.alasan_tertutup}</p>
              ) : (
                <ul className="mt-2 space-y-1 text-xs text-muted-foreground">
                  {(m.skema || []).map((s) => (
                    <li key={s.nama}>
                      • {s.nama} — {s.aktif ? 'Aktif' : `Nonaktif (${s.alasan_nonaktif})`}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}

          {/* Rencana B */}
          {hasilZona.rencana_b?.length > 0 && (
            <div className="rounded-xl border border-border bg-secondary p-4">
              <p className="font-heading text-sm font-semibold">Opsi Rencana B serumpun (lebih longgar)</p>
              <ul className="mt-2 grid gap-2 text-xs sm:grid-cols-2">
                {hasilZona.rencana_b.slice(0, 4).map((r) => (
                  <li key={`${r.ptn}-${r.kode_prodi}`} className="rounded-lg bg-card p-2.5">
                    <strong>{r.ptn} · {r.nama_prodi}</strong> ({r.jenjang}) — Zona {r.zona} ({r.label})
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Tanya Konsul AI / Panduan Cepat */}
          <form onSubmit={tanyaKonsul} className="space-y-3 border-t border-border pt-4">
            <label className="block text-sm font-medium">
              Tanya penjelasan singkat ke Bot Konsul (tanpa data pribadi)
            </label>
            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                type="text"
                value={pertanyaan}
                onChange={(e) => setPertanyaan(e.target.value)}
                className="h-10 flex-1 rounded-lg border border-input bg-background px-3 text-sm"
              />
              <button
                type="submit"
                disabled={askingAi}
                className={cn(buttonVariants({ variant: 'outline' }), 'h-10 gap-1.5 px-4')}
              >
                <MessageSquare className="size-4" aria-hidden />
                {askingAi ? 'Memproses...' : 'Tanya Konsul'}
              </button>
            </div>
            {aiResponse && (
              <div className="rounded-xl border border-border bg-background p-4 text-sm">
                <p className="mb-2 inline-block rounded-full bg-secondary px-2.5 py-0.5 text-xs font-medium text-primary">
                  {aiResponse.badge}
                </p>
                <p className="whitespace-pre-line leading-relaxed text-foreground">{aiResponse.jawaban}</p>
              </div>
            )}
          </form>
        </section>
      )}
    </div>
  );
}
