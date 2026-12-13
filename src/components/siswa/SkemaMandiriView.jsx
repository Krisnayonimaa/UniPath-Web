'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AlertTriangle, ArrowRight, ExternalLink, Lock } from 'lucide-react';
import ZoneBadge from '@/components/siswa/ZoneBadge';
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
    <section className="ux-fade-up mx-auto flex w-full max-w-[1120px] flex-col gap-6 px-4 pt-10 pb-12 md:px-8 xl:px-0">
      <div className="space-y-6">
        <h1 className="font-heading text-[32px] leading-tight text-[#123B70] md:text-[36px]">
          Pilih skema Mandiri tiap <span className="text-[#028DEE]">PTN</span>
        </h1>
        <p className="text-[15px] leading-[22px] text-[#6B6B6B]">
          Tiap PTN punya skema Mandiri sendiri. Skema menentukan nilai yang dipakai dan batas pilihan.
        </p>
      </div>

      <div className="grid grid-cols-1 items-start gap-8 xl:grid-cols-[1fr_320px]">
        <div className="ux-stagger grid grid-cols-1 items-start gap-4 xl:grid-cols-3">
          {/* UNUD */}
          <article className="flex flex-col gap-3 rounded-[10px] border border-[#D5DEE9] bg-white p-5">
            <h2 className="text-[17px] leading-[24px] font-bold text-[#123B70]">UNUD</h2>
            <div role="radiogroup" aria-label="Skema Mandiri UNUD" className="flex flex-col gap-2">
              {SKEMA_UNUD.map((s) => (
                <OpsiSkema
                  key={s.id}
                  skema={s}
                  aktif={skemaUnud === s.id}
                  onPilih={() => setSkemaUnud(s.id)}
                />
              ))}
            </div>
            <p className="text-[13px] leading-[18px] text-[#6B6B6B]">referensi seleksi 2026</p>
            <PortalResmi href="https://admission.unud.ac.id" label="admission.unud.ac.id" />
          </article>

          {/* Undiksha */}
          <article className="flex flex-col gap-3 rounded-[10px] border border-[#D5DEE9] bg-white p-5">
            <h2 className="text-[17px] leading-[24px] font-bold text-[#123B70]">Undiksha</h2>
            {wajibCbtUndiksha && (
              <div className="flex items-start gap-2 rounded-[10px] bg-warning px-3 py-2 text-[12px] leading-[18px] font-medium text-warning-foreground">
                <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden />
                <span>
                  Target Kedokteran / Keperawatan / Kebidanan Undiksha wajib tes offline SMBJM CBT (Juknis 2026). Rapor, Talent Scouting, dan Skor UTBK dinonaktifkan.
                </span>
              </div>
            )}
            <div role="radiogroup" aria-label="Skema Mandiri Undiksha" className="flex flex-col gap-2">
              {SKEMA_UNDIKSHA.map((s) => (
                <OpsiSkema
                  key={s.id}
                  skema={s}
                  aktif={skemaUndiksha === s.id}
                  terkunci={wajibCbtUndiksha && s.nonaktifKesehatan}
                  onPilih={() => setSkemaUndiksha(s.id)}
                />
              ))}
            </div>
            <p className="text-[13px] leading-[18px] text-[#6B6B6B]">referensi seleksi 2026</p>
            <PortalResmi href="https://penerimaan.undiksha.ac.id" label="penerimaan.undiksha.ac.id" />
          </article>

          {/* PNB */}
          <article className="flex flex-col gap-3 rounded-[10px] border border-[#D5DEE9] bg-white p-5">
            <h2 className="text-[17px] leading-[24px] font-bold text-[#123B70]">PNB</h2>
            <ZoneBadge zona="Data terbatas" label={null} />
            <p className="text-[13px] leading-[18px] text-[#123B70]">
              Data skema PNB belum tersedia. Yang terkonfirmasi: <strong>UMPN Mandiri dan UMPN Domisili Tahun 2026</strong>.
            </p>
            <p className="text-[13px] leading-[18px] text-[#6B6B6B]">referensi seleksi 2026</p>
            <PortalResmi href="https://info-camaba.pnb.ac.id/" label="info-camaba.pnb.ac.id" />
          </article>
        </div>

        {/* Aturan Mandiri + Simpan */}
        <aside className="flex flex-col gap-4 xl:sticky xl:top-6">
          <div className="rounded-[10px] border border-[#D5DEE9] bg-[#E8F4FF] p-5 text-[#123B70]">
            <h2 className="text-[17px] leading-[24px] font-bold">Aturan Mandiri</h2>
            <p className="mt-2 text-[15px] leading-[22px]">
              Tidak bisa mendaftar bila sudah lulus SNBP, atau lulus SNBT dan registrasi.
            </p>
          </div>
          <Link
            href="/hasil?tab=mandiri"
            className="flex w-full items-center justify-center gap-2 rounded-[10px] bg-[#0277CF] px-5 py-3 font-heading text-[15px] text-white transition-colors hover:bg-[#0266B0]"
          >
            <span>Simpan dan lihat tab Mandiri</span>
            <ArrowRight className="size-4 stroke-[2.2]" aria-hidden />
          </Link>
        </aside>
      </div>
    </section>
  );
}

function PortalResmi({ href, label }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="text-[13px] font-medium break-words text-[#0277CF] hover:underline"
    >
      Portal {label}
      <ExternalLink className="ml-1.5 inline size-3.5 align-[-2px]" aria-hidden />
    </a>
  );
}

function OpsiSkema({ skema, aktif, terkunci = false, onPilih }) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={aktif}
      disabled={terkunci}
      onClick={onPilih}
      className={cn(
        'flex items-start gap-3 rounded-[10px] border px-3 py-2.5 text-left transition-colors',
        terkunci
          ? 'cursor-not-allowed border-[#D5DEE9] bg-[#ECEEF2] opacity-65'
          : aktif
            ? 'cursor-pointer border-[#8E8E8E] bg-white'
            : 'cursor-pointer border-[#D5DEE9] bg-white hover:border-[#028DEE]'
      )}
    >
      <span
        aria-hidden
        className={cn(
          'mt-0.5 grid size-5 shrink-0 place-items-center rounded-full border-[1.5px]',
          aktif ? 'border-[#0277CF] bg-[#0277CF]' : 'border-[#8E8E8E] bg-white'
        )}
      >
        {aktif && <span className="size-2 rounded-full bg-white" />}
      </span>
      <span className="min-w-0">
        <span className="flex items-center gap-2 text-[15px] leading-[20px] font-bold text-[#123B70]">
          {skema.nama}
          {terkunci && <Lock className="size-3.5 text-[#555D6B]" aria-hidden />}
        </span>
        <span className="mt-0.5 block text-[13px] leading-[18px] text-[#6B6B6B]">{skema.detail}</span>
      </span>
    </button>
  );
}
