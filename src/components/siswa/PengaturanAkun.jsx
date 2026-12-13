'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, Check, Copy, Link2, Trash2, X } from 'lucide-react';
import { cn } from '@/lib/utils';

const OPSI_BAGIAN = [
  { id: 'zona', label: 'Hasil zona kesiapan' },
  { id: 'portofolio', label: 'Daftar pilihan prodi' },
  { id: 'skenario_f3', label: 'Simulasi skenario jalur (F3)' },
  { id: 'rencana_b', label: 'Saran Rencana B' },
  { id: 'checkin', label: 'Skor check-in' },
];

export default function PengaturanAkun() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [consentDate, setConsentDate] = useState('');
  const [bagian, setBagian] = useState(['zona', 'portofolio', 'skenario_f3', 'rencana_b']);
  const [masaAktif, setMasaAktif] = useState(14);
  const [shareRes, setShareRes] = useState(null);
  const [shareMsg, setShareMsg] = useState('');
  const [disalin, setDisalin] = useState(false);
  const [busyShare, setBusyShare] = useState(false);

  const [bukaDialogHapus, setBukaDialogHapus] = useState(false);
  const [konfirmasiHapus, setKonfirmasiHapus] = useState('');
  const [busyDelete, setBusyDelete] = useState(false);
  const [deleteErr, setDeleteErr] = useState('');
  const [sandiInfo, setSandiInfo] = useState('');

  useEffect(() => {
    let active = true;
    fetch('/api/profile')
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        if (!active || !json) return;
        if (json.user) setUser(json.user);
        if (json.profile?.updatedAt) {
          setConsentDate(
            new Date(json.profile.updatedAt).toLocaleDateString('id-ID', {
              day: 'numeric',
              month: 'short',
              year: 'numeric',
            })
          );
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  function toggleBagian(id) {
    setBagian((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }

  async function buatTautan() {
    if (bagian.length === 0) {
      setShareMsg('Pilih minimal 1 bagian yang ingin dibagikan.');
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
      setShareMsg('Tautan baru aktif dibuat.');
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
      setShareMsg(`Salin tautan: ${fullUrl}`);
    }
  }

  async function cabutTautan() {
    setBusyShare(true);
    setShareMsg('');
    try {
      const res = await fetch('/api/share-parent', { method: 'DELETE' });
      const json = await res.json().catch(() => ({}));
      setShareRes(null);
      setShareMsg(json?.message || 'Tautan aktif dicabut.');
    } finally {
      setBusyShare(false);
    }
  }

  async function keluarAkun() {
    await fetch('/api/auth/keluar', { method: 'POST' });
    router.push('/masuk');
    router.refresh();
  }

  async function hapusAkun(e) {
    e.preventDefault();
    if (konfirmasiHapus.trim() !== 'HAPUS') {
      setDeleteErr('Ketik persis HAPUS untuk mengonfirmasi.');
      return;
    }
    setBusyDelete(true);
    setDeleteErr('');
    try {
      const res = await fetch('/api/account', { method: 'DELETE' });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setDeleteErr(json?.error || 'Gagal menghapus akun.');
        return;
      }
      router.push('/');
      router.refresh();
    } finally {
      setBusyDelete(false);
    }
  }

  const displayShareUrl = shareRes?.url
    ? typeof window !== 'undefined' && shareRes.url.startsWith('/')
      ? `${window.location.origin}${shareRes.url}`
      : shareRes.url
    : 'Belum ada tautan aktif dibuat';

  return (
    <section className="ux-fade-up mx-auto flex w-full max-w-[1120px] flex-col gap-6 px-4 pt-10 pb-12 md:px-8 xl:px-0">
      <div className="grid grid-cols-1 items-start gap-8 xl:grid-cols-[1fr_320px]">
        {/* Utama */}
        <div className="flex flex-col gap-6">
          <h1 className="font-heading text-[32px] leading-tight text-[#123B70] md:text-[36px]">
            Pengaturan <span className="text-[#028DEE]">akun</span>
          </h1>

        <div className="flex items-center gap-4 xl:hidden rounded-[16px] border border-[#9CCBF2] bg-[#E8F4FF] px-4 py-3">
          <Image
            src="/images/maskot-burung.svg"
            alt="Maskot Pathy UniPath"
            width={51}
            height={56}
            unoptimized
            className="h-14 w-auto shrink-0"
          />
          <div className="min-w-0">
            <p className="text-[12px] font-semibold text-[#0266B0]">Tips dari Pathy</p>
            <p className="mt-0.5 text-[14px] leading-[1.5] text-[#123B70]">
              Mau keluar? Progresmu tersimpan di akunmu, Pathy tunggu kamu kembali.
            </p>
          </div>
        </div>

          {/* Kartu Akun */}
          <div className="flex flex-col gap-3 rounded-[10px] border border-[#D5DEE9] bg-white p-5">
            <h2 className="text-[17px] leading-[24px] font-bold text-[#123B70]">
              Akun
            </h2>
            <div className="flex flex-col gap-1.5">
              <span className="text-[13px] font-medium text-[#123B70]">Email</span>
              <input
                type="email"
                readOnly
                value={user?.email || 'Memuat email akun…'}
                aria-label="Email akun"
                className="rounded-[10px] border border-[#8E8E8E] bg-[#F7FAFD] px-3.5 py-3 text-[15px] text-[#6B6B6B]"
              />
            </div>
            <div>
              <button
                type="button"
                onClick={() =>
                  setSandiInfo(
                    'Untuk mengatur ulang kata sandi, keluar lalu klik "Lupa kata sandi?" di halaman Masuk.'
                  )
                }
                className="inline-flex cursor-pointer items-center gap-2 rounded-[10px] border-[1.5px] border-[#028DEE] bg-white px-5 py-2.5 font-heading text-[15px] font-semibold text-[#0277CF] transition-colors hover:bg-[#E8F4FF]"
              >
                <span>Ubah kata sandi</span>
              </button>
              {sandiInfo && (
                <p className="mt-2 text-[13px] text-[#0266B0]">{sandiInfo}</p>
              )}
            </div>
          </div>

          {/* Kartu Halaman Orang Tua */}
          <div
            id="orang-tua"
            className="scroll-mt-20 flex flex-col gap-3 rounded-[10px] border border-[#D5DEE9] bg-white p-5"
          >
            <h2 className="text-[17px] leading-[24px] font-bold text-[#123B70]">
              Halaman orang tua
            </h2>
            <p className="text-[13px] leading-[18px] text-[#6B6B6B]">
              Tautan hanya-baca. Orang tua melihat pilihan prodi, jalur, tenggat, dan alasanmu. Nilai rinci dan check-in tidak terlihat kecuali dicentang.
            </p>

            <div className="grid gap-1.5 pt-1 sm:grid-cols-2">
              {OPSI_BAGIAN.map((opt) => (
                <label key={opt.id} className="flex cursor-pointer items-center gap-2 text-[13px] text-[#123B70]">
                  <input
                    type="checkbox"
                    checked={bagian.includes(opt.id)}
                    onChange={() => toggleBagian(opt.id)}
                    className="size-4 accent-[#0277CF]"
                  />
                  <span>{opt.label}</span>
                </label>
              ))}
            </div>

            <div className="grid gap-3 sm:grid-cols-[1fr_140px]">
              <label className="flex flex-col gap-1.5">
                <span className="text-[13px] font-medium text-[#123B70]">
                  Tautan aktif
                </span>
                <input
                  type="text"
                  readOnly
                  value={displayShareUrl}
                  className="rounded-[10px] border border-[#8E8E8E] bg-[#F7FAFD] px-3.5 py-2.5 text-[14px] text-[#6B6B6B]"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-[13px] font-medium text-[#123B70]">
                  Masa aktif (hari)
                </span>
                <input
                  type="number"
                  min={1}
                  max={90}
                  value={masaAktif}
                  onChange={(e) => setMasaAktif(Number(e.target.value))}
                  className="rounded-[10px] border border-[#8E8E8E] bg-white px-3.5 py-2.5 text-[14px] text-[#123B70]"
                />
              </label>
            </div>

            {shareMsg && (
              <p role="status" className="text-[13px] font-medium text-[#0266B0]">
                {shareMsg}
              </p>
            )}

            <div className="flex flex-wrap gap-3 pt-1">
              {shareRes?.url ? (
                <button
                  type="button"
                  onClick={salinTautan}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-[10px] bg-[#0277CF] px-5 py-2.5 font-heading text-[15px] font-semibold text-white hover:bg-[#0266B0]"
                >
                  {disalin ? <Check className="size-4" aria-hidden /> : <Copy className="size-4" aria-hidden />}
                  <span>{disalin ? 'Tautan disalin' : 'Salin tautan'}</span>
                </button>
              ) : (
                <button
                  type="button"
                  disabled={busyShare}
                  onClick={buatTautan}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-[10px] bg-[#0277CF] px-5 py-2.5 font-heading text-[15px] font-semibold text-white hover:bg-[#0266B0] disabled:opacity-60"
                >
                  <Link2 className="size-4" aria-hidden />
                  <span>{busyShare ? 'Membuat…' : 'Buat tautan'}</span>
                </button>
              )}

              <button
                type="button"
                disabled={busyShare}
                onClick={cabutTautan}
                className="inline-flex cursor-pointer items-center gap-2 rounded-[10px] border-[1.5px] border-[#028DEE] bg-white px-5 py-2.5 font-heading text-[15px] font-semibold text-[#0277CF] hover:bg-[#E8F4FF] disabled:opacity-60"
              >
                <X className="size-4" aria-hidden />
                <span>Cabut tautan</span>
              </button>
            </div>
          </div>

          {/* Kartu Data dan Privasi */}
          <div className="flex flex-col gap-2 rounded-[10px] border border-[#D5DEE9] bg-white p-5">
            <h2 className="text-[17px] leading-[24px] font-bold text-[#123B70]">
              Data dan privasi
            </h2>
            <p className="text-[13px] leading-[18px] text-[#123B70]">
              Persetujuan data: disetujui{consentDate ? ` · diperbarui ${consentDate}` : ''}
            </p>
            <div>
              <Link
                href="/persetujuan"
                className="inline-flex items-center gap-2 rounded-[8px] py-2 font-heading text-[15px] font-semibold text-[#0277CF] underline underline-offset-2 hover:text-[#0266B0]"
              >
                <span>Lihat kebijakan privasi</span>
                <ArrowRight className="size-4" aria-hidden />
              </Link>
            </div>
          </div>

          <div>
            <button
              type="button"
              onClick={keluarAkun}
              className="inline-flex cursor-pointer items-center justify-center rounded-[10px] border-[1.5px] border-[#028DEE] bg-white px-5 py-2.5 font-heading text-[15px] font-semibold text-[#0277CF] hover:bg-[#E8F4FF]"
            >
              Keluar
            </button>
          </div>
        </div>

        {/* Samping: Hapus akun & Dialog konfirmasi */}
        <aside className="flex flex-col gap-4">
          <div className="flex flex-col gap-3 rounded-[10px] border-[1.5px] border-[#028DEE] bg-white p-5">
            <h2 className="text-[17px] font-bold text-[#123B70]">Hapus akun</h2>
            <p className="text-[13px] leading-[18px] text-[#6B6B6B]">
              Profil, nilai, pilihan, dan check-in dihapus permanen. Tautan orang tua ikut dicabut.
            </p>
            <button
              type="button"
              onClick={() => setBukaDialogHapus((v) => !v)}
              className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-[10px] border-[1.5px] border-[#028DEE] bg-white px-4 py-2.5 font-heading text-[15px] font-semibold text-[#0277CF] hover:bg-[#E8F4FF]"
            >
              <Trash2 className="size-4" aria-hidden />
              <span>Hapus akun</span>
            </button>
          </div>

          {bukaDialogHapus && (
            <form
              onSubmit={hapusAkun}
              className="ux-scale-in flex flex-col gap-3 rounded-[10px] border border-[#D5DEE9] bg-[#E8F4FF] p-5"
            >
              <h3 className="text-[17px] font-bold text-[#123B70]">
                Yakin hapus akun?
              </h3>
              <p className="text-[13px] leading-[18px] text-[#123B70]">
                Tindakan ini tidak bisa dibatalkan.
              </p>
              <label className="flex flex-col gap-1.5">
                <span className="text-[13px] font-medium text-[#123B70]">
                  Ketik HAPUS untuk konfirmasi
                </span>
                <input
                  type="text"
                  value={konfirmasiHapus}
                  onChange={(e) => setKonfirmasiHapus(e.target.value)}
                  placeholder="HAPUS"
                  className="rounded-[10px] border border-[#8E8E8E] bg-white px-3.5 py-2.5 text-[15px] text-[#123B70] placeholder:text-[#6B6B6B]"
                />
              </label>
              {deleteErr && (
                <p role="alert" className="text-[13px] text-danger-foreground">
                  {deleteErr}
                </p>
              )}
              <div className="grid grid-cols-2 gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setBukaDialogHapus(false);
                    setKonfirmasiHapus('');
                    setDeleteErr('');
                  }}
                  className="cursor-pointer rounded-[10px] border-[1.5px] border-[#028DEE] bg-white px-4 py-2.5 font-heading text-[14px] font-semibold text-[#0277CF] hover:bg-[#F7FAFD]"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={busyDelete || konfirmasiHapus.trim() !== 'HAPUS'}
                  className={cn(
                    'cursor-pointer rounded-[10px] px-4 py-2.5 font-heading text-[14px] font-semibold text-white transition-colors',
                    konfirmasiHapus.trim() === 'HAPUS'
                      ? 'bg-[#0277CF] hover:bg-[#0266B0]'
                      : 'cursor-not-allowed bg-[#94A3B8]'
                  )}
                >
                  {busyDelete ? 'Menghapus…' : 'Hapus permanen'}
                </button>
              </div>
            </form>
          )}
        </aside>
      </div>

      {/* Tips dari Pathy */}
      <div className="hidden items-center gap-4 xl:flex rounded-[16px] border border-[#9CCBF2] bg-[#E8F4FF] px-4 py-3">
        <Image
          src="/images/maskot-burung.svg"
          alt="Maskot Pathy UniPath"
          width={51}
          height={56}
          unoptimized
          className="h-14 w-auto shrink-0"
        />
        <div className="min-w-0">
          <p className="text-[12px] font-semibold text-[#0266B0]">Tips dari Pathy</p>
          <p className="mt-0.5 text-[14px] leading-[1.5] text-[#123B70]">
            Mau keluar? Progresmu tersimpan di akunmu, Pathy tunggu kamu kembali.
          </p>
        </div>
      </div>
    </section>
  );
}
