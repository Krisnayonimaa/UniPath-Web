'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Info, ShieldCheck, Eye } from 'lucide-react';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export default function PersetujuanData() {
  const [ditolak, setDitolak] = useState(false);

  return (
    <section className="ux-fade-up mx-auto w-full max-w-3xl px-4 py-8 md:px-8 md:py-12">
      <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        Sebelum mulai
      </p>
      <h1 className="mt-2 font-heading text-3xl font-bold tracking-tight text-foreground md:text-4xl">
        Sebelum mulai, soal <span className="text-primary">datamu</span>
      </h1>
      <p className="mt-3 text-base leading-relaxed text-muted-foreground">
        Baca sebentar. Kalau berubah pikiran, kamu bisa menghapus akun dan semua datamu kapan saja.
      </p>

      <div className="ux-stagger mt-6 grid gap-4 md:grid-cols-2">
        <div className="ux-hover-lift rounded-xl border border-border bg-card p-5">
          <div className="flex items-center gap-2 font-heading text-base font-bold text-foreground">
            <ShieldCheck className="size-5 shrink-0 text-primary" aria-hidden />
            <h2>Yang kami simpan</h2>
          </div>
          <ul className="mt-3 space-y-2 text-sm leading-relaxed text-foreground">
            <li>• Nilai rapor, TKA, dan estimasi UTBK</li>
            <li>• Prodi yang kamu pilih</li>
            <li>• Jawaban check-in (skala 1–5)</li>
          </ul>
        </div>

        <div className="ux-hover-lift rounded-xl border border-border bg-card p-5">
          <div className="flex items-center gap-2 font-heading text-base font-bold text-foreground">
            <Eye className="size-5 shrink-0 text-primary" aria-hidden />
            <h2>Siapa yang melihat</h2>
          </div>
          <ul className="mt-3 space-y-2 text-sm leading-relaxed text-foreground">
            <li>• Hanya kamu</li>
            <li>• Orang tua, kalau kamu membagikan tautan (bisa dicabut)</li>
            <li>• Admin hanya melihat angka gabungan tanpa nama</li>
          </ul>
        </div>
      </div>

      <p className="mt-5 text-xs leading-relaxed text-muted-foreground">
        Kamu bisa menghapus akun dan semua data kapan saja dari Pengaturan. Saat memakai Bot Konsul AI, nama, email, dan sekolahmu tidak ikut dikirim.
      </p>

      {ditolak ? (
        <div className="ux-scale-in mt-6 rounded-xl border border-border bg-secondary p-5">
          <div className="flex items-start gap-3">
            <Info className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden />
            <div>
              <p className="font-heading text-base font-semibold text-foreground">
                Akunmu sudah dibuat
              </p>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                Tidak masalah. Kalau tidak ingin datamu disimpan, hapus akun di Pengaturan. Data daya tampung 133 prodi resmi SNPMB 2026 tetap bisa dilihat tanpa akun.
              </p>
              <div className="mt-4 flex flex-wrap gap-3">
                <Link
                  href="/pengaturan"
                  className={cn(buttonVariants(), 'h-10 px-4 hover:bg-primary-hover')}
                >
                  Hapus akun di Pengaturan
                </Link>
                <Link
                  href="/prodi"
                  className={cn(buttonVariants({ variant: 'outline' }), 'h-10 px-4')}
                >
                  Lihat data 133 prodi
                </Link>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <Link
            href="/check-in"
            className={cn(buttonVariants(), 'h-11 px-5 text-base hover:bg-primary-hover')}
          >
            Setuju dan lanjut <ArrowRight className="size-4" aria-hidden />
          </Link>
          <button
            type="button"
            onClick={() => setDitolak(true)}
            className={cn(buttonVariants({ variant: 'outline' }), 'h-11 cursor-pointer px-5 text-base')}
          >
            Tidak sekarang
          </button>
        </div>
      )}
    </section>
  );
}
