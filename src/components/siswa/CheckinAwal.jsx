'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, HeartHandshake, Info } from 'lucide-react';
import { Slider } from '@/components/ui/slider';
import { useSiswaData } from '@/components/siswa/SiswaDataProvider';

const PERTANYAAN = [
  {
    key: 'kejelasan_arah',
    label: 'Seberapa jelas arah pilihan jalurmu?',
    kiri: 'Sedikit',
    kanan: 'Sangat',
    skalaLabel: {
      1: 'Sangat bingung',
      2: 'Cukup bingung',
      3: 'Masih ragu-ragu',
      4: 'Sudah cukup jelas',
      5: 'Sangat jelas',
    },
  },
  {
    key: 'tekanan_lingkungan',
    label: 'Seberapa berat tekanan soal pilihan prodi saat ini?',
    kiri: 'Sedikit',
    kanan: 'Sangat',
    skalaLabel: {
      1: 'Santai',
      2: 'Ringan',
      3: 'Sedang',
      4: 'Cukup berat',
      5: 'Sangat berat',
    },
  },
  {
    key: 'kesiapan_memutuskan',
    label: 'Seberapa yakin kamu tahu langkah berikutnya?',
    kiri: 'Sedikit',
    kanan: 'Sangat',
    skalaLabel: {
      1: 'Belum yakin',
      2: 'Mulai ada gambaran',
      3: 'Cukup yakin',
      4: 'Yakin',
      5: 'Sangat siap',
    },
  },
];

const SKALA = [1, 2, 3, 4, 5];

export default function CheckinAwal() {
  const router = useRouter();
  const { addCheckin } = useSiswaData();
  const [skor, setSkor] = useState({
    kejelasan_arah: 3,
    tekanan_lingkungan: 3,
    kesiapan_memutuskan: 3,
  });
  const [sedangKirim, setSedangKirim] = useState(false);
  const [pesanError, setPesanError] = useState('');
  const [dukunganTenang, setDukunganTenang] = useState('');

  function pilihSkor(key, nilai) {
    setPesanError('');
    setSkor((prev) => ({ ...prev, [key]: nilai }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setPesanError('');

    if (
      skor.kejelasan_arah === null ||
      skor.tekanan_lingkungan === null ||
      skor.kesiapan_memutuskan === null
    ) {
      setPesanError('Pilih angka 1 sampai 5 untuk ketiga pertanyaan terlebih dahulu.');
      return;
    }

    setSedangKirim(true);
    try {
      const res = await fetch('/api/checkin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tahap: 'SEBELUM',
          kejelasan_arah: skor.kejelasan_arah,
          tekanan_lingkungan: skor.tekanan_lingkungan,
          kesiapan_memutuskan: skor.kesiapan_memutuskan,
        }),
      });

      if (res.status === 401) {
        router.push('/masuk?next=/check-in');
        return;
      }

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setPesanError(data?.error || 'Gagal menyimpan check-in. Coba lagi.');
        return;
      }
      if (data?.checkin) {
        addCheckin(data.checkin);
      }

      if (data?.butuh_dukungan_tenang && data?.pesan_dukungan) {
        setDukunganTenang(data.pesan_dukungan);
        return;
      }

      router.push('/profil');
    } catch {
      setPesanError('Koneksi bermasalah saat menyimpan check-in.');
    } finally {
      setSedangKirim(false);
    }
  }

  return (
    <section className="ux-fade-up mx-auto w-full px-4 py-10 md:px-8 md:py-12 xl:max-w-[720px] xl:px-0">
      <div className="space-y-6">
        <h1 className="font-heading text-[30px] leading-tight text-[#123B70] md:text-[36px]">
          Gimana perasaanmu soal pilih <span className="text-[#028DEE]">kampus?</span>
        </h1>

        <div className="flex items-center gap-4 rounded-[16px] border border-[#9CCBF2] bg-[#E8F4FF] px-4 py-3">
          <Image
            src="/images/pathy/ikon-halo.svg"
            alt="Maskot Pathy UniPath"
            width={236}
            height={228}
            unoptimized
            className="h-14 w-auto shrink-0"
          />
          <div className="min-w-0">
            <p className="text-[12px] font-semibold text-[#0266B0]">Tips dari Pathy</p>
            <p className="mt-0.5 text-[14px] leading-[1.5] text-[#123B70]">
              Jawaban ini tidak memengaruhi zonamu. Kamu bisa membandingkannya lagi setelah melihat hasil.
            </p>
          </div>
        </div>

        <p className="text-[15px] leading-[22px] text-[#6B6B6B]">
          Jawab cepat saja, tidak ada jawaban benar atau salah.
        </p>

        <form onSubmit={handleSubmit} className="ux-stagger space-y-5">
          {PERTANYAAN.map((item) => {
            const aktif = skor[item.key];
            const labelAktif = item.skalaLabel[aktif] || '';
            const inputId = `checkin-${item.key}`;
            return (
              <fieldset
                key={item.key}
                className="rounded-[16px] border border-[#DCE6F2] bg-white p-5"
              >
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                  <label htmlFor={inputId} className="text-[15px] font-medium text-[#123B70]">
                    {item.label}
                  </label>
                  <span className="inline-flex items-center rounded-full bg-[#E8F4FF] px-3 py-1 text-[12px] font-semibold text-[#0266B0]">
                    {labelAktif}
                  </span>
                </div>

                <div className="px-1">
                  <Slider
                    id={inputId}
                    min={1}
                    max={5}
                    step={1}
                    value={aktif}
                    onChange={(val) => pilihSkor(item.key, val)}
                    ariaLabel={item.label}
                    ariaValueText={`${aktif} dari 5: ${labelAktif}`}
                  />
                </div>

                <div className="mt-2 flex items-center justify-between px-0.5 text-[11px] font-medium text-[#94A3B8] tabular-nums" aria-hidden>
                  {SKALA.map((n) => (
                    <span
                      key={n}
                      className={n === aktif ? 'font-bold text-[#0277CF]' : undefined}
                    >
                      {n}
                    </span>
                  ))}
                </div>

                <div className="mt-1 flex items-center justify-between text-[12px] text-[#6B6B6B]">
                  <span>{item.kiri}</span>
                  <span>{item.kanan}</span>
                </div>
              </fieldset>
            );
          })}

          <div className="flex items-start gap-3 rounded-[10px] bg-[#D5DEE9] px-3 py-2 text-[13px] leading-[18px] text-[#123B70]">
            <Info className="mt-0.5 size-4 shrink-0 text-[#0277CF]" aria-hidden />
            <span>
              Bukan alat diagnosis. Hanya untuk melihat perkembangan kesiapanmu dari waktu ke waktu.
            </span>
          </div>

          {pesanError && (
            <p
              role="alert"
              className="rounded-[10px] border border-danger-foreground/30 bg-danger px-4 py-2.5 text-sm text-danger-foreground"
            >
              {pesanError}
            </p>
          )}

          {dukunganTenang ? (
            <div className="ux-scale-in rounded-[10px] border border-[#9CCBF2] bg-[#E8F4FF] p-5 text-[#123B70]">
              <div className="flex items-start gap-3">
                <HeartHandshake className="mt-0.5 size-5 shrink-0 text-[#0277CF]" aria-hidden />
                <div>
                  <p className="text-[17px] font-bold">
                    Pelan-pelan saja, kamu tidak sendirian
                  </p>
                  <p className="mt-1 text-[14px] leading-[21px]">{dukunganTenang}</p>
                  <div className="mt-4">
                    <Link
                      href="/profil"
                      className="inline-flex items-center justify-center gap-2 rounded-[10px] bg-[#0277CF] px-5 py-2.5 font-sans text-[15px] font-semibold tracking-[-0.01em] text-white transition-colors hover:bg-[#0266B0]"
                    >
                      <span>Lanjut isi profil</span>
                      <ArrowRight className="size-4" aria-hidden />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <button
              type="submit"
              disabled={sedangKirim}
              className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-[10px] bg-[#0277CF] px-5 py-3 font-sans text-[15px] font-semibold tracking-[-0.01em] text-white transition-colors hover:bg-[#0266B0] disabled:cursor-not-allowed disabled:opacity-60"
            >
              <span>{sedangKirim ? 'Menyimpan…' : 'Lanjut'}</span>
              <ArrowRight className="size-4 stroke-[2.2]" aria-hidden />
            </button>
          )}
        </form>
      </div>
    </section>
  );
}
