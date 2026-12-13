'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AlertTriangle, ArrowLeft, ArrowRight, ExternalLink, Info, Lock } from 'lucide-react';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';

const SKEMA_UNUD = [
  { id: 'unud-prestasi', nama: 'Beasiswa Prestasi', detail: 'Rapor + maks. 3 sertifikat Puspresnas · 1 pilihan' },
  { id: 'unud-tka', nama: 'Perangkingan TKA', detail: 'Nilai TKA Kemendikdasmen 2026 · 1 pilihan' },
  { id: 'unud-utbk-snbt', nama: 'Perangkingan UTBK-SNBT', detail: 'Sertifikat UTBK-SNBT 2026 · 1 pilihan' },
  { id: 'unud-mandiri-utbk', nama: 'Mandiri UTBK UNUD', detail: 'Ikut tes UTBK UNUD · 2 pilihan' },
  { id: 'unud-mitra', nama: 'Mitra Kerjasama', detail: 'Surat dukungan pembiayaan mitra · 1 pilihan' },
  { id: 'unud-pemenuhan', nama: 'Pemenuhan Daya Tampung', detail: 'Nilai Mandiri UTBK UNUD 2026 · 1 pilihan' },
];

const SKEMA_UNDIKSHA = [
  { id: 'undiksha-cbt', nama: 'SMBJM CBT', detail: 'Tes komputer luring/daring · 4 pilihan', wajibCbt: false },
  { id: 'undiksha-rapor', nama: 'SMBJM Rapor', detail: 'Rapor sem. 1–5 + prestasi min. kabupaten · 4 pilihan', nonaktifKesehatan: true },
  { id: 'undiksha-talent', nama: 'SMBJM Talent Scouting', detail: 'Prestasi non-akademik + wawancara 15 mnt · 4 pilihan', nonaktifKesehatan: true },
  { id: 'undiksha-kepemimpinan', nama: 'SMBJM Kepemimpinan', detail: 'SK pengurus inti + rapor · 4 pilihan', nonaktifKesehatan: false },
  { id: 'undiksha-smalab', nama: 'Lulusan SMA Lab Undiksha', detail: 'Khusus lulusan SMA Lab 2026 · 2 pilihan', nonaktifKesehatan: false },
  { id: 'undiksha-utbk', nama: 'SMBJM Skor UTBK', detail: 'Nilai UTBK-SNBT 2026 · 4 pilihan', nonaktifKesehatan: true },
];

const PRODI_WAJIB_CBT_UNDIKSHA = ['kedokteran', 'keperawatan', 'kebidanan'];

export default function SkemaMandiriView() {
  const router = useRouter();
  const [skemaUnud, setSkemaUnud] = useState('unud-mandiri-utbk');
  const [skemaUndiksha, setSkemaUndiksha] = useState('undiksha-cbt');
  const [wajibCbtUndiksha, setWajibCbtUndiksha] = useState(false);

  useEffect(() => {
    let aktif = true;
    async function cekTargetKesehatan() {
      try {
        const res = await fetch('/api/profile');
        if (res.status === 401) {
          router.push('/masuk?next=/hasil/mandiri');
          return;
        }
        if (!res.ok) return;
        const json = await res.json().catch(() => ({}));
        const pf = json?.portfolio;
        const gabungan = [
          ...(pf?.pilihan_snbp || []),
          ...(pf?.pilihan_snbt || []),
          ...(pf?.pilihan_mandiri || []),
        ];
        const adaKesehatan = gabungan.some(
          (p) =>
            p.ptn === 'Undiksha' &&
            PRODI_WAJIB_CBT_UNDIKSHA.some((k) => p.nama_prodi?.toLowerCase().includes(k))
        );
        if (aktif) {
          setWajibCbtUndiksha(adaKesehatan);
          if (adaKesehatan) setSkemaUndiksha('undiksha-cbt');
        }
      } catch {
        // Biarkan nilai default tetap aman
      }
    }
    cekTargetKesehatan();
    return () => {
      aktif = false;
    };
  }, [router]);

  return (
    <section className="ux-fade-up mx-auto w-full max-w-5xl px-4 py-8 md:px-8 md:py-10">
      <Link
        href="/hasil?tab=mandiri"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-primary hover:underline"
      >
        <ArrowLeft className="size-3.5" aria-hidden /> Kembali ke Hasil zona
      </Link>

      <h1 className="mt-3 font-heading text-3xl font-bold tracking-tight text-foreground md:text-4xl">
        Pilih skema Mandiri tiap <span className="text-primary">PTN</span>
      </h1>
      <p className="mt-2 text-sm text-muted-foreground sm:text-base">
        Tiap PTN punya skema Mandiri sendiri. Skema menentukan nilai yang dipakai dan batas pilihan.
      </p>

      <div className="ux-stagger mt-6 space-y-6">
        {/* UNUD */}
        <article className="rounded-2xl border border-border bg-card p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-heading text-lg font-bold text-foreground">
                UNUD · Seleksi Mandiri 2026
              </h2>
              <p className="text-xs text-muted-foreground">
                Biaya pendaftaran Rp550.000 via VA · referensi seleksi 2026
              </p>
            </div>
            <a
              href="https://admission.unud.ac.id"
              target="_blank"
              rel="noreferrer"
              className={cn(buttonVariants({ variant: 'outline' }), 'h-9 gap-1.5 px-3 text-xs')}
            >
              Portal admission.unud.ac.id <ExternalLink className="size-3.5" aria-hidden />
            </a>
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {SKEMA_UNUD.map((s) => {
              const aktif = skemaUnud === s.id;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSkemaUnud(s.id)}
                  aria-pressed={aktif}
                  className={cn(
                    'ux-hover-lift cursor-pointer rounded-xl border p-3.5 text-left transition-colors',
                    aktif ? 'border-primary bg-secondary/70' : 'border-border bg-background hover:border-primary/40'
                  )}
                >
                  <p className="font-heading text-sm font-semibold text-foreground">{s.nama}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{s.detail}</p>
                </button>
              );
            })}
          </div>
        </article>

        {/* Undiksha */}
        <article className="rounded-2xl border border-border bg-card p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-heading text-lg font-bold text-foreground">
                Undiksha · SMBJM 2026
              </h2>
              <p className="text-xs text-muted-foreground">
                Maksimal 4 pilihan prodi (2 pilihan untuk Lulusan SMA Lab) · referensi seleksi 2026
              </p>
            </div>
            <a
              href="https://penerimaan.undiksha.ac.id"
              target="_blank"
              rel="noreferrer"
              className={cn(buttonVariants({ variant: 'outline' }), 'h-9 gap-1.5 px-3 text-xs')}
            >
              Portal penerimaan.undiksha.ac.id <ExternalLink className="size-3.5" aria-hidden />
            </a>
          </div>

          {wajibCbtUndiksha && (
            <div className="mt-3 flex items-start gap-2 rounded-xl bg-warning px-3.5 py-2.5 text-xs font-medium text-warning-foreground">
              <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden />
              <span>
                Target prodimu mencakup Kedokteran / Keperawatan / Kebidanan Undiksha: wajib mengikuti tes offline SMBJM CBT sesuai Juknis Undiksha 2026. Skema Rapor, Talent Scouting, dan Skor UTBK dinonaktifkan.
              </span>
            </div>
          )}

          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {SKEMA_UNDIKSHA.map((s) => {
              const terkunci = wajibCbtUndiksha && s.nonaktifKesehatan;
              const aktif = skemaUndiksha === s.id;
              return (
                <button
                  key={s.id}
                  type="button"
                  disabled={terkunci}
                  onClick={() => setSkemaUndiksha(s.id)}
                  aria-pressed={aktif}
                  className={cn(
                    'rounded-xl border p-3.5 text-left transition-colors',
                    terkunci
                      ? 'cursor-not-allowed border-border bg-neutral/70 opacity-65'
                      : aktif
                        ? 'ux-hover-lift cursor-pointer border-primary bg-secondary/70'
                        : 'ux-hover-lift cursor-pointer border-border bg-background hover:border-primary/40'
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-heading text-sm font-semibold text-foreground">{s.nama}</p>
                    {terkunci && <Lock className="size-3.5 text-muted-foreground" aria-hidden />}
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">{s.detail}</p>
                </button>
              );
            })}
          </div>
        </article>

        {/* PNB */}
        <article className="rounded-2xl border border-border bg-card p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-heading text-lg font-bold text-foreground">
                PNB · Politeknik Negeri Bali
              </h2>
              <p className="text-xs text-muted-foreground">Status data seleksi Mandiri</p>
            </div>
            <a
              href="https://info-camaba.pnb.ac.id/"
              target="_blank"
              rel="noreferrer"
              className={cn(buttonVariants({ variant: 'outline' }), 'h-9 gap-1.5 px-3 text-xs')}
            >
              Portal info-camaba.pnb.ac.id <ExternalLink className="size-3.5" aria-hidden />
            </a>
          </div>
          <div className="mt-3 flex items-start gap-2.5 rounded-xl bg-neutral px-4 py-3 text-xs leading-relaxed text-neutral-foreground">
            <Info className="mt-0.5 size-4 shrink-0" aria-hidden />
            <span>
              Data skema PNB belum tersedia. Yang terkonfirmasi: <strong>UMPN Mandiri dan UMPN Domisili Tahun 2026</strong>. Pantau portal resmi PNB untuk rincian jadwal dan biaya.
            </span>
          </div>
        </article>
      </div>

      {/* Aturan Mandiri + Simpan */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border bg-secondary p-5">
        <div className="max-w-xl">
          <p className="font-heading text-sm font-bold text-foreground">Aturan Mandiri</p>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
            Tidak bisa mendaftar Mandiri bila sudah dinyatakan lulus SNBP 2026, atau lulus UTBK-SNBT 2026 dan melakukan registrasi ulang di UNUD/Undiksha.
          </p>
        </div>
        <Link
          href="/hasil?tab=mandiri"
          className={cn(buttonVariants(), 'h-11 gap-2 px-5 text-sm hover:bg-primary-hover')}
        >
          Simpan dan lihat tab Mandiri
          <ArrowRight className="size-4" aria-hidden />
        </Link>
      </div>
    </section>
  );
}
