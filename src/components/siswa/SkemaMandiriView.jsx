'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AlertTriangle, ArrowLeft, ArrowRight, ExternalLink, Info, Lock } from 'lucide-react';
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
    <section className="ux-fade-up mx-auto flex w-full max-w-[1120px] flex-col gap-6 px-4 pt-10 pb-12 md:px-10">
      <div>
        <Link
          href="/hasil?tab=mandiri"
          className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#0277CF] hover:underline"
        >
          <ArrowLeft className="size-3.5" aria-hidden />
          <span>Kembali ke Hasil zona</span>
        </Link>

        <h1 className="mt-3 font-heading text-[32px] leading-tight text-[#123B70] md:text-[36px]">
          Pilih skema Mandiri tiap <span className="text-[#028DEE]">PTN</span>
        </h1>
        <p className="mt-2 text-[15px] leading-[22px] text-[#6B6B6B]">
          Tiap PTN punya skema Mandiri sendiri. Skema menentukan nilai yang dipakai dan batas pilihan.
        </p>
      </div>

      <div className="ux-stagger space-y-6">
        {/* UNUD */}
        <article className="rounded-[10px] border border-[#D5DEE9] bg-white p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-[17px] leading-[24px] font-bold text-[#123B70]">
                UNUD · Seleksi Mandiri 2026
              </h2>
              <p className="text-[13px] text-[#6B6B6B]">
                Biaya pendaftaran Rp550.000 via VA · referensi seleksi 2026
              </p>
            </div>
            <a
              href="https://admission.unud.ac.id"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-[10px] border-[1.5px] border-[#028DEE] bg-white px-3.5 py-2 text-[12px] font-semibold text-[#0277CF] hover:bg-[#E8F4FF]"
            >
              <span>Portal admission.unud.ac.id</span>
              <ExternalLink className="size-3.5" aria-hidden />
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
                    'ux-hover-lift cursor-pointer rounded-[10px] p-4 text-left transition-colors',
                    aktif
                      ? 'border-[1.5px] border-[#028DEE] bg-[#E8F4FF]'
                      : 'border border-[#D5DEE9] bg-[#F7FAFD] hover:border-[#028DEE]'
                  )}
                >
                  <p className="text-[15px] font-bold text-[#123B70]">{s.nama}</p>
                  <p className="mt-1 text-[13px] leading-[18px] text-[#6B6B6B]">{s.detail}</p>
                </button>
              );
            })}
          </div>
        </article>

        {/* Undiksha */}
        <article className="rounded-[10px] border border-[#D5DEE9] bg-white p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-[17px] leading-[24px] font-bold text-[#123B70]">
                Undiksha · SMBJM 2026
              </h2>
              <p className="text-[13px] text-[#6B6B6B]">
                Maksimal 4 pilihan prodi (2 pilihan untuk Lulusan SMA Lab) · referensi seleksi 2026
              </p>
            </div>
            <a
              href="https://penerimaan.undiksha.ac.id"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-[10px] border-[1.5px] border-[#028DEE] bg-white px-3.5 py-2 text-[12px] font-semibold text-[#0277CF] hover:bg-[#E8F4FF]"
            >
              <span>Portal penerimaan.undiksha.ac.id</span>
              <ExternalLink className="size-3.5" aria-hidden />
            </a>
          </div>

          {wajibCbtUndiksha && (
            <div className="mt-3 flex items-start gap-2 rounded-[10px] bg-warning px-3.5 py-2.5 text-[13px] font-medium text-warning-foreground">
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
                    'rounded-[10px] p-4 text-left transition-colors',
                    terkunci
                      ? 'cursor-not-allowed border border-[#D5DEE9] bg-[#ECEEF2] opacity-65'
                      : aktif
                        ? 'ux-hover-lift cursor-pointer border-[1.5px] border-[#028DEE] bg-[#E8F4FF]'
                        : 'ux-hover-lift cursor-pointer border border-[#D5DEE9] bg-[#F7FAFD] hover:border-[#028DEE]'
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-[15px] font-bold text-[#123B70]">{s.nama}</p>
                    {terkunci && <Lock className="size-3.5 text-[#555D6B]" aria-hidden />}
                  </div>
                  <p className="mt-1 text-[13px] leading-[18px] text-[#6B6B6B]">{s.detail}</p>
                </button>
              );
            })}
          </div>
        </article>

        {/* PNB */}
        <article className="rounded-[10px] border border-[#D5DEE9] bg-white p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-[17px] leading-[24px] font-bold text-[#123B70]">
                PNB · Politeknik Negeri Bali
              </h2>
              <p className="text-[13px] text-[#6B6B6B]">Status data seleksi Mandiri</p>
            </div>
            <a
              href="https://info-camaba.pnb.ac.id/"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-[10px] border-[1.5px] border-[#028DEE] bg-white px-3.5 py-2 text-[12px] font-semibold text-[#0277CF] hover:bg-[#E8F4FF]"
            >
              <span>Portal info-camaba.pnb.ac.id</span>
              <ExternalLink className="size-3.5" aria-hidden />
            </a>
          </div>
          <div className="mt-3 flex items-start gap-2.5 rounded-[10px] bg-[#D5DEE9] px-3 py-2.5 text-[13px] leading-[18px] text-[#123B70]">
            <Info className="mt-0.5 size-4 shrink-0 text-[#0277CF]" aria-hidden />
            <span>
              Data skema PNB belum tersedia. Yang terkonfirmasi: <strong>UMPN Mandiri dan UMPN Domisili Tahun 2026</strong>. Pantau portal resmi PNB untuk rincian jadwal dan biaya.
            </span>
          </div>
        </article>
      </div>

      {/* Aturan Mandiri + Simpan */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-[10px] border border-[#D5DEE9] bg-[#E8F4FF] p-5 text-[#123B70]">
        <div className="max-w-xl">
          <p className="text-[17px] font-bold">Aturan Mandiri</p>
          <p className="mt-1 text-[14px] leading-[21px] text-[#123B70]">
            Tidak bisa mendaftar Mandiri bila sudah dinyatakan lulus SNBP 2026, atau lulus UTBK-SNBT 2026 dan melakukan registrasi ulang di UNUD/Undiksha.
          </p>
        </div>
        <Link
          href="/hasil?tab=mandiri"
          className="inline-flex items-center gap-2 rounded-[10px] bg-[#0277CF] px-5 py-3 font-heading text-[15px] font-semibold text-white transition-colors hover:bg-[#0266B0]"
        >
          <span>Simpan dan lihat tab Mandiri</span>
          <ArrowRight className="size-4 stroke-[2.2]" aria-hidden />
        </Link>
      </div>
    </section>
  );
}
