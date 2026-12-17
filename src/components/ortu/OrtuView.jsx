'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Info, MessageCircleHeart, Printer } from 'lucide-react';
import ZoneBadge from '@/components/siswa/ZoneBadge';

const PERTANYAAN_DISKUSI_ORTU = [
  'Dari pilihan prodi ini, mata kuliah atau kegiatan apa yang paling membuatmu bersemangat?',
  'Bagaimana rencana cadangan (Rencana B) kita kalau pilihan utama belum sesuai harapan, dan dukungan apa yang kamu butuhkan dari keluarga?',
  'Dengan rentang UKT dan jadwal seleksi ini, apa yang perlu kita siapkan bersama mulai bulan ini tanpa terburu-buru?',
];

function formatUkt(val) {
  if (!val) return 'UKT: data terbatas';
  const trimmed = String(val).trim();
  if (!trimmed || trimmed.toUpperCase() === 'TD') return 'UKT: data terbatas';
  return /^rp/i.test(trimmed) ? `UKT: ${trimmed}` : `UKT: Rp ${trimmed}`;
}

function formatAkreditasi(val) {
  if (!val) return null;
  return String(val)
    .trim()
    .split(/\s+/)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(' ');
}

export default function OrtuView({ token }) {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    fetch(`/api/share-parent/${encodeURIComponent(token)}`)
      .then(async (res) => {
        const json = await res.json().catch(() => ({}));
        if (!res.ok) {
          throw new Error(
            json?.error ||
              'Tautan ini tidak ditemukan, sudah dicabut, atau kedaluwarsa. Minta tautan baru ke siswa.'
          );
        }
        return json;
      })
      .then((json) => {
        if (active) setData(json);
      })
      .catch((err) => {
        if (active) {
          setError(
            err?.message ||
              'Halaman ini tidak lagi bisa dibuka. Minta tautan baru ke anak Anda.'
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [token]);

  if (loading) {
    return (
      <div className="h-52 animate-pulse rounded-[10px] border border-[#D5DEE9] bg-white" aria-busy="true" />
    );
  }

  if (error || !data) {
    return (
      <div role="alert" className="ux-scale-in rounded-[10px] border border-dashed border-[#8E8E8E] bg-white p-5 text-[#123B70]">
        <Image
          src="/images/pathy/ikon-bingung.svg"
          alt="Maskot Pathy UniPath"
          width={244}
          height={261}
          unoptimized
          className="h-16 w-auto"
        />
        <h1 className="mt-3 text-[17px] leading-[24px] font-bold">
          Tautan tidak bisa dibuka
        </h1>
        <p className="mt-1 text-[14px] leading-[21px] text-[#6B6B6B]">
          {error || 'Halaman ini tidak lagi bisa dibuka. Minta tautan baru ke anak Anda.'}
        </p>
        <Link
          href="/"
          className="mt-4 inline-flex items-center rounded-[10px] border-[1.5px] border-[#028DEE] bg-white px-4 py-2 font-sans text-[14px] font-semibold tracking-[-0.01em] text-[#0277CF] hover:bg-[#E8F4FF]"
        >
          Ke beranda UniPath
        </Link>
      </div>
    );
  }

  const hasilSnbp = data.zona?.hasil?.snbp || [];
  const hasilSnbt = data.zona?.hasil?.snbt || [];
  const hasilGabungan = [...hasilSnbp, ...hasilSnbt];

  return (
    <div className="ux-fade-up flex flex-col gap-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-2">
          <h1 className="font-heading text-[30px] leading-tight text-[#123B70]">
            Rencana kuliah {data.nama_panggilan}
          </h1>
          <p className="text-[13px] leading-[18px] text-[#6B6B6B]">
            Dibagikan oleh {data.nama_panggilan} · {data.sumber || 'SNPMB · peminat 2025, daya tampung 2026'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => window.print()}
          className="no-print inline-flex w-full shrink-0 cursor-pointer items-center justify-center gap-2 rounded-[10px] border-[1.5px] border-[#028DEE] bg-white px-4 py-2.5 font-sans text-[14px] font-semibold tracking-[-0.01em] text-[#0277CF] transition-colors hover:bg-[#E8F4FF] sm:w-auto"
        >
          <Printer className="size-4" aria-hidden />
          <span>Cetak / Simpan PDF</span>
        </button>
      </div>

      {/* Slate privacy note */}
      <div className="flex items-start gap-3 rounded-[10px] bg-[#D5DEE9] px-3 py-2 text-[13px] leading-[18px] text-[#123B70]">
        <Info className="mt-0.5 size-4 shrink-0 text-[#0277CF]" aria-hidden />
        <span>
          Halaman ini hanya-baca. Nilai rinci dan jawaban check-in pribadi tidak ditampilkan kecuali dipilih saat berbagi.
        </span>
      </div>

      {/* Pilihan prodi dan jalur */}
      {data.zona && (
        <section className="flex flex-col gap-3 rounded-[10px] border border-[#D5DEE9] bg-white p-5 text-[#123B70]">
          <h2 className="text-[17px] leading-[24px] font-bold">
            Pilihan prodi dan jalur
          </h2>
          {hasilGabungan.length === 0 ? (
            <p className="text-[14px] text-[#6B6B6B]">Belum ada pilihan prodi tersimpan.</p>
          ) : (
            <ul className="space-y-3">
              {hasilGabungan.map((item, idx) => {
                const akreditasi = formatAkreditasi(item.akreditasi);
                return (
                  <li
                    key={idx}
                    className="flex flex-col gap-1.5 border-b border-[#EDF0F3] pb-2.5 last:border-b-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="space-y-1">
                      <p className="text-[15px] leading-[22px] font-medium">
                        {item.jalur} · {item.nama_prodi} · {item.ptn}
                      </p>
                      <div className="flex flex-wrap items-center gap-1.5 text-[12px]">
                        {akreditasi && (
                          <span className="rounded bg-[#E8F4FF] px-2 py-0.5 font-medium text-[#0266B0]">
                            Akreditasi {akreditasi}
                          </span>
                        )}
                        <span className="rounded bg-[#F7FAFD] px-2 py-0.5 text-[#475569]">
                          {formatUkt(item.ukt_rentang)}
                        </span>
                      </div>
                    </div>
                    <ZoneBadge zona={item.zona || item.status_jalur} label={item.label} />
                  </li>
                );
              })}
            </ul>
          )}
          <p className="text-[13px] leading-[18px] text-[#6B6B6B]">
            Perkiraan kasar · Sumber: {data.sumber || 'SNPMB · peminat 2025, daya tampung 2026'}
          </p>
        </section>
      )}

      {/* Tenggat terdekat */}
      <section className="flex flex-col gap-2 rounded-[10px] border border-[#D5DEE9] bg-white p-5 text-[#123B70]">
        <h2 className="text-[17px] leading-[24px] font-bold">Tenggat terdekat</h2>
        <ul className="space-y-1 text-[15px] leading-[22px]">
          <li>• Pendaftaran SNBP · 2–16 Feb 2027</li>
          <li>• Pendaftaran UTBK-SNBT · 29 Mar–5 Apr 2027</li>
        </ul>
        <p className="text-[13px] leading-[18px] text-[#6B6B6B]">
          Jadwal resmi terbaru mengikuti pengumuman SNPMB. Tanggal ditandai &quot;perkiraan&quot;.
        </p>
      </section>

      {/* Ringkasan / Catatan Rencana B & Skenario */}
      {(data.rencana_b?.length > 0 || data.skenario_f3?.length > 0) && (
        <section className="flex flex-col gap-2 rounded-[10px] border border-[#D5DEE9] bg-[#E8F4FF] p-5 text-[#123B70]">
          <h2 className="text-[17px] leading-[24px] font-bold">
            Strategi &amp; Rencana B {data.nama_panggilan}
          </h2>
          {data.skenario_f3?.length > 0 && (
            <ul className="space-y-1 text-[14px] leading-[21px]">
              {data.skenario_f3.map((s) => (
                <li key={s.id}>
                  • <strong>{s.judul}:</strong> {s.catatan}
                </li>
              ))}
            </ul>
          )}
          {data.rencana_b?.length > 0 && (
            <p className="pt-1 text-[14px] leading-[21px]">
              Opsi cadangan: {data.rencana_b.slice(0, 3).map((r) => `${r.nama_prodi} (${r.ptn})`).join(', ')}.
            </p>
          )}
        </section>
      )}

      {/* Panduan Diskusi Sehat Orang Tua & Anak */}
      <section className="flex flex-col gap-3 rounded-[10px] border border-[#D5DEE9] bg-white p-5 text-[#123B70]">
        <div className="flex items-center gap-2">
          <MessageCircleHeart className="size-5 shrink-0 text-[#0277CF]" aria-hidden />
          <h2 className="text-[17px] leading-[24px] font-bold">
            3 Pertanyaan Diskusi Sehat untuk Orang Tua
          </h2>
        </div>
        <p className="text-[13px] leading-[18px] text-[#6B6B6B]">
          Gunakan panduan ringan ini untuk berdiskusi dengan tenang tanpa membanding-bandingkan target anak.
        </p>
        <ol className="list-decimal space-y-2 pl-5 text-[14px] leading-[21px]">
          {PERTANYAAN_DISKUSI_ORTU.map((tanya, i) => (
            <li key={i}>{tanya}</li>
          ))}
        </ol>
      </section>

      {data.checkin?.length > 0 && (
        <section className="flex flex-col gap-2 rounded-[10px] border border-[#D5DEE9] bg-white p-5 text-[#123B70]">
          <h2 className="text-[17px] leading-[24px] font-bold">
            Check-in kesiapan (bukan diagnosis)
          </h2>
          <ul className="space-y-1 text-[14px] text-[#6B6B6B]">
            {data.checkin.map((c, i) => (
              <li key={i}>
                • Tahap {c.tahap}: Arah {c.kejelasan_arah}/5 · Tekanan {c.tekanan_lingkungan}/5 · Kesiapan {c.kesiapan_memutuskan}/5
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
