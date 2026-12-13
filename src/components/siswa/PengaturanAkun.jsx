'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AlertTriangle, CheckCircle2, Share2, Trash2 } from 'lucide-react';
import { buttonVariants } from '@/components/ui/button';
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
  const [bagian, setBagian] = useState(['zona', 'portofolio', 'skenario_f3', 'rencana_b']);
  const [masaAktif, setMasaAktif] = useState(14);
  const [shareRes, setShareRes] = useState(null);
  const [shareMsg, setShareMsg] = useState('');
  const [busyShare, setBusyShare] = useState(false);

  const [konfirmasiHapus, setKonfirmasiHapus] = useState('');
  const [busyDelete, setBusyDelete] = useState(false);
  const [deleteErr, setDeleteErr] = useState('');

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

  return (
    <div className="ux-fade-up space-y-6">
      {/* Tautan Orang Tua (F6) */}
      <section className="rounded-xl border border-border bg-card p-5">
        <h2 className="font-heading text-lg font-semibold">Tautan ringkasan orang tua (F6)</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Atur bagian rencana yang boleh dibaca orang tua atau guru BK tanpa login.
        </p>

        <div className="mt-4 space-y-2">
          {OPSI_BAGIAN.map((opt) => (
            <label key={opt.id} className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={bagian.includes(opt.id)}
                onChange={() => toggleBagian(opt.id)}
                className="size-4 accent-primary"
              />
              {opt.label}
            </label>
          ))}
        </div>

        <label className="mt-4 block max-w-xs space-y-1 text-sm">
          <span className="font-medium">Masa aktif (hari, 1–90)</span>
          <input
            type="number"
            min={1}
            max={90}
            value={masaAktif}
            onChange={(e) => setMasaAktif(Number(e.target.value))}
            className="h-10 w-full rounded-lg border border-input bg-background px-3"
          />
        </label>

        {shareMsg && <p className="mt-3 text-sm font-medium text-primary">{shareMsg}</p>}

        {shareRes?.url && (
          <div className="mt-3 rounded-lg border border-border bg-secondary p-3 text-xs">
            <p className="flex items-center gap-1 font-semibold">
              <CheckCircle2 className="size-4 text-success-foreground" aria-hidden /> Tautan aktif:
            </p>
            <Link href={shareRes.url} className="mt-1 block break-all font-mono text-primary underline">
              {shareRes.url}
            </Link>
          </div>
        )}

        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            disabled={busyShare}
            onClick={buatTautan}
            className={cn(buttonVariants(), 'h-10 gap-1.5 px-4 hover:bg-primary-hover')}
          >
            <Share2 className="size-4" aria-hidden />
            Buat Tautan Baru
          </button>
          <button
            type="button"
            disabled={busyShare}
            onClick={cabutTautan}
            className={cn(buttonVariants({ variant: 'outline' }), 'h-10 px-4')}
          >
            Cabut Semua Tautan Aktif
          </button>
        </div>
      </section>

      {/* Hapus Akun Permanen (F7) */}
      <section className="rounded-xl border border-danger-foreground/30 bg-card p-5">
        <h2 className="flex items-center gap-2 font-heading text-lg font-semibold text-danger-foreground">
          <AlertTriangle className="size-5" aria-hidden />
          Hapus akun &amp; semua data pribadi (F7)
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Menghapus akun akan membuang permanen seluruh profil nilai, portofolio pilihan, riwayat check-in, dan tautan orang tua dari database.
        </p>

        <form onSubmit={hapusAkun} className="mt-4 max-w-sm space-y-3">
          <label className="block space-y-1 text-sm">
            <span className="font-medium">Ketik HAPUS untuk konfirmasi</span>
            <input
              type="text"
              value={konfirmasiHapus}
              onChange={(e) => setKonfirmasiHapus(e.target.value)}
              placeholder="HAPUS"
              className="h-10 w-full rounded-lg border border-input bg-background px-3"
            />
          </label>
          {deleteErr && <p className="text-sm text-danger-foreground">{deleteErr}</p>}
          <button
            type="submit"
            disabled={busyDelete || konfirmasiHapus.trim() !== 'HAPUS'}
            className={cn(buttonVariants({ variant: 'destructive' }), 'h-10 gap-1.5 px-4')}
          >
            <Trash2 className="size-4" aria-hidden />
            {busyDelete ? 'Menghapus...' : 'Hapus Akun Permanen'}
          </button>
        </form>
      </section>
    </div>
  );
}
