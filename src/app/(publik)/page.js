import Link from 'next/link';
import { ArrowRight, Check, ChevronDown, X } from 'lucide-react';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';

const LANGKAH = [
  ['Isi nilai', 'Rapor, TKA, dan estimasi UTBK. Tiap isian berlabel jalur.'],
  ['Pilih prodi', 'Sampai 6 prodi di UNUD, Undiksha, dan PNB.'],
  ['Lihat zona dan langkah', 'Perkiraan kasar per jalur, aturan, dan roadmap.'],
];

const ZONA = [
  ['Aman', 'bg-success text-success-foreground', 'w-4/5'],
  ['Realistis', 'bg-secondary text-primary', 'w-3/5'],
  ['Menantang', 'bg-warning text-warning-foreground', 'w-2/5'],
];

const FAQ = [
  ['Apa itu UniPath?', 'UniPath membantu siswa kelas XII di Bali memilih jalur masuk (SNBP, SNBT, Mandiri) dan prodi di UNUD, Undiksha, dan PNB, berdasarkan data resmi SNPMB 2026.'],
  ['Apakah hasilnya menunjukkan peluang pasti untuk diterima?', 'Tidak. Zona adalah perkiraan dari data seleksi tahun lalu, bukan jaminan lolos. Pakai sebagai bahan diskusi dengan guru BK dan orang tua.'],
  ['Kampus dan program studi apa yang tersedia?', 'Prodi di Universitas Udayana, Universitas Pendidikan Ganesha, dan Politeknik Negeri Bali. Daftar lengkapnya bisa dilihat tanpa akun.'],
  ['Data apa yang perlu saya isi?', 'Nilai rapor, nilai TKA bila sudah ada, dan prodi yang kamu minati. Data pribadimu hanya bisa dilihat olehmu.'],
  ['Bagaimana jika saya belum punya nilai TKA atau UTBK resmi?', 'Isi perkiraanmu. Hasilnya diberi label "memakai estimasi" dan bisa diperbarui kapan saja.'],
];

export default function LandingPage() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 md:px-8">
      <section className="ux-fade-up grid items-center gap-10 py-12 md:grid-cols-2 md:py-20">
        <div>
          <h1 className="font-heading text-4xl font-bold tracking-tight text-balance md:text-5xl">
            Pilih jalur PTN dengan kepala <span className="text-primary">dingin</span>
          </h1>
          <p className="mt-4 max-w-prose text-lg leading-relaxed text-pretty text-muted-foreground">
            Lihat perkiraan peluangmu di SNBP, SNBT, dan Mandiri untuk UNUD, Undiksha, dan PNB. Semua angka disertai sumber dan tahunnya.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/daftar" className={cn(buttonVariants(), 'h-11 px-5 text-base hover:bg-primary-hover')}>
              Mulai cek peluang <ArrowRight aria-hidden />
            </Link>
            <Link href="/prodi" className={cn(buttonVariants({ variant: 'outline' }), 'h-11 px-5 text-base')}>
              Lihat data 133 prodi
            </Link>
          </div>
        </div>

        <figure className="ux-hover-lift rounded-2xl bg-foreground p-6 md:p-8" aria-label="Contoh tampilan zona peluang">
          <div className="rounded-xl bg-card p-5 shadow-sm">
            <p className="font-heading text-sm font-semibold">Zona peluangmu</p>
            <ul className="mt-4 space-y-3">
              {ZONA.map(([nama, chip, lebar]) => (
                <li key={nama} className="flex items-center gap-3">
                  <span className={cn('w-24 rounded-full px-2.5 py-1 text-xs font-medium', chip)}>{nama}</span>
                  <span className="h-2 flex-1 rounded-full bg-muted">
                    <span className={cn('block h-2 rounded-full bg-primary', lebar)} />
                  </span>
                </li>
              ))}
            </ul>
            <figcaption className="mt-4 text-xs text-muted-foreground">Contoh tampilan · perkiraan, bukan hasil nyata</figcaption>
          </div>
        </figure>
      </section>

      <section id="cara-kerja" className="scroll-mt-20 py-10">
        <h2 className="font-heading text-3xl font-bold tracking-tight">Cara <span className="text-primary">kerjanya</span></h2>
        <ol className="ux-stagger mt-8 grid gap-4 md:grid-cols-3">
          {LANGKAH.map(([judul, isi], i) => (
            <li key={judul} className="ux-hover-lift rounded-xl border border-border bg-card p-5">
              <span className="grid size-10 place-items-center rounded-full bg-primary font-heading font-bold text-primary-foreground">{i + 1}</span>
              <h3 className="mt-4 font-heading font-semibold">{judul}</h3>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{isi}</p>
            </li>
          ))}
        </ol>

        <div className="mt-6 rounded-xl border border-border bg-secondary p-5">
          <h3 className="font-heading font-semibold">Apa ini, dan bukan apa</h3>
          <ul className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
            <li className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-success-foreground" aria-hidden />Perkiraan kasar dari data seleksi tahun lalu</li>
            <li className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-success-foreground" aria-hidden />Aturan tiap jalur dalam bahasa sederhana</li>
            <li className="flex gap-2"><X className="mt-0.5 size-4 shrink-0 text-danger-foreground" aria-hidden />Bukan prediksi pasti lolos atau tidak</li>
            <li className="flex gap-2"><X className="mt-0.5 size-4 shrink-0 text-danger-foreground" aria-hidden />Bukan pengganti guru BK</li>
          </ul>
        </div>
      </section>

      <section id="faq" className="scroll-mt-20 py-10 md:pb-20">
        <p className="text-sm font-semibold text-primary">FAQ</p>
        <h2 className="mt-1 font-heading text-3xl font-bold tracking-tight">Pertanyaan yang sering <span className="text-primary">diajukan</span></h2>
        <div className="mt-8 max-w-3xl space-y-3">
          {FAQ.map(([q, a], i) => (
            <details key={q} open={i === 0} className="group rounded-xl border border-border bg-card open:border-primary">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-4 font-medium [&::-webkit-details-marker]:hidden">
                {q}
                <ChevronDown className="size-5 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" aria-hidden />
              </summary>
              <p className="px-4 pb-4 text-sm leading-relaxed text-muted-foreground">{a}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
