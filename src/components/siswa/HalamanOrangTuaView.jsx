'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Check,
  Copy,
  ExternalLink,
  Eye,
  Link2,
  Lock,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import { useSiswaData } from '@/components/siswa/SiswaDataProvider';

const OPSI_BAGIAN = [
  { id: 'zona', label: 'Hasil perkiraan zona' },
  { id: 'portofolio', label: 'Daftar pilihan prodi' },
  { id: 'skenario_f3', label: 'Simulasi jalur (SNBP/SNBT/Mandiri)' },
  { id: 'rencana_b', label: 'Saran prodi cadangan (Rencana B)' },
  { id: 'checkin', label: 'Skor refleksi kesiapan' },
];

export default function HalamanOrangTuaView() {
  const { user } = useSiswaData();
  const [bagian, setBagian] = useState(['zona', 'portofolio', 'skenario_f3', 'rencana_b']);
  const [masaAktif, setMasaAktif] = useState(14);
  const [shareRes, setShareRes] = useState(null);
  const [shareMsg, setShareMsg] = useState('');
  const [disalin, setDisalin] = useState(false);
  const [busyShare, setBusyShare] = useState(false);

  function toggleBagian(id) {
    setBagian((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }

  async function buatTautan() {
    if (bagian.length === 0) {
      setShareMsg('Pilih minimal 1 bagian yang mau ditampilkan ke orang tua.');
      return;
    }
    setBusyShare(true);
    setShareMsg('');
    try {
      const res = await fetch('/api/share-parent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bagian_dibagikan: bagian,
          masa_aktif_hari: Number(masaAktif) || 14,
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setShareMsg(json?.error || 'Gagal membuat tautan.');
        return;
      }
      setShareRes(json);
      setShareMsg('Tautan baru aktif dibuat dan siap dibagikan.');
    } finally {
      setBusyShare(false);
    }
  }

  async function salinTautan() {
    if (!shareRes?.url) return;
    const fullUrl =
      typeof window !== 'undefined' && shareRes.url.startsWith('/')
        ? `${window.location.origin}${shareRes.url}`
        : shareRes.url;
    try {
      await navigator.clipboard.writeText(fullUrl);
      setDisalin(true);
      setTimeout(() => setDisalin(false), 2000);
    } catch {
      setShareMsg(`Salin manual tautan ini: ${fullUrl}`);
    }
  }

  async function cabutTautan() {
    setBusyShare(true);
    setShareMsg('');
    try {
      const res = await fetch('/api/share-parent', { method: 'DELETE' });
      const json = await res.json().catch(() => ({}));
      setShareRes(null);
      setShareMsg(json?.message || 'Tautan aktif dicabut. Orang tua tidak lagi bisa membukanya.');
    } finally {
      setBusyShare(false);
    }
  }

  const displayShareUrl = shareRes?.url
    ? typeof window !== 'undefined' && shareRes.url.startsWith('/')
      ? `${window.location.origin}${shareRes.url}`
      : shareRes.url
    : 'Belum ada tautan aktif dibuat';

  return (
    <section className="ux-fade-up mx-auto flex w-full max-w-[1120px] flex-col gap-6 px-4 pt-8 pb-10 md:px-8 xl:px-0">
      <div className="space-y-1.5">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E8F4FF] px-3 py-1 text-[12px] font-medium text-[#0266B0]">
          <Users className="size-3.5" aria-hidden />
          <span>Mode baca-saja · tanpa akun orang tua</span>
        </span>
        <h1 className="font-heading text-[30px] leading-tight text-[#123B70] md:text-[36px]">
          Halaman untuk <span className="text-[#028DEE]">orang tua</span>
        </h1>
        <p className="max-w-[680px] text-[15px] leading-[22px] text-[#6B6B6B]">
          Bagikan ringkasan target prodi, jalur, dan jadwal lewat satu tautan khusus. Kamu bebas memilih data mana yang boleh dilihat orang tuamu.
        </p>
      </div>

      {/* Bento 2-kolom */}
      <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[1fr_340px]">
        {/* Kolom kiri: Generator Tautan */}
        <div className="flex flex-col gap-5 rounded-[12px] border border-[#D5DEE9] bg-white p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-[18px] leading-[24px] font-bold text-[#123B70]">
                Atur tautan &amp; izin tampilan
              </h2>
              <p className="mt-1 text-[13px] leading-[19px] text-[#6B6B6B]">
                Tautan baru otomatis menonaktifkan tautan lama milik {user?.username || 'akunmu'}.
              </p>
            </div>
          </div>

          <div className="space-y-2.5">
            <span className="text-[13px] font-semibold text-[#123B70]">
              Bagian yang boleh dilihat orang tua
            </span>
            <div className="grid gap-2.5 sm:grid-cols-2">
              {OPSI_BAGIAN.map((opt) => {
                const aktif = bagian.includes(opt.id);
                return (
                  <label
                    key={opt.id}
                    className={`flex cursor-pointer items-center gap-2.5 rounded-[10px] border px-3.5 py-2.5 text-[14px] transition-colors ${
                      aktif
                        ? 'border-[#028DEE] bg-[#E8F4FF]/70 font-medium text-[#123B70] hover:border-[#0277CF] dark:border-[#4AA8F0] dark:bg-[#0277CF]/25 dark:text-white dark:hover:bg-[#0277CF]/35'
                        : 'border-[#D5DEE9] bg-white text-[#6B6B6B] hover:bg-[#F7FAFD]'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={aktif}
                      onChange={() => toggleBagian(opt.id)}
                      className="size-4 accent-[#0277CF]"
                    />
                    <span>{opt.label}</span>
                  </label>
                );
              })}
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-[1fr_140px]">
            <label className="flex flex-col gap-1.5">
              <span className="text-[13px] font-medium text-[#123B70]">Tautan aktif</span>
              <input
                type="text"
                readOnly
                value={displayShareUrl}
                className="rounded-[10px] border border-[#D5DEE9] bg-[#F7FAFD] px-3.5 py-2.5 text-[14px] text-[#123B70]"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-[13px] font-medium text-[#123B70]">Masa aktif (hari)</span>
              <input
                type="number"
                min={1}
                max={90}
                value={masaAktif}
                onChange={(e) => setMasaAktif(Number(e.target.value))}
                className="rounded-[10px] border border-[#D5DEE9] bg-white px-3.5 py-2.5 text-[14px] text-[#123B70]"
              />
            </label>
          </div>

          {shareMsg && (
            <p role="status" className="rounded-[10px] border border-[#BFDDFB] bg-[#E8F4FF] px-3.5 py-2.5 text-[13px] font-medium text-[#0266B0]">
              {shareMsg}
            </p>
          )}

          <div className="flex flex-wrap gap-3 pt-1">
            {shareRes?.url ? (
              <>
                <button
                  type="button"
                  onClick={salinTautan}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-[10px] bg-[#0277CF] px-5 py-2.5 font-sans text-[15px] font-semibold tracking-[-0.01em] text-white transition-colors hover:bg-[#0266B0]"
                >
                  {disalin ? <Check className="size-4" aria-hidden /> : <Copy className="size-4" aria-hidden />}
                  <span>{disalin ? 'Tautan disalin' : 'Salin tautan'}</span>
                </button>
                <Link
                  href={shareRes.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-[10px] border-[1.5px] border-[#028DEE] bg-white px-4 py-2.5 font-sans text-[14px] font-semibold tracking-[-0.01em] text-[#0277CF] transition-colors hover:bg-[#E8F4FF]"
                >
                  <ExternalLink className="size-4" aria-hidden />
                  <span>Buka pratinjau</span>
                </Link>
              </>
            ) : (
              <button
                type="button"
                disabled={busyShare}
                onClick={buatTautan}
                className="inline-flex cursor-pointer items-center gap-2 rounded-[10px] bg-[#0277CF] px-5 py-2.5 font-sans text-[15px] font-semibold tracking-[-0.01em] text-white transition-colors hover:bg-[#0266B0] disabled:opacity-60"
              >
                <Link2 className="size-4" aria-hidden />
                <span>{busyShare ? 'Membuat…' : 'Buat tautan'}</span>
              </button>
            )}

            <button
              type="button"
              disabled={busyShare}
              onClick={cabutTautan}
              className="inline-flex cursor-pointer items-center gap-2 rounded-[10px] border-[1.5px] border-[#D5DEE9] bg-white px-4 py-2.5 font-sans text-[14px] font-semibold tracking-[-0.01em] text-[#6B6B6B] transition-colors hover:border-[#028DEE] hover:bg-[#E8F4FF] hover:text-[#0277CF] disabled:opacity-60"
            >
              <X className="size-4" aria-hidden />
              <span>Cabut tautan</span>
            </button>
          </div>
        </div>

        {/* Kolom kanan: Bento Ringkasan Privasi */}
        <aside className="flex flex-col gap-4">
          <div className="rounded-[12px] border border-[#D5DEE9] bg-white p-5">
            <div className="flex items-center gap-2 text-[#123B70]">
              <Eye className="size-4 text-[#0277CF]" aria-hidden />
              <h2 className="text-[16px] font-bold">Yang dilihat orang tua</h2>
            </div>
            <ul className="mt-3 space-y-2 text-[13px] leading-[19px] text-[#123B70]">
              <li className="flex items-start gap-2">
                <Check className="mt-0.5 size-4 shrink-0 text-[#1D7347]" aria-hidden />
                <span>Daftar target prodi dan jalur masuknya.</span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="mt-0.5 size-4 shrink-0 text-[#1D7347]" aria-hidden />
                <span>Status perkiraan zona dan alasan singkatnya.</span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="mt-0.5 size-4 shrink-0 text-[#1D7347]" aria-hidden />
                <span>Panduan 3 pertanyaan diskusi tenang bersama anak.</span>
              </li>
            </ul>
          </div>

          <div className="rounded-[12px] border border-[#9CCBF2] bg-[#E8F4FF] p-5 text-[#123B70]">
            <div className="flex items-center gap-2">
              <Lock className="size-4 text-[#0266B0]" aria-hidden />
              <h2 className="text-[16px] font-bold">Tetap privat di akunmu</h2>
            </div>
            <p className="mt-2 text-[13px] leading-[19px]">
              Angka rapor rinci, skor UTBK mentah, dan riwayat chat Bot Konsul tidak pernah muncul di tautan orang tua.
            </p>
            <div className="mt-3 flex items-center gap-2 text-[12px] font-medium text-[#0266B0]">
              <ShieldCheck className="size-4 shrink-0" aria-hidden />
              <span>Tautan bisa dicabut kapan saja.</span>
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
}
