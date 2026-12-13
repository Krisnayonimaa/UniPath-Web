'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Bot, Send, ShieldCheck, Sparkles, X } from 'lucide-react';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';

const QUICK_PROMPTS = [
  'Mengapa mapel TKA pilihanku kurang sinkron dengan prodi ini?',
  'Apakah lebih aman mengejar SNBT karena kuotanya lebih banyak?',
  'Bagaimana strategi Rencana B jika aku takut terkunci di SNBP?',
  'Bantu jelaskan pilihanku ini untuk dibagikan ke orang tua (F6).',
];

export default function BotKonsulDrawer({ inline = false }) {
  const pathname = usePathname();
  const router = useRouter();
  const [terbuka, setTerbuka] = useState(inline);
  const [input, setInput] = useState('');
  const [kirim, setKirim] = useState(false);
  const [pesan, setPesan] = useState([]);
  const [errorMsg, setErrorMsg] = useState('');

  if (!inline && pathname === '/konsul') {
    return null;
  }

  async function kirimPertanyaan(teks) {
    const q = teks.trim();
    if (q.length < 2 || kirim) {
      if (q.length < 2) setErrorMsg('Tulis pertanyaan minimal 2 karakter.');
      return;
    }
    setErrorMsg('');
    setInput('');
    setPesan((prev) => [...prev, { role: 'user', text: q }]);
    setKirim(true);

    try {
      const res = await fetch('/api/ai/konsul', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pertanyaan: q }),
      });

      if (res.status === 401) {
        router.push(`/masuk?next=${encodeURIComponent(pathname || '/konsul')}`);
        return;
      }

      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErrorMsg(json?.error || 'Gagal memproses pertanyaan.');
        return;
      }

      setPesan((prev) => [
        ...prev,
        {
          role: 'bot',
          text: json.jawaban,
          badge: json.badge || 'Mode Panduan Cepat Terverifikasi',
          isFallback: Boolean(json.is_fallback),
          sisa: json.sisa_pesan,
          sumber: json.sumber,
        },
      ]);
    } catch {
      setErrorMsg('Koneksi bermasalah. Coba kirim ulang sebentar lagi.');
    } finally {
      setKirim(false);
    }
  }

  const isiPanel = (
    <div className="flex h-full flex-col gap-3">
      {/* Banner Privasi F7 */}
      <div className="flex items-start gap-2 rounded-xl border border-primary/25 bg-secondary px-3.5 py-2.5 text-xs text-foreground">
        <ShieldCheck className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
        <span>
          <strong>Mode Privasi F7 Aktif:</strong> Nama, email, NISN, dan nama sekolah tidak dikirim ke AI. Bukan alat diagnosis medis.
        </span>
      </div>

      {/* Quick Prompts */}
      <div className="flex flex-wrap gap-1.5">
        {QUICK_PROMPTS.map((q) => (
          <button
            key={q}
            type="button"
            disabled={kirim}
            onClick={() => kirimPertanyaan(q)}
            className="cursor-pointer rounded-full border border-border bg-background px-3 py-1.5 text-left text-[11px] font-medium text-foreground transition-colors hover:border-primary/50 hover:bg-secondary disabled:opacity-50"
          >
            {q}
          </button>
        ))}
      </div>

      {/* Riwayat Chat */}
      <div className={cn('flex-1 space-y-3 overflow-y-auto rounded-xl border border-border bg-background p-3.5', inline ? 'min-h-[260px]' : 'min-h-[220px]')}>
        {pesan.length === 0 ? (
          <p className="text-xs leading-relaxed text-muted-foreground">
            Pilih pertanyaan cepat di atas atau tulis pertanyaanmu sendiri. Zona tetap dihitung sistem, bot membantu menjelaskan strategi &amp; aturan SNPMB 2026.
          </p>
        ) : (
          pesan.map((m, idx) => (
            <div
              key={idx}
              className={cn(
                'ux-fade-up rounded-xl px-3.5 py-2.5 text-xs leading-relaxed',
                m.role === 'user'
                  ? 'ml-8 bg-primary text-primary-foreground'
                  : 'mr-4 border border-border bg-card text-foreground'
              )}
            >
              {m.role === 'bot' && (
                <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                  <span
                    className={cn(
                      'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold',
                      m.isFallback
                        ? 'bg-neutral text-neutral-foreground'
                        : 'bg-secondary text-primary'
                    )}
                  >
                    <Sparkles className="size-3" aria-hidden />
                    {m.badge}
                  </span>
                  {typeof m.sisa === 'number' && (
                    <span className="text-[10px] text-muted-foreground">Sisa sesi: {m.sisa}</span>
                  )}
                </div>
              )}
              <p className="whitespace-pre-line">{m.text}</p>
              {m.sumber && (
                <p className="mt-1.5 text-[10px] text-muted-foreground">
                  Sumber: {m.sumber} · Perkiraan
                </p>
              )}
            </div>
          ))
        )}
      </div>

      {errorMsg && (
        <p role="alert" className="rounded-lg bg-danger px-3 py-2 text-xs text-danger-foreground">
          {errorMsg}
        </p>
      )}

      {/* Input Form */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          kirimPertanyaan(input);
        }}
        className="flex gap-2"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Tulis pertanyaanmu…"
          maxLength={500}
          className="h-10 flex-1 rounded-lg border border-input bg-card px-3 text-sm focus-visible:border-ring focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/30"
        />
        <button
          type="submit"
          disabled={kirim}
          className={cn(buttonVariants(), 'h-10 cursor-pointer gap-1.5 px-4 text-xs hover:bg-primary-hover disabled:opacity-60')}
        >
          <Send className="size-3.5" aria-hidden />
          {kirim ? '…' : 'Kirim'}
        </button>
      </form>
    </div>
  );

  if (inline) {
    return (
      <section className="ux-fade-up mx-auto w-full max-w-5xl px-4 py-8 md:px-8 md:py-10">
        <h1 className="font-heading text-3xl font-bold tracking-tight text-foreground md:text-4xl">
          Bot Konsul <span className="text-primary">AI</span>
        </h1>
        <p className="mt-2 text-sm text-muted-foreground sm:text-base">
          Tanya strategi jalur dan prodi. Zona dihitung sistem, bot hanya menjelaskan aturan resmi SNPMB 2026.
        </p>

        <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_18rem] lg:items-start">
          <div className="rounded-2xl border border-border bg-card p-5">
            {isiPanel}
          </div>

          <aside className="space-y-4">
            <div className="rounded-2xl border border-border bg-card p-4 text-xs">
              <h2 className="font-heading text-sm font-bold text-foreground">Privasi: data anonim</h2>
              <p className="mt-1.5 leading-relaxed text-muted-foreground">
                Tidak dikirim: nama, email, NISN, nama sekolah. Jika kuota AI free tier habis, bot beralih otomatis ke panduan cepat aturan resmi tanpa error.
              </p>
            </div>
            <div className="rounded-2xl border border-border bg-secondary p-4 text-xs">
              <h2 className="font-heading text-sm font-bold text-foreground">Terasa berat memilih?</h2>
              <p className="mt-1.5 leading-relaxed text-muted-foreground">
                Bicarakan dengan Guru BK atau orang tua. Kamu bisa membuat tautan Halaman Orang Tua (hanya-baca) dari Dashboard.
              </p>
              <Link href="/dashboard" className={cn(buttonVariants({ variant: 'outline' }), 'mt-3 h-9 w-full bg-card text-xs')}>
                Buka Dashboard &amp; Tautan Ortu
              </Link>
            </div>
          </aside>
        </div>
      </section>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setTerbuka(true)}
        className={cn(
          buttonVariants(),
          'ux-hover-lift fixed right-4 bottom-4 z-30 h-11 cursor-pointer gap-2 rounded-full px-4 text-xs shadow-lg hover:bg-primary-hover md:right-6 md:bottom-6'
        )}
      >
        <Bot className="size-4" aria-hidden />
        Konsul Strategi AI
      </button>

      {terbuka && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Bot Konsul Strategi AI"
          className="fixed inset-0 z-40 flex justify-end bg-foreground/30 backdrop-blur-[1px]"
        >
          <div className="ux-drawer-in flex h-full w-full max-w-md flex-col border-l border-border bg-card p-5 shadow-2xl">
            <div className="mb-3 flex items-center justify-between border-b border-border pb-3">
              <div className="flex items-center gap-2">
                <Bot className="size-5 text-primary" aria-hidden />
                <h2 className="font-heading text-base font-bold text-foreground">Bot Konsul AI (F7)</h2>
              </div>
              <button
                type="button"
                aria-label="Tutup Bot Konsul AI"
                onClick={() => setTerbuka(false)}
                className="cursor-pointer rounded-md p-1.5 text-muted-foreground hover:bg-secondary hover:text-foreground"
              >
                <X className="size-4" aria-hidden />
              </button>
            </div>
            <div className="min-h-0 flex-1">{isiPanel}</div>
          </div>
        </div>
      )}
    </>
  );
}
