'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, HeartHandshake } from 'lucide-react';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';

const PERTANYAAN = [
  {
    key: 'kejelasan_arah',
    label: 'Seberapa bingung kamu memilih jalur?',
    kiri: 'Sedikit',
    kanan: 'Sangat',
  },
  {
    key: 'tekanan_lingkungan',
    label: 'Seberapa berat tekanan soal pilihan prodi saat ini?',
    kiri: 'Sedikit',
    kanan: 'Sangat',
  },
  {
    key: 'kesiapan_memutuskan',
    label: 'Seberapa yakin kamu tahu langkah berikutnya?',
    kiri: 'Sedikit',
    kanan: 'Sangat',
  },
];

const SKALA = [1, 2, 3, 4, 5];

export default function CheckinAwal() {
  const router = useRouter();
  const [skor, setSkor] = useState({
    kejelasan_arah: null,
    tekanan_lingkungan: null,
    kesiapan_memutuskan: null,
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
    <section className="ux-fade-up mx-auto w-full max-w-3xl px-4 py-8 md:px-8 md:py-12">
      <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        Langkah 1 dari 3
      </p>
      <h1 className="mt-2 font-heading text-3xl font-bold tracking-tight text-foreground md:text-4xl">
        Gimana perasaanmu soal pilih <span className="text-primary">kampus?</span>
      </h1>

      <div className="ux-fade-up mt-6 flex items-center gap-4 rounded-2xl border border-primary/25 bg-secondary px-4 py-3.5">
        <Image
          src="/images/maskot-burung.svg"
          alt="Maskot Pathy UniPath"
          width={51}
          height={56}
          unoptimized
          className="h-14 w-auto shrink-0"
        />
        <div className="min-w-0">
          <p className="text-xs font-semibold text-primary">Tips dari Pathy</p>
          <p className="mt-0.5 text-sm leading-relaxed text-foreground">
            Jawab sejujurnya, ini bukan ujian. Jawabanmu membantu Pathy menyusun jalur yang pas.
          </p>
        </div>
      </div>

      <p className="mt-5 text-sm text-muted-foreground">
        Jawab cepat saja, tidak ada jawaban benar atau salah.
      </p>

      <form onSubmit={handleSubmit} className="ux-stagger mt-4 space-y-4">
        {PERTANYAAN.map((item) => {
          const aktif = skor[item.key];
          return (
            <fieldset
              key={item.key}
              className="ux-hover-lift rounded-xl border border-border bg-card p-5"
            >
              <legend className="text-sm font-medium text-foreground sm:text-base">
                {item.label}
              </legend>
              <div className="mt-3 grid grid-cols-5 gap-2">
                {SKALA.map((n) => {
                  const dipilih = aktif === n;
                  return (
                    <button
                      key={n}
                      type="button"
                      aria-pressed={dipilih}
                      onClick={() => pilihSkor(item.key, n)}
                      className={cn(
                        'h-11 cursor-pointer rounded-lg border text-sm font-semibold tabular-nums transition-all duration-150',
                        dipilih
                          ? 'scale-[1.02] border-primary bg-primary text-primary-foreground shadow-sm'
                          : 'border-border bg-background text-foreground hover:border-primary/50 hover:bg-secondary'
                      )}
                    >
                      {n}
                    </button>
                  );
                })}
              </div>
              <div className="mt-2 flex items-center justify-between text-xs text-muted-foreground">
                <span>{item.kiri}</span>
                <span>{item.kanan}</span>
              </div>
            </fieldset>
          );
        })}

        <p className="text-xs text-muted-foreground">
          Bukan alat diagnosis. Hanya untuk melihat perkembangan kesiapanmu dari waktu ke waktu.
        </p>

        {pesanError && (
          <p
            role="alert"
            className="rounded-lg border border-danger-foreground/30 bg-danger px-4 py-2.5 text-sm text-danger-foreground"
          >
            {pesanError}
          </p>
        )}

        {dukunganTenang ? (
          <div className="ux-scale-in rounded-xl border border-primary/30 bg-secondary p-5">
            <div className="flex items-start gap-3">
              <HeartHandshake className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden />
              <div>
                <p className="font-heading text-base font-semibold text-foreground">
                  Pelan-pelan saja, kamu tidak sendirian
                </p>
                <p className="mt-1 text-sm leading-relaxed text-foreground">
                  {dukunganTenang}
                </p>
                <div className="mt-4">
                  <Link
                    href="/profil"
                    className={cn(buttonVariants(), 'h-10 px-5 hover:bg-primary-hover')}
                  >
                    Lanjut isi profil <ArrowRight className="size-4" aria-hidden />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="pt-2">
            <button
              type="submit"
              disabled={sedangKirim}
              className={cn(
                buttonVariants(),
                'h-11 cursor-pointer px-6 text-base hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60'
              )}
            >
              {sedangKirim ? 'Menyimpan…' : 'Lanjut'}
              <ArrowRight className="size-4" aria-hidden />
            </button>
          </div>
        )}
      </form>
    </section>
  );
}
