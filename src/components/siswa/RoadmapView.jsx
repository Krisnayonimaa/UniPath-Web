'use client';

import { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, Calendar, CheckSquare, ChevronDown, ExternalLink, FileText, Info } from 'lucide-react';
import { cn } from '@/lib/utils';

const JALUR_OPSI = ['Semua', 'SNBP', 'SNBT', 'Mandiri'];
const PTN_OPSI = ['Semua', 'Nasional', 'UNUD', 'Undiksha', 'PNB'];

const BERKAS_UMUM = [
  ['NISN', 'SNBP, SNBT, Undiksha'],
  ['NIK & tanggal lahir sesuai Pusdatin', 'SNBP, SNBT'],
  ['Surel aktif & nomor WhatsApp aktif', 'Semua jalur'],
  ['Nilai rapor semester 1–5', 'SNBP (PDSS) & Mandiri'],
  ['Nilai TKA', 'SNBP (syarat eligible), UNUD Perangkingan TKA'],
  ['Skor UTBK', 'SNBT, UNUD UTBK-SNBT, Undiksha Skor UTBK'],
  ['KTP / KK / paspor', 'UNUD (semua skema)'],
  ['Pas foto .jpg maksimal 300 KB', 'UNUD'],
  ['Ijazah / SKL / surat keterangan kelas XII', 'UNUD, Undiksha (maks. 1 MB), UTBK'],
  ['Sertifikat prestasi (terkurasi Puspresnas)', 'UNUD & Undiksha Rapor/Talent Scouting'],
  ['Portofolio (khusus Seni & Olahraga)', 'SNBP, SNBT, beberapa jalur Undiksha'],
  ['Nomor KIP Kuliah', 'SNBP & SNBT bila berminat KIP Kuliah'],
];

export default function RoadmapView() {
  const [steps, setSteps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [jalur, setJalur] = useState('Semua');
  const [ptn, setPtn] = useState('Semua');

  useEffect(() => {
    let active = true;
    fetch('/api/prodi?roadmap=1')
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        if (active && Array.isArray(json?.roadmap)) {
          setSteps(json.roadmap);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    return steps.filter((s) => {
      if (jalur !== 'Semua' && !String(s.jalur || '').toLowerCase().includes(jalur.toLowerCase())) {
        return false;
      }
      if (ptn !== 'Semua' && String(s.ptn || '').toLowerCase() !== ptn.toLowerCase()) {
        return false;
      }
      return true;
    });
  }, [steps, jalur, ptn]);

  if (loading) {
    return <div className="h-48 animate-pulse rounded-xl border border-border bg-card" aria-busy="true" />;
  }

  const tampilPnbKosong = ptn === 'PNB' && (jalur === 'Semua' || jalur === 'Mandiri');

  return (
    <div className="ux-fade-up space-y-5">
      {/* Checklist Berkas Umum */}
      <details className="group rounded-xl border border-border bg-card p-4">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-semibold text-foreground [&::-webkit-details-marker]:hidden">
          <span className="inline-flex items-center gap-2">
            <CheckSquare className="size-4 text-primary" aria-hidden />
            Berkas yang hampir selalu dibutuhkan (checklist umum)
          </span>
          <ChevronDown className="size-4 text-muted-foreground transition-transform group-open:rotate-180" aria-hidden />
        </summary>
        <ul className="mt-3 grid gap-2 border-t border-border pt-3 text-xs sm:grid-cols-2">
          {BERKAS_UMUM.map(([berkas, pakai]) => (
            <li key={berkas} className="rounded-lg bg-background px-3 py-2">
              <strong className="text-foreground">{berkas}</strong>
              <span className="block text-muted-foreground">Dipakai di: {pakai}</span>
            </li>
          ))}
        </ul>
      </details>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card p-4">
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter jalur roadmap">
          {JALUR_OPSI.map((j) => (
            <button
              key={j}
              type="button"
              onClick={() => setJalur(j)}
              className={cn(
                'cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors',
                jalur === j ? 'bg-primary text-primary-foreground' : 'bg-background text-muted-foreground hover:text-foreground'
              )}
            >
              {j}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter PTN roadmap">
          {PTN_OPSI.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setPtn(p)}
              className={cn(
                'cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors',
                ptn === p ? 'bg-foreground text-gold' : 'bg-background text-muted-foreground hover:text-foreground'
              )}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      {/* Peringatan Lockout Jalur */}
      {jalur === 'SNBP' && (
        <div className="ux-scale-in flex items-start gap-2.5 rounded-xl bg-warning px-4 py-3 text-xs leading-relaxed text-warning-foreground">
          <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden />
          <span>
            <strong>Penting (SNBP):</strong> Lulus SNBP berarti tidak bisa mendaftar UTBK-SNBT dan tidak bisa mendaftar Mandiri di PTN mana pun pada tahun itu.
          </span>
        </div>
      )}
      {jalur === 'SNBT' && (
        <div className="ux-scale-in flex items-start gap-2.5 rounded-xl bg-secondary px-4 py-3 text-xs leading-relaxed text-foreground">
          <Info className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
          <span>
            Yang sudah lulus SNBP tidak bisa ikut SNBT. Di UNUD dan Undiksha, peserta yang lulus SNBT dan registrasi ulang tidak boleh ikut Mandiri.
          </span>
        </div>
      )}

      {tampilPnbKosong ? (
        <div className="ux-scale-in rounded-xl border border-border bg-neutral p-5 text-sm text-neutral-foreground">
          <p className="font-heading font-semibold text-foreground">Mandiri PNB — Data belum tersedia</p>
          <p className="mt-1 text-xs leading-relaxed">
            Yang terkonfirmasi resmi hanya nama jalur <strong>UMPN Mandiri dan UMPN Domisili Tahun 2026</strong>. Rincian langkah, berkas, jadwal, dan biaya belum tersedia dan tidak diperkirakan.
          </p>
          <a
            href="https://info-camaba.pnb.ac.id/"
            target="_blank"
            rel="noreferrer"
            className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
          >
            Buka info-camaba.pnb.ac.id <ExternalLink className="size-3.5" aria-hidden />
          </a>
        </div>
      ) : (
        <>
          <p className="text-sm text-muted-foreground">
            Menampilkan <strong className="text-foreground">{filtered.length}</strong> dari {steps.length} langkah resmi (jadwal referensi 2026).
          </p>

          <ol className="ux-stagger space-y-3">
            {filtered.map((item) => (
              <li key={item._id || item.kode_langkah} className="ux-hover-lift rounded-xl border border-border bg-card p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded-md bg-secondary px-2 py-0.5 text-xs font-semibold text-primary">
                    {item.jalur} · {item.ptn}
                    {item.skema && item.skema !== item.jalur ? ` · ${item.skema}` : ''}
                  </span>
                  {item.jadwal_referensi_2026 && (
                    <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                      <Calendar className="size-3.5" aria-hidden />
                      {item.jadwal_referensi_2026} (referensi 2026)
                    </span>
                  )}
                </div>
                <h2 className="mt-2 font-heading text-base font-semibold">
                  Langkah {item.urutan}: {item.judul}
                </h2>
                {item.pelaku && (
                  <p className="mt-0.5 text-xs text-muted-foreground">Pelaku: {item.pelaku}</p>
                )}
                {item.deskripsi && (
                  <p className="mt-2 text-sm text-muted-foreground">{item.deskripsi}</p>
                )}
                {item.berkas?.length > 0 && (
                  <p className="mt-2 flex items-start gap-1.5 text-xs text-foreground">
                    <FileText className="mt-0.5 size-3.5 shrink-0 text-primary" aria-hidden />
                    <span>Berkas: {item.berkas.join(', ')}</span>
                  </p>
                )}
                {item.tautan_resmi && (
                  <a
                    href={item.tautan_resmi}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                  >
                    Panduan resmi <ExternalLink className="size-3" aria-hidden />
                  </a>
                )}
              </li>
            ))}
          </ol>
        </>
      )}
    </div>
  );
}
